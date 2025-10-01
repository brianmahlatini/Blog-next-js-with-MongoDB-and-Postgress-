import { NextRequest, NextResponse } from 'next/server';
import { postgresDB } from '@/lib/db/postgres';

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    // Find the session in the database
    const session = await postgresDB.findSessionByToken(token);

    if (!session) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    // Check if session is expired (7 days - same as session creation)
    const sessionAge = Date.now() - new Date(session.created_at).getTime();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days

    if (sessionAge > maxAge) {
      // Clean up expired session
      await postgresDB.deleteSession(token);
      return NextResponse.json({ error: 'Session expired' }, { status: 401 });
    }

    return NextResponse.json({
      valid: true,
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
        bio: session.user.bio,
        avatar: session.user.avatar,
      }
    });

  } catch (error) {
    console.error('Session validation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}