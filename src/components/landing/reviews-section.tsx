'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Quote, CheckCircle, MessageSquareHeart } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: spring,
  },
};

interface ReviewData {
  id: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
  isFeatured: boolean;
  author: { name: string | null; displayName: string | null };
  target: { name: string | null; displayName: string | null; tutorProfile: { headline: string | null } | null };
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'lg' }) {
  const iconSize = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            iconSize,
            s <= Math.round(rating)
              ? 'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400'
              : 'fill-transparent text-muted-foreground/30',
          )}
        />
      ))}
    </div>
  );
}

export function ReviewsSection() {
  const { t } = useTranslation();
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [avgRating, setAvgRating] = useState(4.8);
  const [totalReviews, setTotalReviews] = useState(0);

  useEffect(() => {
    fetch('/api/reviews?limit=6&featured=true')
      .then((r) => r.json())
      .then((data) => {
        setReviews(data.reviews || []);
        if (data.stats) {
          setAvgRating(data.stats.averageRating);
          setTotalReviews(data.stats.totalReviews);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="reviews-section" className="py-20 sm:py-28 lg:py-36">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={spring}
          className="text-center mb-16 sm:mb-20"
        >
          <Badge
            variant="secondary"
            className="mb-5 px-4 py-1.5 text-xs font-medium tracking-wide uppercase border-0 bg-primary/8 text-primary"
          >
            <MessageSquareHeart className="h-3.5 w-3.5 me-1.5" />
            {t('reviews', 'title')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('reviews', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('reviews', 'subtitle')}
          </p>

          {/* Stats Summary — Glass Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={spring}
            className="inline-flex items-center gap-6 sm:gap-8 mt-8 px-6 sm:px-8 py-4 rounded-2xl glass shadow-soft"
          >
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                {avgRating.toFixed(1)}
              </div>
              <StarRating rating={avgRating} size="lg" />
              <p className="text-xs text-muted-foreground mt-1.5 font-medium">
                {t('reviews', 'averageRating')}
              </p>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
                {totalReviews > 0 ? totalReviews.toLocaleString() : '—'}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5 font-medium">
                {t('reviews', 'totalReviews')}
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Reviews Grid */}
        {reviews.length > 0 && (
          <motion.div
            variants={container}
            initial={false}
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
          >
            {reviews.map((review) => (
              <motion.div key={review.id} variants={item}>
                <Card className={cn(
                  'relative p-6 sm:p-7 h-full border-0 group',
                  'shadow-soft hover:shadow-elevated',
                  'transition-all duration-300',
                )}>
                  {/* Subtle Quote Icon */}
                  <Quote className="absolute top-5 end-5 h-10 w-10 text-primary/[0.06] pointer-events-none" />

                  <div className="space-y-4">
                    {/* Stars */}
                    <StarRating rating={review.rating} />

                    {/* Content */}
                    <div>
                      <h4 className="font-semibold text-sm tracking-tight mb-2">{review.title}</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">
                        {review.content}
                      </p>
                    </div>

                    {/* Author */}
                    <div className="flex items-center gap-3 pt-3 border-t border-border/50">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/15 to-teal-500/15 flex items-center justify-center text-primary font-bold text-xs shrink-0">
                        {(review.author.displayName || review.author.name || 'U').charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {review.author.displayName || review.author.name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {review.target.tutorProfile?.headline}
                        </p>
                      </div>
                      <CheckCircle className="h-4 w-4 text-primary/70 shrink-0" />
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Loading Skeletons */}
        {reviews.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className={cn('p-6 sm:p-7 h-full border-0 space-y-5', 'shadow-soft')}>
                <div className="flex gap-0.5">{[...Array(5)].map((_, j) => <div key={j} className="h-3.5 w-3.5 shimmer rounded-sm" />)}</div>
                <div className="h-4 w-36 shimmer rounded" />
                <div className="space-y-2.5">
                  <div className="h-3 w-full shimmer rounded" />
                  <div className="h-3 w-full shimmer rounded" />
                  <div className="h-3 w-3/4 shimmer rounded" />
                </div>
                <div className="flex items-center gap-3 pt-3 border-t border-border/50">
                  <div className="h-10 w-10 shimmer rounded-full shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-24 shimmer rounded" />
                    <div className="h-3 w-32 shimmer rounded" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}