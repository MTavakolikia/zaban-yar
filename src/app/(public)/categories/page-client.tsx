'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Globe, ChevronRight, Search } from 'lucide-react';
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

interface Category {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  tutorCount: number;
  studentCount: number;
  icon?: string;
}

const fallbackCategories: Category[] = [
  { id: '1', slug: 'english', name: 'انگلیسی', nameEn: 'English', tutorCount: 120, studentCount: 3500 },
  { id: '2', slug: 'german', name: 'آلمانی', nameEn: 'German', tutorCount: 65, studentCount: 1800 },
  { id: '3', slug: 'french', name: 'فرانسوی', nameEn: 'French', tutorCount: 55, studentCount: 1500 },
  { id: '4', slug: 'spanish', name: 'اسپانیایی', nameEn: 'Spanish', tutorCount: 40, studentCount: 1200 },
  { id: '5', slug: 'arabic', name: 'عربی', nameEn: 'Arabic', tutorCount: 35, studentCount: 900 },
  { id: '6', slug: 'persian', name: 'فارسی', nameEn: 'Persian', tutorCount: 80, studentCount: 2000 },
  { id: '7', slug: 'japanese', name: 'ژاپنی', nameEn: 'Japanese', tutorCount: 25, studentCount: 600 },
  { id: '8', slug: 'korean', name: 'کره‌ای', nameEn: 'Korean', tutorCount: 20, studentCount: 500 },
  { id: '9', slug: 'chinese', name: 'چینی', nameEn: 'Chinese', tutorCount: 30, studentCount: 800 },
  { id: '10', slug: 'italian', name: 'ایتالیایی', nameEn: 'Italian', tutorCount: 18, studentCount: 400 },
  { id: '11', slug: 'portuguese', name: 'پرتغالی', nameEn: 'Portuguese', tutorCount: 15, studentCount: 350 },
  { id: '12', slug: 'russian', name: 'روسی', nameEn: 'Russian', tutorCount: 22, studentCount: 550 },
  { id: '13', slug: 'turkish', name: 'ترکی', nameEn: 'Turkish', tutorCount: 28, studentCount: 700 },
  { id: '14', slug: 'dutch', name: 'هلندی', nameEn: 'Dutch', tutorCount: 12, studentCount: 250 },
  { id: '15', slug: 'swedish', name: 'سوئدی', nameEn: 'Swedish', tutorCount: 10, studentCount: 200 },
  { id: '16', slug: 'hindi', name: 'هندی', nameEn: 'Hindi', tutorCount: 20, studentCount: 450 },
];

export function CategoriesClient() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('خطا در دریافت دسته‌بندی‌ها');
      const data = await res.json();
      setCategories(Array.isArray(data) && data.length > 0 ? data : fallbackCategories);
    } catch {
      setCategories(fallbackCategories);
      setError(null); // Use fallback silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filtered = search.trim()
    ? categories.filter(
        (c) =>
          c.name.includes(search) ||
          c.nameEn.toLowerCase().includes(search.toLowerCase()),
      )
    : categories;

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              دسته‌بندی زبان‌ها
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              زبان مورد علاقه خود را انتخاب کنید و یادگیری را شروع کنید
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
                  <BreadcrumbPage>دسته‌بندی‌ها</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Search */}
          <div className="relative mb-8 max-w-md mx-auto animate-fade-in">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="جستجوی زبان..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-12 h-12 rounded-xl"
            />
          </div>

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 16 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="h-36 w-full rounded-xl" />
                  <Skeleton className="h-4 w-3/4 mx-auto" />
                  <Skeleton className="h-3 w-1/2 mx-auto" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Globe}
              title="زبانی یافت نشد"
              description="دسته‌بندی با این نام پیدا نشد"
            />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
              {filtered.map((cat) => (
                <Link key={cat.id} href={`/tutors?language=${cat.slug}`}>
                  <Card className="glass-card hover-lift cursor-pointer group overflow-hidden">
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                        <Globe className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg mb-1">{cat.name}</h3>
                      <p className="text-xs text-muted-foreground mb-1">{cat.nameEn}</p>
                      <Badge variant="secondary" className="text-xs">
                        {cat.tutorCount} معلم
                      </Badge>
                      <div className="mt-3 flex items-center justify-center gap-1 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        مشاهده
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
