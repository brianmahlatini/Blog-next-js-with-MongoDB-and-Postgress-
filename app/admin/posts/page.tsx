import { AdminLayout } from '@/components/admin/AdminLayout';
import { PostsManagement } from '@/components/admin/PostsManagement';

export default async function AdminPosts() {
  // Note: Authentication is now handled by middleware
  // If we reach this point, user is authenticated and authorized (admin or author)

  return (
    <AdminLayout>
      <PostsManagement />
    </AdminLayout>
  );
}