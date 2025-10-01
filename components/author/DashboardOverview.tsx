'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  Plus,
  Eye,
  Calendar,
  TrendingUp,
  ArrowRight,
  BarChart3,
  Activity
} from 'lucide-react';
import { AuthUser } from '@/lib/auth';
import { BlogPost } from '@/lib/db/mongodb';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts';

interface DashboardOverviewProps {
  user: AuthUser | null;
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  recentPosts: BlogPost[];
  stats?: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
  };
}

export function DashboardOverview({
  user,
  totalPosts,
  publishedPosts,
  draftPosts,
  recentPosts,
  stats
}: DashboardOverviewProps) {
  // Analytics data for author dashboard - using real data
  const authorStats = recentPosts.reduce((acc, post) => {
    const month = new Date(post.created_at).toLocaleDateString('en-US', { month: 'short' });
    const existing = acc.find(item => item.month === month);
    if (existing) {
      existing.posts += 1;
      existing.views += post.views || 0;
      existing.likes += post.likes || 0;
    } else {
      acc.push({
        month,
        posts: 1,
        views: post.views || 0,
        likes: post.likes || 0
      });
    }
    return acc;
  }, [] as { month: string; posts: number; views: number; likes: number }[])
  .sort((a, b) => new Date(`2024-${a.month}-01`).getTime() - new Date(`2024-${b.month}-01`).getTime())
  .slice(-6); // Last 6 months

  // Use the stats from props if available (from API), otherwise calculate from recentPosts
  const statsToUse = stats || {
    totalViews: recentPosts.reduce((sum, post) => sum + (post.views || 0), 0),
    totalLikes: recentPosts.reduce((sum, post) => sum + (post.likes || 0), 0),
    totalComments: recentPosts.reduce((sum, post) => sum + (post.comments || 0), 0),
  };

  const engagementData = [
    { name: 'Views', value: statsToUse.totalViews, color: '#8884d8' },
    { name: 'Likes', value: statsToUse.totalLikes, color: '#82ca9d' },
    { name: 'Comments', value: statsToUse.totalComments, color: '#ffc658' },
  ];

  const topTags = Array.from(new Set(recentPosts.flatMap(post => post.tags || [])));
  const tagStats = topTags.slice(0, 5).map((tag, index) => ({
    tag,
    posts: recentPosts.filter(post => post.tags?.includes(tag)).length,
    color: `hsl(${index * 60}, 70%, 50%)`
  }));
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {user?.name || 'Author'}!
          </h1>
          <p className="text-muted-foreground">
            Manage your blog posts and track your writing progress.
          </p>
        </div>
        <Button asChild>
          <Link href="/author/posts/new">
            <Plus className="mr-2 h-4 w-4" />
            New Post
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Posts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPosts}</div>
            <p className="text-xs text-muted-foreground">
              All your posts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Published</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publishedPosts}</div>
            <p className="text-xs text-muted-foreground">
              Live on the blog
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Drafts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftPosts}</div>
            <p className="text-xs text-muted-foreground">
              In progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {recentPosts.filter(post => {
                const postDate = new Date(post.created_at);
                const now = new Date();
                return postDate.getMonth() === now.getMonth() &&
                       postDate.getFullYear() === now.getFullYear();
              }).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Posts created
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Writing Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                posts: {
                  label: "Posts",
                  color: "hsl(var(--chart-1))",
                },
                views: {
                  label: "Views",
                  color: "hsl(var(--chart-2))",
                },
                likes: {
                  label: "Likes",
                  color: "hsl(var(--chart-3))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={authorStats}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area type="monotone" dataKey="posts" stackId="1" stroke="var(--color-posts)" fill="var(--color-posts)" />
                  <Area type="monotone" dataKey="views" stackId="1" stroke="var(--color-views)" fill="var(--color-views)" />
                  <Area type="monotone" dataKey="likes" stackId="1" stroke="var(--color-likes)" fill="var(--color-likes)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Engagement Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                views: {
                  label: "Views",
                  color: "hsl(var(--chart-1))",
                },
                likes: {
                  label: "Likes",
                  color: "hsl(var(--chart-2))",
                },
                comments: {
                  label: "Comments",
                  color: "hsl(var(--chart-3))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" fill="var(--color-views)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Posts</CardTitle>
              <CardDescription>
                Your latest blog posts and drafts
              </CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link href="/author/posts">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentPosts.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start writing your first blog post to see it here.
                </p>
                <Button asChild>
                  <Link href="/author/posts/new">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Post
                  </Link>
                </Button>
              </div>
            ) : (
              recentPosts.map((post) => (
                <div key={post._id?.toString()} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold">{post.title}</h4>
                      <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                        {post.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.created_at).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {post.views || 0} views
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/author/posts/${post._id?.toString()}/edit`}>
                        Edit
                      </Link>
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}