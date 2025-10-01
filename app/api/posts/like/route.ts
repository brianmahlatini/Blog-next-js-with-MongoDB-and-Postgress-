import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { ObjectId } from 'mongodb';

export async function POST(request: NextRequest) {
  try {
    // Get user info from headers (middleware already validated)
    const headersList = headers();
    const user = await getCurrentUserFromHeaders({ headers: headersList } as any);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { postId } = body;

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    const db = await mongoDB.getDb();
    const postsCollection = db.collection('posts');

    // Check if post exists
    const post = await postsCollection.findOne({ _id: new ObjectId(postId) });
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Check if user already liked this post
    const likesCollection = db.collection('likes');
    const existingLike = await likesCollection.findOne({
      postId: new ObjectId(postId),
      userId: user.id
    });

    let liked = false;
    let likesCount = post.likes || 0;

    if (existingLike) {
      // Unlike the post
      await likesCollection.deleteOne({ _id: existingLike._id });
      likesCount = Math.max(0, likesCount - 1);
      liked = false;
    } else {
      // Like the post
      await likesCollection.insertOne({
        postId: new ObjectId(postId),
        userId: user.id,
        userName: user.name,
        createdAt: new Date()
      });
      likesCount += 1;
      liked = true;
    }

    // Update post likes count
    await postsCollection.updateOne(
      { _id: new ObjectId(postId) },
      { $set: { likes: likesCount, updatedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      liked,
      likesCount
    });

  } catch (error) {
    console.error('Error handling like:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}