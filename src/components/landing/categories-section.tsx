'use client';

import { motion } from 'framer-motion';
import { Layers } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import {
  Briefcase, MessageCircle, FileCheck, Baby,
  BookOpen, Mic, Globe, Plane,
} from 'lucide-react';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.15 },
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

const categories = [
  { key: 'business', icon: Briefcase, gradient: 'from-emerald-500/12 to-teal-500/12 dark:from-emerald-400/10 dark:to-teal-400/10', iconColor: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'conversation', icon: MessageCircle, gradient: 'from-cyan-500/12 to-teal-500/12 dark:from-cyan-400/10 dark:to-teal-400/10', iconColor: 'text-cyan-600 dark:text-cyan-400' },
  { key: 'exam', icon: FileCheck, gradient: 'from-amber-500/12 to-orange-500/12 dark:from-amber-400/10 dark:to-orange-400/10', iconColor: 'text-amber-600 dark:text-amber-400' },
  { key: 'kids', icon: Baby, gradient: 'from-rose-500/12 to-pink-500/12 dark:from-rose-400/10 dark:to-pink-400/10', iconColor: 'text-rose-500 dark:text-rose-400' },
  { key: 'grammar', icon: BookOpen, gradient: 'from-teal-500/12 to-emerald-500/12 dark:from-teal-400/10 dark:to-emerald-400/10', iconColor: 'text-teal-600 dark:text-teal-400' },
  { key: 'pronunciation', icon: Mic, gradient: 'from-cyan-500/12 to-sky-500/12 dark:from-cyan-400/10 dark:to-sky-400/10', iconColor: 'text-cyan-600 dark:text-cyan-400' },
  { key: 'culture', icon: Globe, gradient: 'from-emerald-500/12 to-cyan-500/12 dark:from-emerald-400/10 dark:to-cyan-400/10', iconColor: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'travel', icon: Plane, gradient: 'from-orange-500/12 to-amber-500/12 dark:from-orange-400/10 dark:to-amber-400/10', iconColor: 'text-orange-500 dark:text-orange-400' },
];

export function CategoriesSection() {
  const { t } = useTranslation();

  return (
    <section id="categories-section" className="py-20 sm:py-28 lg:py-36">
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
            <Layers className="h-3.5 w-3.5 me-1.5" />
            {t('ui', 'learningPaths')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('categories', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('categories', 'subtitle')}
          </p>
        </motion.div>

        {/* Categories Grid */}
        <motion.div
          variants={container}
          initial={false}
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
        >
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.key}
                variants={item}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={spring}
                className={cn(
                  'group relative overflow-hidden rounded-2xl bg-card p-6 sm:p-7',
                  'shadow-soft hover:shadow-elevated',
                  'border border-transparent hover:border-primary/20',
                  'transition-all duration-300',
                )}
              >
                {/* Gradient Icon Container */}
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center mb-5',
                  'bg-gradient-to-br transition-transform duration-300 group-hover:scale-110',
                  cat.gradient,
                )}>
                  <Icon className={cn('h-6 w-6', cat.iconColor)} />
                </div>

                <h3 className="font-semibold text-base tracking-tight group-hover:text-primary transition-colors duration-200">
                  {t('categories', cat.key)}
                </h3>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}