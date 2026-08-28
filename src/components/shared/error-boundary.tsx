'use client';

import { Component, type ReactNode, type ErrorInfo } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useNavigation } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';
import { easeOutExpo } from '@/lib/animations';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/* ═══════════════════════════════════════════════════════════
   Error Fallback View — Premium glass card with illustration
   Uses hooks, so it must be a separate function component.
   ═══════════════════════════════════════════════════════════ */

function ErrorFallbackView({
  error,
  onRetry,
}: {
  error: Error | null;
  onRetry: () => void;
}) {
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
        {/* Error Illustration Area */}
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
            animate={{ y: [0, -10, 0], rotate: [0, 4, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-10 start-[15%] w-14 h-14 rounded-2xl border-2 border-destructive/15 dark:border-destructive/10 bg-destructive/5 dark:bg-destructive/8 rotate-12"
          />
          <motion.div
            animate={{ y: [0, 8, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="absolute top-14 end-[15%] w-10 h-10 rounded-full border-2 border-destructive/10 dark:border-destructive/8 bg-destructive/5 dark:bg-destructive/8"
          />
          <motion.div
            animate={{ y: [0, -6, 0], rotate: [0, -3, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
            className="absolute bottom-12 start-[25%] w-12 h-12 rounded-xl border-2 border-destructive/10 dark:border-destructive/8 bg-destructive/5 dark:bg-destructive/8 -rotate-6"
          />

          {/* Center icon */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: easeOutExpo }}
            className="relative"
          >
            <div className="w-20 h-20 rounded-2xl bg-destructive/10 dark:bg-destructive/15 flex items-center justify-center">
              <AlertTriangle className="h-10 w-10 text-destructive/70 dark:text-destructive/60" />
            </div>
          </motion.div>

          {/* Vignette gradient — light mode */}
          <div
            className="absolute bottom-0 inset-x-0 h-16 dark:hidden"
            style={{
              background: 'linear-gradient(to top, var(--background) 60%, transparent)',
            }}
          />
          {/* Vignette gradient — dark mode */}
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
            {t('common', 'somethingWentWrong')}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3 max-w-xs mx-auto">
            {t('common', 'errorDescription')}
          </p>

          {/* Show error message in dev mode */}
          {process.env.NODE_ENV === 'development' && error && (
            <p className="text-xs text-destructive/60 font-mono mb-4 max-w-xs mx-auto break-words">
              {error.message}
            </p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3, ease: easeOutExpo }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Button
              variant="outline"
              className="rounded-xl h-11 px-6 text-sm font-medium press-effect"
              onClick={onRetry}
            >
              {t('common', 'tryAgain')}
            </Button>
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

/* ═══════════════════════════════════════════════════════════
   Error Boundary Component
   ═══════════════════════════════════════════════════════════ */

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[ErrorBoundary]', error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <ErrorFallbackView
          error={this.state.error}
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}