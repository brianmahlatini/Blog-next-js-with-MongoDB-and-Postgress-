import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { ObjectId } from 'mongodb';

interface CommentResponse {
  _id: string;
  content: string;
  userName: string;
  userAvatar?: string;
  createdAt: Date;
  parentId?: string;
  replies: CommentResponse[];
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');

    if (!postId) {
      return NextResponse.json({ error: 'Post ID is required' }, { status: 400 });
    }

    // Validate ObjectId format
    if (!ObjectId.isValid(postId)) {
      return NextResponse.json({ error: 'Invalid post ID format' }, { status: 400 });
    }

    const db = await mongoDB.getDb();

    // Use aggregation pipeline for efficient nested comment fetching
    const comments = await db.collection('comments')
      .aggregate([
        {
          $match: {
            postId: new ObjectId(postId),
            status: 'approved'
          }
        },
        {
          $sort: { createdAt: 1 }
        },
        {
          $group: {
            _id: {
              $cond: {
                if: { $eq: ['$parentId', null] },
                then: '$_id',
                else: '$parentId'
              }
            },
            comments: { $push: '$$ROOT' }
          }
        },
        {
          $sort: { 'comments.0.createdAt': 1 }
        }
      ])
      .toArray();

    // Transform the aggregation result into nested structure
    const topLevelComments: CommentResponse[] = comments
      .filter(group => group._id && group._id.constructor === ObjectId && group.comments && group.comments.length > 0) // Only top-level comments with valid data
      .map(group => {
        const mainComment = group.comments[0];
        const replies = group.comments.slice(1);

        // Ensure mainComment has required properties
        if (!mainComment || !mainComment._id) {
          console.warn('Invalid comment data:', mainComment);
          return null;
        }

        return {
          _id: mainComment._id.toString(),
          content: mainComment.content || '',
          userName: mainComment.userName || 'Anonymous',
          userAvatar: mainComment.userAvatar,
          createdAt: mainComment.createdAt || new Date(),
          parentId: mainComment.parentId?.toString(),
          replies: replies.filter((reply: any) => reply && reply._id).map((reply: any) => ({
            _id: reply._id.toString(),
            content: reply.content || '',
            userName: reply.userName || 'Anonymous',
            userAvatar: reply.userAvatar,
            createdAt: reply.createdAt || new Date(),
            parentId: reply.parentId?.toString(),
            replies: []
          }))
        };
      })
      .filter(comment => comment !== null) as CommentResponse[];

    return NextResponse.json({
      success: true,
      comments: topLevelComments
    });

  } catch (error) {
    console.error('Error fetching comments:', error);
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

    const body = await request.json();
    const { postId, content, parentId } = body;

    if (!postId || !content) {
      return NextResponse.json({ error: 'Post ID and content are required' }, { status: 400 });
    }

    // Validate ObjectId formats
    if (!ObjectId.isValid(postId)) {
      return NextResponse.json({ error: 'Invalid post ID format' }, { status: 400 });
    }

    if (parentId && !ObjectId.isValid(parentId)) {
      return NextResponse.json({ error: 'Invalid parent ID format' }, { status: 400 });
    }

    const db = await mongoDB.getDb();
    const commentsCollection = db.collection('comments');

    // Check if post exists
    const postsCollection = db.collection('posts');
    const post = await postsCollection.findOne({ _id: new ObjectId(postId) });
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Create new comment or reply
    const newComment = {
      postId: new ObjectId(postId),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar || null,
      content: content.trim(), // Trim whitespace
      parentId: parentId ? new ObjectId(parentId) : undefined,
      status: 'approved', // Auto-approve for now, could be 'pending' for moderation
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await commentsCollection.insertOne(newComment);

    // Update post comments count in a single operation
    await postsCollection.updateOne(
      { _id: new ObjectId(postId) },
      { $inc: { comments: 1 }, $set: { updatedAt: new Date() } }
    );

    return NextResponse.json({
      success: true,
      comment: {
        _id: result.insertedId.toString(),
        content: newComment.content,
        userName: newComment.userName,
        userAvatar: newComment.userAvatar,
        createdAt: newComment.createdAt,
      }
    });

  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}