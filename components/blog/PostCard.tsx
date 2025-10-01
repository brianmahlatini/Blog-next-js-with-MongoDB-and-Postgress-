'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, User, Clock, Heart, MessageCircle } from 'lucide-react';
import { BlogPost } from '@/lib/db/mongodb';
import { useState } from 'react';

interface PostCardProps {
  post: BlogPost;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const [likes, setLikes] = useState(post.likes || 0);
  const [comments, setComments] = useState(post.comments || 0);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = async () => {
    try {
      const response = await fetch('/api/posts/like', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId: post._id?.toString() }),
      });

      const data = await response.json();
      if (data.success) {
        setLikes(data.likesCount);
        setIsLiked(data.liked);
      }
    } catch (error) {
      console.warn('Error liking post:', error);
    }
  };
  // Log featured image info for debugging
  if (post.featured_image) {
    console.log('🃏 PostCard: Rendering post:', post.title, '- Featured Image:', post.featured_image);
  }

  const readingTime = Math.ceil(post.content.split(' ').length / 200);

  const isVideo = (url: string) => {
    return url.includes('youtube.com') || url.includes('vimeo.com') ||
           url.includes('youtu.be') || url.match(/\.(mp4|webm|mov|avi)$/i);
  };

  const getVideoEmbedUrl = (url: string) => {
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

    return embedUrl;
  };

  return (
    <Card className={`group overflow-hidden transition-all duration-300 hover:shadow-lg ${
      featured ? 'md:col-span-2 md:row-span-2' : ''
    }`}>
      {post.featured_image && (
        <div className={`relative overflow-hidden ${featured ? 'h-64 md:h-80' : 'h-48'}`}>
          {isVideo(post.featured_image) ? (
            <div className="w-full h-full bg-gray-900 flex items-center justify-center">
              {post.featured_image.includes('youtube.com') || post.featured_image.includes('youtu.be') || post.featured_image.includes('vimeo.com') ? (
                <iframe
                  src={getVideoEmbedUrl(post.featured_image)}
                  className="w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={post.title}
                />
              ) : (
                <video
                  src={post.featured_image}
                  className="w-full h-full object-cover"
                  controls
                  preload="metadata"
                  poster="/video-poster.jpg"
                >
                  Your browser does not support the video tag.
                </video>
              )}
            </div>
          ) : (
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes={featured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 33vw"}
              priority={featured}
              loading={featured ? "eager" : "lazy"}
              quality={85}
              placeholder="blur"
              blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyBhWVTlWVgVYZBGCDWKhkmWKzQmhz/2Q=="
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      )}

      <CardHeader className={featured ? 'p-6' : 'p-4'}>
        <div className="flex flex-wrap gap-2 mb-3">
          {post.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        <Link href={`/posts/${post.slug}`} className="group">
          <h2 className={`font-bold leading-tight group-hover:text-primary transition-colors ${
            featured ? 'text-2xl md:text-3xl' : 'text-xl'
          }`}>
            {post.title}
          </h2>
        </Link>
      </CardHeader>

      <CardContent className={featured ? 'p-6 pt-0' : 'p-4 pt-0'}>
        <p className={`text-muted-foreground mb-4 ${
          featured ? 'text-base' : 'text-sm'
        }`}>
          {post.excerpt}
        </p>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <User className="h-4 w-4" />
              <span>{post.author_name}</span>
            </div>

            <div className="flex items-center space-x-1">
              <Calendar className="h-4 w-4" />
              <span>
                {post.published_at
                  ? (typeof post.published_at === 'string'
                      ? new Date(post.published_at).toLocaleDateString()
                      : post.published_at.toLocaleDateString())
                  : ''
                }
              </span>
            </div>

            <div className="flex items-center space-x-1">
              <Clock className="h-4 w-4" />
              <span>{readingTime} min read</span>
            </div>
          </div>

          {/* Like and Comment Buttons */}
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`flex items-center space-x-1 ${isLiked ? 'text-red-500' : ''}`}
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              <span>{likes}</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              asChild
              className="flex items-center space-x-1"
            >
              <Link href={`/posts/${post.slug}#comments`}>
                <MessageCircle className="h-4 w-4" />
                <span>{comments}</span>
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}