'use client';

import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, Eye, Heart, Bookmark, Share2, User, ChevronRight, MessageSquare, BookOpen } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { safeJsonLd } from '@/lib/security/sanitization';

const SITE_URL = 'https://zabanyar.com';

function buildArticleJsonLd(article: Record<string, unknown>) {
  const title = String(article.title || '');
  const excerpt = String(article.excerpt || article.metaDescription || '');
  const slug = String(article.slug || '');
  const coverImage = article.coverImage
    ? String(article.coverImage)
    : article.ogImage
      ? String(article.ogImage)
      : `${SITE_URL}/og-default.png`;
  const publishedAt = article.publishedAt
    ? new Date(String(article.publishedAt)).toISOString()
    : new Date().toISOString();
  const updatedAt = article.updatedAt
    ? new Date(String(article.updatedAt)).toISOString()
    : publishedAt;

  const authorName = String(article.authorName || 'تیم زبان‌یار');

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: excerpt,
    image: coverImage,
    url: `${SITE_URL}/blog/${slug}`,
    datePublished: publishedAt,
    dateModified: updatedAt,
    author: {
      '@type': 'Organization',
      name: authorName,
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'زبان‌یار',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/blog/${slug}`,
    },
  };
}

export default function BlogArticlePage() {
  const params = useParams();
  const slug = params.slug as string;
  const [loading, setLoading] = useState(true);
  const [article, setArticle] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    async function fetchArticle() {
      try {
        const res = await fetch('/api/blog/' + slug);
        if (res.ok) setArticle(await res.json());
      } catch { /* empty */ }
      setLoading(false);
    }
    fetchArticle();
  }, [slug]);

  // Inject JSON-LD into document head when article is loaded
  useEffect(() => {
    if (!article) return;

    const jsonLd = buildArticleJsonLd(article);
    const scriptId = 'article-jsonld';

    // Remove any existing script
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById(scriptId);
      if (el) el.remove();
    };
  }, [article]);

  const jsonLdString = useMemo(() => {
    if (!article) return null;
    return safeJsonLd(buildArticleJsonLd(article));
  }, [article]);

  if (loading) {
    return (
      <div className="section-padding max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-64 w-full rounded-2xl" />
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
      {/* JSON-LD structured data */}
      {jsonLdString && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString }}
        />
      )}

      <article className="section-padding max-w-4xl mx-auto">
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8 flex-wrap">
          <a href="/" className="hover:text-foreground">Home</a><ChevronRight className="w-4 h-4" />
          <a href="/blog" className="hover:text-foreground">Blog</a><ChevronRight className="w-4 h-4" />
          <span className="text-foreground truncate max-w-[200px]">{String(article.title)}</span>
        </nav>
        <header className="mb-8">
          <Badge variant="secondary" className="mb-4">Language Learning</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">{String(article.title)}</h1>
          <p className="text-lg text-muted-foreground mb-6">{String(article.excerpt || '')}</p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2"><User className="w-4 h-4" /><span>{String(article.authorName || 'ZabanYar Team')}</span></div>
            <div className="flex items-center gap-2"><Calendar className="w-4 h-4" /><span>{article.publishedAt ? new Date(String(article.publishedAt)).toLocaleDateString() : ''}</span></div>
            <div className="flex items-center gap-2"><Clock className="w-4 h-4" /><span>{String(article.readingTime || 5)} min read</span></div>
            <div className="flex items-center gap-2"><Eye className="w-4 h-4" /><span>{String(article.viewCount || 0)} views</span></div>
          </div>
        </header>
        <div className="rounded-2xl overflow-hidden mb-8 h-64 sm:h-80 bg-gradient-to-br from-primary/20 to-primary/5" />
        <div className="prose-zy mb-12" dangerouslySetInnerHTML={{ __html: String(article.content || '') }} />
        <Separator className="my-8" />
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="gap-2"><Heart className="w-4 h-4" /> {String(article.likeCount || 0)}</Button>
            <Button variant="outline" size="sm" className="gap-2"><Bookmark className="w-4 h-4" /> Save</Button>
            <Button variant="outline" size="sm" className="gap-2"><Share2 className="w-4 h-4" /> Share</Button>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MessageSquare className="w-4 h-4" /><span>{String(article.commentCount || 0)} comments</span>
          </div>
        </div>
        <Separator className="my-8" />
        <section>
          <h2 className="text-2xl font-bold mb-6">Comments</h2>
          <div className="mb-6">
            <textarea className="w-full min-h-[100px] rounded-xl border border-input bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus-visible:border-primary/40 focus-visible:ring-primary/15 focus-visible:ring-[3px] outline-none transition-all duration-200 hover:border-border/80 dark:bg-input/30" placeholder="Write a comment..." />
            <Button className="mt-3" size="sm">Post Comment</Button>
          </div>
          <div className="text-center text-muted-foreground py-8">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Be the first to comment</p>
          </div>
        </section>
      </article>
      <section className="section-padding border-t">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <Card key={i} className="glass-card hover-lift cursor-pointer">
                <div className="h-32 bg-gradient-to-br from-primary/15 to-primary/5" />
                <CardContent className="p-4"><Badge variant="secondary" className="mb-2 text-xs">Related</Badge><h3 className="font-semibold text-sm line-clamp-2">Related Article Title</h3></CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}