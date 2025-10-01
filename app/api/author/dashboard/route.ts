import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';

export async function GET(request: NextRequest) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has author role
    if (user.role !== 'author') {
      return NextResponse.json({ error: 'Only authors can access author endpoints' }, { status: 403 });
    }

    // Connect to MongoDB
    const db = await mongoDB.getDb();
    const postsCollection = db.collection('posts');

    // Get current date for filtering
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get all posts by this author
    const allPosts = await postsCollection
      .find({ author_id: user.id })
      .sort({ created_at: -1 })
      .toArray();

    // Calculate statistics
    const totalPosts = allPosts.length;
    const publishedPosts = allPosts.filter(post => post.status === 'published').length;
    const draftPosts = allPosts.filter(post => post.status === 'draft').length;

    // Posts created this month
    const thisMonthPosts = allPosts.filter(post => {
      const postDate = new Date(post.created_at);
      return postDate >= startOfMonth;
    }).length;

    // Recent posts (last 5)
    const recentPosts = allPosts.slice(0, 5).map(post => ({
      _id: post._id.toString(),
      title: post.title,
      excerpt: post.excerpt,
      status: post.status,
      created_at: post.created_at,
      published_at: post.published_at,
      views: post.views || 0,
      likes: post.likes || 0,
      comments: post.comments || 0,
      tags: post.tags || []
    }));

    // Calculate engagement metrics
    const totalViews = allPosts.reduce((sum, post) => sum + (post.views || 0), 0);
    const totalLikes = allPosts.reduce((sum, post) => sum + (post.likes || 0), 0);
    const totalComments = allPosts.reduce((sum, post) => sum + (post.comments || 0), 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalPosts,
        publishedPosts,
        draftPosts,
        thisMonthPosts,
        totalViews,
        totalLikes,
        totalComments
      },
      recentPosts
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}