// ═══════════════════════════════════════════════════════════
// ZabanYar - i18n Core System
// ═══════════════════════════════════════════════════════════

import fa, { type Translations } from './fa';
import en from './en';

export const locales = ['fa', 'en'] as const;
export type Locale = (typeof locales)[number];

export const localeNames: Record<Locale, string> = {
  fa: 'فارسی',
  en: 'English',
};

export const localeDirections: Record<Locale, 'rtl' | 'ltr'> = {
  fa: 'rtl',
  en: 'ltr',
};

const translations: Record<Locale, Translations> = { fa, en: en as unknown as Translations };

// Validate en has same keys as fa at runtime in dev
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  const faKeys = Object.keys(fa as Record<string, unknown>);
  const enKeys = Object.keys(en as unknown as Record<string, unknown>);
  const missing = faKeys.filter(k => !enKeys.includes(k));
  if (missing.length) console.warn('[i18n] Missing keys in en:', missing);
}

let currentLocale: Locale = 'fa';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  if (typeof document !== 'undefined') {
    document.documentElement.dir = localeDirections[locale];
    document.documentElement.lang = locale;
  }
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(section: string, key?: string): string {
  // Try current locale, fallback to fa, then to key
  const tryGet = (locale: Locale): string | null => {
    const sectionData = translations[locale]?.[section as keyof Translations];
    if (!sectionData) return null;
    if (typeof sectionData === 'string') return sectionData;
    if (key && typeof sectionData === 'object') {
      const parts = key.split('.');
      let val: unknown = sectionData;
      for (const part of parts) {
        if (val && typeof val === 'object' && part in (val as Record<string, unknown>)) {
          val = (val as Record<string, unknown>)[part];
        } else {
          return null;
        }
      }
      return typeof val === 'string' ? val : val != null ? String(val) : null;
    }
    return String(key ?? section);
  };
  return tryGet(currentLocale) ?? tryGet('fa') ?? String(key ?? section);
}

// Locale-aware currency formatting
export function getCurrencySymbol(locale: Locale = currentLocale): string {
  return locale === 'fa' ? 'تومان' : '$';
}
export function formatPrice(amount: number, locale: Locale = currentLocale): string {
  if (locale === 'fa') return `${amount.toLocaleString('fa-IR')} تومان`;
  return `$${amount.toLocaleString('en-US')}`;
}

export function useTranslation() {
  return { t, locale: currentLocale, setLocale, locales, localeNames, localeDirections };
}

export { type Translations };