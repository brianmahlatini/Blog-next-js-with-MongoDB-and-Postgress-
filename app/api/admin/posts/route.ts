import { NextRequest, NextResponse } from 'next/server';
import { mongoDB } from '@/lib/db/mongodb';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { headers } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    // Note: Authentication is now handled by middleware
    // If we reach this point, user is authenticated and authorized (admin or author)

    const posts = await mongoDB.getAllPostsForAdmin();

    // Serialize posts to avoid ObjectId issues with client components
    const serializedPosts = posts.map(post => ({
      ...post,
      _id: post._id?.toString(),
      created_at: post.created_at ? new Date(post.created_at).toISOString() : new Date().toISOString(),
      updated_at: post.updated_at ? new Date(post.updated_at).toISOString() : new Date().toISOString(),
      published_at: post.published_at ? new Date(post.published_at).toISOString() : null,
    }));

    return NextResponse.json(serializedPosts);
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

    if (!user || (user.role !== 'admin' && user.role !== 'author')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { title, content, excerpt, featuredImage, tags, status, slug } = body;

    // Validate required fields
    if (!title || !content || !excerpt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create the post
    const newPost = await mongoDB.createPost({
      title,
      content,
      excerpt,
      author_id: user.id,
      author_name: user.name,
      tags: tags || [],
      status: status || 'draft',
      featured_image: featuredImage || undefined,
      slug,
    });

    // Trigger revalidation of public pages
    try {
      await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3003'}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          secret: process.env.REVALIDATE_SECRET || 'development-secret',
          path: '/'
        }),
      });
    } catch (error) {
      console.error('Revalidation error:', error);
      // Don't fail the request if revalidation fails
    }

    // Serialize the new post to avoid ObjectId issues
    const serializedPost = {
      ...newPost,
      _id: newPost._id?.toString(),
      created_at: newPost.created_at.toISOString(),
      updated_at: newPost.updated_at.toISOString(),
      published_at: newPost.published_at?.toISOString(),
    };

    return NextResponse.json({
      success: true,
      post: serializedPost
    });
  } catch (error) {
    console.error('Error creating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);

    if (!user || (user.role !== 'admin' && user.role !== 'author')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const pathParts = url.pathname.split('/');
    const postId = pathParts[pathParts.length - 1];

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    const body = await request.json();
    const { title, content, excerpt, featuredImage, tags, status, slug } = body;

    // Validate required fields
    if (!title || !content || !excerpt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Update the post
    const updatedPost = await mongoDB.updatePost(postId, {
      title,
      content,
      excerpt,
      featured_image: featuredImage,
      tags: tags || [],
      status: status || 'draft',
      slug,
    });

    if (!updatedPost) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Trigger revalidation of public pages
    try {
      await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3003'}/api/revalidate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          secret: process.env.REVALIDATE_SECRET || 'development-secret',
          path: '/'
        }),
      });
    } catch (error) {
      console.error('Revalidation error:', error);
      // Don't fail the request if revalidation fails
    }

    // Serialize the updated post to avoid ObjectId issues
    const serializedPost = {
      ...updatedPost,
      _id: updatedPost._id?.toString(),
      created_at: updatedPost.created_at.toISOString(),
      updated_at: updatedPost.updated_at.toISOString(),
      published_at: updatedPost.published_at?.toISOString(),
    };

    return NextResponse.json({
      success: true,
      post: serializedPost
    });
  } catch (error) {
    console.error('Error updating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}