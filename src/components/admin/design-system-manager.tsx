'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigation, useDesignSystem } from '@/stores';
import { useTranslation } from '@/i18n';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  Palette,
  Type,
  Square,
  Layers,
  Space,
  Sparkles,
  Download,
  Upload,
  RotateCcw,
  ArrowLeft,
  Check,
  Copy,
  Eye,
} from 'lucide-react';

// ─── Spring Animation Presets ─────────────────────────
const snappy = { type: 'spring' as const, stiffness: 500, damping: 30 };
const gentle = { type: 'spring' as const, stiffness: 200, damping: 25 };

// ─── Section IDs ─────────────────────────────────────
type SectionId = 'colors' | 'typography' | 'borderRadius' | 'shadows' | 'spacing' | 'animation' | 'exportImport';

const sectionIds: SectionId[] = [
  'colors',
  'typography',
  'borderRadius',
  'shadows',
  'spacing',
  'animation',
  'exportImport',
];

// ─── Section Icons (keyed by i18n key) ────────────────
const sectionIconMap: Record<SectionId, React.ElementType> = {
  colors: Palette,
  typography: Type,
  borderRadius: Square,
  shadows: Layers,
  spacing: Space,
  animation: Sparkles,
  exportImport: Download,
};

// ─── Section Label Keys (i18n 'designSystem' sub-keys) ─
const sectionLabelKeys: Record<SectionId, string> = {
  colors: 'colors',
  typography: 'typography',
  borderRadius: 'borderRadius',
  shadows: 'shadows',
  spacing: 'spacing',
  animation: 'animation',
  exportImport: 'exportImport',
};

// ─── Color Swatch Preview ─────────────────────────────
function ColorSwatch({ hue, saturation, label }: { hue: number; saturation: number; label: string }) {
  const oklch = (l: number) => `oklch(${l} ${saturation} ${hue})`;
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex gap-2 flex-wrap">
        {[0.95, 0.8, 0.6, 0.45, 0.3, 0.18].map((l) => (
          <motion.div
            key={l}
            layout
            transition={gentle}
            className="w-10 h-10 rounded-lg shadow-soft border border-border/20"
            style={{ backgroundColor: oklch(l) }}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Border Radius Preview ───────────────────────────
function RadiusPreview({ radius }: { radius: number }) {
  return (
    <div className="flex flex-wrap gap-4">
      {[0.5, 1, 1.5, 2].map((scale) => {
        const r = radius * scale;
        return (
          <motion.div
            key={scale}
            layout
            transition={gentle}
            className="glass-card w-24 h-24 flex items-center justify-center"
            style={{ borderRadius: `${r}rem` }}
          >
            <span className="text-xs text-muted-foreground font-mono">{r.toFixed(2)}rem</span>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Spacing Grid Preview ─────────────────────────────
function SpacingPreview({ scale }: { scale: number }) {
  const gaps = [0.5, 1, 1.5, 2, 3];
  return (
    <div className="space-y-3">
      {gaps.map((g) => {
        const px = Math.round(g * scale * 16);
        return (
          <div key={g} className="flex items-center gap-3">
            <span className="text-xs font-mono text-muted-foreground w-16 text-end">{px}px</span>
            <div className="flex-1 flex items-end h-8">
              <motion.div
                layout
                transition={gentle}
                className="bg-primary/30 rounded-sm h-full"
                style={{ width: `${g * scale * 4}rem` }}
              />
              <motion.div
                layout
                transition={gentle}
                className="bg-primary/60 rounded-sm h-3/4"
                style={{ width: `${g * scale * 3}rem`, marginLeft: `${g * scale * 0.5}rem` }}
              />
              <motion.div
                layout
                transition={gentle}
                className="bg-primary rounded-sm h-1/2"
                style={{ width: `${g * scale * 2}rem`, marginLeft: `${g * scale * 0.5}rem` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Shadow Preview ──────────────────────────────────
function ShadowPreview({ intensity }: { intensity: number }) {
  const shadowVal = (layer: number) =>
    `0 ${layer * 2 * intensity}px ${layer * 8 * intensity}px oklch(0.15 0.02 ${172} / ${0.08 * intensity})`;
  return (
    <div className="flex flex-wrap gap-6">
      {[1, 2, 3].map((layer) => (
        <motion.div
          key={layer}
          layout
          transition={gentle}
          className="glass-card w-28 h-20 flex items-center justify-center"
          style={{ boxShadow: shadowVal(layer) }}
        >
          <span className="text-xs text-muted-foreground">Layer {layer}</span>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Animation Preview ───────────────────────────────
function AnimationPreview({ speed, reduceMotion }: { speed: number; reduceMotion: boolean }) {
  const duration = reduceMotion ? 0 : 0.6 / speed;
  return (
    <div className="flex items-center gap-6">
      <motion.div
        animate={{ x: [0, 40, 0], scale: [1, 1.1, 1] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut' }}
        className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold"
      >
        Aa
      </motion.div>
      <motion.div
        animate={{ rotate: reduceMotion ? 0 : 360 }}
        transition={{ duration: reduceMotion ? 0 : 2 / speed, repeat: Infinity, ease: 'linear' }}
        className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center"
      >
        <Sparkles className="w-4 h-4 text-primary" />
      </motion.div>
      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: reduceMotion ? 0 : 1.5 / speed, repeat: Infinity, ease: 'easeInOut' }}
        className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-sm"
      >
        ✦
      </motion.div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────
export function DesignSystemManager() {
  const { t } = useTranslation();
  const { setView } = useNavigation();
  const {
    primaryHue,
    primarySaturation,
    borderRadius,
    spacingScale,
    animationSpeed,
    reduceMotion,
    shadowIntensity,
    setToken,
    resetToDefault,
    exportConfig,
    importConfig,
  } = useDesignSystem();

  const [activeSection, setActiveSection] = useState<SectionId>('colors');
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [copied, setCopied] = useState(false);

  const handleExport = useCallback(() => {
    const json = exportConfig();
    navigator.clipboard.writeText(json).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [exportConfig]);

  const handleImport = useCallback(() => {
    const ok = importConfig(importText);
    setImportStatus(ok ? 'success' : 'error');
    if (ok) {
      setTimeout(() => {
        setImportStatus('idle');
        setImportText('');
      }, 2000);
    } else {
      setTimeout(() => setImportStatus('idle'), 3000);
    }
  }, [importText, importConfig]);

  const handleReset = useCallback(() => {
    resetToDefault();
    setImportText('');
    setImportStatus('idle');
  }, [resetToDefault]);

  // Primary color for swatches
  const primaryColor = `oklch(0.6 ${primarySaturation} ${primaryHue})`;

  // Sidebar nav items
  const navItems = useMemo(() => (
    sectionIds.map((id) => ({
      id,
      label: t('designSystem', sectionLabelKeys[id]),
      Icon: sectionIconMap[id],
    }))
  ), [t]);

  return (
    <div className="min-h-screen bg-muted/20">
      <div className="container mx-auto px-4 py-6 sm:py-8 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={gentle}
          className="mb-6"
        >
          <button
            onClick={() => setView('admin-dashboard')}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 min-h-[44px]"
            aria-label={t('common', 'back')}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t('common', 'back')}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {t('designSystem', 'title')}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t('designSystem', 'subtitle')}
          </p>
        </motion.div>

        {/* Layout: Sidebar + Main */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* ─── Sidebar Navigation ──────────────────── */}
          <motion.nav
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={gentle}
            className="lg:w-64 shrink-0"
            aria-label="Design system sections"
          >
            <div className="glass-strong rounded-2xl p-4 lg:sticky lg:top-24">
              <ul className="space-y-1" role="list">
                {navItems.map((item, i) => {
                  const isActive = activeSection === item.id;
                  return (
                    <motion.li
                      key={item.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ ...gentle, delay: i * 0.04 }}
                    >
                      <button
                        onClick={() => setActiveSection(item.id)}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-3 rounded-xl text-start',
                          'transition-all duration-200 min-h-[44px]',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          isActive
                            ? 'bg-primary/10 text-primary font-medium shadow-soft'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                        )}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <item.Icon className="h-4 w-4 shrink-0" />
                        <span className="text-sm">{item.label}</span>
                      </button>
                    </motion.li>
                  );
                })}
              </ul>

              {/* Live color indicator */}
              <div className="mt-6 pt-4 border-t border-border/40">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg shadow-soft transition-all duration-300"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <div>
                    <p className="text-xs font-medium">{t('designSystem', 'livePreview')}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      oklch(0.6 {primarySaturation} {primaryHue})
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.nav>

          {/* ─── Main Content ──────────────────────────── */}
          <motion.main
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...gentle, delay: 0.1 }}
            className="flex-1 min-w-0"
          >
            <AnimatePresence mode="wait">
              {/* ── Colors Section ── */}
              {activeSection === 'colors' && (
                <motion.section
                  key="colors"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'colors')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Palette className="h-5 w-5 text-primary" />
                    {t('designSystem', 'colors')}
                  </h2>

                  {/* Primary Hue Slider */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">{t('designSystem', 'primaryHue')}</Label>
                      <span className="text-sm font-mono text-muted-foreground">{primaryHue}°</span>
                    </div>
                    <Slider
                      value={[primaryHue]}
                      onValueChange={([v]) => setToken('primaryHue', v)}
                      min={0}
                      max={360}
                      step={1}
                      className="w-full"
                      aria-label={t('designSystem', 'primaryHue')}
                    />
                    {/* Hue spectrum bar */}
                    <div
                      className="h-3 rounded-full w-full"
                      style={{
                        background: 'linear-gradient(to right, oklch(0.7 0.15 0), oklch(0.7 0.15 60), oklch(0.7 0.15 120), oklch(0.7 0.15 180), oklch(0.7 0.15 240), oklch(0.7 0.15 300), oklch(0.7 0.15 360))',
                      }}
                    />
                  </div>

                  {/* Primary Saturation Slider */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">{t('designSystem', 'primarySaturation')}</Label>
                      <span className="text-sm font-mono text-muted-foreground">{primarySaturation.toFixed(3)}</span>
                    </div>
                    <Slider
                      value={[primarySaturation * 1000]}
                      onValueChange={([v]) => setToken('primarySaturation', v / 1000)}
                      min={0}
                      max={400}
                      step={1}
                      className="w-full"
                      aria-label={t('designSystem', 'primarySaturation')}
                    />
                  </div>

                  {/* Live Swatch Preview */}
                  <div className="pt-4 border-t border-border/40">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t('designSystem', 'preview')}
                    </h3>
                    <ColorSwatch
                      hue={primaryHue}
                      saturation={primarySaturation}
                      label={`${t('designSystem', 'primaryHue')} (${primaryHue}°)`}
                    />
                  </div>
                </motion.section>
              )}

              {/* ── Typography Section ── */}
              {activeSection === 'typography' && (
                <motion.section
                  key="typography"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'typography')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Type className="h-5 w-5 text-primary" />
                    {t('designSystem', 'typography')}
                  </h2>

                  <div className="space-y-4">
                    <Label className="text-sm font-medium">{t('designSystem', 'fontFamily')}</Label>
                    <p className="text-xs text-muted-foreground">
                      Font family is controlled by the locale (Vazirmatn for Farsi, Geist/Inter for English).
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        { key: 'geist', font: 'font-sans' },
                        { key: 'vazirmatn', font: 'font-vazirmatn' },
                        { key: 'inter', font: 'font-inter' },
                      ].map((item) => (
                        <motion.div
                          key={item.key}
                          whileHover={{ y: -2 }}
                          transition={gentle}
                          className="glass-card rounded-xl p-4 text-center"
                        >
                          <p className={cn('text-lg font-bold', item.font)}>
                            {t('designSystem', item.key)}
                          </p>
                          <p className={cn('text-sm text-muted-foreground mt-1', item.font)}>
                            زبان‌یار — ZabanYar
                          </p>
                          <p className={cn('text-xs text-muted-foreground/70 mt-1 font-mono', item.font)}>
                            ABC abc ۱۲۳۴۵۶
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </motion.section>
              )}

              {/* ── Border Radius Section ── */}
              {activeSection === 'borderRadius' && (
                <motion.section
                  key="borderRadius"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'borderRadius')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Square className="h-5 w-5 text-primary" />
                    {t('designSystem', 'borderRadius')}
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">{t('designSystem', 'radius')}</Label>
                      <span className="text-sm font-mono text-muted-foreground">{borderRadius.toFixed(3)}rem</span>
                    </div>
                    <Slider
                      value={[borderRadius * 1000]}
                      onValueChange={([v]) => setToken('borderRadius', v / 1000)}
                      min={0}
                      max={3000}
                      step={1}
                      className="w-full"
                      aria-label={t('designSystem', 'radius')}
                    />
                  </div>

                  {/* Preview */}
                  <div className="pt-4 border-t border-border/40">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t('designSystem', 'preview')}
                    </h3>
                    <RadiusPreview radius={borderRadius} />
                  </div>
                </motion.section>
              )}

              {/* ── Shadows Section ── */}
              {activeSection === 'shadows' && (
                <motion.section
                  key="shadows"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'shadows')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Layers className="h-5 w-5 text-primary" />
                    {t('designSystem', 'shadows')}
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">{t('designSystem', 'shadowIntensity')}</Label>
                      <span className="text-sm font-mono text-muted-foreground">{shadowIntensity.toFixed(2)}x</span>
                    </div>
                    <Slider
                      value={[shadowIntensity * 100]}
                      onValueChange={([v]) => setToken('shadowIntensity', v / 100)}
                      min={0}
                      max={300}
                      step={1}
                      className="w-full"
                      aria-label={t('designSystem', 'shadowIntensity')}
                    />
                  </div>

                  <div className="pt-4 border-t border-border/40">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t('designSystem', 'preview')}
                    </h3>
                    <ShadowPreview intensity={shadowIntensity} />
                  </div>
                </motion.section>
              )}

              {/* ── Spacing Section ── */}
              {activeSection === 'spacing' && (
                <motion.section
                  key="spacing"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'spacing')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Space className="h-5 w-5 text-primary" />
                    {t('designSystem', 'spacing')}
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">{t('designSystem', 'spacingScale')}</Label>
                      <span className="text-sm font-mono text-muted-foreground">{spacingScale.toFixed(2)}x</span>
                    </div>
                    <Slider
                      value={[spacingScale * 100]}
                      onValueChange={([v]) => setToken('spacingScale', v / 100)}
                      min={50}
                      max={200}
                      step={1}
                      className="w-full"
                      aria-label={t('designSystem', 'spacingScale')}
                    />
                  </div>

                  <div className="pt-4 border-t border-border/40">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t('designSystem', 'preview')}
                    </h3>
                    <SpacingPreview scale={spacingScale} />
                  </div>
                </motion.section>
              )}

              {/* ── Animation Section ── */}
              {activeSection === 'animation' && (
                <motion.section
                  key="animation"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'animation')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    {t('designSystem', 'animation')}
                  </h2>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">{t('designSystem', 'animationSpeed')}</Label>
                      <span className="text-sm font-mono text-muted-foreground">{animationSpeed.toFixed(2)}x</span>
                    </div>
                    <Slider
                      value={[animationSpeed * 100]}
                      onValueChange={([v]) => setToken('animationSpeed', v / 100)}
                      min={10}
                      max={300}
                      step={1}
                      className="w-full"
                      aria-label={t('designSystem', 'animationSpeed')}
                    />
                  </div>

                  {/* Reduce Motion Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <Label htmlFor="reduce-motion" className="text-sm font-medium cursor-pointer">
                      {t('designSystem', 'reduceMotion')}
                    </Label>
                    <Switch
                      id="reduce-motion"
                      checked={reduceMotion}
                      onCheckedChange={(v) => setToken('reduceMotion', v)}
                      aria-label={t('designSystem', 'reduceMotion')}
                    />
                  </div>

                  <div className="pt-4 border-t border-border/40">
                    <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      {t('designSystem', 'preview')}
                    </h3>
                    <AnimationPreview speed={animationSpeed} reduceMotion={reduceMotion} />
                  </div>
                </motion.section>
              )}

              {/* ── Export/Import Section ── */}
              {activeSection === 'exportImport' && (
                <motion.section
                  key="exportImport"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={snappy}
                  className="glass-card rounded-2xl p-6 space-y-8"
                  aria-label={t('designSystem', 'exportImport')}
                >
                  <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
                    <Download className="h-5 w-5 text-primary" />
                    {t('designSystem', 'exportImport')}
                  </h2>

                  {/* Export */}
                  <div className="space-y-3">
                    <Label className="text-sm font-medium">{t('designSystem', 'export')}</Label>
                    <p className="text-xs text-muted-foreground">
                      Copy the current design tokens as JSON to clipboard.
                    </p>
                    <Button
                      onClick={handleExport}
                      className="min-h-[44px] gap-2"
                      variant="outline"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          {t('designSystem', 'export')}
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Import */}
                  <div className="space-y-3 pt-4 border-t border-border/40">
                    <Label className="text-sm font-medium">{t('designSystem', 'import')}</Label>
                    <Textarea
                      value={importText}
                      onChange={(e) => {
                        setImportText(e.target.value);
                        setImportStatus('idle');
                      }}
                      placeholder='{ "primaryHue": 172, ... }'
                      rows={6}
                      className="font-mono text-xs"
                      dir="ltr"
                    />
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={handleImport}
                        disabled={!importText.trim()}
                        className="min-h-[44px] gap-2"
                        variant={importStatus === 'success' ? 'default' : importStatus === 'error' ? 'destructive' : 'default'}
                      >
                        {importStatus === 'success' ? (
                          <>
                            <Check className="h-4 w-4" />
                            Applied!
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" />
                            {t('designSystem', 'import')}
                          </>
                        )}
                      </Button>
                      {importStatus === 'error' && (
                        <p className="text-xs text-destructive">Invalid JSON configuration.</p>
                      )}
                    </div>
                  </div>

                  {/* Reset */}
                  <div className="pt-4 border-t border-border/40">
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      className="min-h-[44px] gap-2 text-destructive hover:text-destructive"
                    >
                      <RotateCcw className="h-4 w-4" />
                      {t('designSystem', 'reset')}
                    </Button>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </motion.main>
        </div>
      </div>
    </div>
  );
}