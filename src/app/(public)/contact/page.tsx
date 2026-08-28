import type { Metadata } from 'next';
import { ContactClient } from './page-client';

export const metadata: Metadata = {
  title: 'تماس با ما | زبان‌یار',
  description: 'با تیم زبان‌یار در تماس باشید. پشتیبانی از طریق ایمیل، تلفن یا فرم تماس.',
  openGraph: {
    title: 'تماس با ما | زبان‌یار',
    description: 'با ما در ارتباط باشید',
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
