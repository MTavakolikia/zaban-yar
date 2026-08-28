'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';

interface LanguageData {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  flag: string;
  direction: string;
  tutorCount: number;
}

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: spring,
  },
};

const fallbackLanguages: LanguageData[] = [
  { id: '1', name: 'انگلیسی', nameEn: 'English', code: 'en', flag: '🇬🇧', direction: 'ltr', tutorCount: 3 },
  { id: '2', name: 'فارسی', nameEn: 'Persian', code: 'fa', flag: '🇮🇷', direction: 'rtl', tutorCount: 0 },
  { id: '3', name: 'فرانسوی', nameEn: 'French', code: 'fr', flag: '🇫🇷', direction: 'ltr', tutorCount: 1 },
  { id: '4', name: 'آلمانی', nameEn: 'German', code: 'de', flag: '🇩🇪', direction: 'ltr', tutorCount: 1 },
  { id: '5', name: 'اسپانیایی', nameEn: 'Spanish', code: 'es', flag: '🇪🇸', direction: 'ltr', tutorCount: 1 },
  { id: '6', name: 'عربی', nameEn: 'Arabic', code: 'ar', flag: '🇸🇦', direction: 'rtl', tutorCount: 1 },
  { id: '7', name: 'ترکی', nameEn: 'Turkish', code: 'tr', flag: '🇹🇷', direction: 'ltr', tutorCount: 1 },
  { id: '8', name: 'ژاپنی', nameEn: 'Japanese', code: 'ja', flag: '🇯🇵', direction: 'ltr', tutorCount: 1 },
  { id: '9', name: 'چینی', nameEn: 'Chinese', code: 'zh', flag: '🇨🇳', direction: 'ltr', tutorCount: 1 },
  { id: '10', name: 'کره‌ای', nameEn: 'Korean', code: 'ko', flag: '🇰🇷', direction: 'ltr', tutorCount: 0 },
  { id: '11', name: 'روسی', nameEn: 'Russian', code: 'ru', flag: '🇷🇺', direction: 'ltr', tutorCount: 0 },
  { id: '12', name: 'ایتالیایی', nameEn: 'Italian', code: 'it', flag: '🇮🇹', direction: 'ltr', tutorCount: 1 },
];

const learnerCounts: Record<string, string> = {
  en: '12,400', fa: '5,200', fr: '3,800', de: '2,900', es: '4,100',
  ar: '3,500', tr: '2,100', ja: '1,800', zh: '2,300', ko: '1,500',
  ru: '1,200', it: '1,600',
};

export function LanguagesSection() {
  const { t, locale } = useTranslation();
  const [languages, setLanguages] = useState<LanguageData[]>(fallbackLanguages);

  useEffect(() => {
    fetch('/api/languages')
      .then((r) => {
        if (!r.ok) throw new Error('fetch failed');
        return r.json();
      })
      .then((data) => {
        // API returns array directly; handle wrapped or error cases
        if (Array.isArray(data)) {
          setLanguages(data);
        } else if (Array.isArray((data as { languages?: unknown })?.languages)) {
          setLanguages((data as { languages: LanguageData[] }).languages);
        } else if (Array.isArray((data as { data?: unknown })?.data)) {
          setLanguages((data as { data: LanguageData[] }).data);
        } else {
          throw new Error('invalid shape');
        }
      })
      .catch(() => setLanguages(fallbackLanguages));
  }, []);

  return (
    <section id="languages-section" className="py-20 sm:py-28 lg:py-36">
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
            <Globe className="h-3.5 w-3.5 me-1.5" />
            {t('nav', 'languages')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('languages', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('languages', 'subtitle')}
          </p>
        </motion.div>

        {/* Language Grid */}
        <motion.div
          variants={container}
          initial={false}
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6"
        >
          {languages.map((lang) => (
            <motion.div
              key={lang.id}
              variants={item}
              whileHover={{ y: -4, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={spring}
              className={cn(
                'group relative overflow-hidden rounded-2xl bg-card p-5 sm:p-6',
                'shadow-soft hover:shadow-elevated',
                'border border-transparent hover:border-primary/20',
                'transition-all duration-300',
              )}
            >
              <div className="flex flex-col items-center text-center gap-3">
                {/* Flag Emoji */}
                <span className="text-4xl sm:text-5xl block transition-transform duration-300 group-hover:scale-110 leading-none">
                  {lang.flag}
                </span>

                {/* Language Name */}
                <div>
                  <h3 className="font-semibold text-sm sm:text-base tracking-tight">
                    {locale === 'fa' ? lang.name : lang.nameEn}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 tabular-nums">
                    {learnerCounts[lang.code] || '1,000'}+ {t('languages', 'learners')}
                  </p>
                </div>

                {/* Tutor Count Badge */}
                {lang.tutorCount > 0 && (
                  <Badge
                    variant="secondary"
                    className="mt-1 text-[10px] font-medium border-0 bg-primary/8 text-primary px-2.5 py-0.5"
                  >
                    {lang.tutorCount} {t('languages', 'tutors_count')}
                  </Badge>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}