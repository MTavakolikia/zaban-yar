'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useNavigation } from '@/stores';
import { useTranslation } from '@/i18n';
import { ArrowLeft, ArrowRight, Shield } from 'lucide-react';
import { useLocaleStore } from '@/stores';

const spring = { type: 'spring' as const, stiffness: 260, damping: 25 };

export function CTASection() {
  const { t } = useTranslation();
  const { setView } = useNavigation();
  const { direction } = useLocaleStore();
  const isRtl = direction === 'rtl';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section id="cta-section" className="py-20 sm:py-28 lg:py-36">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={spring}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-teal-600 to-primary/90" />

          {/* Radial Highlight */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.15),transparent_60%)]" />

          {/* Noise Texture Overlay */}
          <div className="noise absolute inset-0 pointer-events-none" />

          {/* Content */}
          <div className="relative px-6 py-20 sm:px-12 sm:py-24 lg:px-20 lg:py-28 text-center space-y-8">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary-foreground tracking-tight leading-tight">
              {t('cta', 'title')}
            </h2>
            <p className="text-lg sm:text-xl text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
              {t('cta', 'subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button
                size="lg"
                className="h-13 px-10 text-base font-semibold rounded-xl bg-background text-primary hover:bg-background/90 shadow-elevated transition-all duration-200 hover:scale-[1.02] border border-border/40"
                onClick={() => setView('auth-register')}
              >
                {t('cta', 'button')}
                <ArrowIcon className="h-4 w-4 ms-2" />
              </Button>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-primary-foreground/70 pt-2">
              <Shield className="h-4 w-4" />
              {t('cta', 'noCreditCard')}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}