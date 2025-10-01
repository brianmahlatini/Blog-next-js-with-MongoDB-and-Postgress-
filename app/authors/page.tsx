import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getCurrentUser } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import Link from 'next/link';
import { Calendar, MapPin, BookOpen, Users, Mail } from 'lucide-react';

export default async function AuthorsPage() {
  const user = await getCurrentUser();

  // Get all posts to extract author information
  const postsRaw = await mongoDB.getAllPublishedPosts();
  const posts = postsRaw.map(post => ({
    ...post,
    _id: post._id?.toString(),
    created_at: post.created_at,
    updated_at: post.updated_at,
    published_at: post.published_at,
  }));

  // Extract unique authors from posts
  const authorsMap = new Map();

  posts.forEach(post => {
    if (!authorsMap.has(post.author_id)) {
      authorsMap.set(post.author_id, {
        id: post.author_id,
        name: post.author_name,
        email: `${post.author_name.toLowerCase().replace(' ', '.')}@blogplatform.com`,
        postCount: 0,
        totalViews: 0,
        totalLikes: 0,
        bio: getAuthorBio(post.author_name),
        location: getAuthorLocation(post.author_name),
        joinedDate: getAuthorJoinedDate(post.author_id),
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.author_name}`,
        specializations: post.tags?.slice(0, 3) || []
      });
    }

    const author = authorsMap.get(post.author_id);
    author.postCount++;
    author.totalViews += post.views || 0;
    author.totalLikes += post.likes || 0;
  });

  const authors = Array.from(authorsMap.values());

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Meet Our{' '}
              <span className="text-primary bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                Authors
              </span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Discover the talented writers, developers, and thought leaders who make our community special.
              Each brings unique perspectives and expertise to help you learn and grow.
            </p>
            <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>{authors.length} Expert Authors</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span>{posts.length} Published Articles</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Authors Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {authors.map((author) => (
              <Card key={author.id} className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <Avatar className="w-16 h-16">
                      <AvatarImage src={author.avatar} alt={author.name} />
                      <AvatarFallback className="text-lg font-bold bg-primary text-primary-foreground">
                        {author.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors">
                        {author.name}
                      </h3>

                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="h-3 w-3" />
                        <span>{author.location}</span>
                      </div>

                      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                        {author.bio}
                      </p>

                      {/* Specializations */}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {author.specializations.map((tag: string) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-4 text-center text-sm">
                        <div>
                          <div className="font-semibold text-primary">{author.postCount}</div>
                          <div className="text-muted-foreground">Posts</div>
                        </div>
                        <div>
                          <div className="font-semibold text-primary">{author.totalLikes}</div>
                          <div className="text-muted-foreground">Likes</div>
                        </div>
                        <div>
                          <div className="font-semibold text-primary">{author.totalViews}</div>
                          <div className="text-muted-foreground">Views</div>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>Joined {author.joinedDate}</span>
                          </div>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/posts?author=${author.id}`}>
                              View Posts
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Want to Become an Author?</h2>
            <p className="text-muted-foreground mb-8">
              Join our community of writers and share your knowledge with thousands of readers.
              Start your writing journey today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {!user && (
                <>
                  <Button size="lg" asChild>
                    <Link href="/register">Start Writing</Link>
                  </Button>
                  <Button variant="outline" size="lg" asChild>
                    <Link href="/login">Sign In</Link>
                  </Button>
                </>
              )}
              {user && (
                <Button size="lg" asChild>
                  <Link href="/author/posts/new">Write New Post</Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

// Helper functions for author data
function getAuthorBio(authorName: string): string {
  const bios: Record<string, string> = {
    'Admin User': 'Experienced full-stack developer and technical writer with expertise in modern web technologies, cloud architecture, and scalable application development.',
    'Jane Smith': 'Frontend architect and CSS expert specializing in modern layout techniques, responsive design, and user experience optimization.',
  };

  return bios[authorName] || 'Experienced developer and technical writer sharing insights on modern web development practices and technologies.';
}

function getAuthorLocation(authorName: string): string {
  const locations: Record<string, string> = {
    'Admin User': 'San Francisco, CA',
    'Jane Smith': 'New York, NY',
  };

  return locations[authorName] || 'Remote';
}

function getAuthorJoinedDate(authorId: number): string {
  const baseDate = new Date('2024-01-01');
  const daysToAdd = authorId * 30; // Spread authors over time
  const joinedDate = new Date(baseDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000);

  return joinedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long'
  });
}