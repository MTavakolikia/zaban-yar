// ═══════════════════════════════════════════════════════════
// ZabanYar - Global State Store (Zustand)
// ═══════════════════════════════════════════════════════════

import { create } from 'zustand';
import type { Locale } from '@/i18n';

// ─── Navigation View Types ──────────────────────────
export type AppView =
  | 'landing'
  | 'marketplace'
  | 'tutor-detail'
  | 'student-dashboard'
  | 'admin-dashboard'
  | 'designSystem'
  | 'blog'
  | 'auth-login'
  | 'auth-register'
  | 'auth-forgot-password'
  | 'auth-verify-email';

// ─── Navigation Store ───────────────────────────────
interface NavigationState {
  view: AppView;
  selectedTutorId: string | null;
  /** History stack for proper back navigation (mobile UX) */
  history: AppView[];
  setView: (view: AppView) => void;
  navigateToTutor: (tutorId: string) => void;
  navigateBack: () => void;
  /** Check if back navigation is possible (history has entries) */
  canGoBack: () => boolean;
}

const VIEW_TO_PATH: Record<AppView, string> = {
  landing: '/',
  marketplace: '/tutors',
  'tutor-detail': '/tutors',
  'student-dashboard': '/dashboard',
  'admin-dashboard': '/dashboard',
  designSystem: '/dashboard/theme',
  blog: '/blog',
  'auth-login': '/auth/login',
  'auth-register': '/auth/register',
  'auth-forgot-password': '/auth/forgot-password',
  'auth-verify-email': '/auth/verify-email',
};

function syncViewToUrl(view: AppView) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (view === 'landing') {
      url.searchParams.delete('view');
      if (url.pathname !== '/') url.pathname = '/';
    } else {
      url.searchParams.set('view', view);
    }
    window.history.pushState(null, '', url.toString());
  } catch { /* ignore */ }
}

function getInitialView(): AppView {
  if (typeof window === 'undefined') return 'landing';
  try {
    const url = new URL(window.location.href);
    const v = url.searchParams.get('view') as AppView | null;
    if (v && ['landing','marketplace','tutor-detail','student-dashboard','admin-dashboard','designSystem','blog','auth-login','auth-register','auth-forgot-password','auth-verify-email'].includes(v)) {
      return v;
    }
  } catch { /* ignore */ }
  return 'landing';
}

export const useNavigation = create<NavigationState>((set, get) => ({
  view: getInitialView(),
  selectedTutorId: null,
  history: [],

  setView: (view) =>
    set((state) => {
      if (state.view !== view) syncViewToUrl(view);
      return {
        view,
        // Don't push duplicates of the same view to history
        history: state.view !== view ? [...state.history, state.view] : state.history,
      };
    }),

  navigateToTutor: (tutorId) =>
    set((state) => {
      syncViewToUrl('tutor-detail');
      return {
        view: 'tutor-detail',
        selectedTutorId: tutorId,
        history: [...state.history, state.view],
      };
    }),

  navigateBack: () =>
    set((state) => {
      if (state.history.length === 0) {
        // No history — go to landing
        syncViewToUrl('landing');
        return { view: 'landing', selectedTutorId: null, history: [] };
      }
      // Pop the last entry from history
      const newHistory = [...state.history];
      const previousView = newHistory.pop()!;
      syncViewToUrl(previousView);
      return {
        view: previousView,
        selectedTutorId: previousView === 'tutor-detail' ? state.selectedTutorId : null,
        history: newHistory,
      };
    }),

  canGoBack: () => get().history.length > 0,
}));

// Handle browser back/forward
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    const v = getInitialView();
    const current = useNavigation.getState().view;
    if (v !== current) useNavigation.setState({ view: v });
  });
}

// ─── Auth Store ───────────────────────────────────────────────────────────────
//
// The session cookie is HttpOnly and signed by the server. The client never
// writes or reads the token; it only keeps a non-sensitive copy of the public
// user profile for rendering and re-hydrates from /api/auth/session.
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

type AuthActionResult = { ok: true } | { ok: false; error: string };

interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  hydrate: () => Promise<void>;
  login: (credentials: {
    email: string;
    password: string;
    remember?: boolean;
  }) => Promise<AuthActionResult>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
}

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    if (typeof data.error === 'string' && data.error.length > 0) return data.error;
  } catch {
    /* ignore malformed error body */
  }
  return 'Something went wrong. Please try again.';
}

export const useAuth = create<AuthState>((set) => ({
  isAuthenticated: false,
  isLoading: true,
  user: null,

  hydrate: async () => {
    try {
      const response = await fetch('/api/auth/session', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!response.ok) {
        set({ isAuthenticated: false, user: null, isLoading: false });
        return;
      }
      const data = (await response.json()) as { user: AuthUser | null };
      set({
        isAuthenticated: Boolean(data.user),
        user: data.user ?? null,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  login: async (credentials) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      if (!response.ok) return { ok: false, error: await readError(response) };
      const data = (await response.json()) as { user: AuthUser };
      set({ isAuthenticated: true, user: data.user, isLoading: false });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error. Please try again.' };
    }
  },

  register: async (input) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!response.ok) return { ok: false, error: await readError(response) };
      const data = (await response.json()) as { user: AuthUser };
      set({ isAuthenticated: true, user: data.user, isLoading: false });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error. Please try again.' };
    }
  },

  logout: async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
    } catch {
      /* the local state is cleared regardless */
    }
    set({ isAuthenticated: false, user: null, isLoading: false });
  },
}));

// Re-hydrate the public user profile from the signed server session once the
// store is first created in the browser. Failures leave the user signed out.
if (typeof window !== 'undefined') {
  void useAuth.getState().hydrate();
}

// ─── Locale Store ───────────────────────────────────
interface LocaleState {
  locale: Locale;
  direction: 'rtl' | 'ltr';
  setLocale: (locale: Locale) => void;
}

const STORAGE_LOCALE_KEY = 'zabanyar-locale';
function getInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'fa';
  const stored = localStorage.getItem(STORAGE_LOCALE_KEY) as Locale | null;
  if (stored && (stored === 'fa' || stored === 'en')) return stored;
  return 'fa';
}

export const useLocaleStore = create<LocaleState>((set) => {
  const initial = getInitialLocale();
  if (typeof document !== 'undefined') {
    document.documentElement.dir = initial === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = initial;
  }
  return {
    locale: initial,
    direction: initial === 'fa' ? 'rtl' : 'ltr',
    setLocale: (locale) =>
      set({
        locale,
        direction: locale === 'fa' ? 'rtl' : 'ltr',
      }),
  };
});

// Persist locale changes
if (typeof window !== 'undefined') {
  useLocaleStore.subscribe((state) => {
    localStorage.setItem(STORAGE_LOCALE_KEY, state.locale);
    document.documentElement.dir = state.direction;
    document.documentElement.lang = state.locale;
  });
}

// ─── Favorites Store (persisted via localStorage + synced to DB) ────────────────────────────────
interface FavoritesState {
  tutorIds: string[];
  toggleFavorite: (tutorId: string) => void;
  setFavorites: (ids: string[]) => void;
  isFavorite: (tutorId: string) => boolean;
  syncFromServer: () => Promise<void>;
}

const FAV_KEY = 'zabanyar-favorites';
function loadFavorites(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(FAV_KEY);
    if (raw) return JSON.parse(raw) as string[];
  } catch { /* ignore */ }
  return [];
}

export const useFavorites = create<FavoritesState>((set, get) => ({
  tutorIds: loadFavorites(),
  toggleFavorite: (tutorId) => {
    const next = get().tutorIds.includes(tutorId)
      ? get().tutorIds.filter((id) => id !== tutorId)
      : [...get().tutorIds, tutorId];
    set({ tutorIds: next });
    if (typeof window !== 'undefined') localStorage.setItem(FAV_KEY, JSON.stringify(next));
    // Optimistic sync to server (fire-and-forget, ignore errors if unauthenticated)
    fetch('/api/favorites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tutorId }),
    }).catch(() => {});
  },
  setFavorites: (ids) => {
    set({ tutorIds: ids });
    if (typeof window !== 'undefined') localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  },
  isFavorite: (tutorId) => get().tutorIds.includes(tutorId),
  syncFromServer: async () => {
    try {
      const res = await fetch('/api/favorites', { method: 'GET' });
      if (!res.ok) return;
      const data = await res.json() as { favorites: { tutorId: string }[] };
      const ids = data.favorites?.map(f => f.tutorId) ?? [];
      if (ids.length) {
        set({ tutorIds: ids });
        if (typeof window !== 'undefined') localStorage.setItem(FAV_KEY, JSON.stringify(ids));
      }
    } catch { /* ignore */ }
  },
}));

// Hydrate on load if authenticated
if (typeof window !== 'undefined') {
  // Try to sync once on startup
  setTimeout(() => {
    useFavorites.getState().syncFromServer();
  }, 1000);
}

// ─── Marketplace Filters Store ──────────────────────
interface FilterState {
  language: string;
  priceMin: number;
  priceMax: number;
  rating: number;
  gender: string;
  nativeSpeaker: boolean;
  sortBy: string;
  searchQuery: string;
  setFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;
}

export const useFilters = create<FilterState>((set) => ({
  language: '',
  priceMin: 0,
  priceMax: 100,
  rating: 0,
  gender: '',
  nativeSpeaker: false,
  sortBy: 'recommended',
  searchQuery: '',
  setFilter: (key, value) => set({ [key]: value }),
  resetFilters: () =>
    set({
      language: '',
      priceMin: 0,
      priceMax: 100,
      rating: 0,
      gender: '',
      nativeSpeaker: false,
      sortBy: 'recommended',
      searchQuery: '',
    }),
}));

// ─── Mobile Search Overlay Store ────────────────────
interface MobileSearchState {
  isOpen: boolean;
  query: string;
  open: () => void;
  close: () => void;
  setQuery: (q: string) => void;
}

export const useMobileSearch = create<MobileSearchState>((set) => ({
  isOpen: false,
  query: '',
  open: () => set({ isOpen: true, query: '' }),
  close: () => set({ isOpen: false }),
  setQuery: (q) => set({ query: q }),
}));

// ─── Design System Store ───────────────────────────
interface DesignSystemTokens {
  primaryHue: number;
  primarySaturation: number;
  borderRadius: number;
  spacingScale: number;
  animationSpeed: number;
  reduceMotion: boolean;
  shadowIntensity: number;
}

interface DesignSystemState extends DesignSystemTokens {
  setToken: <K extends keyof DesignSystemTokens>(key: K, value: DesignSystemTokens[K]) => void;
  resetToDefault: () => void;
  exportConfig: () => string;
  importConfig: (json: string) => boolean;
}

const defaultTokens: DesignSystemTokens = {
  primaryHue: 172,
  primarySaturation: 0.18,
  borderRadius: 0.875,
  spacingScale: 1,
  animationSpeed: 1,
  reduceMotion: false,
  shadowIntensity: 1,
};

function applyTokensToDOM(tokens: DesignSystemTokens) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement.style;
  root.setProperty('--ds-primary-hue', String(tokens.primaryHue));
  root.setProperty('--ds-primary-saturation', String(tokens.primarySaturation));
  root.setProperty('--ds-border-radius', `${tokens.borderRadius}rem`);
  root.setProperty('--ds-spacing-scale', String(tokens.spacingScale));
  root.setProperty('--ds-animation-speed', String(tokens.animationSpeed));
  root.setProperty('--ds-shadow-intensity', String(tokens.shadowIntensity));
}

export const useDesignSystem = create<DesignSystemState>((set, get) => {
  // Apply tokens on initial creation (client-side only)
  if (typeof window !== 'undefined') {
    applyTokensToDOM(defaultTokens);
  }

  return {
    ...defaultTokens,

    setToken: (key, value) => {
      set({ [key]: value });
      applyTokensToDOM({ ...get(), [key]: value });
    },

    resetToDefault: () => {
      set(defaultTokens);
      applyTokensToDOM(defaultTokens);
    },

    exportConfig: () => {
      const state = get();
      const config: Record<string, unknown> = {};
      for (const key of Object.keys(defaultTokens) as (keyof DesignSystemTokens)[]) {
        config[key] = state[key];
      }
      return JSON.stringify(config, null, 2);
    },

    importConfig: (json) => {
      try {
        const parsed = JSON.parse(json) as Record<string, unknown>;
        const newTokens: Partial<DesignSystemTokens> = {};
        for (const key of Object.keys(defaultTokens) as (keyof DesignSystemTokens)[]) {
          if (key in parsed && typeof parsed[key] === typeof defaultTokens[key]) {
            (newTokens as Record<string, unknown>)[key] = parsed[key];
          }
        }
        if (Object.keys(newTokens).length === 0) return false;
        set(newTokens);
        applyTokensToDOM({ ...defaultTokens, ...newTokens } as DesignSystemTokens);
        return true;
      } catch {
        return false;
      }
    },
  };
});