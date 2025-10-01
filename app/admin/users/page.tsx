import { Suspense } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { UsersManagement } from '@/components/admin/UsersManagement';

export default async function UsersPage() {
  // Note: Authentication is now handled by middleware
  // If we reach this point, user is authenticated and authorized as admin
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage user accounts, roles, and permissions
          </p>
        </div>

        <Suspense fallback={<div>Loading users...</div>}>
          <UsersManagement />
        </Suspense>
      </div>
    </AdminLayout>
  );
}