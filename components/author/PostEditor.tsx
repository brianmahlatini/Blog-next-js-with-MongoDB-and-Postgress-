'use client';

import { useState, useEffect } from 'react';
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
import { ArrowLeft, X, Save, Eye, Upload, Image as ImageIcon, Video, Play } from 'lucide-react';
import { AuthUser } from '@/lib/auth';

interface PostEditorProps {
  user: AuthUser;
  post?: any; // For editing existing posts
}

export function PostEditor({ user, post }: PostEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title || '');
  const [content, setContent] = useState(post?.content || '');
  const [excerpt, setExcerpt] = useState(post?.excerpt || '');
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image || '');
  const [imagePreview, setImagePreview] = useState(post?.featured_image || '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [selectedOption, setSelectedOption] = useState<'url' | 'upload' | null>(null);
  const [tags, setTags] = useState<string[]>(post?.tags || []);
  const [newTag, setNewTag] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>(post?.status || 'draft');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

    setLoading(true);
    setError('');

    try {
      const postData = {
        title: title.trim(),
        content: content.trim(),
        excerpt: excerpt.trim(),
        featured_image: featuredImage.trim() || undefined,
        tags,
        status,
        slug: post?.slug || generateSlug(title),
        author_id: user.id,
        author_name: user.name,
      };

      const url = post ? `/api/author/posts/${post._id}` : '/api/author/posts';
      const method = post ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(postData),
      });

      const data = await response.json();

      if (data.success) {
        router.push('/author/posts');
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

  const handleMediaUpload = async (file: File) => {
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('media', file);

    try {
      const response = await fetch('/api/upload/media', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setFeaturedImage(data.url);
        setImagePreview(data.url);

        // Detect media type based on file extension or MIME type
        const fileName = file.name.toLowerCase();
        const mimeType = file.type.toLowerCase();

        if (fileName.match(/\.(mp4|webm|mov|avi|quicktime|x-msvideo)$/) ||
            mimeType.includes('video/')) {
          setMediaType('video');
        } else {
          setMediaType('image');
        }
      } else {
        setError(data.error || 'Failed to upload media');
      }
    } catch (error) {
      setError('Network error occurred while uploading media.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setFeaturedImage(''); // Clear URL input when uploading file
      setSelectedOption('upload');
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      handleMediaUpload(file);
    }
  };

  const handleUrlChange = (url: string) => {
    setFeaturedImage(url);
    setImagePreview(url);
    setImageFile(null); // Clear file upload when entering URL
    setSelectedOption(url ? 'url' : null);

    // Detect media type based on URL
    if (url) {
      const urlLower = url.toLowerCase();
      if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be') ||
          urlLower.includes('vimeo.com')) {
        // Keep as image type for URL inputs - the preview will handle video display
        setMediaType('image');
      } else {
        setMediaType('image');
      }
    }
  };

  // Detect media type and selected option when post is loaded
  useEffect(() => {
    if (post?.featured_image) {
      const url = post.featured_image.toLowerCase();
      if (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com')) {
        // Keep as image type for URL inputs - the preview will handle video display
        setMediaType('image');
        setSelectedOption('url');
      } else if (url.startsWith('/uploads/') || url.includes('http')) {
        // This is an uploaded file or external image URL
        setMediaType('image');
        setSelectedOption('url'); // Default to URL option for existing images
      } else {
        setMediaType('image');
      }
    }
  }, [post?.featured_image]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" asChild>
                <Link href="/author/posts">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Posts
                </Link>
              </Button>
              <h1 className="text-2xl font-bold text-gray-900">
                {post ? 'Edit Post' : 'Create New Post'}
              </h1>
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

              <div className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm font-medium">Featured Media</Label>
                  <p className="text-xs text-gray-500">Choose one option: upload an image file or enter a URL</p>
                </div>

                {/* Option 1: URL Input */}
                <div className={`space-y-2 ${selectedOption === 'upload' ? 'opacity-50' : ''}`}>
                  <Label className={`text-sm font-medium ${selectedOption === 'upload' ? 'text-gray-500' : 'text-blue-600'}`}>
                    Option 1: Enter Image/Video URL
                  </Label>
                  <Input
                    id="featuredImage"
                    value={featuredImage}
                    onChange={(e) => handleUrlChange(e.target.value)}
                    placeholder="https://images.pexels.com/photos/... or https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                    type="url"
                    disabled={selectedOption === 'upload'}
                    className={selectedOption === 'upload' ? 'bg-gray-100' : ''}
                  />
                  <p className={`text-xs ${selectedOption === 'upload' ? 'text-gray-400' : 'text-gray-500'}`}>
                    Supports: Images, YouTube videos, Vimeo videos
                  </p>
                </div>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-muted-foreground">Or</span>
                  </div>
                </div>

                {/* Option 2: File Upload */}
                <div className={`space-y-2 ${selectedOption === 'url' ? 'opacity-50' : ''}`}>
                  <Label className={`text-sm font-medium ${selectedOption === 'url' ? 'text-gray-500' : 'text-green-600'}`}>
                    Option 2: Upload Image File
                  </Label>
                  <div className={`border-2 border-dashed rounded-lg p-6 text-center ${selectedOption === 'url' ? 'border-gray-200 bg-gray-50' : 'border-gray-300'}`}>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileChange}
                      className="hidden"
                      id="mediaUpload"
                      disabled={selectedOption === 'url'}
                    />
                    <label htmlFor="mediaUpload" className={`cursor-pointer ${selectedOption === 'url' ? 'cursor-not-allowed' : ''}`}>
                      <Upload className={`mx-auto h-12 w-12 mb-4 ${selectedOption === 'url' ? 'text-gray-300' : 'text-gray-400'}`} />
                      <p className={`text-sm mb-2 ${selectedOption === 'url' ? 'text-gray-400' : 'text-gray-600'}`}>
                        {selectedOption === 'url' ? 'Upload disabled - using URL option' : 'Click to upload or drag and drop'}
                      </p>
                      <p className={`text-xs ${selectedOption === 'url' ? 'text-gray-300' : 'text-gray-500'}`}>
                        Images: JPEG, PNG, GIF, WebP (max 10MB)
                      </p>
                      <p className={`text-xs ${selectedOption === 'url' ? 'text-gray-300' : 'text-gray-500'}`}>
                        Videos: MP4, WebM, MOV, AVI (max 100MB)
                      </p>
                    </label>
                  </div>
                  {uploadingImage && selectedOption === 'upload' && (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-2" />
                      <span className="text-sm text-gray-600">Uploading...</span>
                    </div>
                  )}
                </div>

                {imagePreview && (
                  <div className="relative">
                    {(() => {
                      const url = imagePreview.toLowerCase();

                      // Check if it's a YouTube or Vimeo URL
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
                            className="w-full h-48 rounded-lg border"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            title="Video preview"
                          />
                        );
                      }

                      // Check if it's a video file (uploaded video)
                      if (url.startsWith('/uploads/') && (url.includes('.mp4') || url.includes('.webm') || url.includes('.mov') || url.includes('.avi'))) {
                        return (
                          <video
                            src={imagePreview}
                            controls
                            className="w-full h-48 object-cover rounded-lg border"
                            title="Video preview"
                          />
                        );
                      }

                      // Default to image
                      return (
                        <img
                          src={imagePreview}
                          alt="Featured image preview"
                          className="w-full h-48 object-cover rounded-lg border"
                        />
                      );
                    })()}
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setImagePreview('');
                        setFeaturedImage('');
                        setImageFile(null);
                        // Clear the file input
                        const fileInput = document.getElementById('mediaUpload') as HTMLInputElement;
                        if (fileInput) {
                          fileInput.value = '';
                        }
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
                disabled={loading}
              >
                <Save className="mr-2 h-4 w-4" />
                Save Draft
              </Button>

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