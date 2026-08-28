'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Search, Filter, Star, Users, Globe, BookOpen, ArrowLeft, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

interface Tutor {
  id: string;
  slug: string;
  name: string;
  languages: string[];
  specialties: string[];
  rating: number;
  reviewCount: number;
  pricePerHour: number;
  avatarUrl?: string;
  isOnline?: boolean;
  isNew?: boolean;
  isNative?: boolean;
}

const stats = [
  { label: 'معلم فعال', value: '۵۰۰+', icon: Users },
  { label: 'زبان', value: '۲۰+', icon: Globe },
  { label: 'میانگین امتیاز', value: '۴.۸', icon: Star },
  { label: 'درس برگزار شده', value: '۵۰K+', icon: BookOpen },
];

export function TutorsClient() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    language: '',
    minPrice: '',
    maxPrice: '',
    rating: '',
  });

  const fetchTutors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
        ...(search && { search }),
        ...(filters.language && { language: filters.language }),
        ...(filters.minPrice && { minPrice: filters.minPrice }),
        ...(filters.maxPrice && { maxPrice: filters.maxPrice }),
        ...(filters.rating && { rating: filters.rating }),
      });
      const res = await fetch(`/api/tutors?${params}`);
      if (!res.ok) throw new Error('خطا در دریافت معلمان');
      const data = await res.json();
      setTutors(Array.isArray(data) ? data : data.tutors ?? []);
      setTotalPages(data.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته');
      setTutors([]);
    } finally {
      setLoading(false);
    }
  }, [page, search, filters]);

  useEffect(() => {
    fetchTutors();
  }, [fetchTutors]);

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              معلمان زبان
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              بهترین معلمان را پیدا کنید و یادگیری را شروع کنید
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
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
                  <BreadcrumbPage>معلمان</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
            {stats.map((stat) => (
              <Card key={stat.label} className="glass-card">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-in" style={{ animationDelay: '150ms' }}>
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="جستجوی معلم، زبان یا مهارت..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-12 h-12 rounded-xl"
              />
            </div>
            <Button
              variant="outline"
              className="h-12 gap-2 rounded-xl"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4" />
              فیلترها
              {activeFiltersCount > 0 && (
                <Badge variant="default" className="ms-1 h-5 w-5 p-0 text-xs">{activeFiltersCount}</Badge>
              )}
            </Button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <Card className="glass-card mb-8 animate-fade-in">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">فیلترها</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFilters({ language: '', minPrice: '', maxPrice: '', rating: '' })}
                  >
                    <X className="w-4 h-4 me-1" />
                    پاک کردن همه
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">زبان</label>
                    <Input
                      placeholder="مثلاً انگلیسی"
                      value={filters.language}
                      onChange={(e) => setFilters((f) => ({ ...f, language: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">حداقل قیمت ($)</label>
                    <Input
                      type="number"
                      placeholder="$۱۰"
                      value={filters.minPrice}
                      onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">حداکثر قیمت ($)</label>
                    <Input
                      type="number"
                      placeholder="$۵۰"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">حداقل امتیاز</label>
                    <select
                      className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
                      value={filters.rating}
                      onChange={(e) => setFilters((f) => ({ ...f, rating: e.target.value }))}
                    >
                      <option value="">همه</option>
                      <option value="4.5">۴.۵+</option>
                      <option value="4.0">۴.۰+</option>
                      <option value="3.5">۳.۵+</option>
                    </select>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Content */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={Users}
              title="خطا در دریافت معلمان"
              description={error}
              action={{ label: 'تلاش مجدد', onClick: fetchTutors }}
            />
          ) : tutors.length === 0 ? (
            <EmptyState
              icon={Users}
              title="معلمی یافت نشد"
              description="معلمی با معیارهای شما پیدا نشد. فیلترها را تغییر دهید."
              action={{
                label: 'پاک کردن فیلترها',
                onClick: () => {
                  setSearch('');
                  setFilters({ language: '', minPrice: '', maxPrice: '', rating: '' });
                },
              }}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tutors.map((tutor) => (
                  <Link key={tutor.id} href={`/tutors/${tutor.slug}`}>
                    <Card className="glass-card overflow-hidden hover-lift group cursor-pointer">
                      <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                            <Users className="w-10 h-10 text-primary/60" />
                          </div>
                        </div>
                        <div className="absolute top-3 end-3 flex gap-2">
                          {tutor.isOnline && <Badge className="bg-green-500">آنلاین</Badge>}
                          {tutor.isNew && <Badge variant="secondary">جدید</Badge>}
                          {tutor.isNative && <Badge variant="outline">زبان مادری</Badge>}
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-semibold text-lg mb-1">{tutor.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {tutor.languages.join(', ')} | {tutor.specialties[0] || ''}
                        </p>
                        <div className="flex items-center gap-2 mb-4">
                          <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                          <span className="text-sm font-medium">{tutor.rating}</span>
                          <span className="text-sm text-muted-foreground">({tutor.reviewCount} نظر)</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xl font-bold text-primary">${tutor.pricePerHour}</span>
                            <span className="text-muted-foreground text-sm">/ساعت</span>
                          </div>
                          <Button size="sm" className="press-effect">مشاهده پروفایل</Button>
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
