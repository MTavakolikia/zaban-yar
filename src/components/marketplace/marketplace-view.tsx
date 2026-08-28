'use client';

import { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TutorCard, type TutorCardData } from '@/components/shared/tutor-card';
import { useFilters, useLocaleStore } from '@/stores';
import { useTranslation } from '@/i18n';
import { useIsMobile } from '@/hooks/use-mobile';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { EmptyState } from '@/components/shared/empty-state';
import { BottomSheet, BottomSheetTrigger, BottomSheetContent, BottomSheetHeader, BottomSheetTitle } from '@/components/shared/bottom-sheet';

/* ═══════════════════════════════════════════════════════
   Language item type
   ═══════════════════════════════════════════════════════ */

interface LangItem {
  value: string;
  label: string;
  flag: string;
}

/* ═══════════════════════════════════════════════════════
   Premium Filter Panel — Linear command-palette inspired
   ═══════════════════════════════════════════════════════ */

interface FilterPanelContentProps {
  languages: LangItem[];
}

function FilterPanelContent({ languages }: FilterPanelContentProps) {
  const { t } = useTranslation();
  const filters = useFilters();

  const filterGroups = [
    {
      label: t('filters', 'language'),
      content: (
        <Select value={filters.language} onValueChange={(v) => filters.setFilter('language', v)}>
          <SelectTrigger className="h-11 rounded-2xl border-border/20 bg-muted/8 focus:border-primary/30 focus:ring-primary/10 focus:ring-[3px] ps-10 text-sm transition-all duration-200 outline-none">
            <SelectValue placeholder={t('filters', 'any')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('filters', 'any')}</SelectItem>
            {languages.map((l) => (
              <SelectItem key={l.value} value={l.value}>{l.flag} {l.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      label: t('filters', 'priceRange'),
      content: (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground/50">
            <span>{t('filters', 'priceMin')}: {t('common', 'currencySymbol')}{filters.priceMin}</span>
            <span>{t('filters', 'priceMax')}: {t('common', 'currencySymbol')}{filters.priceMax}</span>
          </div>
          <Slider
            value={[filters.priceMin, filters.priceMax]}
            onValueChange={([min, max]) => {
              filters.setFilter('priceMin', min);
              filters.setFilter('priceMax', max);
            }}
            max={100} min={0} step={5}
            className="accent-primary"
          />
        </div>
      ),
    },
    {
      label: t('filters', 'rating'),
      content: (
        <div className="flex gap-2 flex-wrap">
          {[
            { key: 'all', value: 0, label: t('filters', 'any') },
            { key: '4+', value: 4, label: '4+' },
            { key: '4.5', value: 4.5, label: '4.5+' },
            { key: '4.7', value: 4.7, label: '4.7+' },
            { key: '4.9', value: 4.9, label: '4.9+' },
          ].map((r) => (
            <Button
              key={r.key}
              variant={filters.rating === r.value ? 'default' : 'outline'}
              size="sm"
              className="min-h-[44px] sm:min-h-0 h-auto sm:h-8 px-4 sm:px-3 rounded-lg text-xs font-medium transition-all duration-200"
              onClick={() => filters.setFilter('rating', r.value === filters.rating ? 0 : r.value)}
            >
              {r.label}
            </Button>
          ))}
        </div>
      ),
    },
    {
      label: t('filters', 'gender'),
      content: (
        <div className="flex gap-2">
          {[
            { key: '', value: '', label: t('filters', 'any') },
            { key: 'male', value: 'male', label: t('filters', 'male') },
            { key: 'female', value: 'female', label: t('filters', 'female') },
          ].map((g) => (
            <Button
              key={g.key}
              variant={filters.gender === g.value ? 'default' : 'outline'}
              size="sm"
              className="min-h-[44px] sm:min-h-0 h-auto sm:h-8 px-4 sm:px-3 rounded-lg text-xs font-medium transition-all duration-200"
              onClick={() => filters.setFilter('gender', g.value)}
            >
              {g.label}
            </Button>
          ))}
        </div>
      ),
    },
    {
      label: t('filters', 'nativeSpeaker'),
      content: (
        <label className="flex items-center gap-2.5 cursor-pointer select-none touch-target">
          <Checkbox
            checked={filters.nativeSpeaker}
            onCheckedChange={(v) => filters.setFilter('nativeSpeaker', !!v)}
            className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />
          <span className="text-[13px] font-medium text-foreground/70">{t('filters', 'nativeSpeaker')}</span>
        </label>
      ),
    },
    {
      label: t('marketplace', 'sortBy'),
      content: (
        <Select value={filters.sortBy} onValueChange={(v) => filters.setFilter('sortBy', v)}>
          <SelectTrigger className="h-11 rounded-2xl border-border/20 bg-muted/8 focus:border-primary/30 focus:ring-primary/10 focus:ring-[3px] ps-10 text-sm transition-all duration-200 outline-none">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recommended">{t('ui', 'recommended')}</SelectItem>
            <SelectItem value="rating">{t('ui', 'highestRated')}</SelectItem>
            <SelectItem value="price_low">{t('ui', 'lowestPrice')}</SelectItem>
            <SelectItem value="price_high">{t('ui', 'highestPrice')}</SelectItem>
            <SelectItem value="newest">{t('ui', 'newest')}</SelectItem>
            <SelectItem value="popular">{t('ui', 'mostPopular')}</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
    {
      label: null,
      content: (
        <Button
          variant="ghost"
          className="w-full text-sm text-muted-foreground/60 hover:text-foreground/90 h-auto py-2 transition-colors duration-200 touch-target"
          onClick={() => filters.resetFilters()}
        >
          <X className="h-3.5 w-3.5 me-1.5" />
          <span>{t('marketplace', 'clearFilters')}</span>
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {filterGroups.map((group) => (
        <div key={group.label || 'reset'} className="space-y-3">
          {group.label && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/40">
              {group.label}
            </p>
          )}
          {group.content}
        </div>
      ))}
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════════
   Marketplace View — Premium Tutor Discovery
   ═════════════════════════════════════════════════════════════════ */

export function MarketplaceView() {
  const { t } = useTranslation();
  const { locale } = useLocaleStore();
  const filters = useFilters();
  const isMobile = useIsMobile();
  const [tutors, setTutors] = useState<TutorCardData[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [langItems, setLangItems] = useState<LangItem[]>([]);

  // Fetch languages for filter dropdown
  useEffect(() => {
    fetch('/api/languages')
      .then((r) => r.json())
      .then((data) => {
        const items: LangItem[] = (Array.isArray(data) ? data : []).map((l: { id: string; name: string; nameEn: string; code: string; flag: string }) => ({
          value: l.id,
          label: locale === 'fa' ? l.name : l.nameEn,
          flag: l.flag,
        }));
        setLangItems(items);
      })
      .catch(() => {});
  }, [locale]);

  // Fetch tutors with filters
  const fetchTutors = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.language) params.set('language', filters.language);
    if (filters.rating > 0) params.set('rating', String(filters.rating));
    if (filters.priceMin > 0) params.set('priceMin', String(filters.priceMin));
    if (filters.priceMax < 100) params.set('priceMax', String(filters.priceMax));
    if (filters.gender) params.set('gender', filters.gender);
    if (filters.nativeSpeaker) params.set('native', 'true');
    if (filters.sortBy) params.set('sort', filters.sortBy);
    if (filters.searchQuery) params.set('search', filters.searchQuery);
    params.set('limit', '24');
    try {
      const res = await fetch(`/api/tutors?${params}`);
      const data = await res.json();
      setTutors(data.tutors || []);
      setTotal(data.total || 0);
    } catch {
      // keep previous state
    } finally {
      setLoading(false);
    }
  }, [filters.language, filters.rating, filters.priceMin, filters.priceMax, filters.gender, filters.nativeSpeaker, filters.sortBy, filters.searchQuery]);

  useEffect(() => { fetchTutors(); }, [fetchTutors]);

  // Count active filters for badge
  const activeFilterCount = [
    filters.language,
    filters.rating > 0,
    filters.gender,
    filters.nativeSpeaker,
    filters.priceMin > 0 || filters.priceMax < 100,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-b from-background via-card/80 to-background border-b border-border/40">
        <div className="container mx-auto px-4 py-10 sm:py-12 lg:py-16">
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
                {t('marketplace', 'title')}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground/70 mt-1">
                {t('marketplace', 'subtitle')}
              </p>
            </div>
            {total > 0 && !isMobile && (
              <p className="text-sm text-muted-foreground/50 font-medium tabular-nums">
                {t('common', 'showing')} <span className="text-foreground font-semibold">{tutors.length}</span> {t('common', 'of')} <span>{total}</span> {t('marketplace', 'results')}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-20 lg:pb-28">
        <div className="flex gap-8">
          {/* Desktop Filters Sidebar */}
          <aside className="hidden lg:block w-72 shrink-0">
            <div className="sticky top-24">
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground/40 mb-6 flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground/50" />
                {t('marketplace', 'filters')}
              </h3>
              <FilterPanelContent languages={langItems} />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Mobile Filter Button + Results Count — using BottomSheet */}
            {isMobile && (
              <div className="flex items-center justify-between mb-6">
                <BottomSheet snapPoints={[0.7, 0.92]}>
                  <BottomSheetTrigger asChild>
                    <Button variant="outline" className="gap-2 rounded-xl h-11 px-4">
                      <SlidersHorizontal className="h-4 w-4" />
                      {t('marketplace', 'filters')}
                      {activeFilterCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">
                          {activeFilterCount}
                        </span>
                      )}
                    </Button>
                  </BottomSheetTrigger>
                  <BottomSheetContent>
                    <BottomSheetHeader>
                      <BottomSheetTitle>{t('marketplace', 'filters')}</BottomSheetTitle>
                    </BottomSheetHeader>
                    <div className="overflow-y-auto scrollbar-smooth px-4 pb-4">
                      <FilterPanelContent languages={langItems} />
                    </div>
                  </BottomSheetContent>
                </BottomSheet>
                <span className="text-sm text-muted-foreground tabular-nums">
                  {total} {t('marketplace', 'results')}
                </span>
              </div>
            )}

            {/* Desktop results count */}
            {!isMobile && (
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm text-muted-foreground/50 font-medium tabular-nums">
                  {t('common', 'showing')} {tutors.length} {t('common', 'of')} {total} {t('marketplace', 'results')}
                </span>
              </div>
            )}

            {/* Tutor Grid or Loading or Empty */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-2xl border border-border/15 bg-card p-6 space-y-4">
                    <div className="h-5 w-24 shimmer rounded-xl" />
                    <div className="flex items-start gap-3">
                      <div className="h-12 w-12 shimmer rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 w-28 shimmer rounded" />
                        <div className="h-3 w-20 shimmer rounded" />
                      </div>
                    </div>
                    <div className="h-3 w-full shimmer rounded" />
                    <div className="flex gap-4 mt-4">
                      <div className="h-3 w-12 shimmer rounded" />
                      <div className="h-3 w-16 shimmer rounded" />
                    </div>
                  </div>
                ))}
              </div>
            ) : tutors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                {tutors.map((tutor, i) => (
                  <TutorCard key={tutor.id} tutor={tutor} index={i} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Search}
                title={t('marketplace', 'noResults')}
                description={t('common', 'noResults')}
                action={{
                  label: t('marketplace', 'clearFilters'),
                  onClick: () => filters.resetFilters(),
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}