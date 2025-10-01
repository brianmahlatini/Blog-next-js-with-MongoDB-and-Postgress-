import { MongoClient, Db, Collection, ObjectId } from 'mongodb';

export interface BlogPost {
  _id?: ObjectId | string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  author_id: number;
  author_name: string;
  author_avatar?: string;
  tags: string[];
  status: 'draft' | 'published';
  featured_image?: string;
  published_at?: Date;
  created_at: Date;
  updated_at: Date;
  meta_description?: string;
  reading_time?: number;
  likes?: number;
  comments?: number;
  views?: number;
}

export interface Comment {
  _id?: ObjectId | string;
  post_id: ObjectId | string;
  user_id: number;
  user_name: string;
  user_avatar?: string;
  content: string;
  parent_id?: ObjectId | string; // For replies
  status: 'approved' | 'pending' | 'rejected';
  created_at: Date;
  updated_at: Date;
  replies?: Comment[]; // Nested replies
}

class MongoDB {
  private client: MongoClient;
  private db: Db | null = null;
  private connected: boolean = false;
  private initialized: boolean = false;
  private connectionPromise: Promise<void> | null = null;
  private connectionPool: Map<string, Db> = new Map();

  constructor() {
    const mongoUrl = process.env.MONGODB_URI || 'mongodb://localhost:27017';
    const dbName = process.env.MONGODB_DB || 'blogplatform';

    // Enhanced connection options for better performance and reliability
    this.client = new MongoClient(mongoUrl, {
      maxPoolSize: 20, // Maximum number of connections in the pool
      minPoolSize: 5,  // Minimum number of connections in the pool
      maxIdleTimeMS: 60000, // Close connections after 60 seconds of inactivity
      serverSelectionTimeoutMS: 30000, // Keep trying to send operations for 30 seconds
      socketTimeoutMS: 90000, // Close sockets after 90 seconds of inactivity
      connectTimeoutMS: 30000, // Connection timeout
      heartbeatFrequencyMS: 10000, // Send heartbeat every 10 seconds
      retryWrites: true, // Retry writes on failure
      retryReads: true, // Retry reads on failure
    });

    this.connect(dbName);
  }

  private async waitForInitialization(): Promise<void> {
    // If connection is already established, return immediately
    if (this.initialized && this.connected) {
      return;
    }

    // If connection is in progress, wait for it
    if (this.connectionPromise) {
      await this.connectionPromise;
      return;
    }

    // Start connection process
    this.connectionPromise = this.connect(process.env.MONGODB_DB || 'blogplatform');

    try {
      await this.connectionPromise;
    } finally {
      this.connectionPromise = null;
    }
  }

  private async connect(dbName: string) {
    let retryCount = 0;
    const maxRetries = 5;

    while (retryCount < maxRetries) {
      try {
        console.log(`🔄 Attempting MongoDB connection (attempt ${retryCount + 1}/${maxRetries})...`);

        await this.client.connect();
        this.db = this.client.db(dbName);
        this.connected = true;

        // Test the connection
        await this.db.admin().ping();
        console.log('✅ MongoDB connection test successful');

        // Create indexes
        await this.createIndexes();
        await this.seedInitialData();

        // Mark as initialized
        this.initialized = true;
        console.log('✅ MongoDB connected successfully');
        return; // Success, exit the retry loop

      } catch (error) {
        console.error(`❌ MongoDB connection error (attempt ${retryCount + 1}):`, error);
        this.connected = false;
        retryCount++;

        if (retryCount < maxRetries) {
          // Wait before retrying (exponential backoff)
          const waitTime = Math.min(1000 * Math.pow(2, retryCount), 10000);
          console.log(`⏳ Retrying in ${waitTime}ms...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }
      }
    }

    // If we get here, all retries failed
    console.error('❌ MongoDB connection failed after all retries');
    this.initialized = true; // Set to true to prevent infinite waiting
  }

  private async createIndexes() {
    if (!this.db) return;

    const postsCollection = this.db.collection<BlogPost>('posts');
    const commentsCollection = this.db.collection<Comment>('comments');

    // Posts indexes
    await postsCollection.createIndex({ slug: 1 }, { unique: true });
    await postsCollection.createIndex({ status: 1 });
    await postsCollection.createIndex({ author_id: 1 });
    await postsCollection.createIndex({ tags: 1 });
    await postsCollection.createIndex({ published_at: -1 });
    await postsCollection.createIndex({ created_at: -1 });

    // Text search index
    await postsCollection.createIndex({
      title: 'text',
      excerpt: 'text',
      content: 'text',
      tags: 'text'
    });

    // Comments indexes - optimized for performance
    await commentsCollection.createIndex({ post_id: 1, status: 1 }); // Compound index for better query performance
    await commentsCollection.createIndex({ user_id: 1 });
    await commentsCollection.createIndex({ status: 1 });
    await commentsCollection.createIndex({ created_at: -1 });
    await commentsCollection.createIndex({ parent_id: 1 }); // For nested replies
  }

  private async seedInitialData() {
    if (!this.db) return;

    const postsCollection = this.db.collection<BlogPost>('posts');
    const count = await postsCollection.countDocuments();

    if (count === 0) {
      const samplePosts: Omit<BlogPost, '_id'>[] = [
        {
          title: 'Getting Started with Next.js 14 and App Router',
          slug: 'getting-started-nextjs-14-app-router',
          content: `# Getting Started with Next.js 14 and App Router

Next.js 14 introduces powerful features that revolutionize how we build React applications. The App Router brings server components, improved performance, and better developer experience.

## Key Features

### Server Components
Server Components render on the server, reducing JavaScript bundle size and improving initial page load times.

\`\`\`tsx
// app/page.tsx
export default async function HomePage() {
  const posts = await fetchPosts();
  return (
    <div>
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
\`\`\`

### Streaming and Suspense
Built-in support for streaming responses and React Suspense for better loading states.

### Improved Routing
File-based routing with layouts, loading states, and error boundaries.

## Performance Benefits

Next.js 14 delivers exceptional performance with:
- Automatic code splitting
- Image optimization
- Built-in SEO support
- Edge runtime support

The App Router represents the future of React development with Next.js.`,
          excerpt: 'Explore the revolutionary features of Next.js 14 including App Router, Server Components, and streaming for modern React applications.',
          author_id: 2,
          author_name: 'Jane Smith',
          tags: ['Next.js', 'React', 'JavaScript', 'Web Development', 'App Router'],
          status: 'published',
          featured_image: 'https://images.pexels.com/photos/11035380/pexels-photo-11035380.jpeg?auto=compress&cs=tinysrgb&w=1200',
          published_at: new Date('2024-01-15T10:00:00Z'),
          created_at: new Date('2024-01-15T09:00:00Z'),
          updated_at: new Date('2024-01-15T10:00:00Z'),
          meta_description: 'Learn how to use Next.js 14 App Router, Server Components, and streaming for better React applications.',
          reading_time: 8,
        },
        {
          title: 'Modern CSS Grid and Flexbox Techniques for 2024',
          slug: 'modern-css-grid-flexbox-techniques-2024',
          content: `# Modern CSS Grid and Flexbox Techniques for 2024

CSS Grid and Flexbox have revolutionized how we approach layout in web development. This comprehensive guide covers advanced techniques and real-world applications.

## CSS Grid Mastery

### Implicit Grid and Auto-Placement
CSS Grid automatically places items when you don't specify exact positions.

\`\`\`css
.grid-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  grid-auto-rows: minmax(200px, auto);
}
\`\`\`

### Subgrid Support
Modern browsers support subgrid for complex nested layouts.

## Advanced Flexbox Patterns

### Perfect Centering
The most reliable way to center content both horizontally and vertically.

\`\`\`css
.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}
\`\`\`

### Flexible Navigation
Create responsive navigation that adapts to content.

## Container Queries
The future of responsive design with container-based queries.

These techniques provide powerful tools for creating modern, responsive layouts.`,
          excerpt: 'Master advanced CSS Grid and Flexbox techniques including subgrid, container queries, and modern layout patterns for 2024.',
          author_id: 2,
          author_name: 'Jane Smith',
          tags: ['CSS', 'Grid', 'Flexbox', 'Web Design', 'Frontend', 'Responsive Design'],
          status: 'published',
          featured_image: 'https://images.pexels.com/photos/6424586/pexels-photo-6424586.jpeg?auto=compress&cs=tinysrgb&w=1200',
          published_at: new Date('2024-01-10T14:30:00Z'),
          created_at: new Date('2024-01-10T13:00:00Z'),
          updated_at: new Date('2024-01-10T14:30:00Z'),
          meta_description: 'Advanced CSS Grid and Flexbox techniques for modern responsive web design.',
          reading_time: 12,
        },
        {
          title: 'TypeScript Best Practices for Large Applications',
          slug: 'typescript-best-practices-large-applications',
          content: `# TypeScript Best Practices for Large Applications

Building large-scale applications with TypeScript requires careful consideration of architecture, type safety, and maintainability. Here are proven strategies.

## Project Structure

### Barrel Exports
Organize your exports using barrel files for cleaner imports.

\`\`\`typescript
// types/index.ts
export type { User } from './user';
export type { Post } from './post';
export type { Comment } from './comment';
\`\`\`

### Strict Type Checking
Enable strict mode for better type safety.

\`\`\`json
{
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "exactOptionalPropertyTypes": true
  }
}
\`\`\`

## Advanced Type Patterns

### Generic Constraints
Use generic constraints for flexible yet type-safe APIs.

\`\`\`typescript
interface Repository<T extends { id: string }> {
  findById(id: string): Promise<T | null>;
  create(data: Omit<T, 'id'>): Promise<T>;
}
\`\`\`

### Utility Types
Leverage TypeScript's built-in utility types for transformation.

These practices ensure scalable, maintainable TypeScript applications.`,
          excerpt: 'Essential TypeScript best practices for building and maintaining large-scale applications with better type safety and architecture.',
          author_id: 2,
          author_name: 'Jane Smith',
          tags: ['TypeScript', 'JavaScript', 'Best Practices', 'Architecture', 'Large Scale'],
          status: 'published',
          featured_image: 'https://images.pexels.com/photos/4164418/pexels-photo-4164418.jpeg?auto=compress&cs=tinysrgb&w=1200',
          published_at: new Date('2024-01-05T11:15:00Z'),
          created_at: new Date('2024-01-05T09:30:00Z'),
          updated_at: new Date('2024-01-05T11:15:00Z'),
          meta_description: 'TypeScript best practices and patterns for large-scale application development.',
          reading_time: 15,
        }
      ];

      await postsCollection.insertMany(samplePosts);
      console.log('✅ Sample blog posts created');
    }
  }

  // Blog post operations
  async getAllPublishedPosts(limit: number = 10, offset: number = 0): Promise<BlogPost[]> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    return await collection
      .find({ status: 'published' })
      .sort({ published_at: -1 })
      .skip(offset)
      .limit(limit)
      .toArray();
  }

  async getTotalPublishedPostsCount(): Promise<number> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    return await collection.countDocuments({ status: 'published' });
  }

  async getAllPostsForAdmin(): Promise<BlogPost[]> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    const posts = await collection
      .find({})
      .sort({ updated_at: -1 })
      .toArray();

    // Convert ObjectIds to strings for client component compatibility
    return posts.map(post => ({
      ...post,
      _id: post._id?.toString() as any,
    }));
  }

  async getPostBySlug(slug: string): Promise<BlogPost | null> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    return await collection.findOne({ slug, status: 'published' });
  }

  async getPostById(id: string): Promise<BlogPost | null> {
    // Ensure MongoDB is connected before proceeding
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    const post = await collection.findOne({ _id: new ObjectId(id) });

    // Convert ObjectId to string for client component compatibility
    if (post) {
      return {
        ...post,
        _id: post._id?.toString() as any,
      };
    }

    return post;
  }

  async createPost(postData: Omit<BlogPost, '_id' | 'created_at' | 'updated_at'>): Promise<BlogPost> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    const now = new Date();
    
    // Calculate reading time (approximately 200 words per minute)
    const wordCount = postData.content.trim().split(/\s+/).length;
    const reading_time = Math.max(1, Math.ceil(wordCount / 200));

    const post: Omit<BlogPost, '_id'> = {
      ...postData,
      reading_time,
      created_at: now,
      updated_at: now,
    };

    const result = await collection.insertOne(post);
    return { ...post, _id: result.insertedId.toString() };
  }

  async updatePost(id: string, updates: Partial<BlogPost>): Promise<BlogPost | null> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    
    // Recalculate reading time if content is updated
    if (updates.content) {
      const wordCount = updates.content.trim().split(/\s+/).length;
      updates.reading_time = Math.max(1, Math.ceil(wordCount / 200));
    }

    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...updates,
          updated_at: new Date()
        }
      },
      { returnDocument: 'after' }
    );

    // Convert ObjectId to string for client component compatibility
    if (result) {
      return {
        ...result,
        _id: result._id?.toString() as any,
      };
    }

    return result;
  }

  async deletePost(id: string): Promise<boolean> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  async getPostsByAuthor(authorId: number): Promise<BlogPost[]> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    return await collection
      .find({ author_id: authorId })
      .sort({ created_at: -1 })
      .toArray();
  }

  async getPostsByTag(tag: string): Promise<BlogPost[]> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    return await collection
      .find({
        tags: { $in: [tag] },
        status: 'published'
      })
      .sort({ published_at: -1 })
      .toArray();
  }

  async searchPosts(query: string): Promise<BlogPost[]> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    return await collection
      .find({
        $text: { $search: query },
        status: 'published'
      })
      .sort({ score: { $meta: 'textScore' } })
      .toArray();
  }

  async getAllTags(): Promise<string[]> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<BlogPost>('posts');
    const result = await collection.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 1 } }
    ]).toArray();

    return result.map(item => item._id);
  }

  async getDb(): Promise<Db> {
    await this.waitForInitialization();

    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    return this.db;
  }

  // Comment operations
  async getCommentsByPostId(postId: string): Promise<Comment[]> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<Comment>('comments');
    return await collection
      .find({ 
        post_id: new ObjectId(postId),
        status: 'approved'
      })
      .sort({ created_at: -1 })
      .toArray();
  }

  async createComment(commentData: Omit<Comment, '_id' | 'created_at' | 'updated_at'>): Promise<Comment> {
    if (!this.connected || !this.db) {
      throw new Error('MongoDB not connected');
    }

    const collection = this.db.collection<Comment>('comments');
    const now = new Date();

    const comment: Omit<Comment, '_id'> = {
      ...commentData,
      created_at: now,
      updated_at: now,
    };

    const result = await collection.insertOne(comment);
    return { ...comment, _id: result.insertedId.toString() };
  }

  async close() {
    if (this.connected) {
      await this.client.close();
      this.connected = false;
    }
  }
}

// Simple in-memory cache for frequently accessed data
class CacheManager {
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map();

  set(key: string, data: any, ttl: number = 300000) { // Default 5 minutes
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    });
  }

  get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;

    if (Date.now() - item.timestamp > item.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  clear() {
    this.cache.clear();
  }

  // Clean up expired items
  cleanup() {
    const now = Date.now();
    Array.from(this.cache.entries()).forEach(([key, item]) => {
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key);
      }
    });
  }
}

// Global cache instance
export const cache = new CacheManager();

// Clean up cache every 5 minutes
setInterval(() => {
  cache.cleanup();
}, 300000);

// Performance monitoring
export class PerformanceMonitor {
  private static metrics: Map<string, number[]> = new Map();

  static recordMetric(name: string, value: number) {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    this.metrics.get(name)!.push(value);

    // Keep only last 100 measurements
    if (this.metrics.get(name)!.length > 100) {
      this.metrics.get(name)!.shift();
    }
  }

  static getAverageMetric(name: string): number {
    const values = this.metrics.get(name);
    if (!values || values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  static getMetrics() {
    const result: Record<string, { average: number; count: number; latest: number }> = {};
    Array.from(this.metrics.entries()).forEach(([name, values]) => {
      result[name] = {
        average: this.getAverageMetric(name),
        count: values.length,
        latest: values[values.length - 1]
      };
    });
    return result;
  }
}

export const mongoDB = new MongoDB();