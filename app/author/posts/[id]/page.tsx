import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { AuthorLayout } from '@/components/author/AuthorLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { Calendar, Eye, Edit, ArrowLeft } from 'lucide-react';

interface AuthorPostViewProps {
  params: {
    id: string;
  };
}

export default async function AuthorPostView({ params }: AuthorPostViewProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'author') {
    redirect('/login');
  }

  const postRaw = await mongoDB.getPostById(params.id);
  const post = postRaw ? {
    ...postRaw,
    _id: postRaw._id?.toString(),
    created_at: postRaw.created_at,
    updated_at: postRaw.updated_at,
    published_at: postRaw.published_at,
  } : null;

  if (!post) {
    redirect('/author/posts');
  }

  // Check if the post belongs to the current author
  if (post.author_id !== user.id) {
    redirect('/author/posts');
  }

  return (
    <AuthorLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/author/posts">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Posts
            </Link>
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">View Post</h1>
            <p className="text-muted-foreground">
              Preview your post before publishing
            </p>
          </div>
          <Button asChild>
            <Link href={`/author/posts/${params.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Post
            </Link>
          </Button>
        </div>

        {/* Post Content */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <CardTitle className="text-2xl">{post.title}</CardTitle>
                <CardDescription className="text-base">
                  {post.excerpt}
                </CardDescription>
              </div>
              <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                {post.status}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(post.created_at).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {post.views || 0} views
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Featured Image */}
            {post.featured_image && (
              <div className="w-full">
                <img
                  src={post.featured_image}
                  alt={post.title}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>
            )}

            {/* Post Content */}
            <div className="prose prose-gray dark:prose-invert max-w-none">
              <div dangerouslySetInnerHTML={{ __html: post.content }} />
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag, index) => (
                    <Badge key={index} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AuthorLayout>
  );
}