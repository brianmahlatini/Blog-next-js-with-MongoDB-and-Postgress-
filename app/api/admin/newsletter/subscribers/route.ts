import { NextRequest, NextResponse } from 'next/server';
import { postgresDB } from '@/lib/db/postgres';

export async function GET(request: NextRequest) {
  try {
    // Get all newsletter subscribers
    const subscribers = await postgresDB.getNewsletterSubscribers();

    // Format the data for the frontend
    const formattedSubscribers = subscribers.map(subscriber => ({
      id: subscriber.id,
      email: subscriber.email,
      subscribed_at: subscriber.subscribed_at.toISOString(),
      is_active: subscriber.is_active,
      unsubscribed_at: subscriber.unsubscribed_at?.toISOString() || null
    }));

    return NextResponse.json({
      success: true,
      subscribers: formattedSubscribers,
      total: formattedSubscribers.length,
      active: formattedSubscribers.filter(s => s.is_active).length,
      inactive: formattedSubscribers.filter(s => !s.is_active).length
    });

  } catch (error) {
    console.error('Newsletter subscribers API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}