'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TutorCard, type TutorCardData } from '@/components/shared/tutor-card';
import { useNavigation } from '@/stores';
import { useTranslation } from '@/i18n';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocaleStore } from '@/stores';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

export function FeaturedTutorsSection() {
  const { t } = useTranslation();
  const { setView } = useNavigation();
  const [tutors, setTutors] = useState<TutorCardData[]>([]);

  useEffect(() => {
    fetch('/api/tutors?sort=recommended&limit=6&featured=true')
      .then((r) => r.json())
      .then((data) => setTutors(data.tutors || []))
      .catch(() => {});
  }, []);

  const { direction } = useLocaleStore();
  const isRtl = direction === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section id="featured-tutors-section" className="py-20 sm:py-28 lg:py-36">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-16 sm:mb-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={spring}
          >
            <Badge
              variant="secondary"
              className="mb-5 px-4 py-1.5 text-xs font-medium tracking-wide uppercase border-0 bg-primary/8 text-primary"
            >
              <Sparkles className="h-3.5 w-3.5 me-1.5" />
              {t('featured', 'title')}
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {t('featured', 'title')}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg mt-3 leading-relaxed">
              {t('featured', 'subtitle')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ ...spring, delay: 0.1 }}
            className="hidden sm:block shrink-0"
          >
            <Button
              variant="outline"
              className="gap-2 rounded-xl h-10 text-sm font-medium"
              onClick={() => setView('marketplace')}
            >
              {t('common', 'seeAll')}
              <ArrowIcon className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>

        {/* Tutors Grid */}
        {tutors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {tutors.map((tutor, i) => (
              <TutorCard key={tutor.id} tutor={tutor} index={i} />
            ))}
          </div>
        ) : (
          /* Loading Skeletons */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-2xl bg-card p-6 space-y-5 shadow-soft',
                )}
              >
                <div className="flex justify-between">
                  <div className="h-5 w-16 shimmer rounded-full" />
                  <div className="h-8 w-8 shimmer rounded-full" />
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shimmer rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-28 shimmer rounded" />
                    <div className="h-3 w-20 shimmer rounded" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3.5 w-full shimmer rounded" />
                  <div className="h-3.5 w-4/5 shimmer rounded" />
                </div>
                <div className="flex gap-5">
                  <div className="h-3 w-14 shimmer rounded" />
                  <div className="h-3 w-16 shimmer rounded" />
                  <div className="h-3 w-14 shimmer rounded" />
                </div>
                <div className="flex justify-between pt-4 border-t border-border/50">
                  <div className="h-6 w-16 shimmer rounded" />
                  <div className="h-9 w-24 shimmer rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mobile See All */}
        <div className="mt-10 text-center sm:hidden">
          <Button
            variant="outline"
            className="gap-2 rounded-xl h-10 text-sm font-medium"
            onClick={() => setView('marketplace')}
          >
            {t('common', 'seeAll')}
            <ArrowIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}