import { NextResponse } from 'next/server';
import { login, SESSION_COOKIE } from '@/services/auth';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
};

export async function POST(request) {
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return NextResponse.json({ message: 'Enter an email and password.' }, { status: 400 });
  }

  let credentials;
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ message: 'Enter an email and password.' }, { status: 400 });
  }

  const { email, password } = credentials ?? {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    return NextResponse.json({ message: 'Enter an email and password.' }, { status: 422 });
  }

  try {
    const result = await login(email, password);
    if (result.status === 401 || result.status === 422) {
      const { error } = await result.json();
      return NextResponse.json({ message: error.message }, { status: result.status });
    }
    if (!result.ok) throw new Error('Sign-in request failed.');

    const { access_token, expires_in } = await result.json();
    if (typeof access_token !== 'string' || !access_token
      || !Number.isInteger(expires_in) || expires_in <= 0) {
      throw new Error('Invalid sign-in response.');
    }

    const response = NextResponse.json({ signedIn: true });
    response.cookies.set(SESSION_COOKIE, access_token, { ...cookieOptions, maxAge: expires_in });
    return response;
  } catch {
    return NextResponse.json({ message: 'Sign-in is temporarily unavailable. Try again shortly.' }, { status: 503 });
  }
}

export function DELETE() {
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
  return response;
}
