import type { Metadata } from 'next';
import { FindTutorClient } from './page-client';

export const metadata: Metadata = {
  title: 'پیدا کردن معلم | زبان‌یار',
  description:
    'معلم ایده‌آل خود را بر اساس زبان، سطح، قیمت و برنامه زمانی پیدا کنید.',
  openGraph: {
    title: 'پیدا کردن معلم | زبان‌یار',
    description: 'جستجوی پیشرفته معلم زبان',
  },
};

export default function FindTutorPage() {
  return <FindTutorClient />;
}
