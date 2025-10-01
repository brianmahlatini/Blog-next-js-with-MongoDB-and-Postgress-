import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { AuthorLayout } from '@/components/author/AuthorLayout';
import { PostEditor } from '@/components/author/PostEditor';

interface EditPostPageProps {
  params: {
    id: string;
  };
}

export default async function EditPost({ params }: EditPostPageProps) {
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

  // Ensure author can only edit their own posts
  if (post.author_id !== user.id) {
    redirect('/author/posts');
  }

  return (
    <AuthorLayout>
      <PostEditor user={user} post={post} />
    </AuthorLayout>
  );
}