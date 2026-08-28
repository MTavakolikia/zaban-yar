'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckCircle, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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

const plans = [
  {
    name: 'پایه',
    nameEn: 'Basic',
    price: 'رایگان',
    priceEn: 'Free',
    period: '',
    features: [
      'مرور معلمان',
      'رزرو درس آزمایشی',
      'پیام‌رسانی básico',
      'ردیابی پیشرفت',
    ],
    cta: 'شروع کنید',
    popular: false,
  },
  {
    name: 'حرفه‌ای',
    nameEn: 'Pro',
    price: '$۲۹',
    priceEn: '$29',
    period: '/ماه',
    features: [
      'تمام امکانات پایه',
      'درس‌های نامحدود',
      'اولویت در تطبیق معلم',
      'تحلیل‌های پیشرفته',
      'دسترسی به ضبط جلسات',
      'گواهینامه پایان دوره',
    ],
    cta: 'شروع دوره آزمایشی',
    popular: true,
  },
  {
    name: 'سازمانی',
    nameEn: 'Organization',
    price: 'تماس بگیرید',
    priceEn: 'Contact',
    period: '',
    features: [
      'تمام امکانات حرفه‌ای',
      'مدیریت تیم',
      'گزارش‌گیری اختصاصی',
      'پشتیبانی ویژه',
      'قیمت‌گذاری عمده',
      'تضمین SLA',
    ],
    cta: 'تماس با فروش',
    popular: false,
  },
];

const pricingFaq = [
  {
    q: 'آیا می‌توانم پلن خود را تغییر دهم؟',
    a: 'بله، شما می‌توانید در هر زمان پلن خود را ارتقا یا تنزل دهید.',
  },
  {
    q: 'آیا ضمانت بازگشت وجه وجود دارد؟',
    a: 'بله، ضمانت بازگشت وجه تا ۳۰ روز پس از خرید ارائه می‌شود.',
  },
  {
    q: 'آیا تخفیف برای دوره طولانی‌تر وجود دارد؟',
    a: 'بله، اشتراک سالانه با ۲۰٪ تخفیف ارائه می‌شود.',
  },
  {
    q: 'پرداخت به چه صورت است؟',
    a: 'کارت اعتباری، زرین‌پال و کیف پول داخلی.',
  },
];

export function PricingClient() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              تعرفه‌ها و پلن‌ها
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              پلنی متناسب با نیاز و بودجه خود انتخاب کنید
            </p>
            {/* Monthly/Annual Toggle */}
            <div className="mt-8 flex items-center justify-center gap-3 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <span className={`text-sm ${!annual ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>ماهانه</span>
              <button
                onClick={() => setAnnual(!annual)}
                className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${annual ? 'bg-primary' : 'bg-muted'}`}
              >
                <span
                  style={{ transform: annual ? 'translateX(var(--toggle-active, 1.5rem))' : 'translateX(var(--toggle-inactive, 0.25rem))' }}
                />
              </button>
              <span className={`text-sm ${annual ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>
                سالانه
                <Badge variant="secondary" className="ms-2 text-xs">۲۰٪ تخفیف</Badge>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding">
        <div className="max-w-5xl mx-auto">
          {/* Breadcrumb */}
          <div className="mb-10 animate-fade-in">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href="/">صفحه اصلی</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>تعرفه‌ها</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 animate-fade-in" style={{ animationDelay: '100ms' }}>
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={`glass-card relative ${plan.popular ? 'border-primary shadow-elevated md:scale-105' : ''}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 inset-x-0 flex justify-center">
                    <Badge className="bg-primary text-primary-foreground px-4 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      محبوب‌ترین
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-3">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-3 text-sm">
                        <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    size="lg"
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    {plan.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Feature Comparison */}
          <div className="mb-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
            <h2 className="text-2xl font-bold text-center mb-8">مقایسه امکانات</h2>
            <Card className="glass-card overflow-hidden">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="p-4 text-start font-semibold">امکان</th>
                        <th className="p-4 text-center font-semibold">پایه</th>
                        <th className="p-4 text-center font-semibold text-primary">حرفه‌ای</th>
                        <th className="p-4 text-center font-semibold">سازمانی</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['درس‌های خصوصی', true, true, true],
                        ['دستیار هوش مصنوعی', false, true, true],
                        ['گواهینامه', false, true, true],
                        ['ضبط جلسات', false, true, true],
                        ['تحلیل‌های پیشرفته', false, true, true],
                        ['مدیریت تیم', false, false, true],
                        ['گزارش‌گیری اختصاصی', false, false, true],
                        ['پشتیبانی ویژه', false, false, true],
                      ].map(([feature, basic, pro, org]) => (
                        <tr key={String(feature)} className="border-b last:border-b-0">
                          <td className="p-4">{String(feature)}</td>
                          <td className="p-4 text-center">
                            <CheckCircle className={`w-4 h-4 mx-auto ${basic ? 'text-primary' : 'text-muted-foreground/30'}`} />
                          </td>
                          <td className="p-4 text-center">
                            <CheckCircle className={`w-4 h-4 mx-auto ${pro ? 'text-primary' : 'text-muted-foreground/30'}`} />
                          </td>
                          <td className="p-4 text-center">
                            <CheckCircle className={`w-4 h-4 mx-auto ${org ? 'text-primary' : 'text-muted-foreground/30'}`} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* FAQ */}
          <div className="max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '300ms' }}>
            <h2 className="text-2xl font-bold text-center mb-8">سوالات رایج درباره تعرفه‌ها</h2>
            <Accordion type="single" collapsible className="w-full">
              {pricingFaq.map((item, i) => (
                <AccordionItem key={i} value={`pfaq-${i}`}>
                  <AccordionTrigger className="font-semibold pe-4">{item.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-7">{item.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* CTA */}
          <div className="text-center mt-16 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <p className="text-muted-foreground mb-4">هنوز مطمئن نیستید؟</p>
            <Link href="/contact">
              <Button size="lg" className="shadow-elevated press-effect">
                مشاوره رایگان
                <ArrowRight className="w-4 h-4 ms-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
