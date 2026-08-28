import type { Metadata } from 'next';
import { FaqClient } from './page-client';

export const metadata: Metadata = {
  title: 'سوالات متداول | زبان‌یار',
  description:
    'پاسخ سوالات رایج درباره پلتفرم زبان‌یار، نحوه استفاده، پرداخت، درس آزمایشی و هوش مصنوعی.',
  openGraph: {
    title: 'سوالات متداول | زبان‌یار',
    description: 'پاسخ سوالات رایج درباره زبان‌یار',
  },
};

export default function FaqPage() {
  return <FaqClient />;
}
