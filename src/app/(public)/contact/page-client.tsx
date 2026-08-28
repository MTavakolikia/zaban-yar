'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

const contactInfo = [
  {
    icon: Mail,
    title: 'ایمیل',
    detail: 'support@zabanyar.com',
    sub: 'پاسخگویی در کمتر از ۲۴ ساعت',
  },
  {
    icon: Phone,
    title: 'تلفن',
    detail: '۰۲۱-۱۲۳۴ ۵۶۷۸',
    sub: 'شنبه تا پنج‌شنبه ۹ تا ۱۸',
  },
  {
    icon: MapPin,
    title: 'دفتر مرکزی',
    detail: 'تهران، ایران',
    sub: 'خیابان ولیعصر',
  },
];

export function ContactClient() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    console.log('Contact form submitted:', form);
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  }

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              تماس با ما
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              ما اینجا هستیم تا به سؤالات شما پاسخ دهیم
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
                  <BreadcrumbPage>تماس با ما</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <Card className="glass-card animate-fade-in" style={{ animationDelay: '100ms' }}>
              <CardContent className="p-6 sm:p-8 space-y-5">
                <h2 className="text-2xl font-bold">پیام خود را ارسال کنید</h2>
                {submitted && (
                  <div className="p-3 rounded-xl bg-green-500/10 text-green-700 dark:text-green-400 text-sm">
                    پیام شما با موفقیت ارسال شد. به‌زودی با شما تماس خواهیم گرفت.
                  </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">نام کامل</label>
                      <Input
                        placeholder="نام شما"
                        required
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1.5 block">ایمیل</label>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        required
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">موضوع</label>
                    <Input
                      placeholder="موضوع پیام"
                      required
                      value={form.subject}
                      onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">پیام</label>
                    <textarea
                      className="w-full min-h-[140px] rounded-xl border border-input bg-transparent px-4 py-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      placeholder="پیام خود را بنویسید..."
                      required
                      value={form.message}
                      onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    />
                  </div>
                  <Button type="submit" className="w-full" size="lg">
                    <Send className="w-4 h-4 me-2" />
                    ارسال پیام
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <div className="space-y-6 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <h2 className="text-2xl font-bold mb-4">راه‌های ارتباطی</h2>
              {contactInfo.map((c) => (
                <Card key={c.title} className="glass-card">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <c.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{c.title}</p>
                      <p className="text-sm text-muted-foreground">{c.detail}</p>
                      <p className="text-xs text-muted-foreground">{c.sub}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {/* Map placeholder */}
              <Card className="glass-card overflow-hidden">
                <div className="h-48 bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
                  <MapPin className="w-12 h-12 text-primary/30" />
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
