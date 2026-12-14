import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/shared/theme-provider";
import { AppShell } from "@/components/shared/app-shell";
import { safeJsonLd } from "@/lib/security/sanitization";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "زبان‌یار | یادگیری زبان با بهترین معلمان - ZabanYar",
  description: "پلتفرم آموزش زبان آنلاین با بیش از ۵۰۰ معلم باتجربه از سراسر جهان. انگلیسی، فرانسوی، آلمانی، اسپانیایی، عربی و ده‌ها زبان دیگر را با هوش مصنوعی پیشرفته یاد بگیرید.",
  keywords: [
    "یادگیری زبان", "آموزش آنلاین زبان", "معلم زبان انگلیسی",
    "آموزش زبان فارسی", "کلاس زبان آنلاین", "هوش مصنوعی آموزشی",
    "ZabanYar", "language learning", "online tutor", "Persian",
    "Farsi", "English tutor", "IELTS", "TOEFL",
  ],
  authors: [{ name: "ZabanYar Team" }],
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "زبان‌یار | ZabanYar - یادگیری زبان با بهترین معلمان",
    description: "پلتفرم آموزش زبان آنلاین با هوش مصنوعی پیشرفته و معلمان باتجربه از سراسر جهان",
    type: "website",
    locale: "fa_IR",
    alternateLocale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "زبان‌یار | ZabanYar",
    description: "یادگیری زبان با بهترین معلمان و هوش مصنوعی پیشرفته",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // CSP nonce is generated per request in middleware. Next.js applies it to its
  // own scripts; application inline scripts must opt in explicitly.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        {/* Preconnect to font origin for faster font loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Anti-flash: read theme from localStorage BEFORE React hydrates.
            Hides body until DOMContentLoaded via a removable <style> rule.
            Crucially, we do NOT set body.style.opacity — only the <style> element
            is removed on DOMContentLoaded, so React never sees an inline style
            mismatch on <body>. */}
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `!function(){try{var t=localStorage.getItem('zabanyar-theme'),d=window.matchMedia('(prefers-color-scheme:dark)').matches;t==='dark'||(!t&&d)?document.documentElement.classList.add('dark'):document.documentElement.classList.remove('dark')}catch(e){}var s=document.createElement('style');s.id='zf';s.textContent='body{opacity:0}';document.head.appendChild(s);document.addEventListener('DOMContentLoaded',function(){var e=document.getElementById('zf');if(e)e.remove()})}()`,
          }}
        />
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              name: "زبان‌یار",
              alternateName: "ZabanYar",
              description: "پلتفرم آموزش زبان آنلاین با هوش مصنوعی",
              url: "https://zabanyar.com",
              sameAs: [],
              offers: {
                "@type": "Offer",
                description: "آموزش خصوصی زبان آنلاین",
                priceCurrency: "USD",
              },
            }),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          storageKey="zabanyar-theme"
          disableTransitionOnChange
        >
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}