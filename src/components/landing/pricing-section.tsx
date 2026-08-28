'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Check, X, CreditCard } from 'lucide-react';
import { useTranslation } from '@/i18n';
import { useNavigation } from '@/stores';
import { cn } from '@/lib/utils';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const plans = [
  {
    nameKey: 'planBasic' as const,
    nameEnKey: 'planBasic' as const,
    price: 15,
    lessons: 4,
    features: [
      { key: 'oneOnOne', included: true },
      { key: 'dashboard', included: true },
      { key: 'aiAssistant', included: false },
      { key: 'homework', included: false },
      { key: 'certificates', included: false },
      { key: 'recording', included: false },
      { key: 'support', included: false },
      { key: 'refund', included: true },
    ],
    popular: false,
  },
  {
    nameKey: 'planPro' as const,
    nameEnKey: 'planPro' as const,
    price: 12,
    lessons: 12,
    features: [
      { key: 'oneOnOne', included: true },
      { key: 'dashboard', included: true },
      { key: 'aiAssistant', included: true },
      { key: 'homework', included: true },
      { key: 'certificates', included: true },
      { key: 'recording', included: true },
      { key: 'support', included: true },
      { key: 'refund', included: true },
    ],
    popular: true,
  },
  {
    nameKey: 'planOrg' as const,
    nameEnKey: 'planOrg' as const,
    price: 10,
    lessons: 24,
    features: [
      { key: 'oneOnOne', included: true },
      { key: 'groupClasses', included: true },
      { key: 'aiAssistant', included: true },
      { key: 'homework', included: true },
      { key: 'certificates', included: true },
      { key: 'recording', included: true },
      { key: 'support', included: true },
      { key: 'refund', included: true },
      { key: 'mobileApp', included: true },
    ],
    popular: false,
  },
];

export function PricingSection() {
  const { t, locale } = useTranslation();
  const { setView } = useNavigation();
  const currencySymbol = locale === 'fa' ? 'تومان' : '$';

  return (
    <section id="pricing-section" className="py-20 sm:py-28 lg:py-36">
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
            <CreditCard className="h-3.5 w-3.5 me-1.5" />
            {t('nav', 'pricing')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('pricing', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('pricing', 'subtitle')}
          </p>
        </motion.div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-5xl mx-auto items-start">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.nameKey}
              
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ ...spring, delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.99 }}
            >
              <Card className={cn(
                'relative p-6 sm:p-8 h-full flex flex-col transition-all duration-300',
                plan.popular
                  ? 'border-2 border-primary/60 shadow-glow scale-[1.02] md:scale-105'
                  : 'border border-border/60 shadow-soft hover:shadow-elevated hover:border-primary/20',
              )}>
                {/* Popular Badge */}
                {plan.popular && (
                  <Badge className="absolute -top-3 start-1/2 -translate-x-1/2 px-4 py-1 text-xs font-semibold border-0 shadow-soft">
                    {t('pricing', 'popular')}
                  </Badge>
                )}

                {/* Plan Name */}
                <div className="mb-6">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {t('ui', plan.nameKey)}
                  </h3>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                      {locale === 'fa' ? `${plan.price} ${currencySymbol}` : `${currencySymbol}${plan.price}`}
                    </span>
                    <span className="text-muted-foreground text-sm">{t('pricing', 'perLesson')}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {plan.lessons} {t('pricing', 'lessonsIncluded')}
                  </p>
                </div>

                {/* Feature List */}
                <ul className="space-y-3.5 flex-1 mb-8">
                  {plan.features.map((f) => (
                    <li key={f.key} className="flex items-start gap-3 text-sm">
                      {f.included ? (
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                          <X className="h-3 w-3 text-muted-foreground/40" />
                        </div>
                      )}
                      <span className={cn(!f.included && 'text-muted-foreground/50')}>
                        {t('pricing', `features.${f.key}`)}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button
                  className={cn(
                    'w-full rounded-xl h-11 text-sm font-semibold transition-all duration-200',
                    plan.popular
                      ? 'shadow-soft hover:shadow-elevated'
                      : '',
                  )}
                  variant={plan.popular ? 'default' : 'outline'}
                  onClick={() => setView('auth-register')}
                >
                  {t('pricing', 'getStarted')}
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}