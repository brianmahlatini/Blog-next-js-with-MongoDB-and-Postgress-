'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, X, Save, Eye, Upload, Image as ImageIcon } from 'lucide-react';

interface BlogPost {
  _id: string;
  title: string;
  content: string;
  excerpt: string;
  featuredImage?: string;
  tags: string[];
  status: 'draft' | 'published';
  slug: string;
  author_name: string;
}

export default function EditPostPage() {
  const params = useParams();
  const router = useRouter();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');

  useEffect(() => {
    loadPost();
  }, []);

  const loadPost = async () => {
    try {
      const response = await fetch(`/api/admin/posts/${params.id}`);
      if (response.ok) {
        const postData = await response.json();
        setPost(postData);
        // Populate form fields
        setTitle(postData.title);
        setContent(postData.content);
        setExcerpt(postData.excerpt);
        setFeaturedImage(postData.featuredImage || '');
        setImagePreview(postData.featuredImage || '');
        setTags(postData.tags || []);
        setStatus(postData.status);
      } else {
        setError('Post not found');
      }
    } catch (error) {
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/--+/g, '-')
      .trim();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !excerpt.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    // Validate URL format if featured image is provided (but allow empty for admins)
    if (featuredImage.trim() && featuredImage.trim() !== '') {
      try {
        // Allow relative URLs (starting with /) and absolute URLs
        if (featuredImage.trim().startsWith('/')) {
          // This is a relative URL, which is valid
        } else {
          new URL(featuredImage.trim());
        }
      } catch {
        setError('Please enter a valid URL for the featured image (e.g., https://example.com/image.jpg), or leave it empty');
        return;
      }
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(`/api/admin/posts/${params.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          excerpt: excerpt.trim(),
          featuredImage: featuredImage.trim() || undefined,
          tags,
          status,
          slug: generateSlug(title),
        }),
      });

      if (response.ok) {
        router.push('/admin/posts');
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to update post');
      }
    } catch (error) {
      setError('Network error occurred. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.target === document.activeElement) {
      e.preventDefault();
      addTag();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/posts">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Posts
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Edit Post</h1>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-8">Loading post...</div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/posts">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Posts
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Edit Post</h1>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="text-center py-8 text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin/posts">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Posts
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Edit Post</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={status === 'published' ? 'default' : 'secondary'}>
                {status === 'published' ? 'Published' : 'Draft'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <span>Post Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-medium">
                  Title <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter an engaging post title"
                  className="text-lg"
                  required
                />
                {title && (
                  <p className="text-sm text-gray-600">
                    Slug: {generateSlug(title)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt" className="text-sm font-medium">
                  Excerpt <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="excerpt"
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Write a compelling summary of your post (150-200 characters recommended)"
                  rows={3}
                  maxLength={300}
                  required
                />
                <p className="text-sm text-gray-500">
                  {excerpt.length}/300 characters
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="featuredImage" className="text-sm font-medium">
                  Featured Image URL
                </Label>
                <Input
                  id="featuredImage"
                  value={featuredImage}
                  onChange={(e) => {
                    setFeaturedImage(e.target.value);
                    setImagePreview(e.target.value);
                  }}
                  placeholder="https://images.pexels.com/photos/... or leave empty"
                  type="text"
                />
                {imagePreview && (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Featured image preview"
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setImagePreview('');
                        setFeaturedImage('');
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                <p className="text-sm text-gray-500">
                  Recommended: High-quality image, 1200x630px for best social media sharing
                </p>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Tags</Label>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="flex items-center gap-1 px-3 py-1">
                        {tag}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-red-600"
                          onClick={() => removeTag(tag)}
                        />
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add a tag (e.g., JavaScript, Tutorial, WebDev)"
                    onKeyPress={handleKeyPress}
                    className="flex-1"
                  />
                  <Button type="button" variant="outline" onClick={addTag} disabled={!newTag.trim()}>
                    Add Tag
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  Add relevant tags to help readers discover your content
                </p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Publication Status</Label>
                <Select value={status} onValueChange={(value: 'draft' | 'published') => setStatus(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Save as Draft</SelectItem>
                    <SelectItem value="published">Publish Now</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content</CardTitle>
              <p className="text-sm text-gray-600">
                Write your post content using Markdown syntax. Use # for headings, ## for subheadings, and ``` for code blocks.
              </p>
            </CardHeader>
            <CardContent>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="# Your Post Title

Start writing your amazing content here...

## Section Heading

Your content goes here. You can use:

- **Bold text**
- *Italic text*
- [Links](https://example.com)
- `Inline code`

```javascript
// Code blocks
const example = 'Hello World';
```"
                rows={25}
                className="min-h-[600px] font-mono text-sm"
                required
              />
            </CardContent>
          </Card>

          <div className="flex items-center justify-between bg-white p-4 rounded-lg border sticky bottom-4 shadow-lg">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {content.trim().split(/\s+/).length} words • ~{Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 200))} min read
              </span>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStatus('draft')}
                disabled={saving}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Draft
              </Button>

              <Button
                type="submit"
                disabled={saving || !title.trim() || !content.trim() || !excerpt.trim()}
                className="min-w-[120px]"
              >
                {saving ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Saving...
                  </div>
                ) : (
                  <>
                    {status === 'published' ? (
                      <>
                        <Eye className="mr-2 h-4 w-4" />
                        Update Post
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Draft
                      </>
                    )}
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}