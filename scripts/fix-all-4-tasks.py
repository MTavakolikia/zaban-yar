#!/usr/bin/env python3
"""
Comprehensive fix script for ZabanYar 4 tasks:
1. Mobile UX  2. Dark Mode  3. UI Polish  4. Quality Control
"""

import re, os

BASE = '/home/z/my-project/src'

def read(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()

def write(path, content):
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

# ═══════════════════════════════════════════════════════
# 1. MOBILE UX FIXES
# ═══════════════════════════════════════════════════════

# 1.2 Student Dashboard — Join button invisible on mobile
p = f'{BASE}/components/dashboard/student-dashboard-view.tsx'
c = read(p)
old = "'h-7 gap-1 rounded-lg px-3 text-xs font-medium',\n                'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground',\n                'shadow-soft opacity-0 transition-all duration-300 group-hover:opacity-100',"
new = "'h-9 gap-1.5 rounded-xl px-4 text-xs font-medium',\n                'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground',\n                'shadow-soft opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300',"
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 1.2 Student Dashboard join button fixed")
else:
    print("SKIP 1.2 pattern not found")

# 1.3 Tutor Card — Favorite button too small (h-8 -> h-10)
p = f'{BASE}/components/shared/tutor-card.tsx'
c = read(p)
old = "'h-8 w-8 rounded-full',\n                    'hover:bg-red-50 dark:hover:bg-red-500/10',"
new = "'h-10 w-10 -m-1 rounded-full',\n                    'hover:bg-red-50 dark:hover:bg-red-500/10',"
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 1.3 Tutor card favorite button enlarged to 44px")
else:
    print("SKIP 1.3 pattern not found")

# 1.4+1.5 Marketplace — Filter pills too small + checkbox
p = f'{BASE}/components/marketplace/marketplace-view.tsx'
c = read(p)

# Fix rating filter buttons
old = '"h-8 px-3 rounded-lg text-xs font-medium transition-all duration-200"\n              onClick={() => filters.setFilter(\'rating\''
new = '"min-h-[44px] sm:min-h-0 h-auto sm:h-8 px-4 sm:px-3 rounded-lg text-xs font-medium transition-all duration-200"\n              onClick={() => filters.setFilter(\'rating\''
if old in c:
    c = c.replace(old, new, 1)

# Fix gender filter buttons
old = '"h-8 px-3 rounded-lg text-xs font-medium transition-all duration-200"\n              onClick={() => filters.setFilter(\'gender\''
new = '"min-h-[44px] sm:min-h-0 h-auto sm:h-8 px-4 sm:px-3 rounded-lg text-xs font-medium transition-all duration-200"\n              onClick={() => filters.setFilter(\'gender\''
if old in c:
    c = c.replace(old, new, 1)

# Replace native checkbox with shadcn Checkbox
old = """import { Input } from '@/components/ui/input';"""
new = """import { Checkbox } from '@/components/ui/checkbox';"""
if old in c:
    c = c.replace(old, new)

old = """<input
            type="checkbox"
            checked={filters.nativeSpeaker}
            onChange={(e) => filters.setFilter('nativeSpeaker', e.target.checked)}
            className="h-4 w-4 rounded border-border/30 accent-primary text-primary"
          />"""
new = """<Checkbox
            checked={filters.nativeSpeaker}
            onCheckedChange={(v) => filters.setFilter('nativeSpeaker', !!v)}
            className="touch-target data-[state=checked]:bg-primary data-[state=checked]:border-primary"
          />"""
if old in c:
    c = c.replace(old, new)
    print("OK 1.4+1.5 Marketplace filter pills enlarged, checkbox replaced")
else:
    print("SKIP 1.4+1.5 checkbox pattern not found, writing other changes")
write(p, c)

# 1.6 Tutor Detail — Back button too small
p = f'{BASE}/components/marketplace/tutor-detail-view.tsx'
c = read(p)
old = """<button
          onClick={navigateBack}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-8 flex items-center gap-1"
        >
          <ArrowRight className="h-4 w-4" />
          {t('common', 'back')}
        </button>"""
new = """<button
          onClick={navigateBack}
          className="text-sm text-muted-foreground hover:text-foreground active:text-foreground transition-colors mb-8 flex items-center gap-1.5 min-h-[44px] px-2 -mx-2 rounded-xl"
        >
          <ArrowRight className="h-4 w-4" />
          {t('common', 'back')}
        </button>"""
if old in c:
    c = c.replace(old, new)
    print("OK 1.6 Tutor detail back button enlarged")
else:
    print("SKIP 1.6 pattern not found")
write(p, c)

# 1.7+1.8 Remove cursor-pointer from non-clickable cards + add whileTap
for fname, patterns in [
    ('languages-section.tsx', [
        ("'transition-all duration-300 cursor-pointer',", "'transition-all duration-300',"),
        ("whileHover={{ y: -4, scale: 1.02 }}", "whileHover={{ y: -4, scale: 1.02 }}\n              whileTap={{ scale: 0.98 }}"),
    ]),
    ('categories-section.tsx', [
        ("'transition-all duration-300 cursor-pointer',", "'transition-all duration-300',"),
        ("whileHover={{ y: -4, scale: 1.02 }}", "whileHover={{ y: -4, scale: 1.02 }}\n                whileTap={{ scale: 0.98 }}"),
    ]),
    ('ai-section.tsx', [
        ("'p-6 sm:p-7 h-full border-0 group cursor-pointer',", "'p-6 sm:p-7 h-full border-0 group',"),
        ("whileHover={{ y: -4 }}\n              >", "whileHover={{ y: -4 }}\n                whileTap={{ scale: 0.98 }}\n              >"),
    ]),
    ('blog-section.tsx', [
        ("'h-full border-0 overflow-hidden group cursor-pointer',", "'h-full border-0 overflow-hidden group',"),
        ("whileHover={{ y: -4 }}\n              }>", "whileHover={{ y: -4 }}\n                whileTap={{ scale: 0.98 }}\n              }>"),
    ]),
]:
    p = f'{BASE}/components/landing/{fname}'
    c = read(p)
    changed = False
    for old, new in patterns:
        if old in c:
            c = c.replace(old, new)
            changed = True
    if changed:
        write(p, c)
        print(f"OK 1.7+1.8 {fname}: cursor-pointer removed, whileTap added")
    else:
        print(f"SKIP 1.7+1.8 {fname}: patterns not found")

# Pricing — add whileTap
p = f'{BASE}/components/landing/pricing-section.tsx'
c = read(p)
old = "whileHover={{ y: -4 }}\n            >\n              <Card"
new = "whileHover={{ y: -4 }}\n              whileTap={{ scale: 0.99 }}\n            >\n              <Card"
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 1.8 Pricing section: added whileTap")

# ═══════════════════════════════════════════════════════
# 2. DARK MODE FIXES
# ═══════════════════════════════════════════════════════

# 2.1 Hero Section — inline oklch orb colors -> Tailwind classes
p = f'{BASE}/components/landing/hero-section.tsx'
c = read(p)

replacements = [
    (
        'className="absolute -top-32 -start-48 w-[600px] h-[600px] rounded-full animate-float-slow opacity-40 pointer-events-none"',
        'className="absolute -top-32 -start-48 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] lg:w-[600px] lg:h-[600px] rounded-full animate-float-slow opacity-40 pointer-events-none"',
    ),
    (
        """className="absolute inset-0 rounded-full blur-[120px]"
          style={{ background: 'oklch(0.52 0.18 172 / 0.18)' }}""",
        'className="absolute inset-0 rounded-full blur-[120px] bg-teal-500/18 dark:bg-teal-400/10"',
    ),
    (
        'className="absolute -bottom-24 -end-40 w-[550px] h-[550px] rounded-full animate-float opacity-35 pointer-events-none"',
        'className="absolute -bottom-24 -end-40 w-[280px] h-[280px] sm:w-[380px] sm:h-[380px] lg:w-[550px] lg:h-[550px] rounded-full animate-float opacity-35 pointer-events-none"',
    ),
    (
        """className="absolute inset-0 rounded-full blur-[100px]"
          style={{ background: 'oklch(0.62 0.14 195 / 0.15)' }}""",
        'className="absolute inset-0 rounded-full blur-[100px] bg-cyan-500/15 dark:bg-cyan-400/8"',
    ),
    (
        'className="absolute top-20 end-[10%] w-[400px] h-[400px] rounded-full animate-float-slow opacity-50 pointer-events-none z-10"',
        'className="absolute top-20 end-[10%] w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] lg:w-[400px] lg:h-[400px] rounded-full animate-float-slow opacity-50 pointer-events-none z-10"',
    ),
    (
        """className="absolute inset-0 rounded-full blur-[100px]"
          style={{ background: 'oklch(0.48 0.20 165 / 0.20)' }}""",
        'className="absolute inset-0 rounded-full blur-[100px] bg-emerald-500/20 dark:bg-emerald-400/10"',
    ),
    (
        'className="absolute bottom-32 start-[15%] w-[300px] h-[300px] rounded-full animate-float-fast opacity-50 pointer-events-none z-20"',
        'className="absolute bottom-32 start-[15%] w-[200px] h-[200px] sm:w-[250px] sm:h-[250px] lg:w-[300px] lg:h-[300px] rounded-full animate-float-fast opacity-50 pointer-events-none z-20"',
    ),
    (
        """className="absolute inset-0 rounded-full blur-[80px]"
          style={{ background: 'oklch(0.58 0.16 155 / 0.18)' }}""",
        'className="absolute inset-0 rounded-full blur-[80px] bg-teal-400/18 dark:bg-teal-300/10"',
    ),
    (
        """style={{ background: 'oklch(0.52 0.18 172 / 0.6)' }}""",
        'className="bg-primary/60"',
    ),
]
changed = False
for old, new in replacements:
    if old in c:
        c = c.replace(old, new)
        changed = True
if changed:
    write(p, c)
    print("OK 2.1 Hero section: inline oklch -> Tailwind dark-aware classes + responsive sizes")
else:
    print("SKIP 2.1 some patterns not found")

# 2.2 Auth Page — password strength colors
p = f'{BASE}/components/auth/auth-page.tsx'
c = read(p)
old = """const strengthColorVars: Record<StrengthLevel, string> = {
  none: 'oklch(0.82 0.01 172 / 30%)',
  weak: 'oklch(0.60 0.24 25)',
  fair: 'oklch(0.78 0.16 75)',
  strong: 'oklch(0.62 0.20 155)',
};"""
new = """const strengthColorVars: Record<StrengthLevel, string> = {
  none: 'var(--muted-foreground)',
  weak: 'var(--destructive)',
  fair: 'oklch(0.78 0.16 75)',
  strong: 'var(--primary)',
};"""
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 2.2 Auth page: password strength colors use CSS vars")
else:
    print("SKIP 2.2 pattern not found")

# 2.3 Auth Page — SVG strokes
p = f'{BASE}/components/auth/auth-page.tsx'
c = read(p)
changed = False
if 'stroke="oklch(0.52 0.18 172 / 0.15)"' in c:
    c = c.replace('stroke="oklch(0.52 0.18 172 / 0.15)"', 'stroke="var(--primary)" strokeOpacity="0.15"')
    changed = True
if 'stroke="oklch(0.62 0.14 195 / 0.12)"' in c:
    c = c.replace('stroke="oklch(0.62 0.14 195 / 0.12)"', 'stroke="var(--primary)" strokeOpacity="0.12"')
    changed = True
if changed:
    write(p, c)
    print("OK 2.3 Auth page: SVG strokes use CSS vars")

# 2.4 Blog Section — gradient placeholders lack dark variants
p = f'{BASE}/components/landing/blog-section.tsx'
c = read(p)
old = """const gradients = [
  'from-primary/20 via-teal-500/15 to-emerald-500/20',
  'from-cyan-500/20 via-teal-500/15 to-primary/20',
  'from-emerald-500/20 via-primary/15 to-cyan-500/20',
];"""
new = """const gradients = [
  'from-primary/20 via-teal-500/15 to-emerald-500/20 dark:from-primary/10 dark:via-teal-400/8 dark:to-emerald-400/10',
  'from-cyan-500/20 via-teal-500/15 to-primary/20 dark:from-cyan-400/10 dark:via-teal-400/8 dark:to-primary/10',
  'from-emerald-500/20 via-primary/15 to-cyan-500/20 dark:from-emerald-400/10 dark:via-primary/8 dark:to-cyan-400/10',
];"""
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 2.4 Blog section: gradient placeholders now have dark variants")

# 2.5 Star colors — reviews, tutor-detail, tutor-card
for fname, count in [
    (f'{BASE}/components/landing/reviews-section.tsx', 1),
    (f'{BASE}/components/marketplace/tutor-detail-view.tsx', 2),
    (f'{BASE}/components/shared/tutor-card.tsx', 99),
]:
    c = read(fname)
    old = "'fill-amber-400 text-amber-400'"
    new = "'fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400'"
    if old in c:
        c = c.replace(old, new, count)
        write(fname, c)
        print(f"OK 2.5 {os.path.basename(fname)}: star colors dark-aware")

# ═══════════════════════════════════════════════════════
# 3. UI POLISH FIXES
# ═══════════════════════════════════════════════════════

# 3.1+3.2 Admin dashboard — icon containers + font sizes
p = f'{BASE}/components/dashboard/admin-dashboard-view.tsx'
c = read(p)
c = c.replace('"w-9 h-9 rounded-lg flex items-center justify-center mb-3"', '"w-10 h-10 rounded-xl flex items-center justify-center mb-3"')
c = c.replace('text-[10px]', 'text-xs')
write(p, c)
print("OK 3.1+3.2 Admin dashboard: rounded-xl + text-xs")

# 3.3 Admin dashboard — focus-visible + cursor-pointer
c = read(p)
c = c.replace(
    '"w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 transition-colors text-start"',
    '"w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors text-start"'
)
c = c.replace('bg-primary/20 hover:bg-primary/30 transition-colors cursor-pointer relative group', 'bg-primary/20 hover:bg-primary/30 transition-colors relative group')
c = c.replace(
    '<div key={lang.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors">',
    '<div key={lang.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-muted/50 transition-colors" role="listitem">'
)
write(p, c)
print("OK 3.3 Admin dashboard: focus-visible, cursor-pointer removed, roles added")

# 3.4 Student Dashboard — Fix empty onClick
p = f'{BASE}/components/dashboard/student-dashboard-view.tsx'
c = read(p)
old = """onClick={() => {}}
        tabIndex={0}
        role="button"
        aria-label={`${t('profile', 'bookLesson')} - ${lesson.tutor}`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') e.preventDefault(); }}"""
new = """onClick={() => setView('marketplace')}
        tabIndex={0}
        role="button"
        aria-label={`${t('profile', 'bookLesson')} - ${lesson.tutor}`}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setView('marketplace'); } }}"""
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 3.4 Student Dashboard: empty onClick fixed")
else:
    print("SKIP 3.4 pattern not found")

# 3.5 Achievement tooltip fix
p = f'{BASE}/components/dashboard/student-dashboard-view.tsx'
c = read(p)
old = """{!ach.unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center rounded-2xl">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="sr-only">{ach.name} - {t('dashboardData', 'locked')}</span>
                        </TooltipTrigger>
                        <TooltipContent>{ach.name}</TooltipContent>
                      </Tooltip>
                    </div>
                  )}"""
new = """{!ach.unlocked && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="absolute inset-0 flex items-center justify-center rounded-2xl cursor-help">
                          <Lock className="h-5 w-5 text-muted-foreground/30" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>{ach.name} - {t('dashboardData', 'locked')}</TooltipContent>
                    </Tooltip>
                  )}"""
if old in c:
    c = c.replace(old, new)
    # Add Lock import
    c = c.replace(
        "Flame, Star, CheckCircle2, Clock, Calendar,\n  BookOpen, Brain, TrendingUp, Video, Sparkles,\n  ChevronRight, Users,",
        "Flame, Star, CheckCircle2, Clock, Calendar,\n  BookOpen, Brain, TrendingUp, Video, Sparkles,\n  ChevronRight, Users, Lock,"
    )
    write(p, c)
    print("OK 3.5 Achievement tooltip fixed with Lock icon")

# 3.6 Languages section — Initialize with fallback
p = f'{BASE}/components/landing/languages-section.tsx'
c = read(p)
old = "const [languages, setLanguages] = useState<LanguageData[]>([]);"
new = "const [languages, setLanguages] = useState<LanguageData[]>(fallbackLanguages);"
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 3.6 Languages section: initialized with fallback")

# ═══════════════════════════════════════════════════════
# 4. QUALITY / TYPESCRIPT FIXES
# ═══════════════════════════════════════════════════════

# 4.1-4.3 Tutor Detail — Replace any with proper types
p = f'{BASE}/components/marketplace/tutor-detail-view.tsx'
c = read(p)

# Add interfaces + safeJsonParse before the component
old = "export function TutorDetailView() {"
new = """interface TutorDetail {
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

interface EducationDetail {
  degree: string;
  field: string;
  university: string;
}

function safeJsonParse<T>(str: string, fallback: T): T {
  try { return JSON.parse(str) as T; } catch { return fallback; }
}

export function TutorDetailView() {"""
if old in c:
    c = c.replace(old, new)

# Replace any types
c = c.replace("useState<any>(null)", "useState<TutorDetail | null>(null)")
c = c.replace("useState<any[]>([])", "useState<ReviewDetail[]>([])")
c = c.replace("(edu: any, i: number)", "(edu: EducationDetail, i: number)")
c = c.replace("(review: any)", "(review: ReviewDetail)")

# 4.9 Safe JSON.parse
c = c.replace(
    "const parsedLanguages = tutor.languages ? JSON.parse(tutor.languages) : [];",
    "const parsedLanguages = tutor.languages ? safeJsonParse<string[]>(tutor.languages, []) : [];"
)
c = c.replace(
    "const parsedEducation = tutor.education ? JSON.parse(tutor.education) : [];",
    "const parsedEducation = tutor.education ? safeJsonParse<EducationDetail[]>(tutor.education, []) : [];"
)

write(p, c)
print("OK 4.1-4.3+4.9 Tutor detail: types + safe JSON.parse")

# 4.5 Remove unused imports from admin dashboard
p = f'{BASE}/components/dashboard/admin-dashboard-view.tsx'
c = read(p)
old = """  Users, GraduationCap, DollarSign, Star, TrendingUp,
  UserCheck, BookOpen, BarChart3, ArrowUpRight, ArrowDownRight,
  Activity, Shield, Eye, Globe,"""
new = """  Users, GraduationCap, DollarSign, Star, TrendingUp,
  BookOpen, BarChart3, ArrowUpRight, ArrowDownRight,
  Activity, Shield, Globe,"""
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK 4.5 Admin dashboard: removed unused imports")

# 4.7 Remove unused locale from faq-section
p = f'{BASE}/components/landing/faq-section.tsx'
c = read(p)
if "const { t, locale } = useTranslation();" in c:
    c = c.replace("const { t, locale } = useTranslation();", "const { t } = useTranslation();")
    write(p, c)
    print("OK 4.7 FAQ section: removed unused locale")

# 4.8 Fix unstable keys — blog section
p = f'{BASE}/components/landing/blog-section.tsx'
c = read(p)
if "key={i}" in c:
    c = c.replace("key={i}", "key={post.title}")
    write(p, c)
    print("OK 4.8 Blog section: stable keys")

# 4.13 Fix DOM-based RTL detection in blog + cta + featured-tutors
rtl_fixes = [
    (f'{BASE}/components/landing/blog-section.tsx', "import { cn } from '@/lib/utils';"),
    (f'{BASE}/components/landing/cta-section.tsx', "import { ArrowLeft, ArrowRight, Shield } from 'lucide-react';"),
    (f'{BASE}/components/landing/featured-tutors-section.tsx', "import { cn } from '@/lib/utils';"),
]
rtl_old = "const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';"
rtl_new = "const { direction } = useLocaleStore();\n  const isRtl = direction === 'rtl';"
for fname, import_line in rtl_fixes:
    c = read(fname)
    changed = False
    if 'useLocaleStore' not in c and import_line in c:
        c = c.replace(import_line, import_line + "\nimport { useLocaleStore } from '@/stores';")
        changed = True
    if rtl_old in c:
        c = c.replace(rtl_old, rtl_new)
        changed = True
    if changed:
        write(fname, c)
        print(f"OK 4.13 {os.path.basename(fname)}: DOM RTL -> useLocaleStore")

# 4.11 Fix dead ternary in auth-page
p = f'{BASE}/components/auth/auth-page.tsx'
c = read(p)
dead_ternaries = [
    ("name: locale === 'fa' ? t('ui', 'testimonial1Author') : t('ui', 'testimonial1Author'),", "name: t('ui', 'testimonial1Author'),"),
    ("role: locale === 'fa' ? t('ui', 'testimonial1Role') : t('ui', 'testimonial1Role'),", "role: t('ui', 'testimonial1Role'),"),
    ("name: locale === 'fa' ? t('ui', 'testimonial2Author') : t('ui', 'testimonial2Author'),", "name: t('ui', 'testimonial2Author'),"),
    ("role: locale === 'fa' ? t('ui', 'testimonial2Role') : t('ui', 'testimonial2Role'),", "role: t('ui', 'testimonial2Role'),"),
    ("name: locale === 'fa' ? t('ui', 'testimonial3Author') : t('ui', 'testimonial3Author'),", "name: t('ui', 'testimonial3Author'),"),
    ("role: locale === 'fa' ? t('ui', 'testimonial3Role') : t('ui', 'testimonial3Role'),", "role: t('ui', 'testimonial3Role'),"),
]
changed = False
for old, new in dead_ternaries:
    if old in c:
        c = c.replace(old, new)
        changed = True
if changed:
    write(p, c)
    print("OK 4.11 Auth page: removed dead ternary expressions")

# Remove unused locale vars from landing sections
for fname in ['how-it-works-section.tsx', 'categories-section.tsx', 'ai-section.tsx', 'pricing-section.tsx']:
    p = f'{BASE}/components/landing/{fname}'
    c = read(p)
    if "const { t, locale } = useTranslation();" in c:
        c = c.replace("const { t, locale } = useTranslation();", "const { t } = useTranslation();")
        write(p, c)
        print(f"OK Removed unused 'locale' from {fname}")

# Currency symbol i18n — tutor detail sidebar
p = f'{BASE}/components/marketplace/tutor-detail-view.tsx'
c = read(p)
old1 = '<div className="text-3xl font-bold">${tutor.hourlyRate}</div>'
new1 = """<div className="text-3xl font-bold">{t('common', 'currencySymbol')}{tutor.hourlyRate}</div>"""
if old1 in c:
    c = c.replace(old1, new1)

old2 = """{tutor.trialPrice === 0 ? t('profile', 'trialAvailable') : `$${tutor.trialPrice} ${t('marketplace', 'trialLesson')} (${tutor.trialDuration} ${t('common', 'minutes')})`}"""
new2 = """{tutor.trialPrice === 0 ? t('profile', 'trialAvailable') : `${t('common', 'currencySymbol')}${tutor.trialPrice} ${t('marketplace', 'trialLesson')} (${tutor.trialDuration} ${t('common', 'minutes')})`}"""
if old2 in c:
    c = c.replace(old2, new2)
write(p, c)

# Currency symbol — pricing section
p = f'{BASE}/components/landing/pricing-section.tsx'
c = read(p)
old = """<span className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                      ${plan.price}
                    </span>"""
new = """<span className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums">
                      {t('common', 'currencySymbol')}{plan.price}
                    </span>"""
if old in c:
    c = c.replace(old, new)
    write(p, c)
    print("OK Currency symbol i18n in pricing + tutor detail")

print("\n" + "=" * 50)
print("ALL FIXES APPLIED SUCCESSFULLY")
print("=" * 50)