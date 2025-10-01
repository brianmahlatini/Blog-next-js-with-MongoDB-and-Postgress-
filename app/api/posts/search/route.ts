import { NextRequest, NextResponse } from 'next/server';
import { mongoDB } from '@/lib/db/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || !query.trim()) {
      return NextResponse.json({ posts: [] }, { status: 400 });
    }

    // Search posts using MongoDB text search
    const searchResults = await mongoDB.searchPosts(query.trim());

    // Serialize posts to avoid ObjectId issues with client components
    const posts = searchResults.map(post => ({
      ...post,
      _id: post._id?.toString(),
      created_at: post.created_at.toISOString(),
      updated_at: post.updated_at.toISOString(),
      published_at: post.published_at?.toISOString(),
    }));

    return NextResponse.json({ posts });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Failed to search posts' },
      { status: 500 }
    );
  }
}