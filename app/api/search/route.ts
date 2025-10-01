import { NextRequest, NextResponse } from 'next/server';
import { mongoDB } from '@/lib/db/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || !query.trim()) {
      return NextResponse.json(
        { success: false, error: 'Search query is required' },
        { status: 400 }
      );
    }

    const searchTerm = query.trim();

    // Search posts using MongoDB
    const posts = await mongoDB.searchPosts(searchTerm);

    // Serialize posts to avoid ObjectId issues with client components
    const serializedPosts = posts.map(post => ({
      ...post,
      _id: post._id?.toString(),
      created_at: post.created_at.toISOString(),
      updated_at: post.updated_at.toISOString(),
      published_at: post.published_at?.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      query: searchTerm,
      results: serializedPosts,
      count: serializedPosts.length
    });

  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}