'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  LayoutDashboard,
  FileText,
  Users,
  Settings,
  Menu,
  LogOut,
  User,
  BookOpen,
  BarChart3,
  Shield,
  Mail
} from 'lucide-react';
import { AuthUser } from '@/lib/auth';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const adminNavItems = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard,
    roles: ['admin', 'author']
  },
  {
    title: 'Posts',
    href: '/admin/posts',
    icon: FileText,
    roles: ['admin', 'author']
  },
  {
    title: 'Users',
    href: '/admin/users',
    icon: Users,
    roles: ['admin']
  },
  {
    title: 'Roles & Permissions',
    href: '/admin/roles',
    icon: Shield,
    roles: ['admin']
  },
  {
    title: 'Analytics',
    href: '/admin/analytics',
    icon: BarChart3,
    roles: ['admin', 'author']
  },
  {
    title: 'Newsletter',
    href: '/admin/newsletter',
    icon: Mail,
    roles: ['admin']
  },
  {
    title: 'Settings',
    href: '/admin/settings',
    icon: Settings,
    roles: ['admin']
  }
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/me', {
          cache: 'no-store' // Prevent caching for auth checks
        });
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        } else if (response.status === 401) {
          // 401 is expected when not authenticated
          router.push('/login');
        } else {
          console.warn('Auth check failed with status:', response.status);
          router.push('/login');
        }
      } catch (error) {
        console.warn('Auth check network error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const filteredNavItems = user ? adminNavItems.filter(item =>
    item.roles.includes(user.role)
  ) : [];

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <BookOpen className="h-6 w-6" />
          <span>Blog Admin</span>
        </Link>
      </div>
      <ScrollArea className="flex-1">
        <div className="grid items-start px-2 text-sm font-medium lg:px-4">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                  isActive && "bg-muted text-primary"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="h-4 w-4" />
                {item.title}
              </Link>
            );
          })}
        </div>
      </ScrollArea>
      <div className="mt-auto p-4">
        <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
            {user?.name?.charAt(0).toUpperCase() || 'A'}
          </div>
          <div className="flex-1 text-sm">
            <p className="font-medium">{user?.name || 'Admin User'}</p>
            <p className="text-muted-foreground capitalize">{user?.role || 'admin'}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const handleLogout = async () => {
    if (logoutLoading) return; // Prevent double-clicking

    setLogoutLoading(true);
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Always clear local state and redirect, regardless of API response
      setUser(null);

      // Add a small delay to show loading spinner
      await new Promise(resolve => setTimeout(resolve, 500));

      if (response.ok) {
        // Successful logout - redirect to login
        router.push('/login');
      } else {
        console.error('Logout API error:', response.statusText);
        // API error but still redirect to login
        router.push('/login');
      }
    } catch (error) {
      console.error('Logout network error:', error);
      // Network error but still clear state and redirect
      setUser(null);
      // Add delay even on error
      await new Promise(resolve => setTimeout(resolve, 500));
      router.push('/login');
    } finally {
      setLogoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Desktop Sidebar */}
      <div className="hidden border-r bg-muted/40 md:block">
        <SidebarContent />
      </div>

      <div className="flex flex-col">
        {/* Mobile Header */}
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6 md:hidden">
          <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col p-0">
              <SidebarContent />
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            <h1 className="text-lg font-semibold md:text-2xl">Blog Admin</h1>
          </div>
          <Button variant="outline" size="icon" onClick={handleLogout} disabled={logoutLoading}>
            {logoutLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            ) : (
              <LogOut className="h-4 w-4" />
            )}
          </Button>
        </header>

        {/* Main Content */}
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}