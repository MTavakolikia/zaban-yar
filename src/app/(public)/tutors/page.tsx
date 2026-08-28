import type { Metadata } from 'next';
import { TutorsClient } from './page-client';

export const metadata: Metadata = {
  title: 'معلمان زبان | زبان‌یار',
  description:
    'ملاقات با معلمان باتجربه زبان‌یار از سراسر جهان. بر اساس زبان، قیمت، امتیاز و دسترسی‌پذیری فیلتر کنید.',
  openGraph: {
    title: 'معلمان زبان | زبان‌یار',
    description: 'بهترین معلمان زبان را پیدا کنید',
  },
};

export default function TutorsPage() {
  return <TutorsClient />;
}
