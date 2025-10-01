import { NextResponse } from 'next/server';
import { testDatabaseConnection } from '@/lib/db/test-connection';

export async function GET() {
  try {
    console.log('🧪 API: Testing database connection...');
    const success = await testDatabaseConnection();

    if (success) {
      return NextResponse.json({
        success: true,
        message: 'Database connection test successful',
        timestamp: new Date().toISOString()
      });
    } else {
      return NextResponse.json({
        success: false,
        message: 'Database connection test failed',
        timestamp: new Date().toISOString()
      }, { status: 500 });
    }
  } catch (error) {
    console.error('🧪 API: Database test error:', error);
    return NextResponse.json({
      success: false,
      message: 'Database test error: ' + (error instanceof Error ? error.message : 'Unknown error'),
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}