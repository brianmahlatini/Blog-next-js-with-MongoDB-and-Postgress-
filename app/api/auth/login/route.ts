import { NextRequest, NextResponse } from 'next/server';
import { loginUser } from '@/lib/auth';
import { postgresDB } from '@/lib/db/postgres';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await loginUser(email, password);

    // Create session for the user
    const session = await postgresDB.createSession(user.id);
    const token = session.token;

    console.log('🔐 Login: Created session for user:', user.email);
    console.log('🔐 Login: Session token:', token);
    console.log('🔐 Login: Session expires:', session.expires_at);

    // Set cookie
    const cookieStore = cookies();
    cookieStore.set('auth-token', token, {
      httpOnly: false, // Allow client-side access for header navigation
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
      },
      redirectTo: user.role === 'admin' ? '/admin' : '/'
    });
  } catch (error) {
    console.error('Login API error:', error);

    // Return the actual error message if it's a known error
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}