import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { getCurrentUser } from '@/lib/auth';
import { mongoDB } from '@/lib/db/mongodb';
import { postgresDB } from '@/lib/db/postgres';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Calendar, User, Clock, ArrowLeft, Heart, MessageCircle, Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import CommentsSection from './CommentsSection';

interface PostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate static params for all published posts
export async function generateStaticParams() {
  try {
    // Wait for MongoDB initialization
    await mongoDB.getDb();

    const postsRaw = await mongoDB.getAllPublishedPosts(1000); // Get up to 1000 posts
    const posts = postsRaw.map(post => ({
      ...post,
      _id: post._id?.toString(),
      created_at: post.created_at,
      updated_at: post.updated_at,
      published_at: post.published_at,
    }));
    return posts.map((post) => ({
      slug: post.slug,
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    return [];
  }
}

// ISR for content updates
export const revalidate = 3600; // Revalidate every hour

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const user = await getCurrentUser();

  // Wait for database initialization
  await mongoDB.getDb();
  await postgresDB.getAllUsers(); // Wait for PostgreSQL initialization

  const post = await mongoDB.getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  // Fetch author details from PostgreSQL
  const author = await postgresDB.getUserById(post.author_id);

  // Serialize post to avoid ObjectId issues with client components
  const plainPost = {
    ...post,
    _id: post._id!.toString(), // _id is guaranteed to exist for published posts
    created_at: post.created_at,
    updated_at: post.updated_at,
    published_at: post.published_at,
  };

  const readingTime = Math.ceil(plainPost.content.split(' ').length / 200);

  // Convert markdown-like content to HTML (simplified)
  const formatContent = (content: string) => {
    return content
      .replace(/^# (.*$)/gm, '<h1 class="text-3xl font-bold mt-8 mb-4">$1</h1>')
      .replace(/^## (.*$)/gm, '<h2 class="text-2xl font-semibold mt-6 mb-3">$1</h2>')
      .replace(/^### (.*$)/gm, '<h3 class="text-xl font-medium mt-4 mb-2">$1</h3>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/^(.+)$/gm, '<p class="mb-4">$1</p>')
      .replace(/<p class="mb-4"><h/g, '<h')
      .replace(/h1><\/p>/g, 'h1>')
      .replace(/h2><\/p>/g, 'h2>')
      .replace(/h3><\/p>/g, 'h3>');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <article className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Button variant="ghost" asChild className="mb-6">
          <Link href="/posts">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Posts
          </Link>
        </Button>

        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-wrap gap-2 mb-4">
            {plainPost.tags.map((tag: string) => (
              <Badge key={tag} variant="secondary">
                <Link href={`/posts?tag=${encodeURIComponent(tag)}`}>
                  {tag}
                </Link>
              </Badge>
            ))}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
            {plainPost.title}
          </h1>

          <div className="flex items-center space-x-6 text-muted-foreground">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4" />
              <span>{plainPost.author_name}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>{plainPost.published_at ? new Date(plainPost.published_at).toLocaleDateString() : ''}</span>
            </div>

            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>{readingTime} min read</span>
            </div>
          </div>
        </header>

        {/* Featured Media */}
        {plainPost.featured_image && (
          <div className="relative w-full h-64 md:h-96 mb-8 overflow-hidden rounded-lg bg-black">
            {(() => {
              const url = plainPost.featured_image.toLowerCase();

              // Check for video URLs first
              if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com')) {
                let embedUrl = url;

                // Handle YouTube URLs
                if (url.includes('youtube.com') || url.includes('youtu.be')) {
                  // If it's already an embed URL, use it as-is
                  if (url.includes('/embed/')) {
                    embedUrl = url;
                  }
                  // If it's a watch URL, convert to embed
                  else if (url.includes('watch?v=')) {
                    embedUrl = url.replace('watch?v=', 'embed/').split('&')[0];
                  }
                  // If it's a youtu.be URL, convert to embed
                  else if (url.includes('youtu.be')) {
                    const videoId = url.split('/').pop()?.split('?')[0];
                    embedUrl = `https://www.youtube.com/embed/${videoId}`;
                  }
                }
                // Handle Vimeo URLs
                else if (url.includes('vimeo.com')) {
                  // If it's already a player URL, use it as-is
                  if (url.includes('player.vimeo.com')) {
                    embedUrl = url;
                  }
                  // Otherwise convert to player URL
                  else {
                    embedUrl = url.replace('vimeo.com', 'player.vimeo.com/video');
                  }
                }

                return (
                  <iframe
                    src={embedUrl}
                    className="w-full h-full border-0"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    title={plainPost.title}
                    loading="lazy"
                  />
                );
              }

              // Check for video file extensions
              if (url.match(/\.(mp4|webm|mov|avi|wmv|flv|mkv|3gp|ogv)$/i)) {
                return (
                  <video
                    src={plainPost.featured_image}
                    className="w-full h-full object-cover"
                    controls
                    preload="metadata"
                    poster="/video-poster.jpg"
                  >
                    Your browser does not support the video tag.
                  </video>
                );
              }

              // Default to image
              return (
                <Image
                  src={plainPost.featured_image}
                  alt={plainPost.title}
                  fill
                  className="object-cover"
                />
              );
            })()}
          </div>
        )}

        {/* Content */}
        <div className="prose prose-gray max-w-none">
          <div
            className="text-lg leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: formatContent(plainPost.content)
            }}
          />
        </div>

        {/* Author Info */}
        <div className="mt-12 p-6 bg-muted/50 rounded-lg border">
          <div className="flex items-start space-x-4">
            <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xl font-bold">
              {plainPost.author_name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{plainPost.author_name}</h3>
              <p className="text-muted-foreground">
                {author?.bio || 'Experienced developer and technical writer sharing insights on modern web development practices and technologies.'}
              </p>
              <div className="mt-2">
                <Link
                  href={`/posts?author=${plainPost.author_id}`}
                  className="text-primary hover:underline"
                >
                  View all posts by {plainPost.author_name}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Comments Section */}
        <CommentsSection
          postId={plainPost._id}
          initialCommentsCount={plainPost.comments || 0}
          currentUser={user}
        />

        {/* Related Posts */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Related Posts</h2>
          <div className="text-muted-foreground">
            Related posts feature would be implemented here, showing posts with similar tags.
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}