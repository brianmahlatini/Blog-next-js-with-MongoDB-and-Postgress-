import { Suspense } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { RolesManagement } from '@/components/admin/RolesManagement';

export default async function RolesPage() {
  // Note: Authentication is now handled by middleware
  // If we reach this point, user is authenticated and authorized as admin
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Roles & Permissions</h1>
          <p className="text-muted-foreground">
            Manage user roles and permissions for your blog platform
          </p>
        </div>

        <Suspense fallback={<div>Loading roles and permissions...</div>}>
          <RolesManagement />
        </Suspense>
      </div>
    </AdminLayout>
  );
}