import { NextRequest, NextResponse } from 'next/server';
import { beginGoogleLogin, OAUTH_STATE_COOKIE, OAUTH_STATE_MAX_AGE_SECONDS } from '@/lib/google-oauth';

// GET /api/auth/google — starts Google sign-in (full-page navigation, not fetch).
export async function GET(request: NextRequest) {
  try {
    const { url, stateCookie } = await beginGoogleLogin(request);
    const response = NextResponse.redirect(url);
    response.cookies.set(OAUTH_STATE_COOKIE, stateCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth/google',
      maxAge: OAUTH_STATE_MAX_AGE_SECONDS,
    });
    return response;
  } catch (error) {
    console.error('Google login start error:', error);
    return NextResponse.redirect(new URL('/?error=login_failed', request.url));
  }
}
