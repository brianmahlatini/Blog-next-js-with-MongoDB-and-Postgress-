import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AuthorLayout } from '@/components/author/AuthorLayout';
import { PostEditor } from '@/components/author/PostEditor';

export default async function NewPost() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login');
  }

  if (user.role !== 'author') {
    redirect('/login');
  }

  return (
    <AuthorLayout>
      <PostEditor user={user} />
    </AuthorLayout>
  );
}