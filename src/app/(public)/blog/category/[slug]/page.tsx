'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, BookOpen } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  category: { id: string; name: string; slug: string } | null;
  categoryName: string;
  categorySlug: string;
  tags: { name: string; slug: string }[];
  authorName: string;
  publishedAt: string | null;
  readingTime: number;
}

export default function BlogCategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPosts() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/blog?category=${slug}`);
        if (!res.ok) throw new Error('خطا در دریافت مقالات');
        const data = await res.json();
        setPosts(Array.isArray(data) ? data : data.posts ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'خطای ناشناخته');
        setPosts([]);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, [slug]);

  const label = slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

  return (
    <div className="section-padding max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-8 animate-fade-in">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/">صفحه اصلی</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/blog">بلاگ</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{label}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <h1 className="text-3xl sm:text-4xl font-bold mb-8 animate-slide-up">مقالات دسته‌بندی {label}</h1>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-40 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={BookOpen}
          title="خطا در دریافت مقالات"
          description={error}
        />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="مقاله‌ای یافت نشد"
          description={`مقاله‌ای در دسته‌بندی ${label} پیدا نشد.`}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`}>
              <Card className="glass-card hover-lift cursor-pointer">
                <div className="h-40 bg-gradient-to-br from-primary/15 to-primary/5">
                  {post.coverImage && (
                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <CardContent className="p-5">
                  <Badge variant="secondary" className="mb-2 text-xs">{post.categoryName || label}</Badge>
                  <h3 className="font-semibold mb-2 line-clamp-2">{post.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
