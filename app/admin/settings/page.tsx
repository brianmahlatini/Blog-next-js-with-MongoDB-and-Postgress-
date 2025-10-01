import { Suspense } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { SettingsPanel } from '@/components/admin/SettingsPanel';

export default async function SettingsPage() {
  // Note: Authentication is now handled by middleware
  // If we reach this point, user is authenticated and authorized as admin
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">
            Manage your blog configuration and preferences
          </p>
        </div>

        <Suspense fallback={<div>Loading settings...</div>}>
          <SettingsPanel />
        </Suspense>
      </div>
    </AdminLayout>
  );
}