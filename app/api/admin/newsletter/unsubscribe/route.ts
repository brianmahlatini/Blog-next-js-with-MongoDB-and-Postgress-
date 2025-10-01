import { NextRequest, NextResponse } from 'next/server';
import { postgresDB } from '@/lib/db/postgres';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    // Unsubscribe the user
    const success = await postgresDB.unsubscribeFromNewsletter(email);

    if (!success) {
      return NextResponse.json(
        { success: false, error: 'User not found or already unsubscribed' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'User successfully unsubscribed from newsletter'
    });

  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}