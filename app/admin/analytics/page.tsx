import { Suspense } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { AnalyticsDashboard } from '@/components/admin/AnalyticsDashboard';

export default async function AnalyticsPage() {
  // Note: Authentication is now handled by middleware
  // If we reach this point, user is authenticated and authorized as admin
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Track your blog performance and user engagement
          </p>
        </div>

        <Suspense fallback={<div>Loading analytics...</div>}>
          <AnalyticsDashboard />
        </Suspense>
      </div>
    </AdminLayout>
  );
}