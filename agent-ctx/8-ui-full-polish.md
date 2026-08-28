# Task 8 — UI Full Polish

## Summary
Polished spacing, typography, rounded corners, cards, animations, empty states, and error page across the ZabanYar project. All changes maintain RTL-first design principles and the premium design system.

## Files Modified

### 1. `src/i18n/fa.ts` & `src/i18n/en.ts`
- Added 3 new i18n keys to `common` section in both locales:
  - `somethingWentWrong`: Farsi/English error title
  - `errorDescription`: Farsi/English error recovery description
  - `tryAgain`: Farsi/English retry button label

### 2. `src/app/globals.css`
- Added **prose-zy** typography utilities for long-form content (h1/h2/h3 with responsive sizing, paragraph spacing)
- Added **section-gap** and **section-padding** for consistent section spacing
- Added **card-premium** utility class with hover elevation and dark-mode-aware border
- Added **stagger-1 through stagger-6** animation delay utilities (50ms increments)
- Added **press-effect** for premium button press feedback (`active:scale-[0.97]`)
- Added **hover-lift** for subtle card hover elevation

### 3. `src/components/shared/empty-state.tsx`
- Added i18n support via `useTranslation()` with `titleKey`/`descriptionKey`/`labelKey` props for string resolution
- Added **secondary action button** slot (primary + secondary layout)
- Added **animated radial pattern** behind the icon (pulsing glow + floating dots)
- Added `overflow-hidden` to glass card for pattern containment
- Added `press-effect` to action buttons
- Made icon wrapper `relative` for proper z-stacking

### 4. `src/components/shared/not-found-view.tsx`
- **Fixed dark mode vignette**: Replaced single white vignette with two conditional divs — `dark:hidden` for light mode (white gradient) and `hidden dark:block` for dark mode (uses `oklch(0.16 0.018 265 / 0.8)` matching dark card background)
- Made floating geometric shapes dark-mode aware with reduced border opacity and boosted bg opacity in dark mode
- Added `press-effect` to the go-home button

### 5. `src/components/shared/footer.tsx`
- Added **dark mode glow border** at top — a 2px gradient line using `var(--primary)/30%` visible only in dark mode
- Enhanced social icon backgrounds: `dark:bg-foreground/[0.06]` for better visibility
- Enhanced social icon text: `dark:text-muted-foreground/60` for proper contrast
- Enhanced newsletter input: `dark:bg-foreground/[0.05]`, `dark:border-border/40`, `dark:placeholder:text-muted-foreground/40`
- Enhanced brand card: `dark:from-primary/8 dark:to-primary/[0.02]`, `dark:border-primary/8`
- Enhanced borders: `dark:border-border/25` for top section, `dark:border-border/20` for bottom bar
- Enhanced copyright text: `dark:text-muted-foreground/50`
- Enhanced mail icon: `dark:text-muted-foreground/40`
- Removed unused `Separator` import

### 6. `src/components/shared/error-boundary.tsx` (NEW)
- Created React Error Boundary class component with `getDerivedStateFromError` and `componentDidCatch`
- Separate `ErrorFallbackView` function component (uses hooks: `useTranslation`, `useNavigation`)
- Premium glass card design matching the 404 page style
- Features: mesh gradient background, floating geometric shapes, AlertTriangle icon, dark-mode vignette
- Two action buttons: "Try Again" (outline, resets error state) and "Go Home" (primary, navigates to landing)
- Dev mode: shows error message in monospace text
- Supports custom `fallback` prop for complete override

### 7. `src/components/ui/skeleton.tsx`
- Replaced `bg-accent animate-pulse` with `shimmer` utility class
- The shimmer utility from globals.css provides a premium gradient sweep animation with proper light/dark mode variants

## Lint Status
All pre-existing lint issues (in auth-page.tsx, navbar.tsx, use-touch-targets.ts) remain unchanged. No new lint errors introduced by this task.