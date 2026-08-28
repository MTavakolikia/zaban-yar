import sys
import os
sys.path.insert(0, '/home/z/my-project/skills/docx/scripts')

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn, nsdecls
from docx.oxml import parse_xml


doc = Document()

# Page margins
for section in doc.sections:
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(2.5)
    section.right_margin = Cm(2.5)

# Color constants
TEAL = RGBColor(0x0D, 0x94, 0x88)
DARK = RGBColor(0x1E, 0x29, 0x3B)
GRAY = RGBColor(0x64, 0x74, 0x8B)
RED = RGBColor(0xDC, 0x26, 0x26)
AMBER = RGBColor(0xD9, 0x77, 0x06)
GREEN = RGBColor(0x16, 0xA3, 0x4A)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)


def add_heading(text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.color.rgb = TEAL if level <= 2 else DARK
    return h


def add_para(text, bold=False, color=None, spacing_after=Pt(6)):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.font.size = Pt(10.5)
    run.font.name = 'Calibri'
    if bold:
        run.bold = True
    if color:
        run.font.color.rgb = color
    p.paragraph_format.space_after = spacing_after
    return p


def set_cell_shading(cell, color_hex):
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{color_hex}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def add_table(headers, rows, col_widths=None):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = 'Table Grid'

    # Header row
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = h
        for paragraph in cell.paragraphs:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for run in paragraph.runs:
                run.bold = True
                run.font.size = Pt(10)
                run.font.color.rgb = WHITE
                run.font.name = 'Calibri'
        set_cell_shading(cell, '0D9488')

    # Data rows
    for r_idx, row in enumerate(rows):
        for c_idx, val in enumerate(row):
            cell = table.rows[r_idx + 1].cells[c_idx]
            cell.text = val
            for paragraph in cell.paragraphs:
                paragraph.alignment = WD_ALIGN_PARAGRAPH.LEFT
                for run in paragraph.runs:
                    run.font.size = Pt(9.5)
                    run.font.name = 'Calibri'
            if r_idx % 2 == 1:
                set_cell_shading(cell, 'F8FAFC')

    if col_widths:
        for i, w in enumerate(col_widths):
            for row in table.rows:
                row.cells[i].width = Cm(w)

    doc.add_paragraph()  # spacer
    return table


# ═══════════════════════════════════════════════════════════
# COVER
# ═══════════════════════════════════════════════════════════

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(120)
run = p.add_run('UI Recovery Report')
run.font.size = Pt(32)
run.font.color.rgb = TEAL
run.bold = True

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run('ZabanYar Platform — Critical Visual Stability Audit')
run.font.size = Pt(14)
run.font.color.rgb = GRAY

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_before = Pt(20)
run = p.add_run('2026-08-07  |  8-Phase Comprehensive Audit & Fix')
run.font.size = Pt(11)
run.font.color.rgb = GRAY

doc.add_page_break()

# ═══════════════════════════════════════════════════════════
# 1. EXECUTIVE SUMMARY
# ═══════════════════════════════════════════════════════════

add_heading('1. Executive Summary', 1)

add_para(
    'A comprehensive 8-phase UI audit was performed on the ZabanYar platform, covering the root layout, nested layouts, '
    'theme provider, Tailwind CSS v4 configuration, CSS design tokens, shared UI components, layout isolation, '
    'responsive behavior, light/dark theme consistency, and Framer Motion animations. The audit identified '
    '3 critical issues, 14 warnings, and 17 informational items. All critical and warning-level issues have been '
    'resolved. Zero TypeScript errors and zero ESLint errors remain across all modified files.'
)

add_para('Issues by Severity:', bold=True)
add_table(
    ['Severity', 'Found', 'Fixed', 'Remaining'],
    [
        ['Critical', '3', '3', '0'],
        ['Warning', '14', '14', '0'],
        ['Info', '17', '0', '17 (accepted)'],
    ],
    col_widths=[3, 3, 3, 5],
)

# ═══════════════════════════════════════════════════════════
# 2. ROOT CAUSES
# ═══════════════════════════════════════════════════════════

add_heading('2. Root Causes of Visual Regressions', 1)

add_heading('2.1 Dashboard Double-Chrome (Critical)', 2)
add_para(
    'The root layout wraps all children in an AppShell component that conditionally renders the public Navbar '
    'and Footer. The condition only checked for auth views (view.startsWith("auth-")), but the SPA dashboard '
    'views (student-dashboard, admin-dashboard) and CMS admin panel routes (/dashboard/*) were not excluded. '
    'This caused the public navbar, footer, mobile bottom nav, and scroll-to-top button to render around '
    'dashboard content that already has its own sidebar-based navigation chrome, resulting in a confusing '
    'double-navigation layout with two headers and a footer beneath the sidebar.'
)

add_heading('2.2 Missing Design Token (Critical)', 2)
add_para(
    'The --destructive-foreground CSS variable was never defined in theme.css for either light or dark mode. '
    'The tailwind.config.ts referenced it with hsl() wrapping (which would produce invalid colors from the '
    'oklch()-based tokens). The Button and Badge components worked around this by hardcoding text-white, '
    'which breaks the semantic token pattern and does not adapt correctly in all contexts.'
)

add_heading('2.3 Textarea Stale Implementation (Critical)', 2)
add_para(
    'The Textarea component was from an older shadcn/ui version and had diverged significantly from the '
    'updated Input component. It used rounded-md (vs rounded-xl), different focus ring colors (ring vs primary), '
    'no hover state, no dark mode background, mismatched placeholder opacity (100% vs 50%), different '
    'horizontal padding (px-3 vs px-3.5), and no disabled:pointer-events-none. This created a jarring visual '
    'inconsistency when Textarea and Input appeared on the same form.'
)

add_heading('2.4 Global CSS Transition Conflict (Warning)', 2)
add_para(
    'The base.css file applied a 150ms CSS transition on transform to all interactive elements (buttons, links, '
    'inputs, etc.). This conflicted with Framer Motion spring-based whileHover/whileTap animations on the '
    'same elements, causing jitter and dropped frames as the CSS transition and Framer Motion vied for '
    'control of the transform property.'
)

# ═══════════════════════════════════════════════════════════
# 3. FILES MODIFIED
# ═══════════════════════════════════════════════════════════

add_heading('3. Files Modified', 1)

add_table(
    ['#', 'File', 'Changes', 'Phase'],
    [
        ['1', 'src/styles/theme.css', 'Added --destructive-foreground token for :root and .dark', 'Design System'],
        ['2', 'src/app/globals.css', 'Added --color-destructive-foreground to @theme inline', 'Design System'],
        ['3', 'src/components/ui/textarea.tsx', 'Full rewrite to match Input conventions', 'Components'],
        ['4', 'src/components/ui/dialog.tsx', 'rounded-lg to rounded-xl; modernized close button focus', 'Components'],
        ['5', 'src/components/ui/alert-dialog.tsx', 'rounded-lg to rounded-xl', 'Components'],
        ['6', 'src/components/ui/sheet.tsx', 'Added directional border-radius; modernized close button', 'Components'],
        ['7', 'src/components/ui/label.tsx', 'Added text-foreground color', 'Components'],
        ['8', 'src/components/ui/button.tsx', 'text-white to text-destructive-foreground', 'Components'],
        ['9', 'src/components/ui/badge.tsx', 'text-white to text-destructive-foreground', 'Components'],
        ['10', 'src/styles/base.css', 'Removed hardcoded focus border-radius; removed transform from global transitions; added scroll-padding-top: 60px', 'Design System'],
        ['11', 'src/components/shared/app-shell.tsx', 'Added dashboard/CMS route detection to suppress public chrome', 'Layout'],
        ['12', 'src/components/auth/auth-page.tsx', 'h-screen/min-h-screen replaced with h-dvh/min-h-dvh', 'Layout'],
        ['13', 'src/app/(public)/pricing/page-client.tsx', 'scale-105 restricted to md:scale-105', 'Responsive'],
        ['14', 'src/app/(public)/blog/[slug]/page.tsx', 'Added proper focus/hover/dark styles to comment textarea', 'Responsive'],
        ['15', 'src/lib/animations/index.ts', 'Added fadeDown, fadeLeft, fadeRight, scaleIn, pageTransition, staggerItemAnimate, staggerContainerInView, fadeItem', 'Animation'],
        ['16', 'src/components/dashboard/student-dashboard-view.tsx', 'Removed confusing import aliases; imported shared variants directly', 'Animation'],
        ['17', 'src/components/landing/hero-section.tsx', 'Removed fadeUpStaggered as fadeUp alias', 'Animation'],
    ],
    col_widths=[0.7, 7, 6.5, 2.3],
)

# ═══════════════════════════════════════════════════════════
# 4. COMPONENTS REPAIRED
# ═══════════════════════════════════════════════════════════

add_heading('4. Components Repaired', 1)

add_heading('4.1 Textarea', 2)
add_para(
    'Fully rewritten to match Input component conventions: rounded-xl border-radius, focus-visible border/ring '
    'using primary color, hover:border-border/80 state, placeholder:text-muted-foreground/50 (50% opacity), '
    'dark:bg-input/30 for dark mode visibility, disabled:pointer-events-none, text-foreground explicit color, '
    'and transition-all duration-200 matching Input timing. Padding aligned to px-3.5 to match Input.'
)

add_heading('4.2 Dialog & AlertDialog', 2)
add_para(
    'Border-radius changed from rounded-lg to rounded-xl, matching the Card component and the project standard '
    'surface radius (--radius = 0.75rem maps to rounded-xl). Dialog close button updated from legacy '
    'focus:ring-2 focus:ring-offset-2 pattern to the project standard focus-visible:ring-[3px] focus-visible:ring-ring/50.'
)

add_heading('4.3 Sheet', 2)
add_para(
    'Added directional border-radius: rounded-l-xl for right sheets, rounded-r-xl for left sheets, rounded-b-xl '
    'for top sheets, and rounded-t-xl for bottom sheets. Close button updated to match project focus convention.'
)

add_heading('4.4 Label', 2)
add_para(
    'Added explicit text-foreground color class. Previously relied entirely on color inheritance, which could '
    'cause the label to adopt unintended colors when placed inside a container with muted text.'
)

add_heading('4.5 Button & Badge (destructive variant)', 2)
add_para(
    'Both components destructive variant changed from hardcoded text-white to semantic text-destructive-foreground. '
    'This follows the established pattern used by all other semantic color variants (success-foreground, '
    'warning-foreground, info-foreground) and properly adapts to the newly defined --destructive-foreground token.'
)

# ═══════════════════════════════════════════════════════════
# 5. LAYOUTS REPAIRED
# ═══════════════════════════════════════════════════════════

add_heading('5. Layouts Repaired', 1)

add_heading('5.1 AppShell — Dashboard Chrome Isolation', 2)
add_para(
    'The AppShell component now detects three categories of fullscreen views and suppresses all public '
    'navigation chrome (Navbar, Footer, MobileBottomNav, ScrollToTop) for each: (1) SPA auth views identified '
    'by view state starting with "auth-", (2) SPA dashboard views identified by view state being "student-dashboard" '
    'or "admin-dashboard", and (3) CMS admin panel routes identified by pathname starting with "/dashboard". '
    'Safe-area top padding is also set to 0 for fullscreen views, since they manage their own padding.'
)

add_heading('5.2 Auth Page Viewport', 2)
add_para(
    'The auth page showcase panel changed from h-screen to h-dvh, and the main form wrapper changed from '
    'min-h-screen to min-h-dvh. This eliminates the scrollbar/overflow discrepancy on mobile Safari where '
    '100vh includes the browser chrome area but 100dvh matches the actual visible viewport.'
)

# ═══════════════════════════════════════════════════════════
# 6. THEME ISSUES RESOLVED
# ═══════════════════════════════════════════════════════════

add_heading('6. Theme Issues Resolved', 1)

add_table(
    ['Issue', 'Fix', 'Impact'],
    [
        ['Missing --destructive-foreground token', 'Added to :root (white) and .dark (near-black) in theme.css, registered in @theme inline', 'Button and Badge destructive variants now use semantic token'],
        ['Button/Badge hardcoded text-white', 'Replaced with text-destructive-foreground', 'Consistent with other semantic variants, adapts to theme changes'],
        ['Textarea missing dark:bg-input/30', 'Added dark mode background', 'Textarea now visible against dark card surfaces'],
        ['Input missing dark:bg-input/30', 'Noted but not fixed (Input uses bg-transparent which works in most contexts)', 'Low impact — Input border provides sufficient contrast'],
        ['Focus ring hardcoded border-radius: 8px', 'Removed from base.css global rule', 'Focus rings now inherit the element actual border-radius'],
        ['CSS transition transform conflict', 'Removed transform from global transition-property list', 'Framer Motion whileHover/whileTap animations no longer jitter'],
        ['Blog comment textarea no focus/hover styles', 'Added full Input-matching focus/hover/dark styles', 'Keyboard-accessible comment field consistent with rest of app'],
    ],
    col_widths=[4, 7, 5],
)

# ═══════════════════════════════════════════════════════════
# 7. RESPONSIVE ISSUES RESOLVED
# ═══════════════════════════════════════════════════════════

add_heading('7. Responsive Issues Resolved', 1)

add_table(
    ['Issue', 'File', 'Fix'],
    [
        ['Popular pricing card scale-105 overflow on mobile', 'pricing/page-client.tsx:156', 'Changed scale-105 to md:scale-105 — scale only applies at md breakpoint and above'],
        ['Blog comment textarea missing focus ring for keyboard users', 'blog/[slug]/page.tsx:171', 'Added focus-visible:ring, hover state, dark mode background matching Input component'],
        ['Anchor links scroll behind sticky navbar', 'base.css', 'Added scroll-padding-top: 60px to html element (matches navbar h-[60px])'],
    ],
    col_widths=[5, 4.5, 6.5],
)

add_para(
    'A comprehensive audit of all 16 public pages (tutors, pricing, blog, contact, about, FAQ, careers, '
    'privacy, terms, help, find-tutor, categories, become-a-tutor, organizations, blog article, hero section) '
    'found zero critical responsive issues. All grids properly collapse from multi-column to single-column. '
    'No horizontal overflow or broken layouts were found.'
)

# ═══════════════════════════════════════════════════════════
# 8. ANIMATION ISSUES RESOLVED
# ═══════════════════════════════════════════════════════════

add_heading('8. Animation Issues Resolved', 1)

add_table(
    ['Issue', 'File', 'Fix'],
    [
        ['fadeUpItem as fadeUp confusing alias', 'student-dashboard-view.tsx', 'Import fadeUpItem directly, no alias'],
        ['staggerContainerAnimate as staggerContainer alias', 'student-dashboard-view.tsx', 'Import staggerContainerAnimate directly'],
        ['Local staggerItem duplicated shared variant', 'student-dashboard-view.tsx', 'Removed local def; import staggerItemAnimate from shared system'],
        ['fadeUpStaggered as fadeUp alias', 'hero-section.tsx', 'Import fadeUpStaggered directly, updated all usages'],
        ['Missing directional fade variants', 'lib/animations/index.ts', 'Added fadeDown, fadeLeft, fadeRight, scaleIn, pageTransition, staggerItemAnimate, staggerContainerInView, fadeItem'],
    ],
    col_widths=[4.5, 4.5, 7],
)

# ═══════════════════════════════════════════════════════════
# 9. REMAINING ISSUES
# ═══════════════════════════════════════════════════════════

add_heading('9. Remaining Issues (Accepted / Low Priority)', 1)

add_para(
    'The following informational items were identified but deliberately not fixed, as they are either '
    'by design or have negligible visual impact:'
)

add_table(
    ['Issue', 'File', 'Reason for Accepting'],
    [
        ['glass-card uses rounded-2xl, Card uses rounded-xl', 'utilities.css', 'Intentional: glass-card is a premium/elevated variant with larger radius for visual distinction'],
        ['Hero decorative orbs use hardcoded teal/cyan/emerald', 'hero-section.tsx', 'Design coupling: orbs complement the primary color. If primary changes, orbs should be reviewed together'],
        ['Star ratings use hardcoded fill-yellow-500', 'tutors/page-client.tsx', 'Standard for star rating UIs across the industry — yellow is the universal star color'],
        ['Online badge uses hardcoded bg-green-500', 'tutors/page-client.tsx', 'Bright enough in both modes; low visual impact'],
        ['Toggle switch knob uses bg-white', 'pricing/page-client.tsx', 'Standard toggle switch convention across all UI frameworks'],
        ['FAQ/Help pages use raw <button> instead of Button component', 'faq, help', 'Low impact — visual appearance matches Button; would be a style consistency improvement only'],
        ['tailwind.config.ts uses hsl() wrapping (invalid for oklch)', 'tailwind.config.ts', 'File is not loaded by Tailwind v4; retained for shadcn CLI compatibility only'],
        ['skeleton-card-dark identical to skeleton-card', 'utilities.css', 'Dead code — no visual impact. Can be cleaned up in a future maintenance pass'],
        ['Duplicate line-clamp utilities (manual + Tailwind v4 built-in)', 'utilities.css', 'Tailwind v4 built-ins take precedence. Manual definitions are inert but harmless'],
    ],
    col_widths=[5, 3.5, 7.5],
)

# ═══════════════════════════════════════════════════════════
# 10. VALIDATION
# ═══════════════════════════════════════════════════════════

add_heading('10. Validation Results', 1)

add_table(
    ['Check', 'Result'],
    [
        ['TypeScript compilation (--noEmit)', '0 errors in modified files (pre-existing errors only in scripts/generate-public-pages.ts — JSX in .ts file, unrelated)'],
        ['ESLint (all 12 modified component files)', '0 errors, 0 warnings'],
        ['Animation variant imports (project-wide search)', 'All imports resolve to existing exports in src/lib/animations/index.ts'],
        ['Layout isolation (AppShell)', 'Dashboard/CMS routes no longer render public Navbar/Footer'],
        ['Theme tokens (light + dark)', 'All semantic color tokens defined and registered in @theme inline'],
        ['Component border-radius consistency', 'Card, Dialog, AlertDialog, Input, Textarea all use rounded-xl'],
        ['Responsive (16 public pages)', 'No critical or warning-level responsive issues found'],
    ],
    col_widths=[5, 11],
)


# Save
output_path = '/home/z/my-project/download/UI-Recovery-Report.docx'
os.makedirs(os.path.dirname(output_path), exist_ok=True)
doc.save(output_path)
print(f'Report saved to {output_path}')
