import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PostCard } from '@/components/blog/PostCard';
import { getCurrentUser } from '@/lib/auth';
import { BlogPost } from '@/lib/db/mongodb';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SearchPageProps {
  searchParams: {
    q?: string;
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const user = await getCurrentUser();
  const { q } = searchParams;

  let posts: BlogPost[] = [];
  let searchResults = null;

  if (q && q.trim()) {
    try {
      // Search posts using API route
      const response = await fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3003'}/api/posts/search?q=${encodeURIComponent(q.trim())}`, {
        next: { revalidate: 60 } // Cache for 1 minute
      });

      if (response.ok) {
        const data = await response.json();
        posts = data.posts || [];
      } else {
        posts = [];
      }
    } catch (error) {
      console.warn('Search error:', error);
      posts = [];
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Search Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/posts">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Posts
                </Link>
              </Button>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <Search className="h-6 w-6 text-primary" />
              <h1 className="text-3xl font-bold">Search Results</h1>
            </div>

            {q && (
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="px-3 py-1">
                  Search: "{q}"
                </Badge>
                <Link
                  href="/search"
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  Clear search
                </Link>
              </div>
            )}
          </div>

          {/* Search Form */}
          <div className="mb-8">
            <form action="/search" method="GET" className="max-w-2xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  name="q"
                  defaultValue={q || ''}
                  placeholder="Search posts by title, content, tags, or author..."
                  className="w-full pl-10 pr-4 py-3 border border-input rounded-lg bg-background focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
                <Button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2"
                  size="sm"
                >
                  Search
                </Button>
              </div>
            </form>
          </div>

          {/* Search Results */}
          {q && q.trim() ? (
            posts.length > 0 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-muted-foreground">
                    Found {posts.length} post{posts.length !== 1 ? 's' : ''} matching "{q}"
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {posts.map((post) => (
                    <PostCard key={post._id?.toString()} post={post} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-muted-foreground mb-4">
                  No posts match your search for "{q}". Try different keywords or check your spelling.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                  <Button variant="outline" asChild>
                    <Link href="/posts">View All Posts</Link>
                  </Button>
                  <Button variant="outline" asChild>
                    <Link href="/search">New Search</Link>
                  </Button>
                </div>
              </div>
            )
          ) : (
            <div className="text-center py-12">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Start your search</h3>
              <p className="text-muted-foreground">
                Enter keywords to search through our blog posts by title, content, tags, or author.
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}