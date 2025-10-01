import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { PostCard } from '@/components/blog/PostCard';
import { getCurrentUser } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface PostsPageProps {
  searchParams: {
    tag?: string;
    author?: string;
  };
}

// ISR for posts page
export const revalidate = 300; // Revalidate every 5 minutes

// Generate static params for popular tag combinations
export async function generateStaticParams() {
  try {
    // Wait for MongoDB initialization
    await mongoDB.getDb();

    const allPostsRaw = await mongoDB.getAllPublishedPosts();
    const allPosts = allPostsRaw.map(post => ({
      ...post,
      _id: post._id?.toString(),
      created_at: post.created_at,
      updated_at: post.updated_at,
      published_at: post.published_at,
    }));
    const allTags = Array.from(new Set(allPosts.flatMap(post => post.tags)));

    return [
      // Generate main posts page
      {},
      // Generate popular tag pages (top 10 tags)
      ...allTags.slice(0, 10).map((tag) => ({ tag })),
    ];
  } catch (error) {
    console.error('Error generating static params for posts:', error);
    return [{}]; // Fallback to main posts page
  }
}

export default async function PostsPage({ searchParams }: PostsPageProps) {
  console.log('🚀 PostsPage: Loading posts page with search params:', searchParams);
  const user = await getCurrentUser();
  const { tag, author } = searchParams;

  let posts;
  if (tag) {
    console.log('🔍 PostsPage: Fetching posts by tag:', tag);
    posts = await mongoDB.getPostsByTag(tag);
  } else if (author) {
    console.log('👤 PostsPage: Fetching posts by author:', author);
    posts = await mongoDB.getPostsByAuthor(parseInt(author));
  } else {
    console.log('📄 PostsPage: Fetching all published posts');
    posts = await mongoDB.getAllPublishedPosts();
  }

  console.log('📊 PostsPage: Found', posts.length, 'posts');

  // Log featured images for debugging
  posts.forEach((post, index) => {
    console.log(`🖼️ Post ${index + 1}: "${post.title}" - Featured Image:`, post.featured_image || 'No image');
  });

  // Serialize posts to avoid ObjectId issues with client components
  posts = posts.map(post => ({
    ...post,
    _id: post._id?.toString(),
    created_at: post.created_at,
    updated_at: post.updated_at,
    published_at: post.published_at,
  }));

  // Get all unique tags for the sidebar
  const allPostsRaw = await mongoDB.getAllPublishedPosts();
  const allPosts = allPostsRaw.map(post => ({
    ...post,
    _id: post._id?.toString(),
    created_at: post.created_at,
    updated_at: post.updated_at,
    published_at: post.published_at,
  }));
  const allTags = Array.from(new Set(allPosts.flatMap(post => post.tags)));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full lg:w-64 space-y-6">
            <div className="bg-card p-6 rounded-lg border">
              <h3 className="font-semibold mb-4">Categories</h3>
              <div className="space-y-2">
                <Link 
                  href="/posts" 
                  className={`block text-sm hover:text-primary ${!tag ? 'text-primary font-medium' : 'text-muted-foreground'}`}
                >
                  All Posts ({allPosts.length})
                </Link>
                {allTags.map((tagName) => {
                  const tagCount = allPosts.filter(post => post.tags.includes(tagName)).length;
                  return (
                    <Link 
                      key={tagName}
                      href={`/posts?tag=${encodeURIComponent(tagName)}`}
                      className={`block text-sm hover:text-primary ${
                        tag === tagName ? 'text-primary font-medium' : 'text-muted-foreground'
                      }`}
                    >
                      {tagName} ({tagCount})
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-4">
                {tag ? `Posts tagged with "${tag}"` : author ? `Posts by Author` : 'All Posts'}
              </h1>
              {(tag || author) && (
                <div className="flex items-center gap-2">
                  {tag && <Badge variant="secondary">{tag}</Badge>}
                  {author && <Badge variant="secondary">Author ID: {author}</Badge>}
                  <Link
                    href="/posts"
                    className="text-sm text-muted-foreground hover:text-primary"
                  >
                    Clear filter
                  </Link>
                </div>
              )}
            </div>

            {posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {posts.map((post) => (
                  <PostCard key={post._id?.toString()} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  {tag ? `No posts found with the tag "${tag}".` : 'No posts found.'}
                </p>
                {tag && (
                  <Link href="/posts" className="text-primary hover:underline">
                    View all posts
                  </Link>
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}