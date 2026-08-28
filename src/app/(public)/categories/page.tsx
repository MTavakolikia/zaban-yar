import type { Metadata } from 'next';
import { CategoriesClient } from './page-client';

export const metadata: Metadata = {
  title: 'دسته‌بندی زبان‌ها | زبان‌یار',
  description:
    'از بین ۲۰+ زبان محبوب، زبان مورد علاقه خود را انتخاب کنید. انگلیسی، آلمانی، فرانسوی، عربی و بسیاری دیگر.',
  openGraph: {
    title: 'دسته‌بندی زبان‌ها | زبان‌یار',
    description: 'زبان مورد علاقه خود را انتخاب کنید',
  },
};

export default function CategoriesPage() {
  return <CategoriesClient />;
}
