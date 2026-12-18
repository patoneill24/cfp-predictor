// Server-side Google sign-in (OpenID Connect authorization code flow with PKCE).
// The browser never sees Google tokens: the callback verifies the ID token here,
// then issues our own HttpOnly session cookie (see lib/auth.ts).

import { createHash, randomBytes } from 'crypto';
import { SignJWT, jwtVerify, createRemoteJWKSet } from 'jose';
import type { NextRequest } from 'next/server';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_JWKS = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

export const OAUTH_STATE_COOKIE = 'oauth_state';
export const OAUTH_STATE_MAX_AGE_SECONDS = 10 * 60;

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

function stateSecret(): Uint8Array {
  return new TextEncoder().encode(requireEnv('JWT_SECRET'));
}

function base64url(buf: Buffer): string {
  return buf.toString('base64url');
}

/** Public origin of the app; must match the redirect URI registered in Google Cloud. */
export function appOrigin(request: NextRequest): string {
  return (process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).replace(/\/$/, '');
}

export function redirectUri(request: NextRequest): string {
  return `${appOrigin(request)}/api/auth/google/callback`;
}

interface OAuthState {
  state: string;
  nonce: string;
  codeVerifier: string;
}

/** Builds the Google authorize URL plus a signed, short-lived cookie holding state/nonce/PKCE verifier. */
export async function beginGoogleLogin(request: NextRequest): Promise<{ url: string; stateCookie: string }> {
  const state = base64url(randomBytes(32));
  const nonce = base64url(randomBytes(32));
  const codeVerifier = base64url(randomBytes(32));
  const codeChallenge = base64url(createHash('sha256').update(codeVerifier).digest());

  const params = new URLSearchParams({
    client_id: requireEnv('GOOGLE_CLIENT_ID'),
    redirect_uri: redirectUri(request),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });

  const stateCookie = await new SignJWT({ state, nonce, codeVerifier } satisfies OAuthState)
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(`${OAUTH_STATE_MAX_AGE_SECONDS}s`)
    .sign(stateSecret());

  return { url: `${GOOGLE_AUTH_URL}?${params}`, stateCookie };
}

export interface GoogleUser {
  sub: string;
  email: string;
  name?: string;
}

/** Validates state, exchanges the code, and verifies the ID token. Throws on any failure. */
export async function completeGoogleLogin(
  request: NextRequest,
  stateCookie: string | undefined
): Promise<GoogleUser> {
  const code = request.nextUrl.searchParams.get('code');
  const returnedState = request.nextUrl.searchParams.get('state');
  if (!code || !returnedState || !stateCookie) {
    throw new Error('Missing code, state, or state cookie');
  }

  const { payload: saved } = await jwtVerify<OAuthState>(stateCookie, stateSecret());
  if (saved.state !== returnedState) {
    throw new Error('OAuth state mismatch');
  }

  const clientId = requireEnv('GOOGLE_CLIENT_ID');
  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: requireEnv('GOOGLE_CLIENT_SECRET'),
      redirect_uri: redirectUri(request),
      grant_type: 'authorization_code',
      code_verifier: saved.codeVerifier,
    }),
  });
  if (!tokenRes.ok) {
    throw new Error(`Google token exchange failed: ${tokenRes.status}`);
  }
  const { id_token: idToken } = (await tokenRes.json()) as { id_token?: string };
  if (!idToken) {
    throw new Error('Google response had no id_token');
  }

  const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
    issuer: GOOGLE_ISSUERS,
    audience: clientId,
  });
  if (payload.nonce !== saved.nonce) {
    throw new Error('OAuth nonce mismatch');
  }
  if (payload.email_verified !== true || typeof payload.email !== 'string' || !payload.sub) {
    throw new Error('Google account has no verified email');
  }

  return {
    sub: payload.sub,
    email: payload.email.toLowerCase(),
    name: typeof payload.name === 'string' ? payload.name : undefined,
  };
}
