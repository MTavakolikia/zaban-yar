'use client';

import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/i18n';
import { Calendar, Clock, ArrowLeft, ArrowRight, PenLine } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLocaleStore } from '@/stores';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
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

const gradients = [
  'from-primary/20 via-teal-500/15 to-emerald-500/20 dark:from-primary/10 dark:via-teal-400/8 dark:to-emerald-400/10',
  'from-cyan-500/20 via-teal-500/15 to-primary/20 dark:from-cyan-400/10 dark:via-teal-400/8 dark:to-primary/10',
  'from-emerald-500/20 via-primary/15 to-cyan-500/20 dark:from-emerald-400/10 dark:via-primary/8 dark:to-cyan-400/10',
];

export function BlogSection() {
  const { t, locale } = useTranslation();
  const { direction } = useLocaleStore();
  const isRtl = direction === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const posts = [
    {
      title: locale === 'fa' ? t('blogPosts', 'post1Title') : t('blogPosts', 'post1TitleEn'),
      category: locale === 'fa' ? t('blogPosts', 'categoryEducation') : t('blogPosts', 'categoryEducationEn'),
      date: t('ui', 'blogDate1'),
      readTime: 8,
      color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400',
    },
    {
      title: locale === 'fa' ? t('blogPosts', 'post2Title') : t('blogPosts', 'post2TitleEn'),
      category: locale === 'fa' ? t('blogPosts', 'categoryPronunciation') : t('blogPosts', 'categoryPronunciationEn'),
      date: t('ui', 'blogDate2'),
      readTime: 12,
      color: 'bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-400',
    },
    {
      title: locale === 'fa' ? t('blogPosts', 'post3Title') : t('blogPosts', 'post3TitleEn'),
      category: locale === 'fa' ? t('blogPosts', 'categoryExam') : t('blogPosts', 'categoryExamEn'),
      date: t('ui', 'blogDate3'),
      readTime: 15,
      color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400',
    },
  ];

  return (
    <section id="blog-section" className="py-20 sm:py-28 lg:py-36">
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
              <PenLine className="h-3.5 w-3.5 me-1.5" />
              {t('nav', 'blog')}
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              {t('blog', 'title')}
            </h2>
            <p className="text-muted-foreground text-base sm:text-lg mt-3 leading-relaxed">
              {t('blog', 'subtitle')}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ ...spring, delay: 0.1 }}
            className="hidden sm:block shrink-0"
          >
            <Button variant="outline" className="gap-2 rounded-xl h-10 text-sm font-medium">
              {t('common', 'seeAll')}
              <ArrowIcon className="h-4 w-4" />
            </Button>
          </motion.div>
        </div>

        {/* Blog Grid */}
        <motion.div
          variants={container}
          initial={false}
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          {posts.map((post, i) => (
            <motion.div
              key={post.title}
              variants={item}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.98 }}
              transition={spring}
            >
              <Card className={cn(
                'h-full border-0 overflow-hidden group',
                'shadow-soft hover:shadow-elevated',
                'transition-all duration-300',
              )}>
                {/* Gradient Image Placeholder */}
                <div className={cn(
                  'w-full h-48 sm:h-52 bg-gradient-to-br relative overflow-hidden',
                  gradients[i],
                )}>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-background/60 backdrop-blur-sm flex items-center justify-center shadow-soft">
                      <PenLine className="h-7 w-7 text-primary/60" />
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  {/* Category Badge */}
                  <Badge
                    variant="secondary"
                    className={cn('mb-3 text-[11px] font-medium border-0 px-2.5 py-0.5', post.color)}
                  >
                    {post.category}
                  </Badge>

                  {/* Title */}
                  <h3 className="font-semibold text-base tracking-tight mb-3 group-hover:text-primary transition-colors duration-200 line-clamp-2 leading-relaxed">
                    {post.title}
                  </h3>

                  {/* Meta */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readTime} {t('blog', 'minRead')}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Mobile See All */}
        <div className="mt-10 text-center sm:hidden">
          <Button variant="outline" className="gap-2 rounded-xl h-10 text-sm font-medium">
            {t('common', 'seeAll')}
            <ArrowIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}