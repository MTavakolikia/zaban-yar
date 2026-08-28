'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence, PanInfo } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useNavigation, useFavorites, useLocaleStore } from '@/stores';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import {
  Star, Heart, MessageCircle, Clock, Users, CheckCircle,
  Award, BookOpen, GraduationCap, Globe,
  Crown, ArrowRight, ChevronRight,
} from 'lucide-react';

interface TutorDetail {
  userId: string;
  user: { name: string | null; displayName: string | null; avatar: string | null } | null;
  headline: string;
  description: string;
  hourlyRate: number;
  trialPrice: number | null;
  trialDuration: number;
  avgRating: number;
  totalStudents: number;
  totalLessons: number;
  responseRate: number;
  responseTime: string;
  isTopTutor: boolean;
  isVerified: boolean;
  accent: string | null;
  gender: string | null;
  nativeLanguage: string | null;
  languages: string | null;
  education: string | null;
  language: { id: string; name: string; nameEn: string; code: string; flag: string } | null;
}

interface ReviewDetail {
  id: string;
  rating: number;
  title: string;
  content: string;
  author: { name: string | null; displayName: string | null } | null;
}

function safeJsonParse<T>(str: string, fallback: T): T {
  try { return JSON.parse(str) as T; } catch { return fallback; }
}

interface EducationDetail {
  degree: string;
  field: string;
  university: string;
}

export function TutorDetailView() {
  const { selectedTutorId, navigateBack } = useNavigation();
  const { t } = useTranslation();
  const { locale } = useLocaleStore();
  const { toggleFavorite, isFavorite } = useFavorites();

  const [tutor, setTutor] = useState<TutorDetail | null>(null);
  const [reviews, setReviews] = useState<ReviewDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!selectedTutorId) return;
    let cancelled = false;
    fetch(`/api/tutors/${selectedTutorId}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setTutor(data.tutor);
          setReviews(data.reviews || []);
          setLoading(false);
        }
      })
      .catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [selectedTutorId]);

  /* ── Swipe-back gesture (mobile only) ── */
  const isMobile = useIsMobile();
  const dragX = useMotionValue(0);
  const dragOpacity = useTransform(dragX, [-200, 0], [0.3, 1]);
  const swipeIndicatorOpacity = useTransform(dragX, [-150, -30, 0], [1, 0.6, 0]);

  const handleDragEnd = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    // RTL: swipe left (negative offset) = go back
    if (info.offset.x < -100) {
      navigateBack();
    }
  }, [navigateBack]);

  if (loading) {
    return (
      <div className="min-h-screen container mx-auto px-4 py-12 max-w-6xl">
        <div className="shimmer h-5 w-28 rounded-lg mb-8" />
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-6">
            {/* Header card skeleton */}
            <div className={cn(
              'rounded-2xl border-0 shadow-premium p-6 sm:p-8 space-y-5',
              'bg-card',
            )}>
              <div className="flex items-start gap-5">
                <div className="shimmer h-20 w-20 rounded-2xl shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="shimmer h-6 w-48 rounded-lg" />
                  <div className="flex gap-2">
                    <div className="shimmer h-6 w-16 rounded-full" />
                    <div className="shimmer h-6 w-20 rounded-full" />
                  </div>
                  <div className="shimmer h-4 w-full max-w-xs rounded" />
                </div>
              </div>
              <div className="flex gap-6 pt-2">
                <div className="shimmer h-4 w-20 rounded" />
                <div className="shimmer h-4 w-24 rounded" />
                <div className="shimmer h-4 w-20 rounded" />
                <div className="shimmer h-4 w-16 rounded" />
              </div>
            </div>
            {/* About card skeleton */}
            <div className={cn(
              'rounded-2xl border-0 p-6 sm:p-8 space-y-4',
              'bg-card shadow-soft',
            )}>
              <div className="shimmer h-5 w-28 rounded-lg" />
              <div className="space-y-3">
                <div className="shimmer h-4 w-full rounded" />
                <div className="shimmer h-4 w-full rounded" />
                <div className="shimmer h-4 w-3/4 rounded" />
              </div>
            </div>
            {/* Reviews card skeleton */}
            <div className={cn(
              'rounded-2xl border-0 p-6 sm:p-8 space-y-5',
              'bg-card shadow-soft',
            )}>
              <div className="shimmer h-5 w-32 rounded-lg" />
              <div className="space-y-5">
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="space-y-3 pb-5 border-b border-border/40 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="shimmer h-10 w-10 rounded-full shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="shimmer h-3.5 w-24 rounded" />
                        <div className="shimmer h-3 w-16 rounded" />
                      </div>
                    </div>
                    <div className="shimmer h-3.5 w-40 rounded" />
                    <div className="shimmer h-3 w-full rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* Sidebar skeleton */}
          <div className="lg:w-80 space-y-4">
            <div className={cn(
              'rounded-2xl border-0 shadow-premium-lg p-6 space-y-5',
              'bg-card',
            )}>
              <div className="text-center space-y-2">
                <div className="shimmer h-9 w-24 rounded-lg mx-auto" />
                <div className="shimmer h-3.5 w-16 rounded mx-auto" />
              </div>
              <div className="shimmer h-12 w-full rounded-xl" />
              <div className="shimmer h-11 w-full rounded-xl" />
              <div className="shimmer h-11 w-full rounded-xl" />
              <div className="border-t border-border/40 pt-4 space-y-3">
                <div className="flex justify-between">
                  <div className="shimmer h-3.5 w-20 rounded" />
                  <div className="shimmer h-3.5 w-12 rounded" />
                </div>
                <div className="flex justify-between">
                  <div className="shimmer h-3.5 w-20 rounded" />
                  <div className="shimmer h-3.5 w-12 rounded" />
                </div>
                <div className="flex justify-between">
                  <div className="shimmer h-3.5 w-20 rounded" />
                  <div className="shimmer h-3.5 w-6 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-5xl">😕</div>
          <p className="text-muted-foreground">{t('common', 'noResults')}</p>
          <Button onClick={navigateBack}>{t('common', 'back')}</Button>
        </div>
      </div>
    );
  }

  const favorited = isFavorite(tutor.userId);
  const name = tutor.user?.displayName || tutor.user?.name || '';
  const initials = name.split(' ').map((n: string) => n.charAt(0)).join('').slice(0, 2);
  const parsedLanguages = tutor.languages ? safeJsonParse<string[]>(tutor.languages, []) : [];
  const parsedEducation = tutor.education ? safeJsonParse<EducationDetail[]>(tutor.education, []) : [];

  return (
    <div className="min-h-screen relative">
      {/* Swipe-back visual indicator (mobile only) */}
      <AnimatePresence>
        {isMobile && (
          <motion.div
            className="fixed top-1/2 -translate-y-1/2 start-4 z-40 pointer-events-none"
            style={{ opacity: swipeIndicatorOpacity }}
          >
            <div className="flex items-center gap-1.5 text-primary/70">
              <ChevronRight className="h-6 w-6" />
              <span className="text-sm font-medium">{t('common', 'back')}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        className="container mx-auto px-4 py-8 max-w-6xl"
        style={isMobile ? { x: dragX, opacity: dragOpacity } : undefined}
        drag={isMobile ? 'x' : false}
        dragConstraints={{ left: -200, right: 0 }}
        dragElastic={0.2}
        onDragEnd={isMobile ? handleDragEnd : undefined}
      >
        {/* Breadcrumb */}
        <button
          onClick={navigateBack}
          className="text-sm text-muted-foreground hover:text-foreground active:text-foreground transition-colors mb-8 flex items-center gap-1.5 min-h-[44px] px-2 -mx-2 rounded-xl"
        >
          <ArrowRight className="h-4 w-4" />
          {t('common', 'back')}
        </button>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <div className="flex-1 space-y-8">
            {/* Header Card */}
            <Card className="p-6 sm:p-8 border-0 shadow-premium">
              <div className="flex flex-col sm:flex-row items-start gap-5">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
                  {initials}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h1 className="text-2xl font-bold">{name}</h1>
                    {tutor.isTopTutor && (
                      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-0 gap-1">
                        <Crown className="h-3 w-3" /> {t('marketplace', 'topTutor')}
                      </Badge>
                    )}
                    {tutor.isVerified && (
                      <Badge variant="secondary" className="gap-1">
                        <CheckCircle className="h-3 w-3 text-primary" />
                        {t('common', 'verified')}
                      </Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground mb-4">{tutor.headline}</p>

                  {/* Stats */}
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                      <span className="font-semibold">{tutor.avgRating?.toFixed(1)}</span>
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Users className="h-4 w-4" /> {tutor.totalStudents} {t('hero', 'stats.students')}
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <MessageCircle className="h-4 w-4" /> {tutor.totalLessons} {t('marketplace', 'lessons_count')}
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-4 w-4" /> {tutor.responseTime}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            {/* About */}
            <Card className="p-6 sm:p-8 border-0">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                {t('profile', 'about')}
              </h2>
              <p className="text-muted-foreground leading-relaxed">{tutor.description}</p>
            </Card>

            {/* Languages */}
            {parsedLanguages.length > 0 && (
              <Card className="p-6 sm:p-8 border-0">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  {t('profile', 'languages')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {parsedLanguages.map((code: string) => (
                    <Badge key={code} variant="secondary" className="px-3 py-1.5">
                      {code.toUpperCase()}
                    </Badge>
                  ))}
                </div>
              </Card>
            )}

            {/* Education */}
            {parsedEducation.length > 0 && (
              <Card className="p-6 sm:p-8 border-0">
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  {t('profile', 'education')}
                </h2>
                <div className="space-y-3">
                  {parsedEducation.map((edu: EducationDetail, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-muted/50">
                      <Award className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{edu.degree} - {edu.field}</p>
                        <p className="text-xs text-muted-foreground">{edu.university}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Reviews */}
            <Card className="p-6 sm:p-8 border-0">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                {t('profile', 'reviews')} ({reviews.length})
              </h2>
              {reviews.length > 0 ? (
                <div className="space-y-6">
                  {reviews.map((review: ReviewDetail) => (
                    <div key={review.id} className="space-y-3 pb-6 border-b last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                          {(review.author?.name || 'U').charAt(0)}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{review.author?.displayName || review.author?.name}</p>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star key={s} className={cn("h-3 w-3", s <= review.rating ? "fill-amber-400 text-amber-400" : "text-muted")} />
                            ))}
                          </div>
                        </div>
                      </div>
                      {review.title && <p className="font-semibold text-sm">{review.title}</p>}
                      <p className="text-sm text-muted-foreground leading-relaxed">{review.content}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">{t('common', 'noResults')}</p>
              )}
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:w-80 space-y-4 sticky top-24 self-start">
            {/* Booking Card */}
            <Card className="p-6 border-0 shadow-premium-lg space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold">{t('common', 'currencySymbol')}{tutor.hourlyRate}</div>
                <p className="text-sm text-muted-foreground">{t('marketplace', 'perHour')}</p>
              </div>

              {tutor.trialPrice !== null && tutor.trialPrice !== undefined && (
                <div className="text-center p-3 rounded-xl bg-primary/5 border border-primary/10">
                  <p className="text-sm font-medium text-primary">
                    {tutor.trialPrice === 0 ? t('profile', 'trialAvailable') : `${t('common', 'currencySymbol')}${tutor.trialPrice} ${t('marketplace', 'trialLesson')} (${tutor.trialDuration} ${t('common', 'minutes')})`}
                  </p>
                </div>
              )}

              <Button className="w-full rounded-xl h-12 text-base font-semibold" size="lg">
                {t('profile', 'bookLesson')}
              </Button>

              <Button variant="outline" className="w-full rounded-xl gap-2 h-11 min-h-[44px]">
                <MessageCircle className="h-4 w-4" />
                {t('profile', 'sendMessage')}
              </Button>

              <Button
                variant="ghost"
                className="w-full rounded-xl gap-2 h-11 min-h-[44px] touch-target"
                onClick={() => toggleFavorite(tutor.userId)}
              >
                <Heart className={cn("h-4 w-4", favorited ? "fill-red-500 text-red-500" : "")} />
                {t('marketplace', 'favorite')}
              </Button>

              <Separator />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('marketplace', 'responseTime')}</span>
                  <span className="font-medium">{tutor.responseTime || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('marketplace', 'responseRate')}</span>
                  <span className="font-medium">{tutor.responseRate?.toFixed(0)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('common', 'verified')}</span>
                  <CheckCircle className="h-4 w-4 text-primary" />
                </div>
              </div>
            </Card>
          </div>
        </div>
      </motion.div>
    </div>
  );
}