import type { Metadata } from 'next';
import { HelpClient } from './page-client';

export const metadata: Metadata = {
  title: 'مرکز کمک | زبان‌یار',
  description:
    'پاسخ سؤالات خود را در مرکز کمک زبان‌یار پیدا کنید. راهنمای استفاده، حساب کاربری و مشکلات فنی.',
  openGraph: {
    title: 'مرکز کمک | زبان‌یار',
    description: 'پاسخ سؤالات و راهنمای استفاده از زبان‌یار',
  },
};

export default function HelpPage() {
  return <HelpClient />;
}
