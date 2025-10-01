'use client';

import { useState, useEffect } from 'react';
import { AuthorLayout } from '@/components/author/AuthorLayout';
import { DashboardOverview } from '@/components/author/DashboardOverview';
import { AuthUser } from '@/lib/auth';
import { BlogPost } from '@/lib/db/mongodb';

interface DashboardData {
  stats: {
    totalPosts: number;
    publishedPosts: number;
    draftPosts: number;
    thisMonthPosts: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
  };
  recentPosts: BlogPost[];
}

export default function AuthorDashboard() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch dashboard statistics
        const response = await fetch('/api/author/dashboard');
        if (!response.ok) {
          throw new Error('Failed to fetch dashboard data');
        }

        const data = await response.json();
        if (data.success) {
          setDashboardData(data);
        } else {
          throw new Error(data.error || 'Failed to fetch dashboard data');
        }

        // Get user from localStorage or session
        const userData = localStorage.getItem('user');
        if (userData) {
          setUser(JSON.parse(userData));
        }

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <AuthorLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </AuthorLayout>
    );
  }

  if (error) {
    return (
      <AuthorLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      </AuthorLayout>
    );
  }

  if (!dashboardData) {
    return (
      <AuthorLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">No data available</p>
            <button
              onClick={() => window.location.reload()}
              className="text-primary hover:underline"
            >
              Refresh
            </button>
          </div>
        </div>
      </AuthorLayout>
    );
  }

  return (
    <AuthorLayout>
      <DashboardOverview
        user={user}
        totalPosts={dashboardData.stats.totalPosts}
        publishedPosts={dashboardData.stats.publishedPosts}
        draftPosts={dashboardData.stats.draftPosts}
        recentPosts={dashboardData.recentPosts}
        stats={{
          totalViews: dashboardData.stats.totalViews,
          totalLikes: dashboardData.stats.totalLikes,
          totalComments: dashboardData.stats.totalComments
        }}
      />
    </AuthorLayout>
  );
}