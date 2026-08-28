import type { Metadata } from 'next';
import Link from 'next/link';
import { Heart, Shield, Zap, Globe } from 'lucide-react';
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
  title: 'درباره زبان‌یار | ZabanYar',
  description:
    'زبان‌یار پلتفرم آموزش زبان آنلاین است که با بیش از ۵۰۰ معلم باتجربه و هوش مصنوعی پیشرفته، یادگیری زبان را برای همه آسان و لذت‌بخش می‌کند.',
  openGraph: {
    title: 'درباره زبان‌یار | ZabanYar',
    description: 'آشنایی با مأموریت، ارزش‌ها و تیم زبان‌یار',
  },
};

const stats = [
  { value: '۱۰,۰۰۰+', label: 'دانشجوی فعال' },
  { value: '۵۰۰+', label: 'معلم متخصص' },
  { value: '۵۰,۰۰۰+', label: 'درس برگزار شده' },
  { value: '۳۰+', label: 'کشور' },
];

const values = [
  {
    icon: Heart,
    title: 'دانشجو اولویت است',
    description: 'هر تصمیمی با در نظر گرفتن بهترین منافع یادگیرندگانمان گرفته می‌شود.',
  },
  {
    icon: Shield,
    title: 'کیفیت',
    description: 'هر معلم با دقت ارزیابی می‌شود تا بالاترین کیفیت آموزش ارائه شود.',
  },
  {
    icon: Zap,
    title: 'نوآوری',
    description: 'از فناوری و هوش مصنوعی برای خلق تجربه‌های یادگیری غوطه‌ور استفاده می‌کنیم.',
  },
];

export default function AboutPage() {
  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Globe className="w-4 h-4" />
              <span>زبان‌یار</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              درباره زبان‌یار
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              مأموریت ما این است که یادگیری زبان را برای همه قابل دسترس، مؤثر و لذت‌بخش کنیم
            </p>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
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
                  <BreadcrumbPage>درباره ما</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          {/* Mission */}
          <div className="max-w-3xl mx-auto text-center mb-16 animate-fade-in" style={{ animationDelay: '100ms' }}>
            <h2 className="text-3xl font-bold mb-4">مأموریت ما</h2>
            <p className="text-lg text-muted-foreground leading-7">
              زبان‌یار با هدف ایجاد یک جامعه جهانی از علاقه‌مندان به یادگیری زبان تأسیس شده
              است. ما معلمان پرشور را با یادگیرندگان انگیزه‌دار در سراسر جهان متصل می‌کنیم و با
              استفاده از هوش مصنوعی پیشرفته، تجربه‌ای شخصی‌سازی‌شده و مؤثر ارائه می‌دهیم.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '200ms' }}>
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl sm:text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Values */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 animate-fade-in" style={{ animationDelay: '300ms' }}>
            {values.map((v) => (
              <Card key={v.title} className="glass-card">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <v.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground">{v.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Team placeholder */}
          <div className="max-w-3xl mx-auto text-center animate-fade-in" style={{ animationDelay: '400ms' }}>
            <h2 className="text-3xl font-bold mb-4">تیم ما</h2>
            <p className="text-muted-foreground leading-7 mb-8">
              تیم زبان‌یار از متخصصان فناوری، معلمان باتجربه و علاقه‌مندان به آموزش تشکیل شده
              که با عشق و تعهد، بهترین تجربه یادگیری زبان را برای شما خلق می‌کنند.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8">
              {['مدیرعامل', 'CTO', 'مدیر آموزش', 'مدیر محصول'].map((role, i) => (
                <div key={role} className="text-center">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <Globe className="w-8 h-8 text-primary/40" />
                  </div>
                  <p className="font-medium text-sm">عضو تیم {i + 1}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
              ))}
            </div>
            <Button size="lg" className="press-effect shadow-elevated">
              به ما بپیوندید
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
