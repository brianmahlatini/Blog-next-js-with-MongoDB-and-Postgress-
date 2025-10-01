import { NextResponse } from 'next/server';
import { mongoDB } from '@/lib/db/mongodb';

export async function GET() {
  try {
    const tags = await mongoDB.getAllTags();

    return NextResponse.json({
      success: true,
      tags,
      total: tags.length,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Error fetching tags:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tags' },
      { status: 500 }
    );
  }
}