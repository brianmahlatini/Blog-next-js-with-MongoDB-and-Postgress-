import { NextRequest, NextResponse } from 'next/server';
import { mongoDB } from '@/lib/db/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50); // Max 50 posts per page
    const offset = (page - 1) * limit;

    // Add caching headers for better performance
    const response = NextResponse.json({
      success: true,
      posts: [],
      pagination: {
        page,
        limit,
        total: 0,
        pages: 0
      },
      timestamp: new Date().toISOString(),
    });

    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    response.headers.set('CDN-Cache-Control', 'max-age=300');
    response.headers.set('Vercel-CDN-Cache-Control', 'max-age=300');

    const posts = await mongoDB.getAllPublishedPosts(limit, offset);
    const totalCount = await mongoDB.getTotalPublishedPostsCount();

    // Serialize the posts to avoid ObjectId issues
    const serializedPosts = posts.map(post => ({
      ...post,
      _id: post._id?.toString(),
    }));

    const result = {
      success: true,
      posts: serializedPosts,
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching public posts:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}