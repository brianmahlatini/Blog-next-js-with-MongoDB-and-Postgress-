import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { mongoDB } from '@/lib/db/mongodb';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { ObjectId } from 'mongodb';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const postId = params.id;
    const updates = await request.json();

    // Connect to MongoDB
    const db = await mongoDB.getDb();
    const postsCollection = db.collection('posts');

    // Check if post exists and belongs to the author
    const existingPost = await postsCollection.findOne({
      _id: new ObjectId(postId),
      author_id: user.id
    });

    if (!existingPost) {
      return NextResponse.json({ error: 'Post not found or unauthorized' }, { status: 404 });
    }

    // Update the post
    const updatedData = {
      ...updates,
      updated_at: new Date(),
      published_at: updates.status === 'published' && existingPost.status !== 'published'
        ? new Date()
        : existingPost.published_at
    };

    const result = await postsCollection.updateOne(
      { _id: new ObjectId(postId) },
      { $set: updatedData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Get the updated post
    const updatedPost = await postsCollection.findOne({
      _id: new ObjectId(postId)
    });

    if (!updatedPost) {
      return NextResponse.json({ error: 'Failed to retrieve updated post' }, { status: 500 });
    }

    // Serialize the post
    const serializedPost = {
      ...updatedPost,
      _id: updatedPost._id.toString(),
      createdAt: updatedPost.created_at.toISOString(),
      updatedAt: updatedPost.updated_at.toISOString(),
      publishedAt: updatedPost.published_at?.toISOString(),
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
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has author role only
    if (user.role !== 'author') {
      return NextResponse.json({ error: 'Only authors can access author endpoints' }, { status: 403 });
    }

    const postId = params.id;

    // Connect to MongoDB
    const db = await mongoDB.getDb();
    const postsCollection = db.collection('posts');

    // Check if post exists and belongs to the author
    const existingPost = await postsCollection.findOne({
      _id: new ObjectId(postId),
      author_id: user.id
    });

    if (!existingPost) {
      return NextResponse.json({ error: 'Post not found or unauthorized' }, { status: 404 });
    }

    // Delete the post
    const result = await postsCollection.deleteOne({
      _id: new ObjectId(postId),
      author_id: user.id
    });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Error deleting post:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}