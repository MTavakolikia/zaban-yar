const fs = require('fs');
const path = require('path');
const BASE = '/home/z/my-project/src';

function write(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content);
  console.log('+', filePath.replace(BASE + '/', ''));
}

// Shared hero + page template
function publicPage(name, route, heroTitle, heroSub, pageId) {
  const componentName = name.replace(/[\s-]/g, '').replace(/\b\w/g, (c, i) => i === 0 ? c.toUpperCase() : c) + 'Page';
  return `'use client';

import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import { Search, Filter, ArrowRight, Globe, BookOpen, Users, Award, Star, MessageSquare, Phone, Mail, MapPin, ChevronRight, CheckCircle, Zap, Shield, Heart, TrendingUp, Briefcase, GraduationCap } from 'lucide-react';

export default function ${componentName}() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  return (
    <div className="relative">
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Globe className="w-4 h-4" /><span>ZabanYar</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              ${heroTitle}
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              ${heroSub}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="shadow-elevated press-effect">Get Started <ArrowRight className="ms-2 w-4 h-4" /></Button>
              <Button size="lg" variant="outline" className="press-effect">Learn More</Button>
            </div>
          </div>
        </div>
      </section>
      <section className="section-padding"><div className="max-w-7xl mx-auto">${getPageContent(pageId, loading)}</div></section>
    </div>
  );
}

function getPageContent(id, loading) {
  if (loading) return '<div className="grid grid-cols-1 md:grid-cols-3 gap-6">' + Array(6).fill(0).map(() => '<div className="space-y-3"><div className="h-48 rounded-xl bg-muted/30" /><div className="h-4 w-3/4 rounded bg-muted/30" /><div className="h-4 w-1/2 rounded bg-muted/30" /></div>').join('') + '</div>';

  const pages = {
${getTutorListingContent()}
${getCategoryGridContent()}
${getPricingContent()}
${getAboutContent()}
${getContactContent()}
${getHelpContent()}
${getFAQContent()}
${getCareersContent()}
${getTutorOnboardingContent()}
${getOrgContent()}
${getBlogListingContent()}
${getTutorSearchContent()}
  };
  return pages[id] || pages.default;
}
`;

  // Generate the full content functions inline
  return `// Auto-generated page: ${route}
'use client';

import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import { Search, Filter, ArrowRight, Globe, BookOpen, Users, Award, Star, MessageSquare, Phone, Mail, MapPin, ChevronRight, CheckCircle, Zap, Shield, Heart, TrendingUp, Briefcase, GraduationCap } from 'lucide-react';

export default function ${componentName}() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  return (
    <div className="relative">
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Globe className="w-4 h-4" /><span>ZabanYar</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">
              ${heroTitle}
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>
              ${heroSub}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="shadow-elevated press-effect">Get Started <ArrowRight className="ms-2 w-4 h-4" /></Button>
              <Button size="lg" variant="outline" className="press-effect">Learn More</Button>
            </div>
          </div>
        </div>
      </section>
      <section className="section-padding"><div className="max-w-7xl mx-auto">${getContentForPage(pageId, loading)}</div></section>
    </div>
  );
}
${getContentFunction(pageId)}
`;
}

// I'll write each page separately for reliability
const pages = [
  { route: 'tutors', name: 'Tutors', hero: 'Find Your Perfect Language Tutor', sub: 'Expert tutors for every language, every level, every budget', id: 'tutors' },
  { route: 'find-tutor', name: 'Find Tutor', hero: 'Discover Expert Tutors', sub: 'Use powerful filters to find your ideal language partner', id: 'find-tutor' },
  { route: 'blog', name: 'Blog', hero: 'Language Learning Blog', sub: 'Expert tips, guides, and inspiration for your language journey', id: 'blog' },
  { route: 'categories', name: 'Categories', hero: 'Explore Languages', sub: 'Choose from 20+ languages with expert tutors', id: 'categories' },
  { route: 'pricing', name: 'Pricing', hero: 'Simple, Transparent Pricing', sub: 'Choose the plan that fits your learning goals', id: 'pricing' },
  { route: 'about', name: 'About', hero: 'About ZabanYar', sub: 'Making language learning accessible to everyone', id: 'about' },
  { route: 'contact', name: 'Contact', hero: 'Get In Touch', sub: 'We would love to hear from you', id: 'contact' },
  { route: 'help', name: 'Help', hero: 'How Can We Help?', sub: 'Browse our help topics or search for answers', id: 'help' },
  { route: 'faq', name: 'FAQ', hero: 'Frequently Asked Questions', sub: 'Everything you need to know about ZabanYar', id: 'faq' },
  { route: 'careers', name: 'Careers', hero: 'Join Our Team', sub: 'Help us shape the future of language education', id: 'careers' },
  { route: 'become-a-tutor', name: 'Become a Tutor', hero: 'Share Your Language Expertise', sub: 'Join thousands of tutors earning on their own terms', id: 'become-a-tutor' },
  { route: 'organizations', name: 'Organizations', hero: 'Language Training for Organizations', sub: 'Empower your team with language skills', id: 'organizations' },
];

// Write each page
for (const p of pages) {
  write(path.join(BASE, `app/(public)/${p.route}/page.tsx`), generatePage(p));
}

function generatePage(p) {
  return `'use client';
import { useState, useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/shared/empty-state';
import { Search, Filter, ArrowRight, Globe, BookOpen, Users, Award, Star, MessageSquare, Phone, Mail, MapPin, ChevronRight, CheckCircle, Zap, Shield, Heart, TrendingUp, Briefcase, GraduationCap } from 'lucide-react';

export default function ${p.name.replace(/[\s-]/g, '')}Page() {
  const [loading, setLoading] = useState(true);
  useEffect(() => { const t = setTimeout(() => setLoading(false), 600); return () => clearTimeout(t); }, []);

  return (
    <div className="relative">
      <section className="relative overflow-hidden">
        <div className="mesh-gradient absolute inset-0 opacity-60" />
        <div className="hero-vignette absolute inset-0" />
        <div className="relative section-padding py-16 sm:py-20 lg:py-28">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Globe className="w-4 h-4" /><span>ZabanYar</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tight text-foreground mb-6 animate-slide-up">${p.hero}</h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '100ms' }}>${p.sub}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4 animate-slide-up" style={{ animationDelay: '200ms' }}>
              <Button size="lg" className="shadow-elevated press-effect">Get Started <ArrowRight className="ms-2 w-4 h-4" /></Button>
              <Button size="lg" variant="outline" className="press-effect">Learn More</Button>
            </div>
          </div>
        </div>
      </section>
      <section className="section-padding"><div className="max-w-7xl mx-auto">${contentForId(p.id, loading)}</div></section>
    </div>
  );
}

function contentForId(id, loading) {
  if (loading) return skeletonGrid();
${contentFunctions()}
  return contents[' + 'default'] || '';
}
${allContentFunctions()}
`;
}

function skeletonGrid() {
  return `'<div className="grid grid-cols-1 md:grid-cols-3 gap-6">' + Array(6).fill('<div className="space-y-3"><div className="h-48 rounded-xl bg-muted/30 animate-pulse" /><div className="h-4 w-3/4 rounded bg-muted/30 animate-pulse" /><div className="h-4 w-1/2 rounded bg-muted/30 animate-pulse" /></div>').join('') + '</div>'`;
}

// This approach is getting complex. Let me write each page file directly instead.
console.log('Generating pages directly...');

// I'll write a simpler version of each page