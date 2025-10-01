import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { AuthorLayout } from '@/components/author/AuthorLayout';
import { PostsManagement } from '@/components/author/PostsManagement';

export default async function AuthorPosts() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'author') {
    redirect('/login');
  }

  const postsRaw = await mongoDB.getPostsByAuthor(user.id);
  const posts = postsRaw.map(post => ({
    ...post,
    _id: post._id?.toString(),
    created_at: post.created_at,
    updated_at: post.updated_at,
    published_at: post.published_at,
  }));

  return (
    <AuthorLayout>
      <PostsManagement posts={posts} user={user} />
    </AuthorLayout>
  );
}