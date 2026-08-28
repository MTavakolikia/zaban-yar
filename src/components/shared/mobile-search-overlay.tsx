'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp } from 'lucide-react';
import { useMobileSearch, useNavigation, useLocaleStore } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

/* ═══════════════════════════════════════════════════════════
   Mobile Search Overlay — iOS Spotlight / Android QS inspired
   Full-screen overlay with safe-area awareness, instant focus,
   animated suggestions, and keyboard-aware positioning.
   ═══════════════════════════════════════════════════════════ */

import { overlayVariants, contentVariants, springSnappy, springGentle } from '@/lib/animations';

export function MobileSearchOverlay() {
  const { isOpen, query, close, setQuery } = useMobileSearch();
  const { setView } = useNavigation();
  const { locale } = useLocaleStore();
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [results, setResults] = useState<{ id: string; name: string; nameEn: string; flag: string }[]>([]);
  const [trendingSearches] = useState(() => {
    return locale === 'fa'
      ? ['آموزش انگلیسی', 'مکالمه فرانسوی', 'آیلتس', 'تافل', 'آلمانی مبتدی', 'اسپانیایی']
      : ['English Tutor', 'French Conversation', 'IELTS Prep', 'TOEFL', 'German Beginner', 'Spanish'];
  });

  // Auto-focus input when opened
  useEffect(() => {
    if (isOpen) {
      // Small delay to let animation start before focusing
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Fetch search results (tutors)
  // Results are only displayed when query is non-empty (render handles the conditional),
  // so we don't need to clear the array when query becomes empty.
  useEffect(() => {
    if (!query.trim()) {
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/tutors?search=${encodeURIComponent(query)}&limit=6`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults(data.tutors || []);
      } catch {
        // ignore abort / network errors
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSelect = useCallback((tutorId: string) => {
    close();
    // Small delay so overlay closes before navigating
    setTimeout(() => {
      const nav = useNavigation.getState();
      nav.navigateToTutor(tutorId);
    }, 200);
  }, [close]);

  const handleTrendingTap = useCallback((term: string) => {
    setQuery(term);
    inputRef.current?.focus();
  }, [setQuery]);

  // Escape key closes
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-label={t('nav', 'search')}
          aria-modal="true"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={close}
            aria-hidden="true"
          />

          {/* Content panel — positioned below status bar */}
          <motion.div
            variants={contentVariants}
            className="absolute inset-x-0 top-0 max-h-[90dvh] overflow-hidden rounded-b-3xl glass-strong border-b border-x border-border/30"
            style={{ paddingTop: 'var(--safe-top, 0px)' }}
          >
            {/* Search input row */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border/20">
              <Search className="h-5 w-5 shrink-0 text-muted-foreground/60" />
              <input
                ref={inputRef}
                type="search"
                enterKeyHint="search"
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && results.length > 0) {
                    handleSelect(results[0].id);
                  }
                }}
                placeholder={t('marketplace', 'searchPlaceholder') || 'Search tutors...'}
                dir="auto"
                className={cn(
                  'flex-1 bg-transparent text-base text-foreground',
                  'placeholder:text-muted-foreground/50',
                  'outline-none',
                )}
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); inputRef.current?.focus(); }}
                  className="flex items-center justify-center h-8 w-8 rounded-full bg-muted/50 touch-target"
                  aria-label={t('common', 'clearSearch')}
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              )}
              <button
                onClick={close}
                className="text-sm font-medium text-primary touch-target px-1"
              >
                {t('common', 'cancel') || 'Cancel'}
              </button>
            </div>

            {/* Results / Suggestions area */}
            <div className="overflow-y-auto scrollbar-smooth" style={{ maxHeight: 'calc(90dvh - 60px - var(--safe-top, 0px))' }}>
              {query.trim() ? (
                // Search results
                <div className="p-2">
                  {results.length > 0 ? (
                    results.map((tutor, i) => (
                      <motion.button
                        key={tutor.id}
                        type="button"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03, ...springSnappy }}
                        onClick={() => handleSelect(tutor.id)}
                        className={cn(
                          'flex items-center gap-3 w-full px-3 py-3 rounded-xl',
                          'text-start touch-target-lg',
                          'hover:bg-accent/50 active:bg-accent transition-colors duration-150',
                        )}
                      >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm">
                          {tutor.flag || '🌐'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">
                            {locale === 'fa' ? tutor.name : tutor.nameEn}
                          </p>
                        </div>
                      </motion.button>
                    ))
                  ) : (
                    <div className="py-12 text-center">
                      <p className="text-sm text-muted-foreground/60">
                        {t('marketplace', 'noResults') || 'No results found'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                // Trending searches
                <div className="p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 mb-3 flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3" />
                    {t('ui', 'trending') || 'Trending'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {trendingSearches.map((term, i) => (
                      <motion.button
                        key={term}
                        type="button"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.04, ...springGentle }}
                        onClick={() => handleTrendingTap(term)}
                        className={cn(
                          'px-3.5 py-2 rounded-full text-sm font-medium',
                          'bg-muted/60 dark:bg-muted/40 text-foreground/80',
                          'border border-border/30 dark:border-border/20',
                          'hover:bg-accent/50 active:bg-accent',
                          'transition-colors duration-150',
                          'touch-target',
                        )}
                      >
                        {term}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}