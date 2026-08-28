'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useNavigation } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { easeOutExpo } from '@/lib/animations';

export function NotFoundView() {
  const { t } = useTranslation();
  const { setView } = useNavigation();

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
        className={cn(
          'relative max-w-md w-full mx-4',
          'rounded-2xl overflow-hidden',
          'glass shadow-soft',
        )}
      >
        {/* Abstract Geometric Illustration */}
        <div
          className={cn(
            'relative h-48 sm:h-56 overflow-hidden',
            'flex items-center justify-center',
          )}
          aria-hidden="true"
        >
          {/* Background gradient mesh */}
          <div className="absolute inset-0 mesh-gradient" />

          {/* Floating geometric shapes — dark-mode aware */}
          <motion.div
            animate={{ y: [0, -12, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-8 start-[20%] w-16 h-16 rounded-2xl border-2 border-primary/20 dark:border-primary/15 bg-primary/5 dark:bg-primary/8 rotate-12"
          />
          <motion.div
            animate={{ y: [0, 10, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="absolute top-16 end-[18%] w-12 h-12 rounded-full border-2 border-primary/15 dark:border-primary/10 bg-primary/5 dark:bg-primary/8"
          />
          <motion.div
            animate={{ y: [0, -8, 0], rotate: [0, 3, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute bottom-10 start-[30%] w-10 h-10 rounded-xl border-2 border-primary/15 dark:border-primary/10 bg-primary/5 dark:bg-primary/8 -rotate-6"
          />
          <motion.div
            animate={{ y: [0, 14, 0], rotate: [0, -4, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            className="absolute bottom-14 end-[25%] w-14 h-14 rounded-2xl border-2 border-primary/20 dark:border-primary/15 bg-primary/5 dark:bg-primary/8 rotate-45"
          />

          {/* Center "404" text */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: easeOutExpo }}
            className="relative"
          >
            <span className="text-7xl sm:text-8xl font-bold text-gradient tracking-tighter select-none">
              404
            </span>
          </motion.div>

          {/* Vignette gradient — light mode (white) */}
          <div
            className="absolute bottom-0 inset-x-0 h-16 dark:hidden"
            style={{
              background: 'linear-gradient(to top, var(--background) 60%, transparent)',
            }}
          />
          {/* Vignette gradient — dark mode (dark) */}
          <div
            className="absolute bottom-0 inset-x-0 h-16 hidden dark:block"
            style={{
              background: 'linear-gradient(to top, var(--card) 80%, transparent)',
            }}
          />
        </div>

        {/* Content */}
        <div className="p-8 sm:p-10 text-center">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-3">
            {t('common', 'pageNotFound')}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-8 max-w-xs mx-auto">
            {t('common', 'pageNotFoundDesc')}
          </p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: easeOutExpo }}
          >
            <Button
              className="rounded-xl h-11 px-8 text-sm font-semibold press-effect"
              onClick={() => setView('landing')}
            >
              {t('common', 'goHome')}
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}