import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { postgresDB } from '@/lib/db/postgres';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 API Test Auth: Testing server-side authentication...');

    // Check cookies from request
    const cookieHeader = request.headers.get('cookie');
    console.log('🧪 API Test Auth: Cookie header:', cookieHeader);

    // Check if we can get token from cookies
    const token = cookieHeader?.match(/auth-token=([^;]+)/)?.[1];
    console.log('🧪 API Test Auth: Extracted token:', token ? 'found' : 'not found');

    if (token) {
      // Check if session exists in database
      const session = await postgresDB.findSessionByToken(token);
      console.log('🧪 API Test Auth: Session in DB:', session ? 'found' : 'not found');

      if (session) {
        console.log('🧪 API Test Auth: Session user:', session.user.email);
        console.log('🧪 API Test Auth: Session expires:', session.expires_at);
      } else {
        // Let's also check if there are any sessions at all
        const client = await postgresDB['pool'].connect();
        try {
          const result = await client.query('SELECT COUNT(*) as count FROM sessions');
          console.log('🧪 API Test Auth: Total sessions in DB:', result.rows[0].count);
        } finally {
          client.release();
        }
      }
    }

    const user = await getCurrentUserFromHeaders(request);

    if (user) {
      console.log('🧪 API Test Auth: Server-side auth successful for user:', user.email);
      return NextResponse.json({
        success: true,
        message: 'Server-side authentication successful',
        user: user,
        timestamp: new Date().toISOString()
      });
    } else {
      console.log('🧪 API Test Auth: Server-side auth failed - no user found');
      return NextResponse.json({
        success: false,
        message: 'Server-side authentication failed - no user found',
        timestamp: new Date().toISOString()
      }, { status: 401 });
    }
  } catch (error) {
    console.error('🧪 API Test Auth: Server-side auth error:', error);
    return NextResponse.json({
      success: false,
      message: 'Server-side authentication error: ' + (error instanceof Error ? error.message : 'Unknown error'),
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}