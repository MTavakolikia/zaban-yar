'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, Users, Clock, ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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

interface TutorResult {
  id: string;
  slug: string;
  name: string;
  languages: string[];
  specialties: string[];
  rating: number;
  reviewCount: number;
  pricePerHour: number;
  availability: string;
}

export function FindTutorClient() {
  const [form, setForm] = useState({
    language: '',
    level: '',
    minPrice: '',
    maxPrice: '',
    schedule: '',
  });
  const [results, setResults] = useState<TutorResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const handleSearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSearched(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: '9',
        ...Object.fromEntries(Object.entries(form).filter(([, v]) => v !== '')),
      });
      const res = await fetch(`/api/tutors?${params}`);
      if (!res.ok) throw new Error('خطا در جستجو');
      const data = await res.json();
      setResults(Array.isArray(data) ? data : data.tutors ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطای ناشناخته');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [form, page]);

  const handleReset = () => {
    setForm({ language: '', level: '', minPrice: '', maxPrice: '', schedule: '' });
    setResults([]);
    setSearched(false);
    setError(null);
  };

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              پیدا کردن معلم
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              معلم ایده‌آل خود را با فیلترهای پیشرفته پیدا کنید
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-5xl mx-auto">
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
                  <BreadcrumbPage>پیدا کردن معلم</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Search Form */}
          <Card className="glass-card mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <SlidersHorizontal className="w-5 h-5 text-primary" />
                <h2 className="text-xl font-bold">جستجوی پیشرفته</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">زبان</label>
                  <Input
                    placeholder="مثلاً انگلیسی، آلمانی"
                    value={form.language}
                    onChange={(e) => setForm((f) => ({ ...f, language: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">سطح</label>
                  <select
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
                    value={form.level}
                    onChange={(e) => setForm((f) => ({ ...f, level: e.target.value }))}
                  >
                    <option value="">همه سطوح</option>
                    <option value="beginner">مبتدی</option>
                    <option value="intermediate">متوسط</option>
                    <option value="advanced">پیشرفته</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">حداقل قیمت ($)</label>
                  <Input
                    type="number"
                    placeholder="$۱۰"
                    value={form.minPrice}
                    onChange={(e) => setForm((f) => ({ ...f, minPrice: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">حداکثر قیمت ($)</label>
                  <Input
                    type="number"
                    placeholder="$۵۰"
                    value={form.maxPrice}
                    onChange={(e) => setForm((f) => ({ ...f, maxPrice: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">دسترسی‌پذیری</label>
                  <select
                    className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm"
                    value={form.schedule}
                    onChange={(e) => setForm((f) => ({ ...f, schedule: e.target.value }))}
                  >
                    <option value="">هر زمان</option>
                    <option value="morning">صبح</option>
                    <option value="afternoon">بعدازظهر</option>
                    <option value="evening">عصر</option>
                    <option value="weekend">آخر هفته</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSearch} className="flex-1 gap-2">
                  <Search className="w-4 h-4" />
                  جستجوی معلم
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  بازنشانی
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-48 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyState
              icon={Search}
              title="خطا در جستجو"
              description={error}
              action={{ label: 'تلاش مجدد', onClick: handleSearch }}
            />
          ) : searched && results.length === 0 ? (
            <EmptyState
              icon={Users}
              title="نتیجه‌ای یافت نشد"
              description="معلمی با معیارهای شما پیدا نشد. فیلترها را تغییر دهید یا بازنشانی کنید."
              action={{ label: 'بازنشانی فیلترها', onClick: handleReset }}
            />
          ) : results.length > 0 ? (
            <>
              <div className="flex items-center gap-2 mb-6 animate-fade-in">
                <p className="text-muted-foreground">
                  <span className="font-semibold text-foreground">{results.length}</span> معلم پیدا شد
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((tutor) => (
                  <Link key={tutor.id} href={`/tutors/${tutor.slug}`}>
                    <Card className="glass-card overflow-hidden hover-lift group cursor-pointer">
                      <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                          <Users className="w-10 h-10 text-primary/60" />
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <h3 className="font-semibold text-lg mb-1">{tutor.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {tutor.languages.join(', ')}
                        </p>
                        {tutor.availability && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
                            <Clock className="w-3.5 h-3.5" />
                            {tutor.availability}
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-primary">${tutor.pricePerHour}<span className="text-sm text-muted-foreground font-normal">/ساعت</span></span>
                          <Button size="sm" className="press-effect">مشاهده</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
              <div className="flex justify-center mt-10">
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    <ArrowLeft className="w-4 h-4 me-1" /> قبلی
                  </Button>
                  <Button size="sm">{page}</Button>
                  <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)}>
                    بعدی <ArrowLeft className="w-4 h-4 ms-1 rotate-180" />
                  </Button>
                </div>
              </div>
            </>
          ) : !searched ? (
            <div className="text-center py-16 animate-fade-in">
              <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground/20" />
              <p className="text-muted-foreground text-lg">فرم بالا را پر کنید و معلم ایده‌آل خود را پیدا کنید</p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
