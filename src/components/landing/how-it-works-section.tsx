'use client';

import { motion } from 'framer-motion';
import { Route } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { UserPlus, Search, CalendarCheck, Rocket } from 'lucide-react';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const steps = [
  {
    key: 'step1',
    icon: UserPlus,
    color: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-gradient-to-br from-emerald-500/12 to-teal-500/12 dark:from-emerald-400/10 dark:to-teal-400/10',
    ring: 'ring-emerald-500/20',
  },
  {
    key: 'step2',
    icon: Search,
    color: 'text-cyan-600 dark:text-cyan-400',
    bg: 'bg-gradient-to-br from-cyan-500/12 to-teal-500/12 dark:from-cyan-400/10 dark:to-teal-400/10',
    ring: 'ring-cyan-500/20',
  },
  {
    key: 'step3',
    icon: CalendarCheck,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-gradient-to-br from-amber-500/12 to-orange-500/12 dark:from-amber-400/10 dark:to-orange-400/10',
    ring: 'ring-amber-500/20',
  },
  {
    key: 'step4',
    icon: Rocket,
    color: 'text-teal-600 dark:text-teal-400',
    bg: 'bg-gradient-to-br from-teal-500/12 to-emerald-500/12 dark:from-teal-400/10 dark:to-emerald-400/10',
    ring: 'ring-teal-500/20',
  },
];

export function HowItWorksSection() {
  const { t } = useTranslation();

  return (
    <section id="how-it-works-section" className="py-20 sm:py-28 lg:py-36">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={spring}
          className="text-center mb-16 sm:mb-24"
        >
          <Badge
            variant="secondary"
            className="mb-5 px-4 py-1.5 text-xs font-medium tracking-wide uppercase border-0 bg-primary/8 text-primary"
          >
            <Route className="h-3.5 w-3.5 me-1.5" />
            {t('howItWorks', 'title')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('howItWorks', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('howItWorks', 'subtitle')}
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative max-w-5xl mx-auto">
          {/* Connecting dashed line — visible on lg+ */}
          <div className="hidden lg:block absolute top-20 inset-x-0 mx-auto w-[calc(100%-8rem)]">
            <div className="border-t-2 border-dashed border-primary/15" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-8 lg:gap-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.key}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ ...spring, delay: i * 0.1 }}
                  className="relative flex flex-col items-center text-center group"
                >
                  {/* Step Number — Floating Circle */}
                  <div className="relative mb-6">
                    <div className={cn(
                      'w-[72px] h-[72px] rounded-2xl flex items-center justify-center',
                      'shadow-soft group-hover:shadow-elevated',
                      'border border-transparent group-hover:border-primary/20',
                      'transition-all duration-300',
                      step.bg,
                    )}>
                      <Icon className={cn('h-7 w-7 transition-transform duration-300 group-hover:scale-110', step.color)} />
                    </div>
                    {/* Floating step badge */}
                    <div className="absolute -top-2.5 -end-2.5 w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shadow-soft ring-4 ring-background">
                      {i + 1}
                    </div>
                  </div>

                  <h3 className="font-semibold text-base sm:text-lg tracking-tight mb-2">
                    {t('howItWorks', step.key)}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-[240px]">
                    {t('howItWorks', `${step.key}Desc`)}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}