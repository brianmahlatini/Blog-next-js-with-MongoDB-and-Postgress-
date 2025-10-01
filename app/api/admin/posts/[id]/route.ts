import { NextRequest, NextResponse } from 'next/server';
import { mongoDB } from '@/lib/db/mongodb';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { headers } from 'next/headers';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);

    if (!user || (user.role !== 'admin' && user.role !== 'author')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const post = await mongoDB.getPostById(params.id);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // If user is author, ensure they can only view their own posts
    if (user.role === 'author' && post.author_id !== user.id) {
      return NextResponse.json({ error: 'Unauthorized to view this post' }, { status: 403 });
    }

    // Serialize the post to avoid ObjectId issues
    const serializedPost = {
      ...post,
      _id: post._id?.toString(),
      created_at: post.created_at.toISOString(),
      updated_at: post.updated_at.toISOString(),
      published_at: post.published_at?.toISOString(),
    };

    return NextResponse.json(serializedPost);
  } catch (error) {
    console.error('Error fetching post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);

    if (!user || (user.role !== 'admin' && user.role !== 'author')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const postId = params.id;
    const updates = await request.json();

    // If user is author, ensure they can only update their own posts
    if (user.role === 'author') {
      const existingPost = await mongoDB.getPostById(postId);
      if (!existingPost || existingPost.author_id !== user.id) {
        return NextResponse.json({ error: 'Unauthorized to edit this post' }, { status: 403 });
      }
    }

    const updatedPost = await mongoDB.updatePost(postId, updates);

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

    // Serialize the updated post
    const serializedPost = {
      ...updatedPost,
      _id: updatedPost._id?.toString(),
      created_at: updatedPost.created_at.toISOString(),
      updated_at: updatedPost.updated_at.toISOString(),
      published_at: updatedPost.published_at?.toISOString(),
    };

    return NextResponse.json({ success: true, post: serializedPost });
  } catch (error) {
    console.error('Error updating post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);

    if (!user || (user.role !== 'admin' && user.role !== 'author')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const postId = params.id;

    // If user is author, ensure they can only delete their own posts
    if (user.role === 'author') {
      const existingPost = await mongoDB.getPostById(postId);
      if (!existingPost || existingPost.author_id !== user.id) {
        return NextResponse.json({ error: 'Unauthorized to delete this post' }, { status: 403 });
      }
    }

    await mongoDB.deletePost(postId);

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

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}