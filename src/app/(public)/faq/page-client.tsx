'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, HelpCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useTranslation } from '@/i18n';

export function FaqClient() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');

  const faqItems = useMemo(() => {
    try {
      const items = t('faq', 'items');
      if (Array.isArray(items)) return items as { q: string; a: string }[];
    } catch {
      // fallback
    }
    return [
      { q: 'چگونه می‌توانم معلم مناسب خود را پیدا کنم؟', a: 'با استفاده از فیلترهای پیشرفته ما می‌توانید معلمان را بر اساس زبان، قیمت، دسترسی‌پذیری و امتیاز فیلتر کنید.' },
      { q: 'آیا درس آزمایشی رایگان وجود دارد؟', a: 'بله، اکثر معلمان ما درس آزمایشی رایگان یا با تخفیف ویژه ارائه می‌دهند.' },
      { q: 'روش‌های پرداخت چیست؟', a: 'کارت‌های اعتباری، زرین‌پال، آی‌دی‌پی و کیف پول داخلی پشتیبانی می‌شود.' },
      { q: 'آیا گواهینامه پایان دوره صادر می‌شود؟', a: 'بله، پس از تکمیل هر سطح دوره، گواهینامه دیجیتال معتبر صادر می‌شود.' },
      { q: 'هوش مصنوعی چگونه به یادگیری کمک می‌کند؟', a: 'سیستم AI ما شامل دستیار گفتاری، آزمون شخصی‌سازی شده، بازخورد تلفظ و تکالیف هوشمند است.' },
      { q: 'آیا امکان لغو و بازگشت وجه وجود دارد؟', a: 'بله، ضمانت بازگشت وجه تا ۳۰ روز پس از خرید ارائه می‌شود.' },
    ];
  }, [t]);

  const filtered = useMemo(() => {
    if (!search.trim()) return faqItems;
    const q = search.toLowerCase();
    return faqItems.filter(
      (item) =>
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q),
    );
  }, [faqItems, search]);

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <HelpCircle className="w-4 h-4" />
              <span>راهنما</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              سوالات متداول
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              پاسخ سوالات رایج درباره پلتفرم زبان‌یار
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
                  <BreadcrumbPage>سوالات متداول</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Search */}
          <div className="relative mb-8 animate-fade-in">
            <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="جستجو در سوالات..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="ps-12 h-14 rounded-xl text-lg"
            />
          </div>

          {/* FAQ Accordion */}
          <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
            {filtered.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {filtered.map((item, index) => (
                  <AccordionItem key={index} value={`faq-${index}`}>
                    <AccordionTrigger className="text-base font-semibold pe-4">
                      {item.q}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground leading-7">
                      {item.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <HelpCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                <p>سؤالی با این مشخصات پیدا نشد</p>
                <p className="text-sm mt-1">عبارت دیگری را جستجو کنید</p>
              </div>
            )}
          </div>

          {/* CTA */}
          <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <p className="text-muted-foreground mb-4">پاسخ سؤال خود را پیدا نکردید؟</p>
            <Link href="/contact">
              <button className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium press-effect">
                تماس با پشتیبانی
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
