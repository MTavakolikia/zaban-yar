import type { Metadata } from 'next';
import Link from 'next/link';
import { Zap, Heart, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export const metadata: Metadata = {
  title: 'فرصت‌های شغلی | زبان‌یار',
  description:
    'به تیم زبان‌یار بپیوندید. فرصت‌های شغلی در مهندسی، طراحی، بازاریابی و پشتیبانی.',
  openGraph: {
    title: 'فرصت‌های شغلی | زبان‌یار',
    description: 'به تیم زبان‌یار بپیوندید',
  },
};

const whyWorkHere = [
  {
    icon: Zap,
    title: 'نوآوری',
    desc: 'روی فناوری آموزشی پیشرفته کار کنید که میلیون‌ها نفر را تحت تأثیر قرار می‌دهد.',
  },
  {
    icon: Heart,
    title: 'مأموریت‌محور',
    desc: 'به شکستن موانع زبانی در سراسر جهان کمک کنید.',
  },
  {
    icon: TrendingUp,
    title: 'رشد',
    desc: 'مسیر شغلی با مربی‌گری و فرصت‌های ارتقا.',
  },
];

const positions = [
  {
    title: 'مهندس فول‌استک ارشد',
    dept: 'مهندسی',
    loc: 'دورکار',
    type: 'تمام‌وقت',
  },
  {
    title: 'طراح محصول',
    dept: 'طراحی',
    loc: 'دورکار',
    type: 'تمام‌وقت',
  },
  {
    title: 'مدیر بازاریابی محتوا',
    dept: 'بازاریابی',
    loc: 'تهران / دورکار',
    type: 'تمام‌وقت',
  },
  {
    title: 'مدیر موفقیت مشتری',
    dept: 'پشتیبانی',
    loc: 'دورکار',
    type: 'تمام‌وقت',
  },
];

export default function CareersPage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              فرصت‌های شغلی
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              به تیم پرشور زبان‌یار بپیوندید و آینده آموزش زبان را بسازید
            </p>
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
                  <BreadcrumbPage>فرصت‌های شغلی</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Why Work Here */}
          <div className="text-center mb-12 animate-fade-in" style={{ animationDelay: '100ms' }}>
            <h2 className="text-3xl font-bold mb-4">چرا در زبان‌یار کار کنید؟</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              با تیمی پرشور کار کنید که آینده آموزش زبان را می‌سازد
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
            {whyWorkHere.map((b) => (
              <Card key={b.title} className="glass-card text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <b.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Open Positions */}
          <h3 className="text-2xl font-bold mb-6 animate-fade-in" style={{ animationDelay: '300ms' }}>موقعیت‌های فعال</h3>
          <div className="space-y-4 mb-16 animate-fade-in" style={{ animationDelay: '400ms' }}>
            {positions.map((job) => (
              <Card key={job.title} className="glass-card hover-lift cursor-pointer">
                <CardContent className="p-5 flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h4 className="font-semibold">{job.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {job.dept} · {job.loc} · {job.type}
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    ارسال رزومه
                    <ArrowRight className="w-4 h-4 ms-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center animate-fade-in" style={{ animationDelay: '500ms' }}>
            <p className="text-muted-foreground mb-4">موقعیت مناسب خود را پیدا نکردید؟</p>
            <p className="text-muted-foreground mb-6">
              رزومه خود را برای ما ارسال کنید تا موقعیت‌های مناسب را برایتان ارسال کنیم.
            </p>
            <Link href="/contact">
              <Button size="lg" className="shadow-elevated press-effect">
                ارسال رزومه عمومی
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
