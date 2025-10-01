'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, User, MessageCircle } from 'lucide-react';
import Link from 'next/link';

interface Comment {
  _id: string;
  content: string;
  userName: string;
  userAvatar?: string;
  createdAt: string;
  parentId?: string;
  replies?: Comment[];
}

interface CommentsSectionProps {
  postId: string;
  initialCommentsCount: number;
  currentUser: any;
}

export default function CommentsSection({ postId, initialCommentsCount, currentUser }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [commentsCount, setCommentsCount] = useState(initialCommentsCount);

  // Fetch comments on component mount
  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/comments?postId=${postId}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data.comments || []);
        setCommentsCount(data.comments?.length || 0);
      }
    } catch (error) {
      console.warn('Error fetching comments:', error);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    const content = replyingTo ? replyContent : newComment;
    if (!content.trim()) return;
    if (!currentUser) {
      alert('Please log in to post a comment');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/posts/comments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId,
          content: content.trim(),
          parentId: replyingTo || undefined,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (replyingTo) {
          // Add reply to the specific comment
          setComments(prev => prev.map(comment => {
            if (comment._id === replyingTo) {
              return {
                ...comment,
                replies: [data.comment, ...(comment.replies || [])]
              };
            }
            return comment;
          }));
          setReplyingTo(null);
          setReplyContent('');
        } else {
          // Add new top-level comment
          setComments(prev => [data.comment, ...prev]);
          setNewComment('');
        }
        setCommentsCount(prev => prev + 1);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to post comment');
      }
    } catch (error) {
      console.warn('Error posting comment:', error);
      alert('Failed to post comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReply = (commentId: string, userName: string) => {
    if (!currentUser) {
      alert('Please log in to reply to comments');
      return;
    }
    setReplyingTo(commentId);
    setReplyContent(`@${userName} `);
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyContent('');
  };

  return (
    <div id="comments" className="mt-12">
      <h2 className="text-2xl font-bold mb-6">Comments ({commentsCount})</h2>

      {/* Add Comment Form */}
      <div className="mb-8">
        {currentUser ? (
          <div className="space-y-4">
            {/* Main comment form */}
            {!replyingTo && (
              <form onSubmit={handleSubmitComment}>
                <Textarea
                  placeholder="Write a comment..."
                  className="mb-4"
                  rows={4}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={isSubmitting}
                />
                <Button type="submit" disabled={isSubmitting || !newComment.trim()}>
                  <Send className="mr-2 h-4 w-4" />
                  {isSubmitting ? 'Posting...' : 'Post Comment'}
                </Button>
              </form>
            )}

            {/* Reply form */}
            {replyingTo && (
              <div className="p-4 bg-muted/30 rounded-lg border-l-4 border-primary/30">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium">Replying to a comment</h4>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={cancelReply}
                  >
                    Cancel
                  </Button>
                </div>
                <form onSubmit={handleSubmitComment}>
                  <Textarea
                    placeholder="Write your reply..."
                    className="mb-4"
                    rows={3}
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    disabled={isSubmitting}
                    autoFocus
                  />
                  <Button type="submit" size="sm" disabled={isSubmitting || !replyContent.trim()}>
                    <Send className="mr-2 h-4 w-4" />
                    {isSubmitting ? 'Posting...' : 'Post Reply'}
                  </Button>
                </form>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-4 p-4 bg-muted/50 rounded-lg border">
            <p className="text-muted-foreground mb-3">
              Please log in to post a comment.
            </p>
            <div className="flex gap-2">
              <Button asChild size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/register">Sign Up</Link>
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {comments.length === 0 ? (
          <div className="text-muted-foreground text-center py-8">
            No comments yet. Be the first to share your thoughts!
          </div>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div key={comment._id}>
                {/* Main Comment */}
                <div className="border-l-4 border-primary/20 pl-4 py-4 bg-muted/20 rounded-r-lg">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {comment.userAvatar ? (
                        <img
                          src={comment.userAvatar}
                          alt={comment.userName}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        comment.userName.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold text-sm">{comment.userName}</h4>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleReply(comment._id, comment.userName)}
                          className="text-xs"
                        >
                          <MessageCircle className="mr-1 h-3 w-3" />
                          Reply
                        </Button>
                      </div>
                      <p className="text-sm leading-relaxed">{comment.content}</p>
                    </div>
                  </div>
                </div>

                {/* Nested Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="ml-8 mt-3 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply._id} className="border-l-2 border-muted pl-4 py-3 bg-muted/10 rounded-r-md">
                        <div className="flex items-start space-x-3">
                          <div className="w-8 h-8 bg-primary/80 text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                            {reply.userAvatar ? (
                              <img
                                src={reply.userAvatar}
                                alt={reply.userName}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              reply.userName.charAt(0).toUpperCase()
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-semibold text-xs">{reply.userName}</h4>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(reply.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleReply(reply._id, reply.userName)}
                                className="text-xs"
                              >
                                <MessageCircle className="mr-1 h-3 w-3" />
                                Reply
                              </Button>
                            </div>
                            <p className="text-xs leading-relaxed">{reply.content}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}