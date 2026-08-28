'use client';

import { motion } from 'framer-motion';
import { Sparkles, MessageSquare, FileText, BarChart3, Mic, BookOpen, ClipboardList } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.15 },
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

const features = [
  { key: 'chat', icon: MessageSquare, gradient: 'from-emerald-500/12 to-teal-500/12 dark:from-emerald-400/10 dark:to-teal-400/10', iconColor: 'text-emerald-600 dark:text-emerald-400' },
  { key: 'summary', icon: FileText, gradient: 'from-cyan-500/12 to-teal-500/12 dark:from-cyan-400/10 dark:to-teal-400/10', iconColor: 'text-cyan-600 dark:text-cyan-400' },
  { key: 'quiz', icon: BarChart3, gradient: 'from-amber-500/12 to-orange-500/12 dark:from-amber-400/10 dark:to-orange-400/10', iconColor: 'text-amber-600 dark:text-amber-400' },
  { key: 'pronunciation', icon: Mic, gradient: 'from-rose-500/12 to-pink-500/12 dark:from-rose-400/10 dark:to-pink-400/10', iconColor: 'text-rose-500 dark:text-rose-400' },
  { key: 'vocabulary', icon: BookOpen, gradient: 'from-teal-500/12 to-emerald-500/12 dark:from-teal-400/10 dark:to-emerald-400/10', iconColor: 'text-teal-600 dark:text-teal-400' },
  { key: 'homework', icon: ClipboardList, gradient: 'from-cyan-500/12 to-emerald-500/12 dark:from-cyan-400/10 dark:to-emerald-400/10', iconColor: 'text-cyan-600 dark:text-cyan-400' },
];

export function AISection() {
  const { t } = useTranslation();

  return (
    <section id="ai-section" className="py-20 sm:py-28 lg:py-36 relative overflow-hidden">
      {/* Mesh Gradient Background */}
      <div className="absolute inset-0 mesh-gradient pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={spring}
          className="text-center mb-16 sm:mb-20"
        >
          <Badge className="mb-5 px-4 py-1.5 text-xs font-medium tracking-wide uppercase border-0 bg-primary/10 text-primary animate-pulse-glow">
            <Sparkles className="h-3.5 w-3.5 me-1.5" />
            {t('ui', 'aiPoweredBadge')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('ai', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('ai', 'subtitle')}
          </p>
        </motion.div>

        {/* Feature Grid */}
        <motion.div
          variants={container}
          initial={false}
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.key}
                variants={item}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={spring}
              >
                <Card className={cn(
                  'p-6 sm:p-7 h-full border-0 group',
                  'shadow-soft hover:shadow-elevated',
                  'hover:border-primary/20 transition-all duration-300',
                )}>
                  {/* Gradient Icon */}
                  <div className={cn(
                    'w-14 h-14 rounded-xl flex items-center justify-center mb-5',
                    'bg-gradient-to-br transition-transform duration-300 group-hover:scale-110',
                    feature.gradient,
                  )}>
                    <Icon className={cn('h-6 w-6', feature.iconColor)} />
                  </div>

                  <h3 className="font-semibold text-base tracking-tight mb-2 group-hover:text-primary transition-colors duration-200">
                    {t('ai', feature.key)}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t('ai', `${feature.key}Desc`)}
                  </p>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}