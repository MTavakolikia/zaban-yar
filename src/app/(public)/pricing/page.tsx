import type { Metadata } from 'next';
import { PricingClient } from './page-client';

export const metadata: Metadata = {
  title: 'تعرفه‌ها و پلن‌ها | زبان‌یار',
  description:
    'پلن‌های قیمت‌گذاری زبان‌یار: رایگان، حرفه‌ای و سازمانی. پلنی متناسب با نیاز و بودجه خود انتخاب کنید.',
  openGraph: {
    title: 'تعرفه‌ها و پلن‌ها | زبان‌یار',
    description: 'پلنی متناسب با نیاز و بودجه خود انتخاب کنید',
  },
};

export default function PricingPage() {
  return <PricingClient />;
}
