import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle, Users, ArrowRight } from 'lucide-react';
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
  title: 'سازمان‌ها | زبان‌یار',
  description:
    'آموزش زبان سازمانی با زبان‌یار. مدیریت تیم، گزارش‌گیری اختصاصی، قیمت‌گذاری عمده و پشتیبانی ویژه.',
  openGraph: {
    title: 'سازمان‌ها | زبان‌یار',
    description: 'آموزش زبان مقیاس‌پذیر برای سازمان‌ها',
  },
};

const features = [
  'مسیرهای یادگیری اختصاصی',
  'تحلیل‌های تیمی',
  'مدیر حساب اختصاصی',
  'قیمت‌گذاری عمده',
  'گزارش پیشرفت دوره‌ای',
  'یکپارچه‌سازی API',
  'تضمین SLA',
  'پشتیبانی ۲۴/۷',
];

export default function OrganizationsPage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              زبان‌یار برای سازمان‌ها
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              آموزش زبان مقیاس‌پذیر برای شرکت‌ها، مدارس و سازمان‌ها
            </p>
            <div className="mt-8 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="shadow-elevated press-effect">
                تماس با فروش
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
                  <BreadcrumbPage>سازمان‌ها</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Features + Dashboard Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
            <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
              <h2 className="text-3xl font-bold mb-4">آموزش زبانی که با رشد سازمان شما هماهنگ است</h2>
              <p className="text-muted-foreground leading-7 mb-6">
                زبان‌یار برای سازمان‌ها راه‌حل جامعی برای آموزش زبان کارکنان ارائه
                می‌دهد. با داشبورد مدیریتی پیشرفته، گزارش‌های دقیق و مسیرهای
                یادگیری شخصی‌سازی‌شده، سرمایه انسانی خود را ارتقا دهید.
              </p>
              <ul className="space-y-3">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
              <Card className="glass-card overflow-hidden">
                <div className="h-72 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <div className="text-center">
                    <Users className="w-16 h-16 text-primary/40 mx-auto mb-3" />
                    <p className="text-muted-foreground font-medium">داشبورد سازمانی</p>
                    <p className="text-sm text-muted-foreground">مدیریت، گزارش‌گیری و تحلیل</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '300ms' }}>
            {[
              { value: '۵۰+', label: 'سازمان فعال' },
              { value: '۲,۰۰۰+', label: 'کارمند در حال یادگیری' },
              { value: '۹۸٪', label: 'رضایت‌مندی' },
              { value: '۲۴/۷', label: 'پشتیبانی' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-2xl font-bold mb-4">آماده ارتقای مهارت زبان تیم خود هستید؟</h2>
            <p className="text-muted-foreground mb-6">
              با تیم فروش ما تماس بگیرید تا بهترین پلن را برای سازمانتان طراحی کنیم
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/contact">
                <Button size="lg" className="shadow-elevated press-effect">
                  تماس با فروش
                  <ArrowRight className="w-4 h-4 ms-2" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="press-effect">
                مشاهده دمو
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
