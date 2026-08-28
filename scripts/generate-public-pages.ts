import * as fs from 'fs';
import * as path from 'path';

const BASE = '/home/z/my-project/src';

// ═══════════════════════════════════════════════════════════
// PUBLIC PAGES
// ═══════════════════════════════════════════════════════════

const publicPages: Record<string, {
  title: string;
  description: string;
  heroTitle: string;
  heroSubtitle: string;
  content: string;
}> = {
  tutors: {
    title: 'Find Language Tutors | ZabanYar',
    description: 'Browse expert language tutors. Filter by language, price, rating, and availability.',
    heroTitle: 'Find Your Perfect Language Tutor',
    heroSubtitle: 'Expert tutors for every language, every level, every budget',
    content: 'tutor-listing',
  },
  'find-tutor': {
    title: 'Advanced Tutor Search | ZabanYar',
    description: 'Search for tutors with advanced filters. Find the perfect match for your learning goals.',
    heroTitle: 'Discover Expert Tutors',
    heroSubtitle: 'Use powerful filters to find your ideal language partner',
    content: 'tutor-search',
  },
  blog: {
    title: 'Language Learning Blog | ZabanYar',
    description: 'Tips, guides, and resources for language learners. Expert advice on learning English, German, French, Spanish, and more.',
    heroTitle: 'Language Learning Blog',
    heroSubtitle: 'Expert tips, guides, and inspiration for your language journey',
    content: 'blog-listing',
  },
  categories: {
    title: 'Explore Languages | ZabanYar',
    description: 'Browse all available language categories. Find tutors and resources for 20+ languages.',
    heroTitle: 'Explore Languages',
    heroSubtitle: 'Choose from 20+ languages with expert tutors',
    content: 'category-grid',
  },
  pricing: {
    title: 'Pricing Plans | ZabanYar',
    description: 'Simple, transparent pricing. Choose the plan that fits your learning goals.',
    heroTitle: 'Simple, Transparent Pricing',
    heroSubtitle: 'Choose the plan that fits your learning goals',
    content: 'pricing-plans',
  },
  about: {
    title: 'About ZabanYar | Language Learning Platform',
    description: 'Learn about ZabanYar, our mission, team, and the impact we are making in language education.',
    heroTitle: 'About ZabanYar',
    heroSubtitle: 'Making language learning accessible to everyone',
    content: 'about-content',
  },
  contact: {
    title: 'Contact Us | ZabanYar',
    description: 'Get in touch with the ZabanYar team. We are here to help with any questions.',
    heroTitle: 'Get In Touch',
    heroSubtitle: 'We would love to hear from you',
    content: 'contact-form',
  },
  help: {
    title: 'Help Center | ZabanYar',
    description: 'Find answers to common questions, guides, and support resources.',
    heroTitle: 'How Can We Help?',
    heroSubtitle: 'Browse our help topics or search for answers',
    content: 'help-center',
  },
  faq: {
    title: 'Frequently Asked Questions | ZabanYar',
    description: 'Find answers to the most common questions about ZabanYar language learning platform.',
    heroTitle: 'Frequently Asked Questions',
    heroSubtitle: 'Everything you need to know about ZabanYar',
    content: 'faq-content',
  },
  careers: {
    title: 'Careers at ZabanYar | Join Our Team',
    description: 'Join ZabanYar and help make language learning accessible to everyone.',
    heroTitle: 'Join Our Team',
    heroSubtitle: 'Help us shape the future of language education',
    content: 'careers-listing',
  },
  'become-a-tutor': {
    title: 'Become a Tutor | ZabanYar',
    description: 'Share your language expertise. Join thousands of tutors earning on ZabanYar.',
    heroTitle: 'Share Your Language Expertise',
    heroSubtitle: 'Join thousands of tutors earning on their own terms',
    content: 'tutor-onboarding',
  },
  organizations: {
    title: 'Language Training for Organizations | ZabanYar',
    description: 'Enterprise language training solutions for teams and organizations.',
    heroTitle: 'Language Training for Organizations',
    heroSubtitle: 'Empower your team with language skills',
    content: 'organization-landing',
  },
  privacy: {
    title: 'Privacy Policy | ZabanYar',
    description: 'ZabanYar privacy policy. Learn how we protect your data and privacy.',
    heroTitle: 'Privacy Policy',
    heroSubtitle: 'How we protect your data and privacy',
    content: 'legal-content:privacy',
  },
  terms: {
    title: 'Terms of Service | ZabanYar',
    description: 'ZabanYar terms of service. Read our terms and conditions.',
    heroTitle: 'Terms of Service',
    heroSubtitle: 'Our terms and conditions',
    content: 'legal-content:terms',
  },
};

function generatePublicPage(route: string, meta: typeof publicPages[string]) {
  const isLegal = route === 'privacy' || route === 'terms';
  const legalContent = route === 'privacy' ? 'privacyPolicy' : 'termsOfService';

  if (isLegal) {
    return `import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '${meta.title}',
  description: '${meta.description}',
};

export default function ${legalContent}Page() {
  return (
    <div className="relative">
      <section className="hero-vignette py-16 sm:py-20 lg:py-24">
        <div className="section-padding max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground mb-4 animate-slide-up">${meta.heroTitle}</h1>
          <p className="text-lg text-muted-foreground animate-slide-up" style={{ animationDelay: '100ms' }}>Last updated: July 2025</p>
        </div>
      </section>
      <section className="section-padding">
        <div className="max-w-4xl mx-auto prose-zy">
          <div className="space-y-8 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2>
              <p className="text-muted-foreground leading-7 mb-4">We collect information you provide directly, including your name, email address, and language learning preferences when you create an account or use our services.</p>
              <p className="text-muted-foreground leading-7">We also collect usage data automatically, including pages visited, features used, and device information to improve our platform.</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-4">2. How We Use Your Information</h2>
              <p className="text-muted-foreground leading-7 mb-4">We use your information to provide and improve our language tutoring services, match you with suitable tutors, process payments, and communicate important updates.</p>
              <p className="text-muted-foreground leading-7">We may also use anonymized data for analytics and to improve the overall user experience on our platform.</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-4">3. Data Protection</h2>
              <p className="text-muted-foreground leading-7 mb-4">We implement industry-standard security measures to protect your personal information, including encryption, access controls, and regular security audits.</p>
              <p className="text-muted-foreground leading-7">Your data is stored securely and only accessible to authorized personnel who need it to perform their duties.</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-4">4. Your Rights</h2>
              <p className="text-muted-foreground leading-7 mb-4">You have the right to access, correct, or delete your personal data at any time. You can manage your privacy settings through your account dashboard.</p>
              <p className="text-muted-foreground leading-7">If you have questions about our data practices, please contact our privacy team at privacy@zabanyar.com.</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-4">5. Cookies</h2>
              <p className="text-muted-foreground leading-7">We use essential cookies to maintain your session and preferences. Analytics cookies help us understand how you use our platform so we can improve it.</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold mb-4">6. Contact</h2>
              <p className="text-muted-foreground leading-7">For any privacy-related questions, contact us at privacy@zabanyar.com or through our contact page.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}`;
  }

  return `'use client';

import { useState, useEffect } from 'react';
import type { Metadata } from 'next';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import {
  Search, Filter, ArrowRight, Globe, BookOpen, Users, Award, Star, MessageSquare, Phone, Mail, MapPin, ChevronRight, CheckCircle, Zap, Shield, Heart, TrendingUp
} from 'lucide-react';

export default function ${route.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join('')}Page() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<unknown[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setData([]);
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Globe className="w-4 h-4" />
              <span>ZabanYar</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              ${meta.heroTitle}
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              ${meta.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="shadow-elevated press-effect">
                Get Started <ArrowRight className="ms-2 w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" className="press-effect">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="section-padding">
        <div className="max-w-7xl mx-auto">
          ${meta.content === 'tutor-listing' ? generateTutorListing() : ''}
          ${meta.content === 'category-grid' ? generateCategoryGrid() : ''}
          ${meta.content === 'pricing-plans' ? generatePricingContent() : ''}
          ${meta.content === 'about-content' ? generateAboutContent() : ''}
          ${meta.content === 'contact-form' ? generateContactContent() : ''}
          ${meta.content === 'help-center' ? generateHelpContent() : ''}
          ${meta.content === 'faq-content' ? generateFAQContent() : ''}
          ${meta.content === 'careers-listing' ? generateCareersContent() : ''}
          ${meta.content === 'tutor-onboarding' ? generateTutorOnboarding() : ''}
          ${meta.content === 'organization-landing' ? generateOrgContent() : ''}
          ${meta.content === 'blog-listing' ? generateBlogListing() : ''}
          ${meta.content === 'tutor-search' ? generateTutorSearch() : ''}
        </div>
      </section>
    </div>
  );
}

function generateTutorListing() {
  return `
          {/* Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input placeholder="Search tutors by name, language, or specialty..." className="ps-12 h-12 rounded-xl" />
            </div>
            <Button variant="outline" className="h-12 gap-2 rounded-xl">
              <Filter className="w-4 h-4" /> Filters
            </Button>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Active Tutors', value: '500+', icon: Users },
              { label: 'Languages', value: '20+', icon: Globe },
              { label: 'Avg Rating', value: '4.8', icon: Star },
              { label: 'Lessons Given', value: '50K+', icon: BookOpen },
            ].map((stat) => (
              <Card key={stat.label} className="glass-card">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tutor Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="glass-card overflow-hidden hover-lift group">
                <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                      <Users className="w-10 h-10 text-primary/60" />
                    </div>
                  </div>
                  <Badge className="absolute top-3 end-3">Featured</Badge>
                </div>
                <CardContent className="p-5">
                  <h3 className="font-semibold text-lg mb-1">Tutor Name</h3>
                  <p className="text-sm text-muted-foreground mb-3">English, German | Conversational Practice</p>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      <span className="font-medium">4.9</span>
                      <span className="text-muted-foreground">(127 reviews)</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xl font-bold text-primary">\\$25</span>
                      <span className="text-muted-foreground text-sm">/hour</span>
                    </div>
                    <Button size="sm" className="press-effect">View Profile</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center mt-10">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" disabled>Previous</Button>
              <Button size="sm" variant="default">1</Button>
              <Button size="sm" variant="outline">2</Button>
              <Button size="sm" variant="outline">3</Button>
              <Button size="sm" variant="outline">Next</Button>
            </div>
          </div>`;
}

function generateCategoryGrid() {
  return `
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {['English', 'German', 'French', 'Spanish', 'Arabic', 'Persian', 'Japanese', 'Korean', 'Chinese', 'Italian', 'Portuguese', 'Russian', 'Turkish', 'Dutch', 'Swedish', 'Hindi', 'Urdu', 'Latin', 'Greek', 'Hebrew'].map((lang) => (
              <Card key={lang} className="glass-card hover-lift cursor-pointer group overflow-hidden">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                    <Globe className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-1">{lang}</h3>
                  <p className="text-sm text-muted-foreground">45 tutors available</p>
                  <div className="mt-3 flex items-center justify-center gap-1 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <ChevronRight className="w-4 h-4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>`;
}

function generatePricingContent() {
  return `
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { name: 'Basic', price: 'Free', period: '', features: ['Browse tutors', 'Book trial lessons', 'Basic messaging', 'Progress tracking'], cta: 'Get Started', popular: false },
              { name: 'Pro', price: '\\$29', period: '/month', features: ['Everything in Basic', 'Unlimited lessons', 'Priority matching', 'Advanced analytics', 'Recording access', 'Certificate of completion'], cta: 'Start Pro Trial', popular: true },
              { name: 'Organization', price: 'Custom', period: '', features: ['Everything in Pro', 'Team management', 'Custom reporting', 'Dedicated support', 'Bulk pricing', 'SLA guarantee'], cta: 'Contact Sales', popular: false },
            ].map((plan) => (
              <Card key={plan.name} className={\`glass-card relative \${plan.popular ? 'border-primary shadow-glow scale-105' : ''}\`}>
                {plan.popular && <div className="absolute -top-3 inset-x-0 flex justify-center"><Badge className="bg-primary text-primary-foreground px-4">Most Popular</Badge></div>}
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
                  <Button className={\`w-full \${plan.popular ? '' : 'variant-outline'}\`} size="lg">{plan.cta}</Button>
                </CardContent>
              </Card>
            ))}
          </div>`;
}

function generateAboutContent() {
  return `
          {/* Mission */}
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
            <p className="text-lg text-muted-foreground leading-7">
              ZabanYar is dedicated to making language learning accessible, effective, and enjoyable for everyone.
              We connect passionate tutors with motivated learners worldwide, creating a global community
              of language enthusiasts.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            {[
              { value: '10,000+', label: 'Active Learners' },
              { value: '500+', label: 'Expert Tutors' },
              { value: '50,000+', label: 'Lessons Completed' },
              { value: '30+', label: 'Countries' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl sm:text-4xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Values */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Heart, title: 'Student-First', desc: 'Every decision we make starts with what is best for our learners.' },
              { icon: Shield, title: 'Quality', desc: 'We rigorously vet every tutor to ensure the highest quality of instruction.' },
              { icon: Zap, title: 'Innovation', desc: 'We leverage technology to create immersive and effective learning experiences.' },
            ].map((v) => (
              <Card key={v.title} className="glass-card">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <v.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{v.title}</h3>
                  <p className="text-sm text-muted-foreground">{v.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>`;
}

function generateContactContent() {
  return `
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Contact Form */}
            <Card className="glass-card">
              <CardContent className="p-6 sm:p-8 space-y-5">
                <h2 className="text-2xl font-bold">Send us a Message</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div><label className="text-sm font-medium mb-1.5 block">Full Name</label><Input placeholder="Your name" /></div>
                  <div><label className="text-sm font-medium mb-1.5 block">Email</label><Input type="email" placeholder="you@example.com" /></div>
                </div>
                <div><label className="text-sm font-medium mb-1.5 block">Subject</label><Input placeholder="How can we help?" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Message</label><textarea className="w-full min-h-[140px] rounded-xl border border-input bg-transparent px-4 py-3 text-sm" placeholder="Tell us more..." /></div>
                <Button className="w-full" size="lg">Send Message</Button>
              </CardContent>
            </Card>

            {/* Contact Info */}
            <div className="space-y-6">
              {[
                { icon: Mail, title: 'Email', detail: 'support@zabanyar.com' },
                { icon: Phone, title: 'Phone', detail: '+98 21 1234 5678' },
                { icon: MapPin, title: 'Office', detail: 'Tehran, Iran' },
              ].map((c) => (
                <Card key={c.title} className="glass-card">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <c.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{c.title}</p>
                      <p className="text-sm text-muted-foreground">{c.detail}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>`;
}

function generateHelpContent() {
  return `
          <div className="max-w-3xl mx-auto">
            <div className="relative mb-8">
              <Search className="absolute start-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input placeholder="Search help articles..." className="ps-12 h-14 rounded-xl text-lg" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['Getting Started', 'Account & Billing', 'Finding a Tutor', 'Booking Lessons', 'Technical Issues', 'For Tutors', 'Privacy & Security', 'Accessibility'].map((topic) => (
                <Card key={topic} className="glass-card hover-lift cursor-pointer">
                  <CardContent className="p-5 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium">{topic}</h3>
                      <p className="text-sm text-muted-foreground">5 articles</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>`;
}

function generateFAQContent() {
  const faqs = [
    { q: 'How do I find a language tutor?', a: 'Browse our tutor directory, use filters for language, price, and availability, then book a trial lesson.' },
    { q: 'What languages can I learn?', a: 'We offer tutoring in 20+ languages including English, German, French, Spanish, Arabic, Persian, Japanese, Korean, and more.' },
    { q: 'How much do lessons cost?', a: 'Lesson prices vary by tutor, typically ranging from $10 to $50 per hour. Many tutors offer discounted trial lessons.' },
    { q: 'Can I get a refund?', a: 'Yes, we offer a satisfaction guarantee. If you are not happy with a lesson, contact support within 24 hours for a full refund.' },
    { q: 'How do I become a tutor?', a: 'Sign up, complete your profile with qualifications and experience, set your availability and rates, and start receiving students.' },
    { q: 'Is there a mobile app?', a: 'Our platform is fully responsive and works great on mobile browsers. A native app is coming soon.' },
  ];
  return `
          <div className="max-w-3xl mx-auto space-y-4">
            ${faqs.map((faq, i) => `
            <Card key={i} className="glass-card">
              <CardContent className="p-5">
                <h3 className="font-semibold text-lg mb-2">{faq.q}</h3>
                <p className="text-muted-foreground leading-7">{faq.a}</p>
              </CardContent>
            </Card>`).join('')}
          </div>`;
}

function generateCareersContent() {
  return `
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Work at ZabanYar?</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Join a passionate team building the future of language education.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[
                { icon: Zap, title: 'Innovation', desc: 'Work on cutting-edge EdTech that impacts millions of learners.' },
                { icon: Heart, title: 'Mission-Driven', desc: 'Help break language barriers and connect people worldwide.' },
                { icon: TrendingUp, title: 'Growth', desc: 'Grow your career with mentorship, learning budgets, and advancement paths.' },
              ].map((b) => (
                <Card key={b.title} className="glass-card text-center">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4"><b.icon className="w-6 h-6 text-primary" /></div>
                    <h3 className="font-semibold mb-2">{b.title}</h3>
                    <p className="text-sm text-muted-foreground">{b.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <h3 className="text-2xl font-bold mb-6">Open Positions</h3>
            <div className="space-y-4">
              {[
                { title: 'Senior Full-Stack Engineer', dept: 'Engineering', location: 'Remote' },
                { title: 'Product Designer', dept: 'Design', location: 'Remote' },
                { title: 'Content Marketing Manager', dept: 'Marketing', location: 'Tehran / Remote' },
                { title: 'Customer Success Manager', dept: 'Support', location: 'Remote' },
              ].map((job) => (
                <Card key={job.title} className="glass-card hover-lift cursor-pointer">
                  <CardContent className="p-5 flex items-center justify-between flex-wrap gap-3">
                    <div>
                      <h4 className="font-semibold">{job.title}</h4>
                      <p className="text-sm text-muted-foreground">{job.dept} · {job.location}</p>
                    </div>
                    <Button variant="outline" size="sm">Apply <ArrowRight className="ms-1 w-4 h-4" /></Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>`;
}

function generateTutorOnboarding() {
  return `
          <div className="max-w-4xl mx-auto">
            {/* Steps */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
              {[
                { step: '01', title: 'Sign Up', desc: 'Create your tutor account in minutes' },
                { step: '02', title: 'Complete Profile', desc: 'Add your qualifications, languages, and experience' },
                { step: '03', title: 'Set Availability', desc: 'Choose your schedule and hourly rate' },
                { step: '04', title: 'Start Teaching', desc: 'Begin receiving students and earning' },
              ].map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-14 h-14 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-4 text-xl font-bold">{s.step}</div>
                  <h3 className="font-semibold mb-1">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
            {/* Benefits */}
            <h2 className="text-2xl font-bold text-center mb-8">Why Tutor on ZabanYar?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Award, title: 'Competitive Earnings', desc: 'Set your own rates and keep up to 85% of lesson fees.' },
                { icon: Users, title: 'Global Students', desc: 'Access learners from 30+ countries worldwide.' },
                { icon: BookOpen, title: 'Flexible Schedule', desc: 'Teach when you want, from anywhere in the world.' },
                { icon: MessageSquare, title: 'Built-in Tools', desc: 'Video calling, messaging, scheduling, and payments all in one place.' },
                { icon: Shield, title: 'Payment Protection', desc: 'Guaranteed payment for every completed lesson.' },
                { icon: TrendingUp, title: 'Growth Support', desc: 'Teacher training, analytics, and marketing support.' },
              ].map((b) => (
                <Card key={b.title} className="glass-card">
                  <CardContent className="p-6">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4"><b.icon className="w-5 h-5 text-primary" /></div>
                    <h3 className="font-semibold mb-2">{b.title}</h3>
                    <p className="text-sm text-muted-foreground">{b.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-12">
              <Button size="lg" className="shadow-elevated press-effect">Apply to Become a Tutor <ArrowRight className="ms-2 w-4 h-4" /></Button>
            </div>
          </div>`;
}

function generateOrgContent() {
  return `
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h2 className="text-3xl font-bold mb-4">Language Training That Scales</h2>
                <p className="text-muted-foreground leading-7 mb-6">
                  ZabanYar for Organizations provides comprehensive language training solutions
                  for companies, schools, and government agencies. Track progress, manage teams,
                  and measure ROI.
                </p>
                <ul className="space-y-3">
                  {['Custom learning paths', 'Team analytics dashboard', 'Dedicated account manager', 'Bulk pricing discounts', 'Progress reports', 'API integration'].map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm"><CheckCircle className="w-4 h-4 text-primary shrink-0" /><span>{f}</span></li>
                  ))}
                </ul>
              </div>
              <Card className="glass-card overflow-hidden">
                <div className="h-64 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                  <div className="text-center"><Users className="w-16 h-16 text-primary/40 mx-auto mb-3" /><p className="text-muted-foreground">Enterprise Dashboard Preview</p></div>
                </div>
              </Card>
            </div>
            <div className="text-center">
              <Button size="lg" className="shadow-elevated press-effect">Contact Sales <ArrowRight className="ms-2 w-4 h-4" /></Button>
            </div>
          </div>`;
}

function generateBlogListing() {
  return `
          {/* Featured */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Featured Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 2 }).map((_, i) => (
                <Card key={i} className="glass-card overflow-hidden hover-lift group cursor-pointer">
                  <div className="h-48 bg-gradient-to-br from-primary/20 to-primary/5" />
                  <CardContent className="p-6">
                    <Badge variant="secondary" className="mb-3">Featured</Badge>
                    <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">How to Learn Any Language in 90 Days</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">A comprehensive guide to rapid language acquisition using proven techniques and modern tools.</p>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Jan 15, 2025</span><span>8 min read</span><span>1.2K views</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2 mb-8">
            {['All', 'English', 'German', 'French', 'Spanish', 'IELTS', 'Grammar', 'Vocabulary', 'Speaking'].map((cat, i) => (
              <Badge key={cat} variant={i === 0 ? 'default' : 'outline'} className="cursor-pointer px-4 py-1.5">{cat}</Badge>
            ))}
          </div>

          {/* Article Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <Card key={i} className="glass-card overflow-hidden hover-lift group cursor-pointer">
                <div className="h-40 bg-gradient-to-br from-primary/15 to-primary/5" />
                <CardContent className="p-5">
                  <Badge variant="secondary" className="mb-2 text-xs">English Learning</Badge>
                  <h3 className="font-semibold mb-2 line-clamp-2 group-hover:text-primary transition-colors">10 Essential English Phrases for Everyday Conversations</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">Master these common phrases to sound more natural in your daily English conversations.</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>5 min read</span><span>Dec 20, 2024</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Load More */}
          <div className="flex justify-center mt-10">
            <Button variant="outline" size="lg">Load More Articles</Button>
          </div>`;
}

function generateTutorSearch() {
  return `
          {/* Advanced Search Form */}
          <Card className="glass-card max-w-3xl mx-auto mb-12">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium mb-1.5 block">Language</label><Input placeholder="e.g. English, German" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Proficiency Level</label><Input placeholder="Beginner, Intermediate, Advanced" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Min Price (USD/hour)</label><Input type="number" placeholder="10" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Max Price (USD/hour)</label><Input type="number" placeholder="50" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Availability</label><Input placeholder="Weekdays, Weekends" /></div>
                <div><label className="text-sm font-medium mb-1.5 block">Teaching Style</label><Input placeholder="Conversational, Structured" /></div>
              </div>
              <div className="flex gap-3">
                <Button className="flex-1">Search Tutors</Button>
                <Button variant="outline">Reset</Button>
              </div>
            </CardContent>
          </Card>
          <div className="text-center text-muted-foreground py-12">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>Use the form above to find your ideal tutor</p>
          </div>`;
}
`;
}

// Write all public pages
for (const [route, meta] of Object.entries(publicPages)) {
  const content = generatePublicPage(route, meta);
  const dir = path.join(BASE, 'app', '(public)', route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'page.tsx'), content);
  console.log(`Created: src/app/(public)/${route}/page.tsx`);
}

// ═══════════════════════════════════════════════════════════
// BLOG DYNAMIC PAGES
// ═══════════════════════════════════════════════════════════

const blogSlugPage = `'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, ArrowRight, Calendar, Clock, Eye, Heart, Bookmark, Share2, User, ChevronRight, MessageSquare } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';

export default function BlogArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  const [loading, setLoading] = useState(true);
  const [article, setArticle] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const res = await fetch(\\\`/api/blog/\\\${slug}\\\`);
        if (res.ok) setArticle(await res.json());
      } catch {}
      setLoading(false);
    }
    fetchArticle();
  }, [slug]);

  if (loading) {
    return (
      <div className="section-padding max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-64 w-full" />
        <div className="space-y-3"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="section-padding">
        <EmptyState icon={BookOpen} title="Article not found" description="The article you are looking for does not exist or has been removed." />
      </div>
    );
  }

  return (
    <div className="relative">
      <article className="section-padding max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <a href="/" className="hover:text-foreground">Home</a><ChevronRight className="w-4 h-4" />
          <a href="/blog" className="hover:text-foreground">Blog</a><ChevronRight className="w-4 h-4" />
          <span className="text-foreground">{article.title as string}</span>
        </nav>

        {/* Header */}
        <header className="mb-8">
          <Badge variant="secondary" className="mb-4">{article.categoryName || 'Language Learning'}</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">{article.title as string}</h1>
          <p className="text-lg text-muted-foreground mb-6">{article.excerpt as string}</p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><User className="w-4 h-4" /><span>{article.authorName || 'ZabanYar Team'}</span></div>
            <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /><span>{new Date(article.publishedAt as string).toLocaleDateString()}</span></div>
            <div className="flex items-center gap-2"><Clock className="w-4 h-4" /><span>{article.readingTime || 5} min read</span></div>
            <div className="flex items-center gap-2"><Eye className="w-4 h-4" /><span>{(article.viewCount || 0) as number} views</span></div>
          </div>
        </header>

        {/* Cover Image */}
        <div className="rounded-2xl overflow-hidden mb-8 h-64 sm:h-80 bg-gradient-to-br from-primary/20 to-primary/5" />

        {/* Content */}
        <div className="prose-zy mb-12" dangerouslySetInnerHTML={{ __html: article.content as string }} />

        <Separator className="my-8" />

        {/* Actions */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2"><Heart className="w-4 h-4" /> {(article.likeCount || 0) as number}</Button>
            <Button variant="outline" size="sm" className="gap-2"><Bookmark className="w-4 h-4" /> Save</Button>
            <Button variant="outline" size="sm" className="gap-2"><Share2 className="w-4 h-4" /> Share</Button>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageSquare className="w-4 h-4" /><span>{(article.commentCount || 0) as number} comments</span>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Comments Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Comments</h2>
          <div className="mb-6">
            <textarea className="w-full min-h-[100px] rounded-xl border border-input bg-transparent px-4 py-3 text-sm" placeholder="Write a comment..." />
            <Button className="mt-3" size="sm">Post Comment</Button>
          </div>
          <div className="text-center text-muted-foreground py-8">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Be the first to comment</p>
          </div>
        </section>
      </article>

      {/* Related Articles */}
      <section className="section-padding border-t">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="glass-card hover-lift cursor-pointer">
                <div className="h-32 bg-gradient-to-br from-primary/15 to-primary/5" />
                <CardContent className="p-4">
                  <Badge variant="secondary" className="mb-2 text-xs">Related</Badge>
                  <h3 className="font-semibold text-sm line-clamp-2">Related Article Title</h3>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}`;

fs.writeFileSync(path.join(BASE, 'app', '(public)', 'blog', '[slug]', 'page.tsx'), blogSlugPage);
console.log('Created: src/app/(public)/blog/[slug]/page.tsx');

// Blog category page
const blogCategoryPage = `'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronRight } from 'lucide-react';

export default function BlogCategoryPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [loading, setLoading] = useState(true);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  return (
    <div className="section-padding max-w-6xl mx-auto">
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
        <a href="/" className="hover:text-foreground">Home</a><ChevronRight className="w-4 h-4" />
        <a href="/blog" className="hover:text-foreground">Blog</a><ChevronRight className="w-4 h-4" />
        <span className="text-foreground capitalize">{slug.replace(/-/g, ' ')}</span>
      </nav>
      <h1 className="text-3xl sm:text-4xl font-bold mb-8 capitalize">{slug.replace(/-/g, ' ')} Articles</h1>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="space-y-3"><Skeleton className="h-40 w-full" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>)}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="glass-card hover-lift cursor-pointer">
              <div className="h-40 bg-gradient-to-br from-primary/15 to-primary/5" />
              <CardContent className="p-5">
                <Badge variant="secondary" className="mb-2 text-xs capitalize">{slug.replace(/-/g, ' ')}</Badge>
                <h3 className="font-semibold mb-2 line-clamp-2">Article Title in {slug.replace(/-/g, ' ')}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">Article excerpt goes here.</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}`;

fs.writeFileSync(path.join(BASE, 'app', '(public)', 'blog', 'category', '[slug]', 'page.tsx'), blogCategoryPage);
console.log('Created: src/app/(public)/blog/category/[slug]/page.tsx');

// Blog tag page (similar structure)
const blogTagPage = blogCategoryPage.replace(/Category/g, 'Tag').replace(/category/g, 'tag');
fs.writeFileSync(path.join(BASE, 'app', '(public)', 'blog', 'tag', '[slug]', 'page.tsx'), blogTagPage);
console.log('Created: src/app/(public)/blog/tag/[slug]/page.tsx');

console.log('\\nAll public pages created successfully!');