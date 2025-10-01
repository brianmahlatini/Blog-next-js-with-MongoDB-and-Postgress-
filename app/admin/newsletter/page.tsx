import { Suspense } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { NewsletterManagement } from '@/components/admin/NewsletterManagement';

export default function NewsletterPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Newsletter Management</h1>
          <p className="text-muted-foreground">
            Manage newsletter subscribers and view subscription analytics
          </p>
        </div>

        <Suspense fallback={<div>Loading newsletter subscribers...</div>}>
          <NewsletterManagement />
        </Suspense>
      </div>
    </AdminLayout>
  );
}