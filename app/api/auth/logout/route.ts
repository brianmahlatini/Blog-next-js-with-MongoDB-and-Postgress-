import { NextRequest, NextResponse } from 'next/server';
import { logoutUser } from '@/lib/auth';
import { postgresDB } from '@/lib/db/postgres';

export async function POST(request: NextRequest) {
  try {
    // Get token from Authorization header or cookie
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') ||
                  request.cookies.get('auth-token')?.value;

    if (token) {
      try {
        // Use a more efficient logout that doesn't require database validation
        await postgresDB.deleteSession(token);
      } catch (dbError) {
        // Log the error but don't fail the logout - the session might already be expired
        console.warn('Session deletion warning:', dbError);
      }
    }

    // Create response and clear the cookie
    const response = NextResponse.json({
      success: true,
      message: 'Logged out successfully'
    });

    // Clear the auth-token cookie
    response.cookies.set('auth-token', '', {
      maxAge: 0,
      path: '/',
      httpOnly: false, // Match the login cookie setting
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    return response;
  } catch (error) {
    console.error('Logout API error:', error);
    // Even if there's an error, still try to clear the cookie
    const response = NextResponse.json(
      { success: true, message: 'Logged out (with warnings)' },
      { status: 200 }
    );

    response.cookies.set('auth-token', '', {
      maxAge: 0,
      path: '/',
      httpOnly: false, // Match the login cookie setting
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    });

    return response;
  }
}