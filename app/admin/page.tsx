import { AdminLayout } from '@/components/admin/AdminLayout';
import { DashboardOverview } from '@/components/admin/DashboardOverview';
import { mongoDB } from '@/lib/db/mongodb';
import { postgresDB } from '@/lib/db/postgres';
import { cookies } from 'next/headers';

export default async function AdminDashboard() {
  // Note: Authentication is now handled by middleware
  // If we reach this point, user is authenticated and authorized as admin

  // Get user info from session validation (middleware already validated this)
  const cookieStore = cookies();
  const token = cookieStore.get('auth-token')?.value;

  let user = null;
  if (token) {
    try {
      const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/validate-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      });

      if (response.ok) {
        const sessionData = await response.json();
        user = sessionData.user;
      }
    } catch (error) {
      console.error('Failed to get user from session:', error);
    }
  }

  // Fetch data server-side to avoid client-side MongoDB issues
  const posts = await mongoDB.getAllPostsForAdmin();
  const users = await postgresDB.getAllUsers();
  const topTags = await mongoDB.getAllTags();

  // Serialize data for client component
  const serializedPosts = posts.map(post => ({
    ...post,
    _id: post._id?.toString(),
    created_at: post.created_at ? new Date(post.created_at).toISOString() : new Date().toISOString(),
    updated_at: post.updated_at ? new Date(post.updated_at).toISOString() : new Date().toISOString(),
    published_at: post.published_at ? new Date(post.published_at).toISOString() : null,
  }));

  return (
    <AdminLayout>
      <DashboardOverview
        user={user}
        posts={serializedPosts}
        users={users}
        topTags={topTags}
      />
    </AdminLayout>
  );
}