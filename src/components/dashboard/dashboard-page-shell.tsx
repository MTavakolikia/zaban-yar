'use client';

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';
import { easeOutExpo } from '@/lib/animations';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/empty-state';
import { useTranslation } from '@/i18n';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

import type { LucideIcon } from 'lucide-react';

interface DashboardPageShellProps {
  title?: string;
  titleKey?: string;
  description?: string;
  descriptionKey?: string;
  loading?: boolean;
  error?: boolean;
  empty?: boolean;
  emptyIcon?: LucideIcon;
  emptyTitleKey?: string;
  emptyDescriptionKey?: string;
  onRetry?: () => void;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function DashboardPageShell({
  title: titleProp = '',
  titleKey,
  description,
  descriptionKey,
  loading = false,
  error = false,
  empty = false,
  emptyIcon: EmptyIcon = Inbox,
  emptyTitleKey = 'noData',
  emptyDescriptionKey = 'noDataDesc',
  onRetry,
  action,
  children,
  className,
}: DashboardPageShellProps) {
  const { t } = useTranslation();
  const title = titleKey ? t('dashPages', titleKey) : titleProp || (titleKey ? '' : '');
  const desc = descriptionKey ? t('dashPages', descriptionKey) : description;

  if (error) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            {desc && <p className="text-muted-foreground mt-1">{desc}</p>}
          </div>
        </div>
        <EmptyState
          icon={AlertCircle}
          titleKey={{ section: 'dashPages', key: 'fetchError' }}
          descriptionKey={{ section: 'dashPages', key: 'fetchErrorDesc' }}
          action={{ labelKey: { section: 'common', key: 'retry' }, onClick: onRetry ?? (() => {}) }}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          {action && <Skeleton className="h-10 w-32" />}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: easeOutExpo }}
      className={cn('space-y-6', className)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {desc && <p className="text-muted-foreground mt-1">{desc}</p>}
        </div>
        {action}
      </div>
      {empty ? (
        <EmptyState
          icon={EmptyIcon}
          titleKey={{ section: 'dashPages', key: emptyTitleKey }}
          descriptionKey={{ section: 'dashPages', key: emptyDescriptionKey }}
        />
      ) : (
        children
      )}
    </motion.div>
  );
}