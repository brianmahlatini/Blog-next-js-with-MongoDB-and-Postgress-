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

    // Check if email already exists
    const existingSubscription = await postgresDB.checkExistingSubscription(email);

    if (existingSubscription) {
      return NextResponse.json(
        { success: false, error: 'You are already subscribed to our newsletter' },
        { status: 400 }
      );
    }

    // Create new subscription
    const subscription = await postgresDB.subscribeToNewsletter(email);

    // TODO: Send confirmation email here
    // For now, we'll just simulate it
    console.log(`Newsletter subscription confirmation email would be sent to: ${email}`);

    return NextResponse.json({
      success: true,
      message: 'Thank you for subscribing! Please check your email for confirmation.',
      subscriptionId: subscription.id
    });

  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error. Please try again later.' },
      { status: 500 }
    );
  }
}