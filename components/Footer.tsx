import Link from 'next/link';
import { Github, Twitter, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold">
                B
              </div>
              <span className="text-xl font-bold">BlogPlatform</span>
            </Link>
            <p className="text-sm text-muted-foreground">
              A modern blog platform built with Next.js, featuring dual database architecture and professional design.
            </p>
            <div className="flex space-x-4">
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Twitter className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Github className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                <Linkedin className="h-5 w-5" />
              </Link>
            </div>
          </div>

          {/* Navigation */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Navigation</h4>
            <div className="flex flex-col space-y-3">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                Home
              </Link>
              <Link href="/posts" className="text-sm text-muted-foreground hover:text-primary">
                All Posts
              </Link>
              <Link href="/authors" className="text-sm text-muted-foreground hover:text-primary">
                Authors
              </Link>
              <Link href="/about" className="text-sm text-muted-foreground hover:text-primary">
                About
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Categories</h4>
            <div className="flex flex-col space-y-3">
              <Link href="/posts?tag=Next.js" className="text-sm text-muted-foreground hover:text-primary">
                Next.js
              </Link>
              <Link href="/posts?tag=React" className="text-sm text-muted-foreground hover:text-primary">
                React
              </Link>
              <Link href="/posts?tag=CSS" className="text-sm text-muted-foreground hover:text-primary">
                CSS
              </Link>
              <Link href="/posts?tag=JavaScript" className="text-sm text-muted-foreground hover:text-primary">
                JavaScript
              </Link>
            </div>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold">Legal</h4>
            <div className="flex flex-col space-y-3">
              <Link href="/privacy" className="text-sm text-muted-foreground hover:text-primary">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary">
                Terms of Service
              </Link>
              <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">
                Contact
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            © 2024 BlogPlatform. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}