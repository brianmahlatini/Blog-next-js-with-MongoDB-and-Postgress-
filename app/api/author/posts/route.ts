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

    // Check if user has author role only
    if (user.role !== 'author') {
      return NextResponse.json({ error: 'Only authors can access author endpoints' }, { status: 403 });
    }

    // Connect to MongoDB
    const db = await mongoDB.getDb();
    const postsCollection = db.collection('posts');

    // Get author's posts
    const posts = await postsCollection
      .find({ author_id: user.id })
      .sort({ created_at: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      posts: posts.map(post => ({
        _id: post._id.toString(),
        title: post.title,
        excerpt: post.excerpt,
        status: post.status,
        createdAt: post.created_at,
        publishedAt: post.published_at,
        views: post.views || 0,
        likes: post.likes || 0,
        comments: post.comments || 0,
      }))
    });

  } catch (error) {
    console.error('Error fetching posts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has author role only
    if (user.role !== 'author') {
      return NextResponse.json({ error: 'Only authors can access author endpoints' }, { status: 403 });
    }

    const body = await request.json();
    const { title, content, excerpt, featured_image, tags, status, slug, author_id, author_name } = body;

    // Validate required fields
    if (!title || !content || !excerpt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Connect to MongoDB
    const db = await mongoDB.getDb();
    const postsCollection = db.collection('posts');

    // Check if slug already exists
    const existingPost = await postsCollection.findOne({ slug });
    if (existingPost) {
      return NextResponse.json({ error: 'Post with this slug already exists' }, { status: 400 });
    }

    // Create new post
    const newPost = {
      title,
      content,
      excerpt,
      featured_image: featured_image || null,
      tags: tags || [],
      status,
      slug,
      author_id: author_id || user.id,
      author_name: author_name || user.name,
      author_avatar: user.avatar || null,
      created_at: new Date(),
      updated_at: new Date(),
      published_at: status === 'published' ? new Date() : null,
      views: 0,
      likes: 0,
      comments: 0,
      meta_description: '',
      reading_time: 0,
    };

    const result = await postsCollection.insertOne(newPost);

    return NextResponse.json({
      success: true,
      postId: result.insertedId,
      message: 'Post created successfully'
    });

  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}