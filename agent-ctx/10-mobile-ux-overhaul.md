# Task 10 — Mobile UX Full Overhaul

## Summary
Implemented comprehensive mobile UX improvements for the ZabanYar Persian language learning platform.

## Files Created
1. **`src/components/shared/bottom-sheet.tsx`** — Reusable bottom sheet component wrapping Vaul drawer with ZabanYar styling (glass-strong background, safe area padding, RTL-aware, dark mode support, custom drag handle, snap points support)
2. **`src/hooks/use-swipe-back.ts`** — Edge-swipe gesture hook using framer-motion's `useMotionValue` + `useTransform`. Detects swipes from the start edge (left in LTR, right in RTL) within 30px threshold, with visual feedback (translate + opacity)
3. **`src/hooks/use-touch-targets.tsx`** — TouchTarget wrapper component + useTouchTarget hook ensuring minimum 44x44px (Apple HIG) / 48x48dp (Material) touch targets

## Files Modified
4. **`src/components/shared/mobile-bottom-nav.tsx`** — Added 6th "More" tab opening a BottomSheet with Pricing, Blog, About, Contact, Settings items. Dark-mode aware glow using `useThemeStore` (light: `oklch(0.52 0.18 172 / 8%)`, dark: `oklch(0.68 0.18 172 / 12%)`). Added `pointer-events-none` on nav + `pointer-events-auto` on inner bar. Safe area via `style={{ paddingBottom: 'var(--safe-bottom, 0px)' }}`. Added `touch-target` class to all buttons
5. **`src/components/shared/app-shell.tsx`** — Keyboard-aware via Visual Viewport API. Hides bottom nav + footer when virtual keyboard is open on mobile. Dynamic main padding accounting for bottom nav height + safe area. Safe area top padding on main content
6. **`src/app/globals.css`** — Added `--safe-top`, `--safe-left`, `--safe-right` CSS vars. Added `@supports (padding: env(safe-area-inset-top))` body padding rule. Added `.touch-target` (44px) and `.touch-target-lg` (48px) utility classes
7. **`src/i18n/fa.ts`** — Added `nav.more: 'بیشتر'` and `common.keyboardDone: 'انجام'`
8. **`src/i18n/en.ts`** — Added `nav.more: 'More'` and `common.keyboardDone: 'Done'`
9. **`src/app/layout.tsx`** — Added separate `viewport` export with `viewportFit: "cover"` (Next.js 16 pattern), imported `Viewport` type

## Design Decisions
- All text uses i18n pattern: `t('section', 'key')`
- Logical CSS properties (start/end, ps/pe, ms/me) used throughout
- Dark mode colors use oklch matching the existing design system
- RTL direction respected in all components
- No new lint errors introduced (all 4 errors/warnings are pre-existing)