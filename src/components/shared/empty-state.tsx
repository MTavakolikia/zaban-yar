'use client';

import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/i18n';
import { easeOutExpo } from '@/lib/animations';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateAction {
  label?: string;
  labelKey?: { section: Parameters<ReturnType<typeof useTranslation>['t']>[0]; key: string };
  onClick: () => void;
  variant?: 'default' | 'outline';
}

interface EmptyStateProps {
  icon: LucideIcon;
  title?: string;
  titleKey?: { section: Parameters<ReturnType<typeof useTranslation>['t']>[0]; key: string };
  description?: string;
  descriptionKey?: { section: Parameters<ReturnType<typeof useTranslation>['t']>[0]; key: string };
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  titleKey,
  description,
  descriptionKey,
  action,
  secondaryAction,
  className,
}: EmptyStateProps) {
  const { t } = useTranslation();

  const resolvedTitle = titleKey ? t(titleKey.section, titleKey.key) : title ?? '';
  const resolvedDescription = descriptionKey ? t(descriptionKey.section, descriptionKey.key) : description ?? '';

  return (
    <div
      className={cn(
        'flex items-center justify-center py-20 sm:py-28',
        className,
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
        className={cn(
          'relative max-w-md w-full mx-4',
          'rounded-2xl p-8 sm:p-10 text-center',
          'glass shadow-soft',
          'overflow-hidden',
        )}
      >
        {/* Subtle animated radial pattern behind the icon */}
        <div
          className="pointer-events-none absolute top-0 start-1/2 -translate-x-1/2 w-64 h-64 opacity-60"
          aria-hidden="true"
        >
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_8%,transparent),transparent_70%)]"
          />
          <motion.div
            animate={{ scale: [1.1, 1, 1.1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_5%,transparent),transparent_60%)]"
          />
          {/* Small floating dots for visual interest */}
          <motion.div
            animate={{ y: [0, -6, 0], opacity: [0.15, 0.3, 0.15] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-6 start-8 w-1.5 h-1.5 rounded-full bg-primary/30"
          />
          <motion.div
            animate={{ y: [0, 8, 0], opacity: [0.1, 0.25, 0.1] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute top-12 end-10 w-1 h-1 rounded-full bg-primary/25"
          />
          <motion.div
            animate={{ y: [0, -4, 0], opacity: [0.12, 0.28, 0.12] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="absolute bottom-12 start-16 w-1.5 h-1.5 rounded-full bg-primary/20"
          />
        </div>

        {/* Icon with subtle float animation */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative mx-auto mb-6"
        >
          <div
            className={cn(
              'w-20 h-20 mx-auto rounded-2xl',
              'flex items-center justify-center',
              'bg-primary/8 dark:bg-primary/12',
              'text-primary/50 dark:text-primary/40',
            )}
          >
            <Icon className="h-9 w-9" />
          </div>
        </motion.div>

        {/* Title */}
        {resolvedTitle && (
          <h3 className="text-lg font-bold tracking-tight mb-2">
            {resolvedTitle}
          </h3>
        )}

        {/* Description */}
        {resolvedDescription && (
          <p className="text-sm text-muted-foreground leading-relaxed mb-6 max-w-xs mx-auto">
            {resolvedDescription}
          </p>
        )}

        {/* Action Buttons */}
        {(action || secondaryAction) && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15, ease: easeOutExpo }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            {action && (
              <Button
                variant={action.variant ?? 'outline'}
                className="rounded-xl h-11 px-6 text-sm font-medium press-effect"
                onClick={action.onClick}
              >
                {action.labelKey
                  ? t(action.labelKey.section, action.labelKey.key)
                  : action.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                variant={secondaryAction.variant ?? 'ghost'}
                className="rounded-xl h-11 px-6 text-sm font-medium press-effect"
                onClick={secondaryAction.onClick}
              >
                {secondaryAction.labelKey
                  ? t(secondaryAction.labelKey.section, secondaryAction.labelKey.key)
                  : secondaryAction.label}
              </Button>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}