'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, X, Save, Eye, Upload, Image as ImageIcon, Video, Link as LinkIcon } from 'lucide-react';

export default function NewPostPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [featuredImage, setFeaturedImage] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [mediaType, setMediaType] = useState<'url' | 'upload'>('url');
  const [uploadLoading, setUploadLoading] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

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

  const handleFileUpload = async (file: File) => {
    setUploadLoading(true);
    try {
      const formData = new FormData();
      formData.append('media', file);

      const response = await fetch('/api/upload/media', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        if (file.type.startsWith('image/')) {
          setFeaturedImage(data.url);
          setImagePreview(data.url);
        } else if (file.type.startsWith('video/')) {
          setVideoUrl(data.url);
        }
        return data.url;
      } else {
        throw new Error(data.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    } finally {
      setUploadLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim() || !excerpt.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Determine the featured image/video URL
      let mediaUrl = '';
      if (mediaType === 'url') {
        mediaUrl = featuredImage.trim() || videoUrl.trim() || '';
      } else {
        mediaUrl = featuredImage || videoUrl || '';
      }

      const response = await fetch('/api/admin/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          excerpt: excerpt.trim(),
          featuredImage: mediaUrl || undefined,
          tags,
          status,
          slug: generateSlug(title),
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push('/admin');
        router.refresh();
      } else {
        setError(data.error || 'Failed to create post');
      }
    } catch (error) {
      setError('Network error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.target === document.activeElement) {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/admin">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">Create New Post</h1>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={status === 'published' ? 'default' : 'secondary'}>
                {status === 'published' ? 'Will Publish' : 'Draft'}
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

              <div className="space-y-4">
                <Label className="text-sm font-medium">Featured Media</Label>

                {/* Media Type Selection */}
                <div className="flex space-x-4">
                  <Button
                    type="button"
                    variant={mediaType === 'url' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setMediaType('url')}
                  >
                    <LinkIcon className="mr-2 h-4 w-4" />
                    URL
                  </Button>
                  <Button
                    type="button"
                    variant={mediaType === 'upload' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setMediaType('upload')}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Upload File
                  </Button>
                </div>

                {/* URL Input */}
                {mediaType === 'url' && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="featuredImage" className="text-sm font-medium">
                        Image URL
                      </Label>
                      <Input
                        id="featuredImage"
                        value={featuredImage}
                        onChange={(e) => {
                          setFeaturedImage(e.target.value);
                          setImagePreview(e.target.value);
                        }}
                        placeholder="https://images.pexels.com/photos/..."
                        type="text"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="videoUrl" className="text-sm font-medium">
                        Video URL
                      </Label>
                      <Input
                        id="videoUrl"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                        type="text"
                      />
                    </div>
                  </div>
                )}

                {/* File Upload */}
                {mediaType === 'upload' && (
                  <div className="space-y-3">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <input
                        type="file"
                        accept="image/*,video/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const url = await handleFileUpload(file);
                              if (file.type.startsWith('image/')) {
                                setFeaturedImage(url);
                                setImagePreview(url);
                              } else if (file.type.startsWith('video/')) {
                                setVideoUrl(url);
                              }
                            } catch (error) {
                              setError(error instanceof Error ? error.message : 'Upload failed');
                            }
                          }
                        }}
                        className="hidden"
                        id="media-upload"
                      />
                      <label htmlFor="media-upload" className="cursor-pointer">
                        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                        <p className="text-sm text-gray-600 mb-2">
                          Click to upload image or video
                        </p>
                        <p className="text-xs text-gray-500">
                          Images: JPEG, PNG, GIF, WebP (max 10MB)
                        </p>
                        <p className="text-xs text-gray-500">
                          Videos: MP4, WebM, MOV, AVI (max 100MB)
                        </p>
                      </label>
                    </div>

                    {uploadLoading && (
                      <div className="flex items-center justify-center p-4">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-2" />
                        <span className="text-sm text-gray-600">Uploading...</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Preview */}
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

                {videoUrl && !imagePreview && (
                  <div className="relative">
                    <video
                      src={videoUrl}
                      controls
                      className="w-full h-48 object-cover rounded-lg border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => setVideoUrl('')}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                <p className="text-sm text-gray-500">
                  Recommended: High-quality image (1200x630px) or video for best social media sharing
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
                type="submit"
                disabled={loading || !title.trim() || !content.trim() || !excerpt.trim()}
                className="min-w-[120px]"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Saving...
                  </div>
                ) : (
                  <>
                    {status === 'published' ? (
                      <>
                        <Eye className="mr-2 h-4 w-4" />
                        Publish Post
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