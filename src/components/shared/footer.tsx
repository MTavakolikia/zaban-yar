'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTranslation } from '@/i18n';
import { cn } from '@/lib/utils';
import { fadeIn, fadeUp, stagger, scaleIn } from '@/lib/animations';
import {
  Send,
  CheckCircle,
  Mail,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
  Globe,
  ArrowUpRight,
  Sparkles,
  Star,
  Users,
  GraduationCap,
  Heart,
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════
   Footer Link Item — with hover slide-in highlight
   ═══════════════════════════════════════════════════════════ */

function FooterLink({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          'group relative flex items-center gap-2 py-1.5 px-2 -mx-2 rounded-lg',
          'text-sm text-muted-foreground',
          'transition-all duration-200 hover:text-foreground',
        )}
      >
        {/* Slide-in background */}
        <span
          className={cn(
            'absolute inset-0 rounded-lg opacity-0',
            'bg-primary/[0.06] dark:bg-primary/[0.08]',
            'transition-opacity duration-200 group-hover:opacity-100',
          )}
          aria-hidden="true"
        />
        {Icon && (
          <Icon className="relative h-3.5 w-3.5 opacity-40 transition-all duration-200 group-hover:opacity-100 group-hover:text-primary" />
        )}
        <span className="relative">{label}</span>
        <ArrowUpRight className="relative h-3 w-3 opacity-0 -translate-y-0.5 translate-x-1 transition-all duration-200 group-hover:opacity-50 group-hover:translate-y-0 group-hover:translate-x-0" />
      </Link>
    </li>
  );
}

/* ═══════════════════════════════════════════════════════════
   Footer Link Group
   ═══════════════════════════════════════════════════════════ */

function FooterLinkGroup({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string; icon?: React.ComponentType<{ className?: string }> }[];
}) {
  return (
    <motion.div variants={fadeUp} className="space-y-4">
      <h4 className="text-xs font-bold tracking-widest text-foreground/60 uppercase">{title}</h4>
      <ul className="space-y-0.5">{links.map((link) => <FooterLink key={link.label} {...link} />)}</ul>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Social Icon Button — larger, richer hover
   ═══════════════════════════════════════════════════════════ */

function SocialIcon({
  icon: Icon,
  href,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  label: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className={cn(
        'group relative flex items-center justify-center',
        'h-10 w-10 rounded-xl',
        'bg-foreground/[0.04] dark:bg-foreground/[0.06]',
        'border border-border/40 dark:border-border/20',
        'transition-all duration-300 ease-out',
        'hover:bg-primary/10 hover:border-primary/30 hover:text-primary hover:shadow-glow',
        'hover:scale-110 active:scale-95',
      )}
    >
      <Icon className="h-[18px] w-[18px] text-muted-foreground/50 transition-all duration-300 group-hover:text-primary" />
    </a>
  );
}

/* ═══════════════════════════════════════════════════════════
   Trust Stat — animated counter feel
   ═══════════════════════════════════════════════════════════ */

function TrustStat({ icon: Icon, value, label }: { icon: React.ComponentType<{ className?: string }>; value: string; label: string }) {
  return (
    <motion.div
      variants={scaleIn}
      className="flex flex-col items-center gap-1.5"
    >
      <div
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-xl',
          'bg-primary/[0.08] dark:bg-primary/[0.06]',
          'border border-primary/10 dark:border-primary/[0.08]',
        )}
      >
        <Icon className="h-5 w-5 text-primary/80" />
      </div>
      <div className="text-center">
        <div className="text-lg font-bold text-foreground tracking-tight leading-none">{value}</div>
        <div className="text-[11px] text-muted-foreground/60 mt-1">{label}</div>
      </div>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Footer Component
   ═══════════════════════════════════════════════════════════ */

export function Footer() {
  const { t } = useTranslation();

  const [email, setEmail] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!trimmed || !isValidEmail(trimmed)) {
      setError('Please enter a valid email address');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Failed to subscribe');
        return;
      }
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    } catch {
      setError('Network error, please try again');
    } finally {
      setLoading(false);
    }
  };

  const footerLinks = [
    {
      title: t('footer', 'company'),
      links: [
        { label: t('footer', 'about'), href: '/about' },
        { label: t('footer', 'careers'), href: '/careers' },
        { label: t('footer', 'blog'), href: '/blog' },
        { label: t('footer', 'partners'), href: '/contact' },
      ],
    },
    {
      title: t('footer', 'forTutors'),
      links: [
        { label: t('footer', 'becomeTutor'), href: '/become-a-tutor' },
        { label: t('footer', 'tutorResources'), href: '/blog' },
        { label: t('footer', 'tutorCommunity'), href: '/contact' },
      ],
    },
    {
      title: t('footer', 'support'),
      links: [
        { label: t('footer', 'helpCenter'), href: '/help' },
        { label: t('footer', 'faq'), href: '/faq' },
        { label: t('footer', 'contactUs'), href: '/contact' },
      ],
    },
    {
      title: t('footer', 'legal'),
      links: [
        { label: t('footer', 'privacy'), href: '/privacy' },
        { label: t('footer', 'terms'), href: '/terms' },
        { label: t('footer', 'cookiePolicy'), href: '/terms' },
      ],
    },
  ];

  const socialLinks = [
    { icon: Instagram, href: 'https://instagram.com/zabanyar', label: 'Instagram' },
    { icon: Twitter, href: 'https://twitter.com/zabanyar', label: 'Twitter' },
    { icon: Linkedin, href: 'https://linkedin.com/company/zabanyar', label: 'LinkedIn' },
    { icon: Youtube, href: 'https://youtube.com/@zabanyar', label: 'YouTube' },
    { icon: Mail, href: 'mailto:info@zabanyar.com', label: t('ui', 'mail') },
  ];

  const trustStats = [
    { icon: GraduationCap, value: '500+', label: t('nav', 'tutors') },
    { icon: Users, value: '50K+', label: t('footer', 'community')?.replace(/\u0627\u0646\u062c\u0645\u0646/, '\u062f\u0627\u0646\u0634\u062c\u0648') || 'Students' },
    { icon: Star, value: '4.9', label: 'Rating' },
    { icon: Heart, value: '98%', label: 'Satisfaction' },
  ];

  return (
    <footer className="relative mt-auto">
      {/* ── Top decorative glow border ── */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"
        aria-hidden="true"
      />
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 -top-px hidden dark:block h-[2px]',
          'bg-[linear-gradient(90deg,transparent,color-mix(in_oklch,var(--primary)_25%,transparent),transparent)]',
        )}
        aria-hidden="true"
      />

      {/* ── Ambient radial glow ── */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-80 opacity-30 dark:opacity-20"
        aria-hidden="true"
      >
        <div className="mx-auto h-full w-full max-w-3xl bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_10%,transparent),transparent)]" />
      </div>

      <div className="relative">
        {/* ═══════════════════════════════════════════════
            SECTION 1 — CTA Banner (Newsletter + Trust Signals)
            ═══════════════════════════════════════════════ */}
        <div className="border-b border-border/30 dark:border-border/20">
          <motion.div
            variants={stagger}
            initial={false}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="container mx-auto px-4 sm:px-6 py-14 lg:py-16"
          >
            <motion.div
              variants={scaleIn}
              className={cn(
                'relative rounded-2xl lg:rounded-3xl p-6 sm:p-8 lg:p-10 overflow-hidden',
                'bg-gradient-to-br from-primary/[0.08] via-primary/[0.04] to-transparent',
                'dark:from-primary/[0.06] dark:via-primary/[0.03]',
                'border border-primary/10 dark:border-primary/[0.08]',
              )}
            >
              {/* Decorative mesh background */}
              <div className="mesh-gradient pointer-events-none absolute inset-0 opacity-50 dark:opacity-30" aria-hidden="true" />
              <div className="noise pointer-events-none absolute inset-0 opacity-20" aria-hidden="true" />

              {/* Floating decorative orb — top right */}
              <div
                className="pointer-events-none absolute -top-16 -end-16 h-48 w-48 rounded-full opacity-20 dark:opacity-10"
                style={{
                  background: 'radial-gradient(circle, color-mix(in oklch, var(--primary) 60%, transparent), transparent 70%)',
                  filter: 'blur(30px)',
                }}
                aria-hidden="true"
              />
              {/* Floating decorative orb — bottom left */}
              <div
                className="pointer-events-none absolute -bottom-12 -start-12 h-36 w-36 rounded-full opacity-15 dark:opacity-[0.07]"
                style={{
                  background: 'radial-gradient(circle, color-mix(in oklch, var(--accent) 50%, transparent), transparent 70%)',
                  filter: 'blur(25px)',
                }}
                aria-hidden="true"
              />

              <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-14">
                {/* Left — Copy + Newsletter */}
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        'flex h-7 w-7 items-center justify-center rounded-lg',
                        'bg-primary/15 dark:bg-primary/10',
                      )}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="text-xs font-bold tracking-widest text-primary/80 uppercase">
                      {t('footer', 'newsletter')}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl lg:text-[22px] font-bold tracking-tight text-foreground max-w-lg leading-relaxed">
                    {t('footer', 'newsletterDesc')}
                  </h3>

                  <form onSubmit={handleSubscribe} className="flex items-center gap-2.5 max-w-md" noValidate>
                    <div className="relative flex-1">
                      <Mail
                        className={cn(
                          'pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 h-4 w-4',
                          'text-muted-foreground/40 transition-colors duration-300',
                          isFocused && 'text-primary/70',
                        )}
                      />
                      <Input
                        type="email"
                        dir="ltr"
                        placeholder={t('footer', 'emailPlaceholder')}
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); if (error) setError(null); }}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        required
                        aria-invalid={!!error}
                        aria-describedby={error ? 'newsletter-error' : undefined}
                        disabled={loading}
                        className={cn(
                          'h-12 w-full rounded-xl ps-11 pe-4',
                          'bg-background/70 dark:bg-background/40',
                          'border-border/50 dark:border-border/30',
                          'text-sm',
                          'placeholder:text-muted-foreground/40',
                          'focus-visible:border-primary/40 focus-visible:ring-primary/10 focus-visible:ring-[3px]',
                          error && 'border-destructive focus-visible:border-destructive',
                        )}
                      />
                    </div>
                    <Button
                      type="submit"
                      disabled={loading}
                      className={cn(
                        'h-12 px-6 rounded-xl shrink-0',
                        'bg-primary text-primary-foreground font-semibold text-sm',
                        'hover:shadow-[0_0_24px_-4px_var(--primary)]',
                        'hover:scale-[1.03] active:scale-[0.97]',
                        'transition-all duration-200',
                        loading && 'opacity-70',
                      )}
                    >
                      {subscribed ? (
                        <CheckCircle className="h-4.5 w-4.5" />
                      ) : loading ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" aria-hidden="true" />
                      ) : (
                        <>
                          <Send className="h-4 w-4 rtl:rotate-180" />
                          <span className="hidden sm:inline">{t('footer', 'subscribe')}</span>
                        </>
                      )}
                    </Button>
                  </form>

                  {/* Error / Success state */}
                  {error && (
                    <p id="newsletter-error" role="alert" className="flex items-center gap-1.5 text-xs font-medium text-destructive">
                      {error}
                    </p>
                  )}
                  {subscribed && !error && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-1.5 text-xs font-medium text-emerald-500"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      {t('footer', 'subscribe')}
                    </motion.p>
                  )}
                </div>

                {/* Right — Trust Stats (desktop) */}
                <div className="hidden lg:grid grid-cols-2 gap-x-8 gap-y-5">
                  {trustStats.map((stat) => (
                    <TrustStat key={stat.label} {...stat} />
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* ── Mobile Trust Stats — compact horizontal scroll ── */}
        <div className="lg:hidden border-b border-border/20 dark:border-border/15">
          <div className="container mx-auto px-4 sm:px-6 py-6">
            <motion.div
              variants={stagger}
              initial={false}
              whileInView="visible"
              viewport={{ once: true, margin: '-30px' }}
              className="flex items-center justify-around"
            >
              {trustStats.map((stat) => (
                <motion.div key={stat.label} variants={scaleIn} className="flex flex-col items-center gap-1">
                  <div className="text-base font-bold text-foreground tracking-tight leading-none">{stat.value}</div>
                  <div className="text-[10px] text-muted-foreground/60">{stat.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════
            SECTION 2 — Main Footer Grid
            ═══════════════════════════════════════════════ */}
        <motion.div
          variants={stagger}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, margin: '-40px' }}
          className="container mx-auto px-4 sm:px-6 py-12 lg:py-14"
        >
          <div className="grid grid-cols-2 gap-8 sm:gap-x-10 sm:gap-y-10 lg:grid-cols-12 lg:gap-8">
            {/* Brand Column — spans 4 on desktop */}
            <motion.div variants={fadeUp} className="col-span-2 lg:col-span-4 space-y-6">
              {/* Logo + Brand */}
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'relative flex h-11 w-11 items-center justify-center',
                    'rounded-xl bg-primary text-primary-foreground',
                    'text-sm font-black tracking-tight',
                    'shadow-glow',
                  )}
                >
                  <span className="relative z-10">ZY</span>
                  {/* Shine sweep on hover */}
                  <div
                    className={cn(
                      'absolute inset-0 rounded-xl overflow-hidden',
                      'bg-gradient-to-br from-white/20 via-transparent to-transparent',
                    )}
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    {t('brand', 'name')}
                  </h3>
                  <p className="text-[11px] text-muted-foreground/50 mt-px">
                    {t('brand', 'tagline')}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-7 text-muted-foreground/70 max-w-xs">
                {t('footer', 'description')}
              </p>

              {/* Social Icons — with stagger animation */}
              <motion.div
                variants={stagger}
                className="flex items-center gap-2.5"
              >
                {socialLinks.map((social) => (
                  <motion.div key={social.label} variants={scaleIn}>
                    <SocialIcon {...social} />
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            {/* Link Columns — each spans 2 on desktop */}
            {footerLinks.map((group) => (
              <FooterLinkGroup key={group.title} title={group.title} links={group.links} />
            ))}
          </div>
        </motion.div>

        {/* ═══════════════════════════════════════════════
            SECTION 3 — Bottom Bar
            ═══════════════════════════════════════════════ */}
        <div className="border-t border-border/25 dark:border-border/15">
          <motion.div
            variants={fadeIn}
            initial={false}
            whileInView="visible"
            viewport={{ once: true }}
            className="container mx-auto px-4 sm:px-6 py-6 lg:py-7"
          >
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              {/* Left — Copyright */}
              <p className="text-xs text-muted-foreground/40 tracking-wide">
                &copy; {new Date().getFullYear()} {t('brand', 'name')}. {t('footer', 'allRightsReserved')}
              </p>

              {/* Right — Legal links + Globe */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3 w-3 text-muted-foreground/30" />
                  <Link
                    href="/terms"
                    className="text-xs text-muted-foreground/40 hover:text-foreground/60 transition-colors duration-200"
                  >
                    {t('footer', 'terms')}
                  </Link>
                  <span className="text-border/30 text-xs">/</span>
                  <Link
                    href="/privacy"
                    className="text-xs text-muted-foreground/40 hover:text-foreground/60 transition-colors duration-200"
                  >
                    {t('footer', 'privacy')}
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
