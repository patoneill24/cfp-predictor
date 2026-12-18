import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { User } from '@/lib/models/user';
import { createSession } from '@/lib/auth';
import { appOrigin, completeGoogleLogin, OAUTH_STATE_COOKIE } from '@/lib/google-oauth';

// GET /api/auth/google/callback — Google redirects here after the user signs in.
export async function GET(request: NextRequest) {
  const origin = appOrigin(request);

  const fail = (reason: string) => {
    const response = NextResponse.redirect(`${origin}/?error=${reason}`);
    response.cookies.delete({ name: OAUTH_STATE_COOKIE, path: '/api/auth/google' });
    return response;
  };

  if (request.nextUrl.searchParams.get('error')) {
    // User cancelled on Google's consent screen, or Google returned an error.
    return fail('login_cancelled');
  }

  try {
    const googleUser = await completeGoogleLogin(
      request,
      request.cookies.get(OAUTH_STATE_COOKIE)?.value
    );

    const db = await getDatabase();
    const users = db.collection<User>('users');
    const now = new Date();

    // Match on the stable Google id first, then link an existing account with the same email.
    const existing =
      (await users.findOne({ googleSub: googleUser.sub })) ??
      (await users.findOne({ email: googleUser.email }));

    let userId: string;
    if (existing) {
      await users.updateOne(
        { _id: existing._id },
        {
          $set: {
            googleSub: googleUser.sub,
            email: googleUser.email,
            name: googleUser.name,
            verified: true,
            updatedAt: now,
          },
        }
      );
      userId = existing._id!.toString();
    } else {
      const inserted = await users.insertOne({
        googleSub: googleUser.sub,
        email: googleUser.email,
        name: googleUser.name,
        verified: true,
        createdAt: now,
        updatedAt: now,
      });
      userId = inserted.insertedId.toString();
    }

    await createSession(userId, googleUser.email);

    const response = NextResponse.redirect(`${origin}/dashboard`);
    response.cookies.delete({ name: OAUTH_STATE_COOKIE, path: '/api/auth/google' });
    return response;
  } catch (error) {
    console.error('Google login callback error:', error);
    return fail('login_failed');
  }
}
