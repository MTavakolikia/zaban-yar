import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Award, Users, BookOpen, MessageSquare, Shield, TrendingUp } from 'lucide-react';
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
  title: 'معلم شوید | زبان‌یار',
  description:
    'به عنوان معلم زبان در زبان‌یار فعالیت کنید. درآمد عالی، برنامه انعطاف‌پذیر و ابزارهای آموزشی پیشرفته.',
  openGraph: {
    title: 'معلم شوید | زبان‌یار',
    description: 'فعالیت به عنوان معلم زبان در زبان‌یار',
  },
};

const steps = [
  { step: '۰۱', title: 'ثبت‌نام', desc: 'حساب معلم خود را بسازید' },
  { step: '۰۲', title: 'پروفایل', desc: 'مدارک و سوابق خود را اضافه کنید' },
  { step: '۰۳', title: 'دسترسی‌پذیری', desc: 'برنامه و قیمت‌گذاری را تنظیم کنید' },
  { step: '۰۴', title: 'آموزش', desc: 'دریافت دانشجو و شروع تدریس' },
];

const benefits = [
  { icon: Award, title: 'درآمد رقابتی', desc: 'تعیین قیمت خود، تا ۸۵٪ سهم شما.' },
  { icon: Users, title: 'دانشجویان جهانی', desc: 'دسترسی به یادگیرندگان از ۳۰+ کشور.' },
  { icon: BookOpen, title: 'برنامه انعطاف‌پذیر', desc: 'هر زمان که بخواهید، از هر مکانی تدریس کنید.' },
  { icon: MessageSquare, title: 'ابزارهای داخلی', desc: 'ویدیو، پیام‌رسانی، زمان‌بندی و پرداخت.' },
  { icon: Shield, title: 'تضمین پرداخت', desc: 'پرداخت تضمین‌شده برای هر درس.' },
  { icon: TrendingUp, title: 'پشتیبانی رشد', desc: 'آموزش، تحلیل‌ها و بازاریابی.' },
];

const requirements = [
  'حداقل ۲ سال سابقه تدریس زبان',
  'دارای مدرک مرتبط با آموزش زبان',
  'تسلط کامل به زبان تدریس',
  'دسترسی به اینترنت پایدار و دوربین',
  'مهارت‌های ارتباطی قوی',
  'تعهد به ارائه آموزش باکیفیت',
];

export default function BecomeATutorPage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              معلم شوید
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              زبان خود را به جهان آموزش دهید. درآمد عالی، برنامه انعطاف‌پذیر و هزاران دانشجو در انتظار شماست.
            </p>
            <div className="mt-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="shadow-elevated press-effect">
                ثبت‌نام به عنوان معلم
                <ArrowRight className="w-4 h-4 ms-2" />
              </Button>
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
                  <BreadcrumbPage>معلم شوید</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '100ms' }}>
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                  {s.step}
                </div>
                <h3 className="font-semibold mb-1">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Benefits */}
          <h2 className="text-2xl font-bold text-center mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
            چرا در زبان‌یار تدریس کنید؟
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '300ms' }}>
            {benefits.map((b) => (
              <Card key={b.title} className="glass-card">
                <CardContent className="p-6">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <b.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Requirements */}
          <div className="max-w-3xl mx-auto mb-16 animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-2xl font-bold text-center mb-8">الزامات</h2>
            <Card className="glass-card">
              <CardContent className="p-6">
                <ul className="space-y-3">
                  {requirements.map((req) => (
                    <li key={req} className="flex items-center gap-3 text-sm">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="w-2 h-2 rounded-full bg-primary" />
                      </div>
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* CTA */}
          <div className="text-center animate-fade-in" style={{ animationDelay: '500ms' }}>
            <h2 className="text-2xl font-bold mb-4">آماده شروع هستید؟</h2>
            <p className="text-muted-foreground mb-6">همین الان ثبت‌نام کنید و اولین دانشجوی خود را پیدا کنید</p>
            <Button size="lg" className="shadow-elevated press-effect">
              ثبت‌نام به عنوان معلم
              <ArrowRight className="w-4 h-4 ms-2" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
