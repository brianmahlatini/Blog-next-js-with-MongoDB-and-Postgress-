import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProfileForm } from '@/components/ProfileForm';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';

export default async function ProfilePage() {
  // Get headers to pass to auth function
  const headersList = headers();
  const user = await getCurrentUserFromHeaders({ headers: headersList } as any);

  if (!user) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
            <p className="text-muted-foreground">
              Manage your account information and preferences
            </p>
          </div>

          <ProfileForm user={user} />
        </div>
      </div>

      <Footer />
    </div>
  );
}