'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Search, BookOpen, ChevronRight, HelpCircle, User, CreditCard, Calendar, Shield, Settings, HeadphonesIcon, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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

const helpTopics = [
  { icon: BookOpen, title: 'شروع کار', desc: 'نحوه ثبت‌نام و شروع یادگیری', count: 6 },
  { icon: CreditCard, title: 'حساب و پرداخت', desc: 'مدیریت اشتراک و پرداخت‌ها', count: 8 },
  { icon: User, title: 'پیدا کردن معلم', desc: 'جستجو و انتخاب معلم مناسب', count: 5 },
  { icon: Calendar, title: 'رزرو درس', desc: 'نحوه رزرو و مدیریت درس‌ها', count: 7 },
  { icon: Settings, title: 'مشکلات فنی', desc: 'راهنمای حل مشکلات رایج', count: 4 },
  { icon: BookOpen, title: 'برای معلمان', desc: 'راهنمای فعالیت به عنوان معلم', count: 6 },
  { icon: Shield, title: 'حریم خصوصی و امنیت', desc: 'اطلاعات امنیت حساب شما', count: 3 },
  { icon: HeadphonesIcon, title: 'دسترسی‌پذیری', desc: 'تنظیمات دسترسی‌پذیری', count: 2 },
];

export function HelpClient() {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? helpTopics.filter(
        (t) => t.title.includes(search) || t.desc.includes(search),
      )
    : helpTopics;

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              مرکز کمک
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              پاسخ سؤالات خود را سریع پیدا کنید
            </p>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-3xl mx-auto">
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
                  <BreadcrumbPage>مرکز کمک</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Search */}
          <div className="relative mb-8 animate-fade-in">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="جستجو در مقالات راهنما..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-12 h-14 rounded-xl text-lg"
            />
          </div>

          {/* Topics Grid */}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
              {filtered.map((topic) => (
                <Card key={topic.title} className="glass-card hover-lift cursor-pointer">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <topic.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium">{topic.title}</h3>
                      <p className="text-sm text-muted-foreground truncate">{topic.desc}</p>
                    </div>
                    <div className="text-xs text-muted-foreground shrink-0">{topic.count} مقاله</div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={HelpCircle}
              title="موضوعی یافت نشد"
              description="مقاله‌ای با این عبارت پیدا نشد"
            />
          )}

          {/* Contact CTA */}
          <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-center gap-2 mb-4 text-muted-foreground">
              <MessageSquare className="w-5 h-5" />
              <p>پاسخ سؤال خود را پیدا نکردید؟</p>
            </div>
            <div className="flex gap-3 justify-center">
              <Link href="/contact">
                <button className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium press-effect">
                  تماس با پشتیبانی
                </button>
              </Link>
              <Link href="/faq">
                <button className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-input bg-background font-medium press-effect">
                  سوالات متداول
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
