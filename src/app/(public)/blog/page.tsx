import type { Metadata } from 'next';
import { BlogClient } from './page-client';

export const metadata: Metadata = {
  title: 'بلاگ زبان‌یار | ZabanYar',
  description:
    'مقالات آموزشی، نکات یادگیری زبان، راهنمای انتخاب معلم و آخرین اخبار پلتفرم زبان‌یار.',
  openGraph: {
    title: 'بلاگ زبان‌یار | ZabanYar',
    description: 'مقالات آموزشی و نکات یادگیری زبان',
  },
};

export default function BlogPage() {
  return <BlogClient />;
}
