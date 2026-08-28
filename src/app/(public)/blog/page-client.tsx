'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, Clock, Calendar, BookOpen, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

interface BlogTag {
  name: string;
  slug: string;
}

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  category: { id: string; name: string; slug: string } | null;
  categoryName: string;
  categorySlug: string;
  tags: BlogTag[];
  author: { id: string; name: string | null; displayName: string | null; avatar: string | null } | null;
  authorName: string;
  publishedAt: string | null;
  readingTime: number;
  viewCount: number;
}

const categories = [
  'همه',
  'آموزش',
  'تلفظ',
  'آزمون',
  'مکالمه',
  'دستور زبان',
  'هوش مصنوعی',
  'راهنما',
];

export function BlogClient() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('همه');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
        ...(search && { search }),
        ...(activeCategory !== 'همه' && { category: activeCategory }),
      });
      const res = await fetch(`/api/blog?${params}`);
      if (!res.ok) throw new Error('خطا در دریافت مقالات');
      const data = await res.json();
      setPosts(Array.isArray(data) ? data : data.posts ?? []);
      setTotalPages(data.pagination?.pages ?? data.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته');
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, activeCategory]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Reset to page 1 on filter change
  useEffect(() => {
    setPage(1);
  }, [search, activeCategory]);

  const featured = posts.slice(0, 2);
  const grid = posts.slice(2);

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              بلاگ زبان‌یار
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              مقالات آموزشی و نکات یادگیری زبان
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-6xl mx-auto">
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
                  <BreadcrumbPage>بلاگ</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Featured Articles */}
          {!loading && featured.length >= 2 && (
            <div className="mb-12 animate-fade-in">
              <h2 className="text-2xl font-bold mb-6">مقالات ویژه</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {featured.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`}>
                    <Card className="glass-card overflow-hidden hover-lift group cursor-pointer">
                      <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5">
                        {post.coverImage && (
                          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <CardContent className="p-6">
                        <Badge variant="secondary" className="mb-3">{post.categoryName}</Badge>
                        <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{post.excerpt}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('fa-IR') : ''}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {post.readingTime} دقیقه مطالعه
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-in">
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="جستجو در مقالات..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-12 h-12 rounded-xl"
              />
            </div>
          </div>

          {/* Category Filter Badges */}
          <div className="flex flex-wrap gap-2 mb-8 animate-fade-in">
            {categories.map((cat) => (
              <Badge
                key={cat}
                variant={activeCategory === cat ? 'default' : 'outline'}
                className="cursor-pointer px-4 py-1.5"
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </Badge>
            ))}
          </div>

          {/* Content */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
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
              action={{ label: 'تلاش مجدد', onClick: fetchPosts }}
            />
          ) : posts.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="مقاله‌ای یافت نشد"
              description="مقاله‌ای با معیارهای جستجوی شما پیدا نشد. فیلترها را تغییر دهید."
              action={{
                label: 'پاک کردن فیلترها',
                onClick: () => {
                  setSearch('');
                  setActiveCategory('همه');
                },
              }}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {(featured.length >= 2 ? grid : posts).map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`}>
                    <Card className="glass-card overflow-hidden hover-lift group cursor-pointer">
                      <div className="h-40 bg-gradient-to-br from-primary/15 to-primary/5">
                        {post.coverImage && (
                          <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <CardContent className="p-5">
                        <Badge variant="secondary" className="mb-2 text-xs">{post.categoryName}</Badge>
                        <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{post.excerpt}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {post.readingTime} دقیقه
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('fa-IR') : ''}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-10">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                    >
                      <ArrowLeft className="w-4 h-4 me-1" />
                      قبلی
                    </Button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .slice(Math.max(0, page - 3), page + 2)
                      .map((p) => (
                        <Button
                          key={p}
                          size="sm"
                          variant={p === page ? 'default' : 'outline'}
                          onClick={() => setPage(p)}
                        >
                          {p}
                        </Button>
                      ))}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      بعدی
                      <ArrowLeft className="w-4 h-4 ms-1 rotate-180" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
