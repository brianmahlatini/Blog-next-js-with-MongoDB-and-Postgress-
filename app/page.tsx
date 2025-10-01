import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { InteractivePostCard } from '@/components/blog/InteractivePostCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getCurrentUserFromHeaders } from '@/lib/auth';
import { headers } from 'next/headers';
import Link from 'next/link';
import {
  ArrowRight,
  TrendingUp,
  Users,
  BookOpen,
  Star,
  Quote,
  Sparkles,
  Target,
  Globe,
  Award,
  MessageCircle,
  Eye,
  ThumbsUp,
  Calendar,
  User
} from 'lucide-react';
import { NewsletterForm } from '@/app/components/NewsletterForm';

// Static generation with ISR
export const revalidate = 300; // Revalidate every 5 minutes

async function getHomePageData() {
  try {
    const [postsRes, tagsRes] = await Promise.all([
      fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/posts/public?page=1&limit=6`, {
        next: { revalidate: 300 }
      }),
      fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/tags/public`, {
        next: { revalidate: 300 }
      })
    ]);

    const [postsData, tagsData] = await Promise.all([
      postsRes.json(),
      tagsRes.json()
    ]);

    return {
      posts: postsData.posts || [],
      tags: tagsData.tags || [],
      error: null
    };
  } catch (error) {
    console.warn('Error fetching home page data:', error);
    return {
      posts: [],
      tags: [],
      error: 'Failed to load content'
    };
  }
}

export default async function Home() {
  // Get headers to pass to auth function
  const headersList = headers();
  const user = await getCurrentUserFromHeaders({ headers: headersList } as any);
  const { posts, tags, error } = await getHomePageData();

  const featuredPost = posts[0] || null;
  const recentPosts = posts.slice(1, 7);

  // Get unique tags for categories section
  const topTags = tags.slice(0, 6);

  // Get dynamic statistics (using sample data since we're only showing 6 posts)
  const totalPosts = 1000; // This would come from a cached API call in production
  const uniqueAuthors = 50; // This would come from a cached API call in production
  const totalViews = 50000; // This would come from a cached API call in production
  const totalLikes = 2500; // This would come from a cached API call in production
  const totalComments = 1200; // This would come from a cached API call in production

  // Calculate engagement rate (likes + comments per post)
  const engagementRate = totalPosts > 0 ? Math.round(((totalLikes + totalComments) / totalPosts) * 10) : 0;
  const satisfactionRate = Math.min(95, 85 + engagementRate); // Base 85% + engagement bonus

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Enhanced Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
        <div className="absolute inset-0 bg-grid-pattern opacity-5" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-5xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Sparkles className="h-4 w-4" />
              Welcome to the Future of Blogging
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight leading-tight">
              Where{' '}
              <span className="text-primary bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                Ideas
              </span>{' '}
              Come to Life
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Join thousands of writers, thinkers, and creators sharing their knowledge,
              experiences, and perspectives in our vibrant community of storytellers.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" className="text-lg px-8 py-6" asChild>
                <Link href="/posts">
                  Explore Amazing Stories
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              {!user && (
                <Button variant="outline" size="lg" className="text-lg px-8 py-6" asChild>
                  <Link href="/register">
                    Start Writing Today
                  </Link>
                </Button>
              )}
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap justify-center items-center gap-8 pt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>10,000+ Active Readers</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span>1,000+ Quality Articles</span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4" />
                <span>Trusted by Experts</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Stats Section */}
      <section className="py-16 border-b bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center group">
              <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{totalPosts}+</h3>
              <p className="text-muted-foreground font-medium">Published Posts</p>
            </div>
            <div className="text-center group">
              <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{uniqueAuthors}+</h3>
              <p className="text-muted-foreground font-medium">Expert Authors</p>
            </div>
            <div className="text-center group">
              <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform">
                <Eye className="h-8 w-8" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{totalViews.toLocaleString()}+</h3>
              <p className="text-muted-foreground font-medium">Total Views</p>
            </div>
            <div className="text-center group">
              <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 text-primary mb-4 group-hover:scale-110 transition-transform">
                <ThumbsUp className="h-8 w-8" />
              </div>
              <h3 className="text-4xl font-bold mb-2">{satisfactionRate}%</h3>
              <p className="text-muted-foreground font-medium">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Post Section */}
      {featuredPost && (
        <section className="py-16 border-b">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-2 mb-6">
                <Badge variant="secondary" className="px-3 py-1">
                  <Star className="h-3 w-3 mr-1" />
                  Featured Post
                </Badge>
              </div>
              <InteractivePostCard post={featuredPost} featured />
            </div>
          </div>
        </section>
      )}

      {/* Categories Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Explore by Category</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Discover content that matters to you across various topics and interests
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {topTags.map((tag: string) => (
              <Link
                key={tag}
                href={`/posts?tag=${encodeURIComponent(tag)}`}
                className="group"
              >
                <Card className="p-6 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-0 bg-background/50 backdrop-blur">
                  <CardContent className="p-0">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                      <Target className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                      {tag}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {posts.filter((post: any) => post.tags?.includes(tag)).length} posts
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link href="/posts">View All Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Latest Posts Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-2">Latest Stories</h2>
              <p className="text-muted-foreground text-lg">
                Fresh perspectives and insights from our community
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/posts">View All Posts</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recentPosts.map((post: any) => (
              <InteractivePostCard key={post._id?.toString()} post={post} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Community Says</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Join thousands of satisfied writers and readers who call our platform home
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="p-6 bg-background/80 backdrop-blur">
              <CardContent className="p-0">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <Quote className="h-8 w-8 text-primary mb-4" />
                <p className="text-muted-foreground mb-4 italic">
                  "This platform has transformed how I share my ideas. The community is incredibly supportive and the interface is beautiful."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">Sarah Johnson</p>
                    <p className="text-sm text-muted-foreground">Tech Writer</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6 bg-background/80 backdrop-blur">
              <CardContent className="p-0">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <Quote className="h-8 w-8 text-primary mb-4" />
                <p className="text-muted-foreground mb-4 italic">
                  "I've discovered so many amazing writers here. The quality of content is consistently excellent."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">Michael Chen</p>
                    <p className="text-sm text-muted-foreground">Software Engineer</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-6 bg-background/80 backdrop-blur">
              <CardContent className="p-0">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <Quote className="h-8 w-8 text-primary mb-4" />
                <p className="text-muted-foreground mb-4 italic">
                  "The best blogging platform I've used. Clean, fast, and the community engagement is fantastic."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">Emily Rodriguez</p>
                    <p className="text-sm text-muted-foreground">Content Creator</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Enhanced Newsletter Section */}
      <section className="py-20 bg-gradient-to-r from-primary/10 via-primary/5 to-primary/10">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <MessageCircle className="h-4 w-4" />
              Stay in the Loop
            </div>

            <h2 className="text-4xl md:text-5xl font-bold">
              Never Miss a Great{' '}
              <span className="text-primary">Story</span>
            </h2>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get the best articles, insights, and stories delivered directly to your inbox.
              Join our growing community of readers who stay ahead of the curve.
            </p>

            <NewsletterForm />

            <p className="text-sm text-muted-foreground">
              No spam, unsubscribe at any time. We respect your privacy.
            </p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Why Choose Our Platform?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Globe className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Global Community</h3>
                <p className="text-muted-foreground">
                  Connect with writers and readers from around the world sharing diverse perspectives.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Award className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Quality Content</h3>
                <p className="text-muted-foreground">
                  Curated articles and stories that inform, inspire, and entertain our community.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Modern Experience</h3>
                <p className="text-muted-foreground">
                  Beautiful, fast, and intuitive platform designed for the modern reader and writer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}