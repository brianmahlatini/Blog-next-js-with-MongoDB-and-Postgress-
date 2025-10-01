
'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Eye,
  MessageSquare,
  Share2,
  Calendar,
  Globe,
  Smartphone,
  Monitor,
  Tablet
} from 'lucide-react';

interface AnalyticsData {
  overview: {
    totalViews: number;
    totalPosts: number;
    totalComments: number;
    totalShares: number;
    viewsChange: number;
    postsChange: number;
    commentsChange: number;
    sharesChange: number;
  };
  traffic: {
    daily: Array<{ date: string; views: number; visitors: number }>;
    sources: Array<{ source: string; views: number; percentage: number }>;
    devices: Array<{ device: string; views: number; percentage: number; icon: any }>;
    locations: Array<{ country: string; views: number; percentage: number }>;
  };
  posts: Array<{
    id: string;
    title: string;
    views: number;
    comments: number;
    shares: number;
    publishedAt: string;
    change: number;
  }>;
}

export function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock analytics data
    const mockData: AnalyticsData = {
      overview: {
        totalViews: 45231,
        totalPosts: 127,
        totalComments: 892,
        totalShares: 234,
        viewsChange: 12.5,
        postsChange: 8.2,
        commentsChange: -3.1,
        sharesChange: 15.7,
      },
      traffic: {
        daily: [
          { date: '2024-09-14', views: 1200, visitors: 890 },
          { date: '2024-09-15', views: 1350, visitors: 950 },
          { date: '2024-09-16', views: 1180, visitors: 820 },
          { date: '2024-09-17', views: 1420, visitors: 1020 },
          { date: '2024-09-18', views: 1650, visitors: 1180 },
          { date: '2024-09-19', views: 1580, visitors: 1120 },
          { date: '2024-09-20', views: 1890, visitors: 1350 },
        ],
        sources: [
          { source: 'Direct', views: 18092, percentage: 40 },
          { source: 'Google Search', views: 13569, percentage: 30 },
          { source: 'Social Media', views: 9046, percentage: 20 },
          { source: 'Other', views: 4523, percentage: 10 },
        ],
        devices: [
          { device: 'Desktop', views: 27138, percentage: 60, icon: Monitor },
          { device: 'Mobile', views: 13569, percentage: 30, icon: Smartphone },
          { device: 'Tablet', views: 4523, percentage: 10, icon: Tablet },
        ],
        locations: [
          { country: 'United States', views: 18092, percentage: 40 },
          { country: 'United Kingdom', views: 9046, percentage: 20 },
          { country: 'Canada', views: 6784, percentage: 15 },
          { country: 'Germany', views: 4523, percentage: 10 },
          { country: 'Others', views: 6784, percentage: 15 },
        ],
      },
      posts: [
        {
          id: '1',
          title: 'Getting Started with Next.js 14',
          views: 5420,
          comments: 45,
          shares: 23,
          publishedAt: '2024-09-15',
          change: 18.5,
        },
        {
          id: '2',
          title: 'Building Modern Web Applications',
          views: 3890,
          comments: 32,
          shares: 18,
          publishedAt: '2024-09-12',
          change: -5.2,
        },
        {
          id: '3',
          title: 'React Best Practices 2024',
          views: 3210,
          comments: 28,
          shares: 15,
          publishedAt: '2024-09-10',
          change: 12.8,
        },
        {
          id: '4',
          title: 'TypeScript Tips and Tricks',
          views: 2890,
          comments: 22,
          shares: 12,
          publishedAt: '2024-09-08',
          change: 8.3,
        },
        {
          id: '5',
          title: 'Database Design Patterns',
          views: 2150,
          comments: 18,
          shares: 9,
          publishedAt: '2024-09-05',
          change: -2.1,
        },
      ],
    };

    setData(mockData);
    setLoading(false);
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading analytics...</div>;
  }

  if (!data) {
    return <div>Error loading analytics data</div>;
  }

  const StatCard = ({
    title,
    value,
    change,
    icon: Icon,
    description
  }: {
    title: string;
    value: string | number;
    change: number;
    icon: any;
    description: string;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value.toLocaleString()}</div>
        <div className="flex items-center text-xs text-muted-foreground">
          {change > 0 ? (
            <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
          )}
          <span className={change > 0 ? 'text-green-500' : 'text-red-500'}>
            {Math.abs(change)}%
          </span>
          <span className="ml-1">from last month</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Views"
          value={data.overview.totalViews}
          change={data.overview.viewsChange}
          icon={Eye}
          description="Page views this month"
        />
        <StatCard
          title="Total Posts"
          value={data.overview.totalPosts}
          change={data.overview.postsChange}
          icon={Calendar}
          description="Published articles"
        />
        <StatCard
          title="Comments"
          value={data.overview.totalComments}
          change={data.overview.commentsChange}
          icon={MessageSquare}
          description="User interactions"
        />
        <StatCard
          title="Shares"
          value={data.overview.totalShares}
          change={data.overview.sharesChange}
          icon={Share2}
          description="Social media shares"
        />
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="traffic" className="space-y-4">
        <TabsList>
          <TabsTrigger value="traffic">Traffic</TabsTrigger>
          <TabsTrigger value="posts">Top Posts</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Traffic Sources</CardTitle>
                <CardDescription>Where your visitors come from</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.traffic.sources.map((source) => (
                  <div key={source.source} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{source.source}</span>
                      <span className="text-sm text-muted-foreground">
                        {source.views.toLocaleString()} ({source.percentage}%)
                      </span>
                    </div>
                    <Progress value={source.percentage} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Geographic Distribution</CardTitle>
                <CardDescription>Visitors by country</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {data.traffic.locations.map((location) => (
                  <div key={location.country} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{location.country}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">
                        {location.views.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {location.percentage}%
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="posts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Posts</CardTitle>
              <CardDescription>Your most popular content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.posts.map((post) => (
                  <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <h4 className="text-sm font-medium">{post.title}</h4>
                      <p className="text-xs text-muted-foreground">
                        Published {new Date(post.publishedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 text-sm">
                      <div className="text-center">
                        <div className="font-medium">{post.views.toLocaleString()}</div>
                        <div className="text-muted-foreground">Views</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{post.comments}</div>
                        <div className="text-muted-foreground">Comments</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{post.shares}</div>
                        <div className="text-muted-foreground">Shares</div>
                      </div>
                      <Badge variant={post.change > 0 ? 'default' : 'secondary'}>
                        {post.change > 0 ? '+' : ''}{post.change}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Device Breakdown</CardTitle>
              <CardDescription>How users access your content</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.traffic.devices.map((device) => {
                const Icon = device.icon;
                return (
                  <div key={device.device} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">{device.device}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{device.views.toLocaleString()}</div>
                      <div className="text-sm text-muted-foreground">{device.percentage}%</div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
