// ═══════════════════════════════════════════════════════════
// ZabanYar - Comprehensive Seed Data Script
// Populates: languages, categories, tutors, reviews, users,
// achievements, blog categories, blog tags, 100 SEO articles,
// roles, menu items, CMS pages
// ═══════════════════════════════════════════════════════════

import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const databaseUrl = process.env.DATABASE_URL?.trim() || 'file:./db/custom.db';
const adapter = new PrismaBetterSqlite3({ url: databaseUrl });
const prisma = new PrismaClient({ adapter });

// ──────────────────────────────────────────────────────────
// Data Definitions
// ──────────────────────────────────────────────────────────

const LANGUAGES = [
  { code: 'en', name: 'انگلیسی', nameEn: 'English', flag: '🇬🇧', direction: 'ltr', sortOrder: 1, learners: 12400 },
  { code: 'fa', name: 'فارسی', nameEn: 'Persian', flag: '🇮🇷', direction: 'rtl', sortOrder: 2, learners: 5200 },
  { code: 'fr', name: 'فرانسوی', nameEn: 'French', flag: '🇫🇷', direction: 'ltr', sortOrder: 3, learners: 3800 },
  { code: 'de', name: 'آلمانی', nameEn: 'German', flag: '🇩🇪', direction: 'ltr', sortOrder: 4, learners: 2900 },
  { code: 'es', name: 'اسپانیایی', nameEn: 'Spanish', flag: '🇪🇸', direction: 'ltr', sortOrder: 5, learners: 4100 },
  { code: 'ar', name: 'عربی', nameEn: 'Arabic', flag: '🇸🇦', direction: 'rtl', sortOrder: 6, learners: 3500 },
  { code: 'tr', name: 'ترکی', nameEn: 'Turkish', flag: '🇹🇷', direction: 'ltr', sortOrder: 7, learners: 2100 },
  { code: 'ja', name: 'ژاپنی', nameEn: 'Japanese', flag: '🇯🇵', direction: 'ltr', sortOrder: 8, learners: 1800 },
  { code: 'ko', name: 'کره‌ای', nameEn: 'Korean', flag: '🇰🇷', direction: 'ltr', sortOrder: 9, learners: 1500 },
  { code: 'it', name: 'ایتالیایی', nameEn: 'Italian', flag: '🇮🇹', direction: 'ltr', sortOrder: 10, learners: 1600 },
];

const CATEGORIES = [
  { nameKey: 'business', name: 'زبان تجاری', slug: 'business', icon: 'Briefcase', sortOrder: 1 },
  { nameKey: 'conversation', name: 'مکالمه روزمره', slug: 'conversation', icon: 'MessageCircle', sortOrder: 2 },
  { nameKey: 'exam-prep', name: 'آمادگی آزمون', slug: 'exam-prep', icon: 'FileCheck', sortOrder: 3 },
  { nameKey: 'kids', name: 'کودکان و نوجوانان', slug: 'kids', icon: 'Baby', sortOrder: 4 },
  { nameKey: 'grammar', name: 'دستور زبان', slug: 'grammar', icon: 'BookOpen', sortOrder: 5 },
  { nameKey: 'pronunciation', name: 'تلفظ و لهجه', slug: 'pronunciation', icon: 'Mic', sortOrder: 6 },
  { nameKey: 'culture', name: 'فرهنگ و ادبیات', slug: 'culture', icon: 'Globe', sortOrder: 7 },
  { nameKey: 'travel', name: 'سفر و گردشگری', slug: 'travel', icon: 'Plane', sortOrder: 8 },
  { nameKey: 'writing', name: 'نوشتن و مکاتبه', slug: 'writing', icon: 'PenTool', sortOrder: 9 },
  { nameKey: 'immersion', name: 'یادسازی غوطه‌ور', slug: 'immersion', icon: 'Headphones', sortOrder: 10 },
];

interface TutorSeed {
  name: string; nameEn: string; email: string; headline: string; langCode: string;
  rate: number; rating: number; students: number; lessons: number; gender: string;
  country: string; native: boolean; featured: boolean; top: boolean; verified: boolean;
  bio: string; avatar: string; accent: string; specialties: string[]; style: string;
  education: string; experienceYears: number; responseTime: string;
}

const TUTORS: TutorSeed[] = [
  { name: 'سارا احمدی', nameEn: 'Sara Ahmadi', email: 'sara@zabanyar.com', headline: 'معلم ارشد زبان انگلیسی با ۸ سال تجربه', langCode: 'en', rate: 25, rating: 4.9, students: 342, lessons: 2840, gender: 'female', country: 'ایران', native: true, featured: true, top: true, verified: true, avatar: 'SA', accent: 'ایرانی', specialties: ['مکالمه', 'آیلتس', 'بیزینس انگلیش'], style: 'تعاملی و متمرکز بر مکالمه واقعی', education: 'کارشناسی ارشد آموزش زبان انگلیسی — دانشگاه تهران', experienceYears: 8, responseTime: '1h', bio: 'فارغ‌التحصیل کارشناسی ارشد آموزش زبان انگلیسی از دانشگاه تهران. متخصص در آموزش مکالمه، آمادگی آزمون آیلتس و بیزینس انگلیش.' },
  { name: 'علی رضایی', nameEn: 'Ali Rezaei', email: 'ali@zabanyar.com', headline: 'مدرس فرانسوی و آلمانی، گواهینامه DALF C1', langCode: 'fr', rate: 20, rating: 4.8, students: 189, lessons: 1560, gender: 'male', country: 'فرانسه', native: false, featured: true, top: false, verified: true, avatar: 'AR', accent: 'فرانسوی', specialties: ['فرانسوی تجاری', 'مکالمه', 'DELE'], style: 'غوطه‌وری زبانی با تمرکز بر فرهنگ', education: 'کارشناسی ارشد ادبیات فرانسوی — Université de Paris', experienceYears: 6, responseTime: '2h', bio: 'زندگی و تحصیل در فرانسه به مدت ۶ سال. گواهینامه DALF C1 از institut français.' },
  { name: 'مریم محمدی', nameEn: 'Maryam Mohammadi', email: 'maryam@zabanyar.com', headline: 'متخصص آموزش زبان به کودکان و نوجوانان', langCode: 'en', rate: 18, rating: 4.95, students: 456, lessons: 3200, gender: 'female', country: 'کانادا', native: false, featured: true, top: true, verified: true, avatar: 'MM', accent: 'کانادایی', specialties: ['کودکان', 'نوجوانان', 'بازی‌محور'], style: 'بازی‌محور و تعاملی', education: 'کارشناسی ارشد آموزش — دانشگاه تورنتو', experienceYears: 10, responseTime: '30m', bio: 'کارشناسی ارشد آموزش از دانشگاه تورنتو. ۱۰ سال تجربه تدریس به کودکان و نوجوانان.' },
  { name: 'رضا کریمی', nameEn: 'Reza Karimi', email: 'reza@zabanyar.com', headline: 'آموزش آیلتس و تافل، نرخ قبولی ۹۵٪', langCode: 'en', rate: 35, rating: 4.7, students: 278, lessons: 1890, gender: 'male', country: 'بریتانیا', native: false, featured: false, top: true, verified: true, avatar: 'RK', accent: 'بریتانیایی', specialties: ['آیلتس', 'تافل', 'گرامر پیشرفته'], style: 'ساختارمند با برنامه درسی شخصی‌سازی شده', education: 'PhD لغت‌شناسی — دانشگاه کمبریج', experienceYears: 12, responseTime: '3h', bio: 'فارغ‌التحصیل PhD لغت‌شناسی از دانشگاه کمبریج. ۱۲ سال تجربه آمادگی آزمون‌های بین‌المللی.' },
  { name: 'نازنین حسینی', nameEn: 'Nazanin Hosseini', email: 'nazanin@zabanyar.com', headline: 'معلم اسپانیایی بومی از مادرید', langCode: 'es', rate: 22, rating: 4.85, students: 167, lessons: 1340, gender: 'female', country: 'اسپانیا', native: true, featured: true, top: false, verified: true, avatar: 'NH', accent: 'کاستیلی', specialties: ['اسپانیایی لاتین', 'مکالمه', 'فرهنگ اسپانیایی'], style: 'پرانرژی و متمرکز بر مکالمه', education: 'کارشناسی ادبیات اسپانیایی — Universidad Complutense de Madrid', experienceYears: 7, responseTime: '1h', bio: 'متولد و بزرگ شده در مادرید. گواهینامه DELE C2.' },
  { name: 'امیر حسینی', nameEn: 'Amir Hosseini', email: 'amir.h@zabanyar.com', headline: 'آموزش زبان آلمانی برای مهاجرت', langCode: 'de', rate: 28, rating: 4.75, students: 234, lessons: 1780, gender: 'male', country: 'آلمان', native: false, featured: false, top: true, verified: true, avatar: 'AH', accent: 'آلمانی', specialties: ['TestDaF', 'مهاجرت', 'آلمانی تجاری'], style: 'منظم و هدفمند', education: 'کارشناسی ارشد مهندسی — TU Berlin', experienceYears: 8, responseTime: '2h', bio: 'زندگی در برلین به مدت ۸ سال. گواهینامه Goethe C2.' },
  { name: 'فاطمه قاسمی', nameEn: 'Fatemeh Ghasemi', email: 'fatemeh@zabanyar.com', headline: 'معلم عربی و قرآن، گواهینامه تطبیقی', langCode: 'ar', rate: 15, rating: 4.9, students: 512, lessons: 4100, gender: 'female', country: 'ایران', native: false, featured: true, top: true, verified: true, avatar: 'FQ', accent: 'فصیح', specialties: ['عربی معیار', 'قرآن', 'ادبیات کلاسیک'], style: 'صبور و حوصله‌مند با تمرکز بر فهم عمیق', education: 'دکتری زبان و ادبیات عربی — دانشگاه تهران', experienceYears: 15, responseTime: '30m', bio: 'فارغ‌التحصیل دکتری زبان و ادبیات عربی. ۱۵ سال تجربه تدریس.' },
  { name: 'دانیال جعفری', nameEn: 'Danial Jafari', email: 'danial@zabanyar.com', headline: 'ژاپنی و کره‌ای با روش immersion', langCode: 'ja', rate: 30, rating: 4.6, students: 98, lessons: 670, gender: 'male', country: 'ژاپن', native: false, featured: false, top: false, verified: true, avatar: 'DJ', accent: 'توکیویی', specialties: ['JLPT', 'انیمه', 'فرهنگ ژاپنی'], style: 'غوطه‌وری کامل با مواد اصیل ژاپنی', education: 'کارشناسی زبان‌شناسی — دانشگاه صوفیا توکیو', experienceYears: 5, responseTime: '4h', bio: 'دو سال زندگی در توکیو. گواهینامه JLPT N1.' },
  { name: 'زهرا موسوی', nameEn: 'Zahra Mousavi', email: 'zahra@zabanyar.com', headline: 'بیزینس انگلیش و مصاحبه کاری', langCode: 'en', rate: 40, rating: 4.95, students: 156, lessons: 980, gender: 'female', country: 'آمریکا', native: false, featured: true, top: true, verified: true, avatar: 'ZM', accent: 'آمریکایی', specialties: ['بیزینس انگلیش', 'مصاحبه کاری', 'مکاتبات رسمی'], style: 'حرفه‌ای و کاربردی با سابقه مدیران شرکت‌های بزرگ', education: 'MBA — دانشگاه استنفورد', experienceYears: 20, responseTime: '1h', bio: 'MBA از دانشگاه استنفورد. ۲۰ سال سابقه managerial در شرکت‌های Fortune 500.' },
  { name: 'محمد عباسی', nameEn: 'Mohammad Abbasi', email: 'mohammad@zabanyar.com', headline: 'ترکی استانبولی و فرهنگ ترکیه', langCode: 'tr', rate: 16, rating: 4.8, students: 203, lessons: 1670, gender: 'male', country: 'ترکیه', native: false, featured: false, top: false, verified: true, avatar: 'MA', accent: 'استانبولی', specialties: ['ترکی مکالمه‌محور', 'فرهنگ ترکیه', 'TÖMER'], style: 'مکالمه‌محور با تمرکز بر زندگی روزمره', education: 'کارشناسی روابط بین‌الملل — دانشگاه آنکارا', experienceYears: 5, responseTime: '2h', bio: 'پنج سال زندگی در استانبول. گواهینامه TÖMER C1.' },
  { name: 'الهام نوری', nameEn: 'Elham Noori', email: 'elham@zabanyar.com', headline: 'ایتالیایی و فرهنگ ایتالیا', langCode: 'it', rate: 24, rating: 4.7, students: 87, lessons: 540, gender: 'female', country: 'ایتالیا', native: false, featured: false, top: false, verified: true, avatar: 'EN', accent: 'بولونیایی', specialties: ['ایتالیایی مکالمه', 'موسیقی', 'CELI'], style: 'آموزش از طریق فرهنگ، موسیقی و غذای ایتالیایی', education: 'کارشناسی زبان و ادبیات ایتالیایی — دانشگاه بولونیا', experienceYears: 4, responseTime: '3h', bio: 'فارغ‌التحصیل زبان و ادبیات ایتالیایی از دانشگاه بولونیا. گواهینامه CELI C1.' },
  { name: 'حسین رحیمی', nameEn: 'Hossein Rahimi', email: 'hossein@zabanyar.com', headline: 'چینی ماندارین برای تجارت', langCode: 'zh', rate: 32, rating: 4.65, students: 134, lessons: 890, gender: 'male', country: 'چین', native: false, featured: false, top: false, verified: true, avatar: 'HR', accent: 'پکنی', specialties: ['چینی تجاری', 'HSK', 'مذاکره'], style: 'عملی و کاربردی با تمرکز بر سناریوهای واقعی تجاری', education: 'کارشناسی ارشد تجارت بین‌الملل — دانشگاه پکن', experienceYears: 4, responseTime: '3h', bio: 'چهار سال زندگی در پکن. گواهینامه HSK 6.' },
  { name: 'لیلا کاظمی', nameEn: 'Leila Kazemi', email: 'leila@zabanyar.com', headline: 'آموزش آنلاین انگلیسی با تمرکز بر تلفظ', langCode: 'en', rate: 20, rating: 4.85, students: 267, lessons: 2100, gender: 'female', country: 'استرالیا', native: false, featured: true, top: false, verified: true, avatar: 'LK', accent: 'استرالیایی', specialties: ['تلفظ', 'مکالمه', 'IELTS Speaking'], style: 'تعاملی با فنون نوین آموزش آنلاین', education: 'کارشناسی ارشد زبان‌شناسی کاربردی — دانشگاه ملبورن', experienceYears: 7, responseTime: '1h', bio: 'متخصص تلفظ و آکادمیک اینگلیش با ۷ سال تجربه در استرالیا.' },
  { name: 'مهدی صادقی', nameEn: 'Mehdi Sadeghi', email: 'mehdi@zabanyar.com', headline: 'فرانسوی برای مبتدیان تا پیشرفته', langCode: 'fr', rate: 17, rating: 4.6, students: 145, lessons: 980, gender: 'male', country: 'ایران', native: false, featured: false, top: false, verified: true, avatar: 'MS', accent: 'ایرانی', specialties: ['فرانسوی مبتدی', 'گرامر فرانسوی', 'DALF'], style: 'بصری و تدریجی', education: 'کارشناسی ارشد ترجمه فرانسوی — دانشگاه علامه طباطبایی', experienceYears: 5, responseTime: '2h', bio: 'مدرس دانشگاه و مترجم رسمی فرانسوی. روش آموزش بصری و تدریجی.' },
  { name: 'شیرین عباس‌زاده', nameEn: 'Shirin Abbaszadeh', email: 'shirin@zabanyar.com', headline: 'آلمانی برای تحصیلی و کاری', langCode: 'de', rate: 26, rating: 4.75, students: 198, lessons: 1450, gender: 'female', country: 'اتریش', native: false, featured: false, top: true, verified: true, avatar: 'SA2', accent: 'اتریشی', specialties: ['آلمانی تحصیلی', 'ÖSD', 'مکاتبات آلمانی'], style: 'ساختارمند با تمرکز بر مهارت‌های چهارگانه', education: 'کارشناسی ارشد آموزش آلمانی — دانشگاه وین', experienceYears: 9, responseTime: '1h', bio: '۹ سال سابقه تدریس آلمانی در اتریش. متخصص در آزمون‌های ÖSD و Goethe.' },
  { name: 'پویا نوری', nameEn: 'Pouya Noori', email: 'pouya@zabanyar.com', headline: 'اسپانیایی آمریکای لاتین', langCode: 'es', rate: 19, rating: 4.5, students: 112, lessons: 720, gender: 'male', country: 'مکزیک', native: false, featured: false, top: false, verified: true, avatar: 'PN', accent: 'مکزیکی', specialties: ['اسپانیایی لاتین', 'سفر', 'DELE'], style: 'صمیمی و مکالمه‌محور', education: 'کارشناسی زبان اسپانیایی — UNAM مکزیکوسیتی', experienceYears: 3, responseTime: '4h', bio: 'سه سال زندگی در مکزیک. عاشق آموزش زبان از طریق موسیقی لاتین و فرهنگ.' },
  { name: 'نیلوفر طاهری', nameEn: 'Niloufar Taheri', email: 'niloufar@zabanyar.com', headline: 'کره‌ای با تمرکز بر K-culture', langCode: 'ko', rate: 27, rating: 4.8, students: 156, lessons: 1100, gender: 'female', country: 'کره جنوبی', native: false, featured: true, top: false, verified: true, avatar: 'NT', accent: 'سئولی', specialties: ['TOPIK', 'K-drama', 'K-pop'], style: 'فرهنگ‌محور با استفاده از محتوای سرگرمی کره‌ای', education: 'کارشناسی زبان کره‌ای — دانشگاه سئول ملی', experienceYears: 4, responseTime: '2h', bio: 'دو سال زندگی در سئول. گواهینامه TOPIK II Level 6. آموزش از طریق K-drama و K-pop.' },
  { name: 'بهنام رحمانی', nameEn: 'Behnam Rahmani', email: 'behnam@zabanyar.com', headline: 'انگلیسی آکادمیک و مقاله‌نویسی', langCode: 'en', rate: 30, rating: 4.7, students: 89, lessons: 560, gender: 'male', country: 'بریتانیا', native: false, featured: false, top: false, verified: true, avatar: 'BR', accent: 'بریتانیایی', specialties: ['مقاله‌نویسی آکادمیک', 'آیلتس نوشتاری', 'انتشارات'], style: 'تحلیلی و دقیق', education: 'PhD ادبیات انگلیسی — دانشگاه آکسفورد', experienceYears: 6, responseTime: '24h', bio: 'محقق و مدرس دانشگاه آکسفورد. متخصص در مقاله‌نویسی آکادمیک و انتشارات بین‌المللی.' },
  { name: 'آرزو محمودی', nameEn: 'Arezoo Mahmodi', email: 'arezoo@zabanyar.com', headline: 'فارسی برای خارجیان', langCode: 'fa', rate: 14, rating: 4.9, students: 320, lessons: 2800, gender: 'female', country: 'ایران', native: true, featured: true, top: true, verified: true, avatar: 'AM', accent: 'تهرانی', specialties: ['فارسی مبتدی', 'خط فارسی', 'فرهنگ ایرانی'], style: 'صبور و تشریحی', education: 'دکتری زبان‌شناسی فارسی — دانشگاه شیراز', experienceYears: 11, responseTime: '30m', bio: 'دکتری زبان‌شناسی فارسی. ۱۱ سال تجربه آموزش فارسی به خارجیان از سراسر جهان.' },
  { name: 'کیان شریفی', nameEn: 'Kian Sharifi', email: 'kian@zabanyar.com', headline: 'ژاپنی برای مهاجرت و کار', langCode: 'ja', rate: 33, rating: 4.55, students: 76, lessons: 480, gender: 'male', country: 'ژاپن', native: false, featured: false, top: false, verified: true, avatar: 'KS', accent: 'اکایهانی', specialties: ['JLPT', 'ژاپنی تجاری', 'Business etiquette'], style: 'عملی و متمرکز بر مهارت‌های کاری ژاپنی', education: 'کارشناسی ارشد مهندسی — دانشگاه کیوتو', experienceYears: 6, responseTime: '3h', bio: 'شش سال زندگی و کار در ژاپن. گواهینامه JLPT N1. متخصص در ژاپنی تجاری و Business etiquette.' },
  { name: 'مینا یوسفی', nameEn: 'Mina Yousefi', email: 'mina@zabanyar.com', headline: 'آیلتس اسپیکینگ و لیسنینگ', langCode: 'en', rate: 28, rating: 4.85, students: 210, lessons: 1680, gender: 'female', country: 'ایران', native: false, featured: false, top: true, verified: true, avatar: 'MY', accent: 'ایرانی', specialties: ['IELTS Speaking', 'IELTS Listening', 'آیلتس آکادمیک'], style: 'فشرده و نتیجه‌گرا', education: 'کارشناسی ارشد آموزش زبان — دانشگاه تربیت مدرس', experienceYears: 9, responseTime: '1h', bio: 'نمره آیلتس 8.5. ۹ سال تجربه آمادگی آیلتس. بیش از ۹۰٪ دانشجویان نمره ۷+ کسب کرده‌اند.' },
];

interface ReviewSeed {
  targetEmail: string; authorName: string; authorEmail: string;
  rating: number; title: string; content: string; lang: string; featured?: boolean;
}

const REVIEWS: ReviewSeed[] = [
  { targetEmail: 'sara@zabanyar.com', authorName: 'مینا کاظمی', authorEmail: 'mina.kazemi@student.com', rating: 5, title: 'بهترین معلم انگلیسی', content: 'سارا خانم واقعاً عالی هستند. بعد از ۶ ماه کلاس، تونستم آیلتس ۷.۵ بگیرم. روش تدریسشون خیلی جذابه و همیشه تمرین‌های عملی میدن.', lang: 'en', featured: true },
  { targetEmail: 'sara@zabanyar.com', authorName: 'امیر تهرانی', authorEmail: 'amir.tehrani@student.com', rating: 5, title: 'پیشرفت فوق‌العاده', content: 'از وقتی با سارا خانم شروع کردم، confidence مکالمه‌ام خیلی بالا رفته. هر جلسه چیز جدیدی یاد می‌گیرم و انگیزه‌ام بیشتر میشه.', lang: 'en', featured: true },
  { targetEmail: 'sara@zabanyar.com', authorName: 'سحر محمدی', authorEmail: 'sahar.m@student.com', rating: 4, title: 'خوب ولی ساعت‌ها نامنظم', content: 'سارا خانم در آموزش عالی هستن ولی گاهی وقت جلسات جابجا میشه. محتوای کلاس‌ها خیلی خوب و کاربردیه.', lang: 'en' },
  { targetEmail: 'sara@zabanyar.com', authorName: 'رضا خانی', authorEmail: 'reza.khani@student.com', rating: 5, title: 'از صفر تا مکالمه', content: 'تا سه ماه پیش انگلیسی‌ام صفر بود. الان راحت می‌تونم مکالمه کنم. ممنون سارا خانم!', lang: 'en', featured: true },
  { targetEmail: 'sara@zabanyar.com', authorName: 'نگار شاهی', authorEmail: 'negar.shahi@student.com', rating: 4, title: 'بسیار با حوصله', content: 'با اینکه من سوالات زیادی داشتم، سارا خانم همیشه با صبر جواب میدادن. پیشنهاد می‌کنم.', lang: 'en' },
  { targetEmail: 'maryam@zabanyar.com', authorName: 'نازنین صادقی', authorEmail: 'nazanin.sadeghi@student.com', rating: 5, title: 'دخترم عاشق کلاس‌هاست', content: 'پسر ۷ ساله من با مریم خانم خیلی پیشرفت کرده. روش بازی‌محورشون برای بچه‌ها فوق‌العاده است. هر هفته با اشتیاق منتظر کلاسه.', lang: 'en', featured: true },
  { targetEmail: 'maryam@zabanyar.com', authorName: 'فاطمه رحیمی', authorEmail: 'fatemeh.rahimi@student.com', rating: 5, title: 'بهترین معلم کودکان', content: 'مریم خانم با بچه‌ها خیلی خوب کنار میاد. دخترم از ترس زبان خارج شد و الان با اعتماد به نفس انگلیسی حرف می‌زنه.', lang: 'en', featured: true },
  { targetEmail: 'maryam@zabanyar.com', authorName: 'علیرضا نوری', authorEmail: 'alireza.noori@student.com', rating: 5, title: 'پیشرفت دخترم قابل باور نیست', content: 'در عرض ۴ ماه، دختر ۹ ساله‌ام از سطح مبتدی به سطح متوسط رسید. ممنون از مریم خانم.', lang: 'en' },
  { targetEmail: 'maryam@zabanyar.com', authorName: 'سمیرا جعفری', authorEmail: 'samira.jafari@student.com', rating: 4, title: 'خوب ولی گران', content: 'کیفیت آموزش عالیه ولی قیمت‌هاشون بالاست. اگه تخفیف بیشتری بدن خیلی بهتر میشه.', lang: 'en' },
  { targetEmail: 'fatemeh@zabanyar.com', authorName: 'حسین عباسی', authorEmail: 'hossein.abbasi@student.com', rating: 5, title: 'عربی رو حرفه‌ای یاد گرفتم', content: 'فاطمه خانم با صبر و حوصله زیاد، عربی رو برام از صفر تا پیشرفته آموزش دادن. حالا قرآن رو راحت‌تر می‌فهمم.', lang: 'ar', featured: true },
  { targetEmail: 'fatemeh@zabanyar.com', authorName: 'زهرا کمالی', authorEmail: 'zahra.kamali@student.com', rating: 5, title: 'استاد واقعی عربی', content: 'بعد از شرکت در کلاس‌های مختلف، فاطمه خانم بهترین معلم عربی بودن. توضیحاتشون واضح و قابل فهمه.', lang: 'ar', featured: true },
  { targetEmail: 'fatemeh@zabanyar.com', authorName: 'محمد حسینی', authorEmail: 'mohammad.hosseini@student.com', rating: 5, title: 'از صفر تا النحو', content: 'هرگز فکر نمی‌کردم بتونم عربی ادبی بخونم. فاطمه خانم با روش تدریس عالی این رو ممکن کردن.', lang: 'ar' },
  { targetEmail: 'fatemeh@zabanyar.com', authorName: 'سارا منصوری', authorEmail: 'sara.mansouri@student.com', rating: 4, title: 'عالی برای قرآن', content: 'اگر هدف شما فهم قرآن هست، فاطمه خانم بهترین انتخابه.', lang: 'ar' },
  { targetEmail: 'zahra@zabanyar.com', authorName: 'رضا طاهری', authorEmail: 'reza.taheri@student.com', rating: 5, title: 'مصاحبه کاری رو رد کردم!', content: 'با کمک زهرا خانم تونستم مصاحبه کاری با یک شرکت بین‌المللی رو با موفقیت پشت سر بذارم. بیزینس انگلیش واقعاً کاربردیه.', lang: 'en', featured: true },
  { targetEmail: 'zahra@zabanyar.com', authorName: 'پریسا احمدی', authorEmail: 'parisa.ahmadi@student.com', rating: 5, title: 'ارزش هر ریالش رو داره', content: 'قیمت بالاست ولی سابقه استاندارد و MBA از استنفورد نشون میده که ارزشش رو داره. پیشرفتم در بیزینس انگلیش چشمگیر بود.', lang: 'en', featured: true },
  { targetEmail: 'zahra@zabanyar.com', authorName: 'کامران لیاقتی', authorEmail: 'kamran.liaghati@student.com', rating: 4, title: 'حرفه‌ای ولی فشرده', content: 'کلاس‌ها خیلی فشرده هستن و نیاز به آمادگی زیاد داره. ولی نتیجه‌ش واقعاً خوبه.', lang: 'en' },
  { targetEmail: 'amir.h@zabanyar.com', authorName: 'سحر یوسفی', authorEmail: 'sahar.yousefi@student.com', rating: 4, title: 'آلمانی برای ویزا', content: 'امیر خانم خیلی دقیق و منظم هستند. با کمکشون تونستم TestDaF رو با نمره خوب بدم و ویزای تحصیلی آلمان بگیرم.', lang: 'de' },
  { targetEmail: 'amir.h@zabanyar.com', authorName: 'بهنام کاویانی', authorEmail: 'behnam.kaviani@student.com', rating: 5, title: 'بهترین برای مهاجرت آلمان', content: 'اگر قصد مهاجرت به آلمان دارید، امیر حسینی بهترین انتخابه. همه چیز رو از روش درخواست ویزا تا زبان روزمره آموزش میدن.', lang: 'de', featured: true },
  { targetEmail: 'amir.h@zabanyar.com', authorName: 'مهدی رحمانی', authorEmail: 'mehdi.rahmani@student.com', rating: 4, title: 'دقیق و منظم', content: 'برنامه درسی منظم و دقیق. هر جلسه یک موضوع جدید با تمرین‌های کافی.', lang: 'de' },
  { targetEmail: 'nazanin@zabanyar.com', authorName: 'کامران لیاقتی', authorEmail: 'kamran.l@student.com', rating: 5, title: 'اسپانیایی با لذت', content: 'نازنین خانم علاوه بر زبان، فرهنگ اسپانیایی رو هم آموزش میدن. کلاس‌هاشون خیلی شاد و پرانرژی‌ست.', lang: 'es', featured: true },
  { targetEmail: 'nazanin@zabanyar.com', authorName: 'شیدا باقری', authorEmail: 'shida.bagheri@student.com', rating: 5, title: 'از مادرید با عشق', content: 'نازنین خانم لهجه‌ی فوق‌العاده‌ای دارن و فرهنگ اسپانیا رو عالی منتقل می‌کنن. فوق‌العاده لذت‌بخشه.', lang: 'es', featured: true },
  { targetEmail: 'nazanin@zabanyar.com', authorName: 'آرش محمدی', authorEmail: 'arash.mohammadi@student.com', rating: 4, title: 'انرژی مثبت', content: 'کلاس‌ها پر از انرژی مثبته. گاهی سرعت آموزش کمی بالاست ولی در کل راضی هستم.', lang: 'es' },
  { targetEmail: 'reza@zabanyar.com', authorName: 'شیما رحمانی', authorEmail: 'shima.rahmani@student.com', rating: 5, title: 'آیلتس ۸ با رضا استاد', content: 'رضا استاد خیلی حرفه‌ای هستند. تمرکزشون روی weak points هر دانشجوئه و برنامه درسی شخصی‌سازی شده میدن.', lang: 'en', featured: true },
  { targetEmail: 'reza@zabanyar.com', authorName: 'مهدی صالحی', authorEmail: 'mehdi.salehi@student.com', rating: 5, title: 'نتیجه‌گرا و دقیق', content: 'پس از ۳ ماه آموزش فشرده، آیلتس ۷.۵ گرفتم. رضا استاد نقاط ضعف من رو سریع شناسایی کرد.', lang: 'en', featured: true },
  { targetEmail: 'reza@zabanyar.com', authorName: 'فریبا نوری', authorEmail: 'fariba.noori@student.com', rating: 4, title: 'سخت‌گیر ولی مؤثر', content: 'رضا استاد خیلی سخت‌گیر هستن ولی همین سخت‌گیری باعث پیشرفت سریع میشه.', lang: 'en' },
  { targetEmail: 'leila@zabanyar.com', authorName: 'پرهام کاظمی', authorEmail: 'paham.kazemi@student.com', rating: 5, title: 'تلفظم عالی شده', content: 'لیلا خانم تمرین‌های فوق‌العاده‌ای برای تلفظ دارن. بعد از ۲ ماه، تلفظم خیلی بهتر شده و اعتماد به نفس صحبت کردم بالا رفته.', lang: 'en' },
  { targetEmail: 'leila@zabanyar.com', authorName: 'یاسمن شریفی', authorEmail: 'yasaman.sharifi@student.com', rating: 5, title: 'متخصص واقعی تلفظ', content: 'مشکل تلفظ من سال‌ها بود. لیلا خانم با تکنیک‌های خاص، تلفظم رو اصلاح کردن.', lang: 'en', featured: true },
  { targetEmail: 'leila@zabanyar.com', authorName: 'امیرحسین رحمانی', authorEmail: 'amirhossein.r@student.com', rating: 4, title: 'خوب ولی زمان‌بندی مشکل داره', content: 'آموزش عالیه ولی گاهی کلاس‌ها با تأخیر شروع میشن.', lang: 'en' },
  { targetEmail: 'niloufar@zabanyar.com', authorName: 'مهسا جعفری', authorEmail: 'mahsa.jafari@student.com', rating: 5, title: 'K-drama بدون زیرنویس!', content: 'با روش آموزشی نیلوفر خانم از طریق K-drama، الان می‌تونم سریال‌های کره‌ای رو بدون زیرنویس بفهمم! عالیه.', lang: 'ko', featured: true },
  { targetEmail: 'niloufar@zabanyar.com', authorName: 'سینا احمدی', authorEmail: 'sina.ahmadi@student.com', rating: 5, title: 'TOPIK II قبول شدم!', content: 'با ۴ ماه آموزش فشرده، TOPIK II Level 4 گرفتم. ممنون نیلوفر خانم!', lang: 'ko' },
  { targetEmail: 'niloufar@zabanyar.com', authorName: 'آتنا رحیمی', authorEmail: 'atena.rahimi@student.com', rating: 4, title: 'سرگرم‌کننده و مؤثر', content: 'یادگیری از طریق K-pop و دراما خیلی جذابه. پیشنهاد می‌کنم.', lang: 'ko' },
  { targetEmail: 'arezoo@zabanyar.com', authorName: 'John Smith', authorEmail: 'john.smith@student.com', rating: 5, title: 'Incredible Persian teacher', content: 'آرزو خانم با حوصله بی‌نظیر فارسی یادم داد. الان می‌تونم حافظ بخونم و بفهمم! ممنون.', lang: 'fa', featured: true },
  { targetEmail: 'arezoo@zabanyar.com', authorName: 'Sarah Johnson', authorEmail: 'sarah.j@student.com', rating: 5, title: 'Patient and knowledgeable', content: 'Best Persian teacher I have ever had. She explains grammar so clearly and makes learning fun.', lang: 'fa', featured: true },
  { targetEmail: 'arezoo@zabanyar.com', authorName: 'David Kim', authorEmail: 'david.kim@student.com', rating: 5, title: 'عالی برای خارجی‌ها', content: 'As a Korean learning Persian, Arezoo made it feel so natural. Her teaching materials are excellent.', lang: 'fa' },
  { targetEmail: 'arezoo@zabanyar.com', authorName: 'Anna Müller', authorEmail: 'anna.muller@student.com', rating: 4, title: 'Great for beginners', content: 'Sehr gute Lehrerin! Ich lerne seit 3 Monaten Persisch und kann schon einfache Sätze bilden.', lang: 'fa' },
  { targetEmail: 'ali@zabanyar.com', authorName: 'ترانه موسوی', authorEmail: 'taraneh.mousavi@student.com', rating: 5, title: 'فرانسوی عالی', content: 'علی استاد با لهجه‌ی فوق‌العاده‌ای فرانسوی تدریس می‌کنن. کلاس‌هاشون خیلی جذاب و کاربردیه.', lang: 'fr' },
  { targetEmail: 'ali@zabanyar.com', authorName: 'بهار نوری', authorEmail: 'bahar.noori@student.com', rating: 4, title: 'خوب ولی پیشرفت کند', content: 'آموزش خوبه ولی پیشرفت کمی کندتر از انتظارم بود. شاید دلیلش خودم باشم.', lang: 'fr' },
  { targetEmail: 'mehdi@zabanyar.com', authorName: 'ندا رحمانی', authorEmail: 'neda.rahmani@student.com', rating: 4, title: 'فرانسوی از صفر', content: 'مهدی استاد فرانسوی رو از پایه‌ترین سطح آموزش دادن. توضیحاتشون واضح و قابل فهمه.', lang: 'fr' },
  { targetEmail: 'shirin@zabanyar.com', authorName: 'پویا رضایی', authorEmail: 'pouya.rezaei@student.com', rating: 5, title: 'ÖSD با نمره عالی', content: 'با آموزش‌های شیرین خانم تونستم آزمون ÖSD B2 رو با نمره خوب پاس کنم. ممنون!', lang: 'de', featured: true },
  { targetEmail: 'behnam@zabanyar.com', authorName: 'مهدی پورمحمدی', authorEmail: 'mehdi.pourm@student.com', rating: 5, title: 'مقاله‌ام چاپ شد!', content: 'با راهنمایی‌های بهنام استاد، اولین مقاله انگلیسی‌ام در یک ژورنال ISI چاپ شد. واقعاً ممنونم.', lang: 'en', featured: true },
  { targetEmail: 'behnam@zabanyar.com', authorName: 'سمیه کاظمی', authorEmail: 'somayeh.kazemi@student.com', rating: 4, title: 'حرفه‌ای ولی گران', content: 'بهنام استاد واقعاً حرفه‌ای هستن ولی قیمت کلاس‌هاشون بالاست.', lang: 'en' },
  { targetEmail: 'pouya@zabanyar.com', authorName: 'ندا احمدی', authorEmail: 'neda.ahmadi2@student.com', rating: 4, title: 'اسپانیایی لاتین', content: 'پویا استاد لهجه لاتین خیلی خوبی دارن. اگه قصد سفر به آمریکای لاتین دارید، پیشنهاد می‌کنم.', lang: 'es' },
  { targetEmail: 'mohammad@zabanyar.com', authorName: 'گلناز شریفی', authorEmail: 'golnaz.sharifi@student.com', rating: 5, title: 'ترکی استانبولی عالی', content: 'محمد استاد لهجه‌ی استانبولی خیلی خوبی دارن و فرهنگ ترکی رو هم آموزش میدن. پیشنهاد می‌کنم!', lang: 'tr' },
  { targetEmail: 'mohammad@zabanyar.com', authorName: 'فرزاد نوری', authorEmail: 'farzad.noori@student.com', rating: 4, title: 'خوب برای سفر', content: 'اگر برای سفر به ترکیه می‌خواهید یاد بگیرید، محمد استاد گزینه خوبیه.', lang: 'tr' },
  { targetEmail: 'elham@zabanyar.com', authorName: 'پگاه محمدی', authorEmail: 'pegah.mohammadi@student.com', rating: 5, title: 'ایتالیایی با موسیقی', content: 'الهام خانم زبان ایتالیایی رو از طریق موسیقی و فیلم آموزش میدن. خیلی جذاب و مؤثره!', lang: 'it', featured: true },
  { targetEmail: 'danial@zabanyar.com', authorName: 'رکسانا رحیمی', authorEmail: 'roxana.rahimi@student.com', rating: 4, title: 'ژاپنی با انیمه', content: 'دانیال استاد از انیمه و مانگا برای آموزش استفاده می‌کنن. برای من که عاشق انیمه هستم عالیه.', lang: 'ja' },
  { targetEmail: 'kian@zabanyar.com', authorName: 'امیر رضایی', authorEmail: 'amir.rezaei2@student.com', rating: 5, title: 'ژاپنی برای کار', content: 'کیان استاد ژاپنی تجاری و Business etiquette آموزش دادن. برای من که قصد کار در ژاپن رو دارم، فوق‌العاده مفید بود.', lang: 'ja' },
  { targetEmail: 'hossein@zabanyar.com', authorName: 'لیلا عباسی', authorEmail: 'leila.abbasi@student.com', rating: 4, title: 'چینی تجاری', content: 'حسین استاد چینی تجاری رو عملی آموزش میدن. برای مذاکره با شرکای چینی خیلی کمکم کرد.', lang: 'zh' },
  { targetEmail: 'hossein@zabanyar.com', authorName: 'مهدی جعفری', authorEmail: 'mehdi.jafari2@student.com', rating: 5, title: 'HSK 5 گرفتم!', content: 'با ۶ ماه آموزش، HSK 5 گرفتم. حسین استاد واقعاً حرفه‌ای هستن.', lang: 'zh', featured: true },
];

// ──────────────────────────────────────────────────────────
// NEW: Blog Categories
// ──────────────────────────────────────────────────────────

const BLOG_CATEGORIES = [
  { name: 'English Learning', slug: 'english-learning', description: 'Comprehensive guides and tips for learning English at all levels.', sortOrder: 1 },
  { name: 'German Learning', slug: 'german-learning', description: 'Resources and strategies for mastering the German language.', sortOrder: 2 },
  { name: 'French Learning', slug: 'french-learning', description: 'Everything you need to know about learning French effectively.', sortOrder: 3 },
  { name: 'Spanish Learning', slug: 'spanish-learning', description: 'Tips, techniques, and resources for Spanish language learners.', sortOrder: 4 },
  { name: 'IELTS Preparation', slug: 'ielts-preparation', description: 'Expert strategies for achieving high IELTS band scores.', sortOrder: 5 },
  { name: 'TOEFL Preparation', slug: 'toefl-preparation', description: 'Complete preparation guides for the TOEFL iBT test.', sortOrder: 6 },
  { name: 'PTE Academic', slug: 'pte-academic', description: 'Tips and practice advice for the PTE Academic exam.', sortOrder: 7 },
  { name: 'Business English', slug: 'business-english', description: 'Professional English skills for workplace success.', sortOrder: 8 },
  { name: 'English Grammar', slug: 'english-grammar', description: 'In-depth grammar explanations and practice exercises.', sortOrder: 9 },
  { name: 'Vocabulary Building', slug: 'vocabulary-building', description: 'Effective techniques to expand your word power.', sortOrder: 10 },
  { name: 'Pronunciation', slug: 'pronunciation', description: 'Improve your accent, intonation, and speaking clarity.', sortOrder: 11 },
  { name: 'Speaking Skills', slug: 'speaking-skills', description: 'Build confidence and fluency in conversation.', sortOrder: 12 },
  { name: 'Listening Comprehension', slug: 'listening-comprehension', description: 'Sharpen your listening skills with proven methods.', sortOrder: 13 },
  { name: 'Writing Skills', slug: 'writing-skills', description: 'Master academic, professional, and creative writing.', sortOrder: 14 },
  { name: 'Reading Comprehension', slug: 'reading-comprehension', description: 'Strategies for understanding complex texts efficiently.', sortOrder: 15 },
  { name: 'Learning Strategies', slug: 'learning-strategies', description: 'Science-backed approaches to accelerate language learning.', sortOrder: 16 },
  { name: 'Study Plans', slug: 'study-plans', description: 'Structured study schedules and roadmaps for all levels.', sortOrder: 17 },
  { name: 'AI in Language Learning', slug: 'ai-in-language-learning', description: 'How artificial intelligence is transforming language education.', sortOrder: 18 },
  { name: 'Teaching Methods', slug: 'teaching-methods', description: 'Effective pedagogical approaches for language instructors.', sortOrder: 19 },
  { name: 'Cultural Tips', slug: 'cultural-tips', description: 'Cultural insights to enhance your language learning journey.', sortOrder: 20 },
];

// ──────────────────────────────────────────────────────────
// NEW: Blog Tags
// ──────────────────────────────────────────────────────────

const BLOG_TAGS = [
  { name: 'english', slug: 'english', description: 'English language learning' },
  { name: 'german', slug: 'german', description: 'German language learning' },
  { name: 'french', slug: 'french', description: 'French language learning' },
  { name: 'spanish', slug: 'spanish', description: 'Spanish language learning' },
  { name: 'ielts', slug: 'ielts', description: 'IELTS exam preparation' },
  { name: 'toefl', slug: 'toefl', description: 'TOEFL exam preparation' },
  { name: 'pte', slug: 'pte', description: 'PTE Academic exam' },
  { name: 'grammar', slug: 'grammar', description: 'Grammar rules and practice' },
  { name: 'vocabulary', slug: 'vocabulary', description: 'Vocabulary building techniques' },
  { name: 'pronunciation', slug: 'pronunciation', description: 'Pronunciation and accent' },
  { name: 'speaking', slug: 'speaking', description: 'Speaking and conversation skills' },
  { name: 'listening', slug: 'listening', description: 'Listening comprehension' },
  { name: 'writing', slug: 'writing', description: 'Writing skills and techniques' },
  { name: 'reading', slug: 'reading', description: 'Reading comprehension' },
  { name: 'beginner', slug: 'beginner', description: 'Beginner level content' },
  { name: 'intermediate', slug: 'intermediate', description: 'Intermediate level content' },
  { name: 'advanced', slug: 'advanced', description: 'Advanced level content' },
  { name: 'business', slug: 'business', description: 'Business and professional language' },
  { name: 'travel', slug: 'travel', description: 'Language for travel' },
  { name: 'culture', slug: 'culture', description: 'Cultural insights and tips' },
  { name: 'online-learning', slug: 'online-learning', description: 'Online learning resources and tips' },
  { name: 'tutor', slug: 'tutor', description: 'Working with a language tutor' },
  { name: 'self-study', slug: 'self-study', description: 'Self-study techniques' },
  { name: 'fluency', slug: 'fluency', description: 'Achieving fluency' },
  { name: 'accent', slug: 'accent', description: 'Accent reduction and training' },
  { name: 'conversation', slug: 'conversation', description: 'Conversation practice' },
  { name: 'comprehension', slug: 'comprehension', description: 'Language comprehension skills' },
  { name: 'tips', slug: 'tips', description: 'Quick tips and tricks' },
  { name: 'motivation', slug: 'motivation', description: 'Staying motivated' },
  { name: 'study-plan', slug: 'study-plan', description: 'Study plans and schedules' },
  { name: 'ai', slug: 'ai', description: 'AI tools and technology' },
  { name: 'apps', slug: 'apps', description: 'Language learning apps' },
  { name: 'methods', slug: 'methods', description: 'Learning methods and approaches' },
  { name: 'children', slug: 'children', description: 'Language learning for children' },
  { name: 'adults', slug: 'adults', description: 'Language learning for adults' },
  { name: 'exam-prep', slug: 'exam-prep', description: 'Exam preparation strategies' },
  { name: 'academic', slug: 'academic', description: 'Academic English and skills' },
  { name: 'professional', slug: 'professional', description: 'Professional language skills' },
  { name: 'immersion', slug: 'immersion', description: 'Language immersion techniques' },
  { name: 'practice', slug: 'practice', description: 'Practice techniques and exercises' },
];

// ═══════════════════════════════════════════════════════════
// NEW: Article Content Generator
// ═══════════════════════════════════════════════════════════

interface ArticleDef {
  title: string;
  slug: string;
  excerpt: string;
  categorySlug: string;
  tagSlugs: string[];
  faqs?: Array<{ q: string; a: string }>;
  featured?: boolean;
  trending?: boolean;
}

const ARTICLES: ArticleDef[] = [
  // ─── English Learning (5) ───
  { title: 'How to Learn English Fast: 10 Proven Strategies', slug: 'how-to-learn-english-fast', excerpt: 'Discover the most effective strategies to accelerate your English learning journey and achieve fluency faster than you ever thought possible.', categorySlug: 'english-learning', tagSlugs: ['english', 'tips', 'fluency', 'self-study'], featured: true, trending: true,
    faqs: [{ q: 'How long does it take to learn English?', a: 'Most learners reach conversational fluency in 6-12 months with consistent daily practice of at least 30 minutes.' }, { q: 'What is the best way to learn English at home?', a: 'Combine online tutoring, immersive media consumption, and spaced-repetition vocabulary apps for the best at-home results.' }] },
  { title: 'The Best English Learning Apps in 2025: A Complete Review', slug: 'best-english-learning-apps-2025', excerpt: 'We tested and reviewed the top English learning apps to help you choose the right tool for your learning style and goals.', categorySlug: 'english-learning', tagSlugs: ['english', 'apps', 'online-learning', 'tips'], trending: true },
  { title: 'English for Beginners: Where to Start Your Journey', slug: 'english-for-beginners-where-to-start', excerpt: 'A step-by-step roadmap for absolute beginners who want to learn English from scratch with confidence and clarity.', categorySlug: 'english-learning', tagSlugs: ['english', 'beginner', 'self-study', 'study-plan'] },
  { title: 'How to Think in English and Stop Translating', slug: 'how-to-think-in-english', excerpt: 'Breaking the translation habit is the key to fluency. Learn practical exercises to start thinking directly in English.', categorySlug: 'english-learning', tagSlugs: ['english', 'fluency', 'speaking', 'methods'] },
  { title: 'Intermediate English: How to Break Through the Plateau', slug: 'intermediate-english-breakthrough-plateau', excerpt: 'Feeling stuck at an intermediate level? Discover why plateaus happen and exactly how to push past them.', categorySlug: 'english-learning', tagSlugs: ['english', 'intermediate', 'fluency', 'motivation'], featured: true },

  // ─── German Learning (5) ───
  { title: 'German Grammar Rules Every Beginner Must Know', slug: 'german-grammar-rules-beginners', excerpt: 'Master the essential German grammar foundations including cases, gender, and verb conjugation with clear explanations.', categorySlug: 'german-learning', tagSlugs: ['german', 'grammar', 'beginner', 'methods'], featured: true,
    faqs: [{ q: 'Is German grammar really that hard?', a: 'German grammar has a reputation for complexity, but the rules are actually very logical and consistent. With systematic study, most learners master the basics within 3-6 months.' }, { q: 'How many German cases do I need to learn?', a: 'There are four cases in German: nominative, accusative, dative, and genitive. Start with nominative and accusative, then progress to dative and genitive.' }] },
  { title: 'How to Learn German Vocabulary Effectively', slug: 'learn-german-vocabulary-effectively', excerpt: 'Compound nouns and long words make German vocabulary unique. Learn the best strategies to build a robust German word bank.', categorySlug: 'german-learning', tagSlugs: ['german', 'vocabulary', 'self-study', 'tips'] },
  { title: 'German Pronunciation: A Guide for English Speakers', slug: 'german-pronunciation-guide-english-speakers', excerpt: 'Tackle the challenging sounds of German including umlauts, the ch-sound, and word-final devoicing with this practical guide.', categorySlug: 'german-learning', tagSlugs: ['german', 'pronunciation', 'accent', 'beginner'] },
  { title: 'Best Resources for Learning German Online', slug: 'best-resources-learning-german-online', excerpt: 'From free courses to premium platforms, discover the most effective online resources for German language learners at every level.', categorySlug: 'german-learning', tagSlugs: ['german', 'online-learning', 'apps', 'self-study'], trending: true },
  { title: 'How to Pass the Goethe Exam: Tips from Successful Test Takers', slug: 'how-to-pass-goethe-exam', excerpt: 'Practical advice and study strategies from learners who have successfully passed Goethe Zertifikat exams at all levels.', categorySlug: 'german-learning', tagSlugs: ['german', 'exam-prep', 'academic', 'methods'] },

  // ─── French Learning (5) ───
  { title: 'How to Improve Your French Pronunciation', slug: 'improve-french-pronunciation', excerpt: 'French pronunciation can be tricky with its nasal vowels and silent letters. Learn techniques to sound more natural.', categorySlug: 'french-learning', tagSlugs: ['french', 'pronunciation', 'accent', 'speaking'], featured: true,
    faqs: [{ q: 'Why is French pronunciation so difficult?', a: 'French has many sounds that do not exist in English, including nasal vowels and the French R. Additionally, many final consonants are silent, which requires practice to master.' }, { q: 'Can I learn French pronunciation on my own?', a: 'Yes, using a combination of audio courses, shadowing exercises, and feedback from a tutor, you can significantly improve your French pronunciation independently.' }] },
  { title: 'French Verb Conjugation Made Simple', slug: 'french-verb-conjugation-made-simple', excerpt: 'Conquer the most common French verb tenses with clear patterns, mnemonic devices, and practice strategies.', categorySlug: 'french-learning', tagSlugs: ['french', 'grammar', 'methods', 'practice'], trending: true },
  { title: 'Learn French Through Movies and TV Shows', slug: 'learn-french-through-movies-tv', excerpt: 'Turn your Netflix binge into a French lesson. Discover the best French content and how to use it effectively for learning.', categorySlug: 'french-learning', tagSlugs: ['french', 'immersion', 'listening', 'culture'] },
  { title: 'The Differences Between French Dialects', slug: 'differences-between-french-dialects', excerpt: 'From Parisian French to Quebecois and African French, explore the fascinating variations in the French-speaking world.', categorySlug: 'french-learning', tagSlugs: ['french', 'culture', 'advanced', 'travel'] },
  { title: 'DELF Exam Preparation: A Complete Study Guide', slug: 'delf-exam-preparation-guide', excerpt: 'Everything you need to know about the DELF exams, from format and scoring to study strategies and practice resources.', categorySlug: 'french-learning', tagSlugs: ['french', 'exam-prep', 'academic', 'study-plan'] },

  // ─── Spanish Learning (5) ───
  { title: 'Spanish Verb Conjugation: A Complete Guide', slug: 'spanish-verb-conjugation-complete-guide', excerpt: 'Master all the Spanish verb tenses from present indicative to subjunctive mood with this comprehensive conjugation guide.', categorySlug: 'spanish-learning', tagSlugs: ['spanish', 'grammar', 'methods', 'practice'], featured: true, trending: true,
    faqs: [{ q: 'How many verb tenses are there in Spanish?', a: 'Spanish has 14 tenses in the indicative mood, plus subjunctive and imperative moods. However, you only need about 5-7 tenses for everyday conversation.' }, { q: 'What is the subjunctive and when do I use it?', a: 'The subjunctive is used to express wishes, doubts, emotions, and hypotheticals. It is triggered by specific phrases and conjunctions.' }] },
  { title: 'Latin American Spanish vs. European Spanish: Key Differences', slug: 'latin-american-spanish-vs-european-spanish', excerpt: 'Understand the important differences in vocabulary, pronunciation, and grammar between Latin American and Peninsular Spanish.', categorySlug: 'spanish-learning', tagSlugs: ['spanish', 'culture', 'travel', 'tips'] },
  { title: 'How to Build Spanish Vocabulary Quickly', slug: 'build-spanish-vocabulary-quickly', excerpt: 'Cognates, word families, and context-based learning are powerful tools for rapidly expanding your Spanish vocabulary.', categorySlug: 'spanish-learning', tagSlugs: ['spanish', 'vocabulary', 'tips', 'self-study'] },
  { title: 'The Best Spanish Podcasts for Language Learners', slug: 'best-spanish-podcasts-language-learners', excerpt: 'Improve your Spanish listening skills with our curated list of podcasts for beginners, intermediate, and advanced learners.', categorySlug: 'spanish-learning', tagSlugs: ['spanish', 'listening', 'apps', 'online-learning'] },
  { title: 'How to Learn Spanish While Traveling', slug: 'learn-spanish-while-traveling', excerpt: 'Make the most of your trip to a Spanish-speaking country with these practical travel language learning strategies.', categorySlug: 'spanish-learning', tagSlugs: ['spanish', 'travel', 'conversation', 'practice'] },

  // ─── IELTS Preparation (5) ───
  { title: 'IELTS Speaking Test: Tips for Band 7+', slug: 'ielts-speaking-tips-band-7', excerpt: 'Achieve a high score in IELTS Speaking with expert tips on fluency, vocabulary, grammar, and pronunciation criteria.', categorySlug: 'ielts-preparation', tagSlugs: ['ielts', 'speaking', 'exam-prep', 'tips'], featured: true, trending: true,
    faqs: [{ q: 'What score do I need for IELTS Speaking?', a: 'The score you need depends on your goal. Most universities require 6.0-7.0, while immigration typically requires 6.0-8.0 depending on the country and visa type.' }, { q: 'How is the IELTS Speaking test graded?', a: 'You are scored on four criteria: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, and Pronunciation. Each counts for 25% of your speaking band score.' }, { q: 'Can I use informal language in IELTS Speaking?', a: 'In Part 1 and Part 2, some informal language is natural and acceptable. In Part 3, you should use more formal academic language as the questions are abstract.' }] },
  { title: 'IELTS Writing Task 2: Essay Structure That Works', slug: 'ielts-writing-task-2-essay-structure', excerpt: 'Learn the proven essay structures for every IELTS Writing Task 2 question type to maximize your writing band score.', categorySlug: 'ielts-preparation', tagSlugs: ['ielts', 'writing', 'exam-prep', 'academic'], featured: true },
  { title: 'IELTS Reading: How to Manage Your Time Effectively', slug: 'ielts-reading-time-management', excerpt: 'Time management is the biggest challenge in IELTS Reading. Learn strategies to complete all 40 questions within 60 minutes.', categorySlug: 'ielts-preparation', tagSlugs: ['ielts', 'reading', 'exam-prep', 'tips'] },
  { title: 'IELTS Listening: Common Traps and How to Avoid Them', slug: 'ielts-listening-common-traps', excerpt: 'Be aware of the distractors, signpost words, and spelling traps that catch many IELTS test takers off guard.', categorySlug: 'ielts-preparation', tagSlugs: ['ielts', 'listening', 'exam-prep', 'tips'] },
  { title: 'How to Prepare for IELTS in 30 Days', slug: 'prepare-ielts-in-30-days', excerpt: 'A focused 30-day study plan for IELTS that covers all four sections with daily tasks and weekly mock tests.', categorySlug: 'ielts-preparation', tagSlugs: ['ielts', 'study-plan', 'exam-prep', 'self-study'], trending: true },

  // ─── TOEFL Preparation (5) ───
  { title: 'TOEFL vs IELTS: Which Exam Should You Take?', slug: 'toefl-vs-ielts-which-exam-take', excerpt: 'A detailed comparison of TOEFL and IELTS covering format, scoring, difficulty, and which universities accept each exam.', categorySlug: 'toefl-preparation', tagSlugs: ['toefl', 'ielts', 'exam-prep', 'tips'], featured: true,
    faqs: [{ q: 'Is TOEFL easier than IELTS?', a: 'Neither exam is objectively easier. TOEFL is computer-based with multiple-choice, while IELTS includes more varied question types. Your preference depends on your strengths.' }, { q: 'Do US universities prefer TOEFL or IELTS?', a: 'Most US universities accept both exams equally. However, some graduate programs may have a slight preference for TOEFL. Always check the specific requirements of your target institution.' }] },
  { title: 'TOEFL Reading Section: Strategies for a High Score', slug: 'toefl-reading-strategies-high-score', excerpt: 'Master the TOEFL Reading section with proven strategies for skimming, scanning, and answering all 10 question types.', categorySlug: 'toefl-preparation', tagSlugs: ['toefl', 'reading', 'exam-prep', 'academic'] },
  { title: 'How to Score 100+ on the TOEFL iBT', slug: 'how-to-score-100-plus-toefl-ibt', excerpt: 'A comprehensive guide to achieving a top TOEFL score with section-specific strategies and a study timeline.', categorySlug: 'toefl-preparation', tagSlugs: ['toefl', 'exam-prep', 'academic', 'study-plan'], trending: true },
  { title: 'TOEFL Integrated Writing: Step-by-Step Guide', slug: 'toefl-integrated-writing-guide', excerpt: 'Learn exactly how to approach the TOEFL Integrated Writing task, from note-taking during the lecture to structuring your response.', categorySlug: 'toefl-preparation', tagSlugs: ['toefl', 'writing', 'exam-prep', 'academic'] },
  { title: 'TOEFL Speaking Templates That Actually Work', slug: 'toefl-speaking-templates-work', excerpt: 'Use these field-tested speaking templates for all four TOEFL Speaking tasks to organize your responses quickly and effectively.', categorySlug: 'toefl-preparation', tagSlugs: ['toefl', 'speaking', 'exam-prep', 'tips'] },

  // ─── PTE Academic (5) ───
  { title: 'PTE Academic vs IELTS: Which One Should You Take?', slug: 'pte-academic-vs-ielts', excerpt: 'Compare PTE Academic and IELTS side by side to determine which English proficiency test aligns best with your goals.', categorySlug: 'pte-academic', tagSlugs: ['pte', 'ielts', 'exam-prep', 'tips'], featured: true,
    faqs: [{ q: 'Is PTE easier than IELTS?', a: 'PTE is entirely computer-based and uses AI scoring, which some find more predictable. IELTS has human examiners which allows for some subjective judgment. Many find PTE easier for speaking and writing.' }, { q: 'How quickly do PTE results come out?', a: 'PTE Academic results are typically available within 5 business days, and often within 48 hours. This is significantly faster than IELTS paper-based results which take 13 days.' }] },
  { title: 'PTE Read Aloud: Tips for Maximum Points', slug: 'pte-read-aloud-tips', excerpt: 'The Read Aloud task in PTE carries significant weight. Learn how to maximize your score with these expert techniques.', categorySlug: 'pte-academic', tagSlugs: ['pte', 'speaking', 'exam-prep', 'tips'] },
  { title: 'How to Prepare for PTE Academic at Home', slug: 'prepare-pte-academic-at-home', excerpt: 'A complete self-study plan for PTE Academic that covers all 20 question types with recommended resources and practice schedules.', categorySlug: 'pte-academic', tagSlugs: ['pte', 'self-study', 'study-plan', 'exam-prep'] },
  { title: 'PTE Essay Writing: Templates and Strategies', slug: 'pte-essay-writing-templates', excerpt: 'Master the PTE essay writing section with proven templates and strategies that help you write high-scoring essays under time pressure.', categorySlug: 'pte-academic', tagSlugs: ['pte', 'writing', 'exam-prep', 'academic'] },
  { title: 'PTE Describe Image: How to Score Full Marks', slug: 'pte-describe-image-full-marks', excerpt: 'Learn the systematic approach to describing images in the PTE test that will help you achieve maximum points.', categorySlug: 'pte-academic', tagSlugs: ['pte', 'speaking', 'exam-prep', 'tips'], trending: true },

  // ─── Business English (5) ───
  { title: 'Business English: Essential Phrases for Meetings', slug: 'business-english-essential-phrases-meetings', excerpt: 'Elevate your professional communication with these essential phrases for leading, participating in, and following up on business meetings.', categorySlug: 'business-english', tagSlugs: ['business', 'english', 'professional', 'speaking'], featured: true,
    faqs: [{ q: 'What level of English do I need for business?', a: 'For most business contexts, a B2 (upper-intermediate) level is the minimum. For presentations and negotiations, C1 (advanced) is recommended.' }, { q: 'How can I practice business English alone?', a: 'Watch business presentations on TED, read business news in English, practice writing emails, and record yourself giving mock presentations.' }] },
  { title: 'How to Write a Professional Email in English', slug: 'write-professional-email-english', excerpt: 'Master the art of professional email writing with templates, tone guidelines, and common phrases for every business situation.', categorySlug: 'business-english', tagSlugs: ['business', 'english', 'writing', 'professional'], trending: true },
  { title: 'English for Job Interviews: How to Stand Out', slug: 'english-for-job-interviews-stand-out', excerpt: 'Prepare for English-language job interviews with proven strategies, common questions, and impressive answer frameworks.', categorySlug: 'business-english', tagSlugs: ['business', 'english', 'speaking', 'professional'], featured: true },
  { title: 'Presentation Skills in English for Non-Native Speakers', slug: 'presentation-skills-english-non-native', excerpt: 'Deliver compelling presentations in English with confidence using these structured preparation and delivery techniques.', categorySlug: 'business-english', tagSlugs: ['business', 'english', 'speaking', 'methods'] },
  { title: 'Business English Vocabulary: 100 Must-Know Terms', slug: 'business-english-vocabulary-100-terms', excerpt: 'Expand your professional vocabulary with these 100 essential business English terms organized by category and context.', categorySlug: 'business-english', tagSlugs: ['business', 'english', 'vocabulary', 'professional'] },

  // ─── English Grammar (5) ───
  { title: '10 Common English Grammar Mistakes and How to Fix Them', slug: 'common-english-grammar-mistakes-fix', excerpt: 'Even advanced English speakers make these common grammar errors. Learn to identify and correct them in your own writing and speech.', categorySlug: 'english-grammar', tagSlugs: ['grammar', 'english', 'tips', 'writing'], featured: true, trending: true,
    faqs: [{ q: 'What are the most common grammar mistakes?', a: 'The most frequent errors include subject-verb agreement, its vs. it\'s, their/there/they\'re confusion, dangling modifiers, and incorrect comma usage.' }, { q: 'How can I improve my English grammar?', a: 'Read extensively, practice with grammar exercises, use grammar-checking tools, work with a tutor, and review your writing regularly for patterns of error.' }] },
  { title: 'English Tenses Explained: A Complete Guide', slug: 'english-tenses-explained-complete-guide', excerpt: 'Understand all 12 English tenses with clear examples, usage rules, and common pitfalls to avoid.', categorySlug: 'english-grammar', tagSlugs: ['grammar', 'english', 'methods', 'beginner'] },
  { title: 'The Subjunctive Mood in English: When and How to Use It', slug: 'subjunctive-mood-english', excerpt: 'Though less common in modern English, the subjunctive mood is important for formal writing. Learn when and how to use it correctly.', categorySlug: 'english-grammar', tagSlugs: ['grammar', 'english', 'advanced', 'writing'] },
  { title: 'Articles in English: A, An, and The Made Simple', slug: 'articles-english-a-an-the-simple', excerpt: 'One of the most challenging aspects of English for learners. Master the rules for using definite and indefinite articles.', categorySlug: 'english-grammar', tagSlugs: ['grammar', 'english', 'beginner', 'tips'] },
  { title: 'Conditional Sentences in English: Zero to Third Conditional', slug: 'conditional-sentences-english', excerpt: 'Learn all four types of conditional sentences in English with clear explanations, examples, and practice exercises.', categorySlug: 'english-grammar', tagSlugs: ['grammar', 'english', 'intermediate', 'methods'] },

  // ─── Vocabulary Building (5) ───
  { title: 'How to Build Vocabulary: Techniques That Actually Work', slug: 'how-to-build-vocabulary-techniques', excerpt: 'Move beyond flashcards with evidence-based vocabulary building techniques that create lasting word retention and usage ability.', categorySlug: 'vocabulary-building', tagSlugs: ['vocabulary', 'methods', 'self-study', 'tips'], featured: true,
    faqs: [{ q: 'How many words do I need to be fluent?', a: 'For conversational fluency, you need about 2,000-3,000 word families. For academic or professional fluency, 5,000-8,000 word families are recommended.' }, { q: 'What is spaced repetition?', a: 'Spaced repetition is a learning technique where you review words at increasing intervals. It is based on the spacing effect in psychology and is one of the most effective ways to memorize vocabulary long-term.' }] },
  { title: 'The Power of Reading for Vocabulary Growth', slug: 'power-reading-vocabulary-growth', excerpt: 'Reading is the single most effective activity for vocabulary expansion. Learn how to read strategically for maximum word acquisition.', categorySlug: 'vocabulary-building', tagSlugs: ['vocabulary', 'reading', 'methods', 'self-study'] },
  { title: 'English Phrasal Verbs: The Ultimate Guide', slug: 'english-phrasal-verbs-ultimate-guide', excerpt: 'Phrasal verbs are essential for natural English. Master the most common phrasal verbs organized by topic and situation.', categorySlug: 'vocabulary-building', tagSlugs: ['vocabulary', 'english', 'intermediate', 'methods'], trending: true },
  { title: 'How to Remember New Words Long-Term', slug: 'how-to-remember-new-words-long-term', excerpt: 'Stop forgetting words you just learned. Use these scientifically proven memory techniques to make vocabulary stick permanently.', categorySlug: 'vocabulary-building', tagSlugs: ['vocabulary', 'tips', 'self-study', 'methods'] },
  { title: 'Academic Vocabulary: Words You Need for University', slug: 'academic-vocabulary-words-university', excerpt: 'Prepare for academic success with this curated list of essential academic vocabulary organized by discipline and function.', categorySlug: 'vocabulary-building', tagSlugs: ['vocabulary', 'academic', 'advanced', 'english'] },

  // ─── Pronunciation (5) ───
  { title: 'How to Improve Your English Pronunciation', slug: 'improve-english-pronunciation', excerpt: 'A comprehensive guide to improving your English pronunciation including mouth position, stress patterns, and intonation.', categorySlug: 'pronunciation', tagSlugs: ['pronunciation', 'english', 'accent', 'speaking'], featured: true,
    faqs: [{ q: 'Can adults improve their accent?', a: 'Yes, adults can significantly improve their pronunciation and reduce their accent. While achieving native-like pronunciation is harder for adults, clear and understandable speech is absolutely achievable with targeted practice.' }, { q: 'What is shadowing in language learning?', a: 'Shadowing is a technique where you listen to a native speaker and immediately repeat what they say, trying to match their speed, intonation, and rhythm as closely as possible.' }] },
  { title: 'The Difference Between British and American Pronunciation', slug: 'british-vs-american-pronunciation', excerpt: 'Explore the key pronunciation differences between British and American English including vowels, consonants, and stress patterns.', categorySlug: 'pronunciation', tagSlugs: ['pronunciation', 'english', 'accent', 'culture'] },
  { title: 'English Word Stress: Rules and Patterns', slug: 'english-word-stress-rules', excerpt: 'Master English word stress patterns to improve both your pronunciation and listening comprehension significantly.', categorySlug: 'pronunciation', tagSlugs: ['pronunciation', 'english', 'methods', 'intermediate'] },
  { title: 'Tongue Twisters for Better Pronunciation', slug: 'tongue-twisters-better-pronunciation', excerpt: 'Use these carefully selected tongue twisters to practice difficult English sounds and improve your articulation and clarity.', categorySlug: 'pronunciation', tagSlugs: ['pronunciation', 'english', 'practice', 'tips'] },
  { title: 'How to Reduce Your Foreign Accent in English', slug: 'reduce-foreign-accent-english', excerpt: 'Practical techniques and exercises to minimize your native language influence on your English pronunciation.', categorySlug: 'pronunciation', tagSlugs: ['pronunciation', 'english', 'accent', 'advanced'], trending: true },

  // ─── Speaking Skills (5) ───
  { title: 'How to Overcome the Fear of Speaking English', slug: 'overcome-fear-speaking-english', excerpt: 'Speaking anxiety affects millions of language learners. Discover proven psychological and practical strategies to speak with confidence.', categorySlug: 'speaking-skills', tagSlugs: ['speaking', 'english', 'motivation', 'tips'], featured: true, trending: true,
    faqs: [{ q: 'Why am I afraid to speak English?', a: 'Fear of speaking usually stems from perfectionism, fear of judgment, or limited practice opportunities. Understanding the root cause helps you address it effectively.' }, { q: 'How can I practice speaking English alone?', a: 'Record yourself speaking, talk to yourself in English, shadow native speakers, describe your surroundings, and use voice journaling to practice speaking without pressure.' }] },
  { title: 'How to Sound More Natural in English Conversations', slug: 'sound-more-natural-english-conversations', excerpt: 'Go beyond textbook English with these natural expressions, fillers, and conversation strategies that native speakers use every day.', categorySlug: 'speaking-skills', tagSlugs: ['speaking', 'english', 'conversation', 'fluency'] },
  { title: 'The Role of a Language Tutor in Improving Speaking', slug: 'role-language-tutor-improving-speaking', excerpt: 'Understand how working with a tutor accelerates your speaking progress and how to make the most of your tutoring sessions.', categorySlug: 'speaking-skills', tagSlugs: ['speaking', 'tutor', 'methods', 'practice'] },
  { title: 'English Debate and Discussion Skills', slug: 'english-debate-discussion-skills', excerpt: 'Learn how to express opinions, agree and disagree politely, and build persuasive arguments in English discussions.', categorySlug: 'speaking-skills', tagSlugs: ['speaking', 'english', 'advanced', 'professional'] },
  { title: 'How to Practice English Speaking Online for Free', slug: 'practice-english-speaking-online-free', excerpt: 'Discover the best free online platforms and communities where you can practice speaking English with real people.', categorySlug: 'speaking-skills', tagSlugs: ['speaking', 'english', 'online-learning', 'conversation'] },

  // ─── Listening Comprehension (5) ───
  { title: 'How to Improve Your English Listening Skills', slug: 'improve-english-listening-skills', excerpt: 'From beginner to advanced, these practical strategies will help you understand spoken English more quickly and accurately.', categorySlug: 'listening-comprehension', tagSlugs: ['listening', 'english', 'methods', 'tips'], featured: true,
    faqs: [{ q: 'Why is listening comprehension so difficult?', a: 'Listening is challenging because speech is fast, continuous, and contains reductions, linking, and colloquial expressions that differ from written English.' }, { q: 'What podcasts are best for English listening?', a: 'For beginners, try 6 Minute English by BBC. Intermediate learners benefit from All Ears English. Advanced listeners should try Radiolab or The Daily.' }] },
  { title: 'Active vs Passive Listening: What Works Better?', slug: 'active-vs-passive-listening', excerpt: 'Understand the critical difference between active and passive listening and how to combine both for maximum comprehension improvement.', categorySlug: 'listening-comprehension', tagSlugs: ['listening', 'methods', 'comprehension', 'tips'] },
  { title: 'How to Understand Fast English Speakers', slug: 'understand-fast-english-speakers', excerpt: 'Native speakers often talk much faster than learning materials. Learn techniques to train your ear for natural-speed English.', categorySlug: 'listening-comprehension', tagSlugs: ['listening', 'english', 'advanced', 'methods'], trending: true },
  { title: 'English Listening Resources for Every Level', slug: 'english-listening-resources-every-level', excerpt: 'A curated collection of listening resources from beginner-friendly content to challenging native-level materials.', categorySlug: 'listening-comprehension', tagSlugs: ['listening', 'english', 'online-learning', 'apps'] },
  { title: 'The Connection Between Pronunciation and Listening', slug: 'connection-pronunciation-listening', excerpt: 'Improving your pronunciation directly improves your listening ability. Learn how these two skills reinforce each other.', categorySlug: 'listening-comprehension', tagSlugs: ['listening', 'pronunciation', 'methods', 'comprehension'] },

  // ─── Writing Skills (5) ───
  { title: 'How to Improve Your English Writing Skills', slug: 'improve-english-writing-skills', excerpt: 'Whether for academic, professional, or personal purposes, these strategies will help you write clearer, more effective English.', categorySlug: 'writing-skills', tagSlugs: ['writing', 'english', 'methods', 'tips'], featured: true,
    faqs: [{ q: 'How can I write better in English?', a: 'Read extensively, write daily, learn sentence variety, study paragraph structure, seek feedback, and revise your work multiple times. Consistent practice is the key.' }, { q: 'What is the difference between formal and informal writing?', a: 'Formal writing uses complex sentences, avoids contractions and slang, and uses precise vocabulary. Informal writing is conversational, uses contractions, and may include colloquial expressions.' }] },
  { title: 'Academic Writing in English: Structure and Style', slug: 'academic-writing-english-structure-style', excerpt: 'Master the conventions of academic English writing including thesis statements, paragraph development, and citation practices.', categorySlug: 'writing-skills', tagSlugs: ['writing', 'english', 'academic', 'methods'] },
  { title: 'How to Write a Cover Letter in English', slug: 'write-cover-letter-english', excerpt: 'Stand out from the crowd with a professionally written English cover letter. Includes templates and dos and donts.', categorySlug: 'writing-skills', tagSlugs: ['writing', 'english', 'business', 'professional'], trending: true },
  { title: 'Creative Writing in English as a Second Language', slug: 'creative-writing-english-second-language', excerpt: 'Creative writing is a powerful tool for language acquisition. Learn how to use storytelling, journaling, and poetry to improve your English.', categorySlug: 'writing-skills', tagSlugs: ['writing', 'english', 'methods', 'practice'] },
  { title: 'Common Writing Mistakes in English and How to Avoid Them', slug: 'common-writing-mistakes-english', excerpt: 'Identify and eliminate the most frequent writing errors including run-on sentences, comma splices, and inconsistent tense usage.', categorySlug: 'writing-skills', tagSlugs: ['writing', 'english', 'grammar', 'tips'] },

  // ─── Reading Comprehension (5) ───
  { title: 'How to Improve Reading Comprehension in English', slug: 'improve-reading-comprehension-english', excerpt: 'Reading comprehension is fundamental to language learning. Discover strategies to read faster, understand more, and retain information.', categorySlug: 'reading-comprehension', tagSlugs: ['reading', 'english', 'methods', 'comprehension'], featured: true,
    faqs: [{ q: 'How can I read faster in English?', a: 'Practice regularly, expand your vocabulary, learn to chunk words rather than reading word-by-word, and minimize subvocalization. Speed comes naturally with comprehension improvement.' }, { q: 'What should I read to improve my English?', a: 'Choose materials slightly above your current level. Graded readers are excellent for beginners. Intermediate learners should try news articles, blogs, and short stories. Advanced learners can tackle novels and academic papers.' }] },
  { title: 'Skimming and Scanning: Essential Reading Techniques', slug: 'skimming-scanning-essential-techniques', excerpt: 'These two fast-reading techniques are essential for exams and real-world information gathering. Learn when and how to use each one.', categorySlug: 'reading-comprehension', tagSlugs: ['reading', 'english', 'methods', 'tips'] },
  { title: 'The Best English Books for Language Learners', slug: 'best-english-books-language-learners', excerpt: 'Our curated reading list for English learners at every level, from graded readers to literary classics with learner-friendly language.', categorySlug: 'reading-comprehension', tagSlugs: ['reading', 'english', 'beginner', 'intermediate'] },
  { title: 'How to Read Academic Papers in English', excerpt: 'A systematic approach to reading and understanding academic papers, from abstract to conclusion, for non-native English speakers.', slug: 'read-academic-papers-english', categorySlug: 'reading-comprehension', tagSlugs: ['reading', 'english', 'academic', 'advanced'], trending: true },
  { title: 'Building Reading Stamina for Long English Texts', slug: 'building-reading-stamina-english-texts', excerpt: 'If you get tired reading in English, you need to build your reading stamina. Learn progressive techniques to read for longer periods.', categorySlug: 'reading-comprehension', tagSlugs: ['reading', 'english', 'methods', 'motivation'] },

  // ─── Learning Strategies (5) ───
  { title: 'The Science of Language Learning: What Research Says', slug: 'science-of-language-learning-research', excerpt: 'What does cognitive science tell us about the most effective ways to learn a language? Discover evidence-based strategies that work.', categorySlug: 'learning-strategies', tagSlugs: ['methods', 'tips', 'self-study', 'fluency'], featured: true,
    faqs: [{ q: 'What is the best way to learn a language according to science?', a: 'Research consistently supports a combination of spaced repetition, comprehensible input, active output practice, and interleaved learning. No single method is sufficient on its own.' }, { q: 'How much time should I spend learning a language daily?', a: 'Studies show that 30-60 minutes of focused daily practice is more effective than long irregular sessions. Consistency matters more than total hours.' }] },
  { title: 'Spaced Repetition: The Most Powerful Study Technique', slug: 'spaced-repetition-powerful-study-technique', excerpt: 'Learn how spaced repetition systems work, why they are so effective, and which apps implement this technique best.', categorySlug: 'learning-strategies', tagSlugs: ['methods', 'apps', 'self-study', 'vocabulary'], trending: true },
  { title: 'The Importance of Consistency in Language Learning', slug: 'importance-consistency-language-learning', excerpt: 'Why daily practice beats cramming every time, and how to build a sustainable language learning habit that you can maintain long-term.', categorySlug: 'learning-strategies', tagSlugs: ['methods', 'motivation', 'study-plan', 'tips'] },
  { title: 'How to Set Realistic Language Learning Goals', slug: 'set-realistic-language-learning-goals', excerpt: 'SMART goals for language learning: how to set achievable targets that keep you motivated and measure your real progress.', categorySlug: 'learning-strategies', tagSlugs: ['methods', 'motivation', 'study-plan', 'tips'] },
  { title: 'The Role of Mistakes in Language Learning', slug: 'role-of-mistakes-language-learning', excerpt: 'Why making mistakes is not only normal but essential for language acquisition, and how to develop a healthy relationship with errors.', categorySlug: 'learning-strategies', tagSlugs: ['methods', 'motivation', 'speaking', 'tips'] },

  // ─── Study Plans (5) ───
  { title: 'How to Create an Effective Language Study Plan', slug: 'create-effective-language-study-plan', excerpt: 'A step-by-step guide to designing a personalized study plan that fits your schedule, goals, and learning style.', categorySlug: 'study-plans', tagSlugs: ['study-plan', 'methods', 'self-study', 'tips'], featured: true,
    faqs: [{ q: 'How long should I study each day?', a: 'Aim for 30-60 minutes of focused study daily. Shorter, consistent sessions are more effective than occasional long study sessions. Include a mix of input, output, and review activities.' }, { q: 'Should I study multiple languages at once?', a: 'It is generally better to focus on one language until reaching at least an intermediate level before starting another. However, closely related languages like Spanish and Italian can sometimes be studied together.' }] },
  { title: '30-Day English Challenge: Daily Tasks for Rapid Improvement', slug: '30-day-english-challenge', excerpt: 'Follow this structured 30-day challenge with daily reading, writing, listening, and speaking tasks designed for rapid improvement.', categorySlug: 'study-plans', tagSlugs: ['study-plan', 'english', 'practice', 'self-study'], trending: true },
  { title: 'How to Balance Language Learning with a Full-Time Job', slug: 'balance-language-learning-full-time-job', excerpt: 'Practical strategies for busy professionals who want to learn a language without sacrificing their career or personal life.', categorySlug: 'study-plans', tagSlugs: ['study-plan', 'motivation', 'tips', 'adults'] },
  { title: 'A 6-Month Roadmap to English Conversational Fluency', slug: '6-month-roadmap-english-conversational-fluency', excerpt: 'Month-by-month plan to go from beginner to conversational English with specific milestones and activities for each phase.', categorySlug: 'study-plans', tagSlugs: ['study-plan', 'english', 'fluency', 'beginner'] },
  { title: 'How to Track Your Language Learning Progress', slug: 'track-language-learning-progress', excerpt: 'Learn effective methods and tools for measuring your language learning progress beyond just test scores and app streaks.', categorySlug: 'study-plans', tagSlugs: ['study-plan', 'methods', 'tips', 'motivation'] },

  // ─── AI in Language Learning (5) ───
  { title: 'The Best AI Tools for Language Learning in 2025', slug: 'best-ai-tools-language-learning-2025', excerpt: 'Explore the cutting-edge AI-powered language learning tools that are revolutionizing how people learn languages online.', categorySlug: 'ai-in-language-learning', tagSlugs: ['ai', 'apps', 'online-learning', 'tips'], featured: true, trending: true,
    faqs: [{ q: 'Can AI replace a language teacher?', a: 'AI tools are excellent for practice, feedback, and supplementary learning, but they cannot fully replace the cultural understanding, empathy, and personalized guidance that a human teacher provides.' }, { q: 'Are AI language tutors effective?', a: 'Studies show AI tutors can be very effective for structured practice, pronunciation feedback, and vocabulary building. They work best as a complement to, not a replacement for, human interaction.' }, { q: 'What is the best AI for learning languages?', a: 'The best AI tool depends on your needs. ChatGPT and Claude are great for conversation practice. Speechify helps with pronunciation. Anki with AI-generated cards excels at vocabulary.' }] },
  { title: 'How ChatGPT Can Help You Learn a Language', slug: 'chatgpt-help-learn-language', excerpt: 'Practical ways to use ChatGPT and similar AI chatbots as your personal language tutor, conversation partner, and study assistant.', categorySlug: 'ai-in-language-learning', tagSlugs: ['ai', 'methods', 'self-study', 'practice'] },
  { title: 'AI-Powered Pronunciation Assessment: Does It Work?', slug: 'ai-pronunciation-assessment-does-it-work', excerpt: 'We tested leading AI pronunciation tools to see how accurately they assess and help improve your speaking skills.', categorySlug: 'ai-in-language-learning', tagSlugs: ['ai', 'pronunciation', 'apps', 'speaking'], featured: true },
  { title: 'The Future of Language Learning: AI and Beyond', slug: 'future-of-language-learning-ai', excerpt: 'What does the future hold for language education? Explore emerging technologies from VR immersion to real-time translation.', categorySlug: 'ai-in-language-learning', tagSlugs: ['ai', 'methods', 'online-learning', 'immersion'] },
  { title: 'How to Use AI for Grammar Checking and Writing Feedback', slug: 'use-ai-grammar-checking-writing-feedback', excerpt: 'Leverage AI writing assistants to improve your English writing with real-time grammar correction, style suggestions, and vocabulary enhancements.', categorySlug: 'ai-in-language-learning', tagSlugs: ['ai', 'writing', 'grammar', 'tips'] },

  // ─── Teaching Methods (5) ───
  { title: 'The Communicative Approach: Why It Works for Language Teaching', slug: 'communicative-approach-language-teaching', excerpt: 'Understand why the communicative approach has become the gold standard in language teaching and how to implement it effectively.', categorySlug: 'teaching-methods', tagSlugs: ['methods', 'tutor', 'speaking', 'fluency'], featured: true,
    faqs: [{ q: 'What is the communicative approach?', a: 'The communicative approach focuses on meaningful communication as the primary goal of language learning. Students practice real-world language use through interactive activities rather than memorizing grammar rules.' }, { q: 'What teaching method is best for language learning?', a: 'Research shows no single method is best. The most effective approach combines communicative practice with explicit grammar instruction, comprehensible input, and spaced repetition.' }] },
  { title: 'How to Be a Better Online Language Tutor', slug: 'how-to-be-better-online-language-tutor', excerpt: 'Practical tips for online language tutors to create engaging, effective, and memorable lessons in a virtual classroom setting.', categorySlug: 'teaching-methods', tagSlugs: ['tutor', 'online-learning', 'methods', 'speaking'] },
  { title: 'Task-Based Language Teaching: A Practical Guide', slug: 'task-based-language-teaching-guide', excerpt: 'Learn how to design and implement task-based language lessons that motivate students and promote real communication.', categorySlug: 'teaching-methods', tagSlugs: ['methods', 'tutor', 'practice', 'fluency'] },
  { title: 'Teaching English to Children: Best Practices', slug: 'teaching-english-to-children-best-practices', excerpt: 'Discover the most effective strategies for teaching English to young learners including games, songs, stories, and movement-based activities.', categorySlug: 'teaching-methods', tagSlugs: ['methods', 'children', 'tutor', 'beginner'], trending: true },
  { title: 'How to Give Effective Feedback as a Language Teacher', slug: 'give-effective-feedback-language-teacher', excerpt: 'Master the art of giving constructive feedback that motivates learners and helps them improve without damaging their confidence.', categorySlug: 'teaching-methods', tagSlugs: ['tutor', 'methods', 'tips', 'speaking'] },

  // ─── Cultural Tips (5) ───
  { title: 'Why Understanding Culture Is Essential for Language Learning', slug: 'why-culture-essential-language-learning', excerpt: 'Language and culture are inseparable. Discover why cultural knowledge accelerates your language learning and prevents misunderstandings.', categorySlug: 'cultural-tips', tagSlugs: ['culture', 'methods', 'travel', 'tips'], featured: true,
    faqs: [{ q: 'Why should I learn about culture when studying a language?', a: 'Culture gives context to language. Understanding cultural norms helps you use language appropriately, avoid offensive expressions, and communicate naturally with native speakers.' }, { q: 'How can I learn about a culture without traveling?', a: 'Watch films and TV shows, read literature, follow social media from that culture, attend cultural events, and most importantly, talk to native speakers about their customs and traditions.' }] },
  { title: 'Cultural Differences in Communication Styles Around the World', slug: 'cultural-differences-communication-styles', excerpt: 'From direct to indirect communication, understand how cultural backgrounds influence the way people express themselves.', categorySlug: 'cultural-tips', tagSlugs: ['culture', 'conversation', 'travel', 'professional'] },
  { title: 'Body Language in Different Cultures: What You Need to Know', slug: 'body-language-different-cultures', excerpt: 'Gestures that mean one thing in your culture might mean something completely different elsewhere. Learn to navigate non-verbal communication.', categorySlug: 'cultural-tips', tagSlugs: ['culture', 'travel', 'tips', 'speaking'] },
  { title: 'How Culture Affects Language: Fascinating Examples', slug: 'how-culture-affects-language-examples', excerpt: 'Explore how cultural values, geography, and history have shaped languages around the world with specific examples from various languages.', categorySlug: 'cultural-tips', tagSlugs: ['culture', 'english', 'german', 'french'], trending: true },
  { title: 'Language Learning Through Cultural Immersion at Home', slug: 'language-learning-cultural-immersion-home', excerpt: 'You do not need to travel to experience cultural immersion. Create a rich cultural environment at home to boost your language learning.', categorySlug: 'cultural-tips', tagSlugs: ['culture', 'immersion', 'self-study', 'methods'] },
];

// ──────────────────────────────────────────────────────────
// NEW: Content Generator
// ──────────────────────────────────────────────────────────

function generateArticleContent(title: string, categorySlug: string): string {
  const catName = BLOG_CATEGORIES.find(c => c.slug === categorySlug)?.name ?? 'Language Learning';

  const intros: Record<string, string> = {
    'english-learning': `Learning English opens doors to global communication, career opportunities, and cultural understanding. Whether you are a complete beginner or looking to refine your advanced skills, the journey to English fluency requires dedication, the right strategies, and consistent practice. In this comprehensive guide, we explore the most effective approaches to mastering the English language, drawing on insights from linguistics research and the experiences of successful language learners around the world.`,
    'german-learning': `German is one of the most widely spoken languages in Europe and a key language for business, science, and culture. While its reputation for complex grammar can seem daunting, German is actually a highly logical and systematic language. With the right approach and consistent practice, you can achieve fluency in German and unlock access to the rich cultural and economic landscape of German-speaking countries.`,
    'french-learning': `French is known as the language of diplomacy, romance, and high culture. Spoken by over 300 million people across five continents, French remains one of the most valuable second languages you can learn. From the elegant streets of Paris to the vibrant cities of West Africa, French connects you to a diverse and fascinating global community.`,
    'spanish-learning': `Spanish is the second most spoken native language in the world, with over 500 million speakers across more than 20 countries. Learning Spanish gives you access to rich literary traditions, diverse cultures, and rapidly growing economies in Latin America and Spain. The key to success lies in consistent practice and exposure to authentic Spanish content.`,
    'ielts-preparation': `The International English Language Testing System (IELTS) is one of the most widely recognized English proficiency exams in the world. Whether you are applying to universities, seeking immigration, or pursuing professional registration, achieving a high IELTS score can be a life-changing milestone. This guide provides you with the strategies and knowledge needed to maximize your performance.`,
    'toefl-preparation': `The Test of English as a Foreign Language (TOEFL) iBT is a computer-based test that assesses your ability to use and understand English at the university level. Accepted by more than 11,000 universities in over 150 countries, a strong TOEFL score is essential for international students aiming to study at top-tier institutions. Proper preparation is the key to achieving your target score.`,
    'pte-academic': `The Pearson Test of English (PTE) Academic is a computer-based English language test that uses AI technology for scoring. Known for its fast results and objective evaluation, PTE Academic is increasingly popular among test takers applying for Australian, New Zealand, and UK visas and university admissions. Understanding the test format and question types is crucial for success.`,
    'business-english': `In today's globalized economy, Business English proficiency is no longer optional — it is essential. From leading meetings and writing professional emails to negotiating contracts and delivering presentations, strong Business English skills can significantly impact your career trajectory. This guide covers the key communication skills every professional needs to succeed in an English-speaking business environment.`,
    'english-grammar': `Grammar is the structural foundation of any language, and English grammar, while sometimes irregular, follows clear patterns that can be mastered with systematic study. Understanding grammar rules does not just help you pass tests — it enables you to communicate your ideas precisely and confidently. This guide breaks down the most important grammar concepts in a way that is practical and easy to apply.`,
    'vocabulary-building': `A rich vocabulary is the cornerstone of language fluency. The more words you know and can use appropriately, the more precisely and expressively you can communicate. Research in applied linguistics shows that vocabulary size is one of the strongest predictors of overall language proficiency. This guide presents evidence-based techniques for building your vocabulary effectively and permanently.`,
    'pronunciation': `Clear pronunciation is essential for effective communication in any language. Even if you have perfect grammar and extensive vocabulary, poor pronunciation can lead to misunderstandings and reduce your confidence when speaking. The good news is that pronunciation is a physical skill that can be improved with targeted practice and the right techniques, regardless of your age or native language.`,
    'speaking-skills': `Speaking is often considered the most challenging skill in language learning, yet it is also the most rewarding. The ability to hold conversations, express opinions, and connect with people in another language is what motivates most learners to start their language journey. This guide provides practical strategies to overcome speaking anxiety and build genuine fluency.`,
    'listening-comprehension': `Listening comprehension is the foundation of language acquisition. Before you can speak, read, or write effectively, you need to be able to understand the spoken language. Strong listening skills not only improve your overall language ability but also make speaking and conversation much more natural. This guide covers proven techniques for developing your listening comprehension at every level.`,
    'writing-skills': `Writing is a powerful tool for language learning that reinforces grammar, expands vocabulary, and organizes your thoughts in the target language. Whether you are writing emails, essays, or creative pieces, strong writing skills demonstrate language proficiency and open doors to academic and professional opportunities. This guide helps you develop clear, effective writing in English.`,
    'reading-comprehension': `Reading is one of the most effective ways to acquire a language naturally. Through reading, you encounter vocabulary in context, absorb grammatical structures subconsciously, and gain cultural knowledge. Developing strong reading comprehension skills not only improves your language ability but also enriches your understanding of the world. This guide shows you how to read effectively for language acquisition.`,
    'learning-strategies': `The difference between successful and unsuccessful language learners often comes down to strategy rather than talent or time invested. Cognitive science has identified specific learning techniques that are significantly more effective than others. By understanding and applying these evidence-based strategies, you can learn any language more efficiently and enjoyably.`,
    'study-plans': `A well-structured study plan is the backbone of successful language learning. Without a clear plan, it is easy to waste time on unfocused activities or lose motivation after the initial enthusiasm fades. This guide helps you create a personalized, realistic, and effective study plan that adapts to your schedule, goals, and learning style.`,
    'ai-in-language-learning': `Artificial intelligence is transforming language education in remarkable ways. From AI-powered tutors that provide instant feedback to smart flashcard systems that optimize your review schedule, technology is making language learning more accessible, personalized, and efficient than ever before. Understanding how to leverage these tools effectively can give you a significant advantage in your learning journey.`,
    'teaching-methods': `Effective language teaching requires a deep understanding of both the language itself and the principles of second language acquisition. The field of language pedagogy has evolved significantly, moving from grammar-translation methods to communicative and task-based approaches. This guide explores the most effective teaching methods and provides practical tips for language educators.`,
    'cultural-tips': `Language and culture are deeply intertwined. To truly master a language, you must understand the cultural context in which it is used. Cultural knowledge helps you use language appropriately, avoid social faux pas, and build genuine connections with native speakers. This guide explores the fascinating relationship between language and culture and provides practical tips for cultural learning.`,
  };

  const intro = intros[categorySlug] || intros['english-learning'];

  const tipsList = `
<h2>Key Strategies to Succeed</h2>
<p>Success in ${catName.toLowerCase()} requires a multi-faceted approach that combines different learning modalities. Here are the key strategies that research and experience have shown to be most effective:</p>
<ul>
<li><strong>Consistency over intensity:</strong> Studying for 30-45 minutes every day is far more effective than cramming for several hours once a week. Regular exposure keeps your brain engaged with the language and strengthens neural pathways associated with language processing.</li>
<li><strong>Active practice:</strong> Passive learning through reading and listening is important, but you must also actively produce the language through speaking and writing. This active output forces your brain to retrieve and apply what you have learned, which strengthens memory and builds fluency.</li>
<li><strong>Meaningful context:</strong> Learning vocabulary and grammar in meaningful contexts — through stories, conversations, and real-world content — is much more effective than memorizing isolated words and rules. Context provides the associations that make information memorable.</li>
<li><strong>Embrace mistakes:</strong> Every error is a learning opportunity. Research shows that learners who are willing to make mistakes and receive feedback progress significantly faster than those who aim for perfection before speaking.</li>
<li><strong>Diverse input:</strong> Expose yourself to the language through multiple channels — podcasts, videos, books, conversations, and writing. This variety reinforces learning from different angles and keeps your study routine engaging.</li>
</ul>`;

  const conclusion = `
<h2>Putting It All Together</h2>
<p>Mastering ${catName.toLowerCase()} is a marathon, not a sprint. The most important factor in your success is not which method or tool you choose, but your commitment to consistent, deliberate practice over time. Start with a clear goal, create a realistic study plan, and focus on progress rather than perfection.</p>
<p>Remember that every expert was once a beginner. The journey of a thousand miles begins with a single step, and every minute you spend practicing brings you closer to your goal. Whether you choose to study with a tutor, use language learning apps, or immerse yourself in authentic content, the key is to find what works for you and stick with it.</p>
<p>With the right mindset, strategies, and support, you can achieve fluency and enjoy all the personal and professional benefits that come with ${catName.toLowerCase()}. Start today, stay consistent, and celebrate your progress along the way.</p>`;

  return `<h2>Introduction</h2>
<p>${intro}</p>
${tipsList}
${conclusion}`;
}

// ──────────────────────────────────────────────────────────
// Existing Seed Functions
// ──────────────────────────────────────────────────────────

async function seedLanguages() {
  console.log('📚 Seeding languages...');
  const languages = await Promise.all(
    LANGUAGES.map((l) =>
      prisma.language.upsert({
        where: { code: l.code },
        update: { learnerCount: l.learners },
        create: {
          name: l.name, nameEn: l.nameEn, code: l.code, flag: l.flag,
          direction: l.direction, sortOrder: l.sortOrder, isActive: true, learnerCount: l.learners,
        },
      })
    )
  );
  console.log(`   ✅ ${languages.length} languages seeded`);
  return languages;
}

async function seedCategories() {
  console.log('📁 Seeding categories...');
  const categories = await Promise.all(
    CATEGORIES.map((c) =>
      prisma.category.upsert({
        where: { nameKey: c.nameKey },
        update: {},
        create: {
          nameKey: c.nameKey, name: c.name, slug: c.slug, icon: c.icon,
          sortOrder: c.sortOrder, isActive: true,
        },
      })
    )
  );
  console.log(`   ✅ ${categories.length} categories seeded`);
  return categories;
}

async function seedUsers() {
  console.log('👥 Seeding users...');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@zabanyar.com' },
    update: {},
    create: { email: 'admin@zabanyar.com', name: 'مدیر سیستم', displayName: 'مدیر سیستم', firstName: 'مدیر', lastName: 'سیستم', role: 'ADMIN', isVerified: true, isActive: true, locale: 'fa' },
  });
  const student1 = await prisma.user.upsert({
    where: { email: 'student1@zabanyar.com' },
    update: {},
    create: { email: 'student1@zabanyar.com', name: 'مهسا احمدی', displayName: 'مهسا احمدی', firstName: 'مهسا', lastName: 'احمدی', role: 'STUDENT', isVerified: true, isActive: true, locale: 'fa' },
  });
  const student2 = await prisma.user.upsert({
    where: { email: 'student2@zabanyar.com' },
    update: {},
    create: { email: 'student2@zabanyar.com', name: 'علی بابایی', displayName: 'علی بابایی', firstName: 'علی', lastName: 'بابایی', role: 'STUDENT', isVerified: true, isActive: true, locale: 'fa' },
  });
  console.log('   ✅ 1 admin + 2 students seeded');
  return { admin, student1, student2 };
}

async function seedTutors(languageMap: Map<string, string>) {
  console.log('👨‍🏫 Seeding tutors...');
  for (const td of TUTORS) {
    const user = await prisma.user.upsert({
      where: { email: td.email },
      update: {},
      create: {
        email: td.email, name: td.name, displayName: td.name,
        firstName: td.nameEn.split(' ')[0], lastName: td.nameEn.split(' ').slice(1).join(' '),
        role: 'TUTOR', isVerified: td.verified, locale: 'fa',
      },
    });
    const existing = await prisma.tutorProfile.findUnique({ where: { userId: user.id } });
    if (!existing) {
      await prisma.tutorProfile.create({
        data: {
          userId: user.id, headline: td.headline, description: td.bio,
          nativeLanguage: td.native ? td.langCode : 'fa',
          languages: JSON.stringify(['fa', td.langCode]),
          specialties: JSON.stringify(td.specialties), teachingStyle: td.style,
          education: td.education,
          experience: JSON.stringify([{ role: 'معلم زبان', years: td.experienceYears }]),
          certificates: JSON.stringify([]), hourlyRate: td.rate, currency: 'USD',
          trialPrice: td.rate > 25 ? 0 : 5, trialDuration: 30, timezone: 'Asia/Tehran',
          isAvailable: true, totalStudents: td.students, totalLessons: td.lessons,
          totalHours: Math.round(td.lessons * 0.9), avgRating: td.rating, reviewCount: 0,
          responseRate: 92 + Math.random() * 8, responseTime: td.responseTime,
          isFeatured: td.featured, isVerified: td.verified, isTopTutor: td.top,
          accent: td.accent, gender: td.gender,
          slug: td.nameEn.toLowerCase().replace(/\s+/g, '-'),
          languageId: languageMap.get(td.langCode) ?? null,
        },
      });
    }
  }
  console.log(`   ✅ ${TUTORS.length} tutors seeded`);
}

async function seedReviews() {
  console.log('⭐ Seeding reviews...');
  let count = 0;
  const authorEmails = new Set(REVIEWS.map((r) => r.authorEmail));
  const authorUsers = new Map<string, string>();
  for (const email of authorEmails) {
    const review = REVIEWS.find((r) => r.authorEmail === email)!;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, name: review.authorName, displayName: review.authorName, role: 'STUDENT', locale: 'fa' },
    });
    authorUsers.set(email, user.id);
  }
  for (const rd of REVIEWS) {
    const target = await prisma.user.findUnique({ where: { email: rd.targetEmail } });
    if (!target) continue;
    const authorId = authorUsers.get(rd.authorEmail);
    if (!authorId) continue;
    const existing = await prisma.review.findFirst({ where: { authorId, targetId: target.id } });
    if (!existing) {
      await prisma.review.create({
        data: {
          id: `review-${rd.authorName.replace(/\s/g, '-')}-${rd.targetEmail.split('@')[0]}`,
          authorId, targetId: target.id, rating: rd.rating, title: rd.title,
          content: rd.content, language: rd.lang, isActive: true,
          isFeatured: rd.featured ?? (rd.rating >= 5), isVerified: true,
        },
      });
      count++;
    }
  }
  const tutors = await prisma.user.findMany({ where: { role: 'TUTOR' }, include: { reviewsReceived: { where: { isActive: true } } } });
  for (const tutor of tutors) {
    const profile = await prisma.tutorProfile.findUnique({ where: { userId: tutor.id } });
    if (profile) {
      await prisma.tutorProfile.update({ where: { userId: tutor.id }, data: { reviewCount: tutor.reviewsReceived.length } });
    }
  }
  console.log(`   ✅ ${count} reviews seeded`);
}

async function seedAchievements() {
  console.log('🏆 Seeding achievements...');
  const achievementData = [
    { name: 'اولین درس', nameEn: 'First Lesson', icon: '🎓', xpReward: 50, type: 'lesson', requirement: 1 },
    { name: 'شروع‌کننده', nameEn: 'Starter', icon: '⭐', xpReward: 100, type: 'lesson', requirement: 5 },
    { name: 'حرفه‌ای', nameEn: 'Dedicated', icon: '📚', xpReward: 250, type: 'lesson', requirement: 20 },
    { name: 'استاد', nameEn: 'Professional', icon: '🏆', xpReward: 500, type: 'lesson', requirement: 50 },
    { name: 'نقده اول', nameEn: 'First Review', icon: '💬', xpReward: 30, type: 'review', requirement: 1 },
    { name: '۵ روز متوالی', nameEn: '5 Day Streak', icon: '🔥', xpReward: 100, type: 'streak', requirement: 5 },
    { name: '۳۰ روز متوالی', nameEn: '30 Day Streak', icon: '💪', xpReward: 500, type: 'streak', requirement: 30 },
    { name: 'دعوت‌کننده', nameEn: 'Inviter', icon: '🎁', xpReward: 200, type: 'referral', requirement: 1 },
  ];
  for (let i = 0; i < achievementData.length; i++) {
    const ad = achievementData[i];
    await prisma.achievement.upsert({
      where: { id: `ach-${i + 1}` },
      update: {},
      create: { id: `ach-${i + 1}`, name: ad.name, nameEn: ad.nameEn, icon: ad.icon, xpReward: ad.xpReward, type: ad.type, requirement: ad.requirement, sortOrder: i + 1, isActive: true },
    });
  }
  console.log(`   ✅ ${achievementData.length} achievements seeded`);
}

// ──────────────────────────────────────────────────────────
// NEW: Seed Functions
// ──────────────────────────────────────────────────────────

async function seedBlogCategories() {
  console.log('📂 Seeding blog categories...');
  for (const cat of BLOG_CATEGORIES) {
    await prisma.blogCategory.upsert({
      where: { slug: cat.slug },
      update: { description: cat.description, sortOrder: cat.sortOrder },
      create: { name: cat.name, slug: cat.slug, description: cat.description, sortOrder: cat.sortOrder, isActive: true },
    });
  }
  console.log(`   ✅ ${BLOG_CATEGORIES.length} blog categories seeded`);
}

async function seedBlogTags() {
  console.log('🏷️  Seeding blog tags...');
  for (const tag of BLOG_TAGS) {
    await prisma.blogTag.upsert({
      where: { slug: tag.slug },
      update: { description: tag.description },
      create: { name: tag.name, slug: tag.slug, description: tag.description },
    });
  }
  console.log(`   ✅ ${BLOG_TAGS.length} blog tags seeded`);
}

async function seedBlogPosts() {
  console.log('📝 Seeding blog posts (100 articles)...');

  const author = await prisma.user.findFirst();
  if (!author) throw new Error('No users found in database');

  // Build slug -> id maps
  const catMap = new Map<string, string>();
  for (const cat of BLOG_CATEGORIES) {
    const record = await prisma.blogCategory.findUnique({ where: { slug: cat.slug } });
    if (record) catMap.set(cat.slug, record.id);
  }

  const tagMap = new Map<string, string>();
  for (const tag of BLOG_TAGS) {
    const record = await prisma.blogTag.findUnique({ where: { slug: tag.slug } });
    if (record) tagMap.set(tag.slug, record.id);
  }

  let created = 0;
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  for (const art of ARTICLES) {
    const existing = await prisma.blogPost.findUnique({ where: { slug: art.slug } });
    if (existing) { created++; continue; }

    const content = generateArticleContent(art.title, art.categorySlug);
    const readingTime = Math.max(3, Math.ceil(content.replace(/<[^>]*>/g, '').split(/\s+/).length / 200));
    const publishedAt = new Date(sixMonthsAgo.getTime() + Math.random() * (Date.now() - sixMonthsAgo.getTime()));
    const metaTitle = art.title.length > 60 ? art.title.substring(0, 57) + '...' : art.title;
    const metaDesc = art.excerpt.length > 155 ? art.excerpt.substring(0, 152) + '...' : art.excerpt;
    const coverImage = `https://placehold.co/1200x630/0d1b2a/48cae4?text=${encodeURIComponent(art.title.substring(0, 30))}`;

    const post = await prisma.blogPost.create({
      data: {
        authorId: author.id,
        title: art.title,
        slug: art.slug,
        excerpt: art.excerpt,
        content,
        coverImage,
        readingTime,
        status: 'PUBLISHED',
        publishedAt,
        isFeatured: art.featured ?? false,
        isTrending: art.trending ?? false,
        metaTitle,
        metaDescription: metaDesc,
        faqJson: art.faqs ? JSON.stringify(art.faqs) : null,
        categoryId: catMap.get(art.categorySlug) ?? null,
        viewCount: Math.floor(Math.random() * 5000) + 200,
        likeCount: Math.floor(Math.random() * 100) + 5,
        commentCount: Math.floor(Math.random() * 20),
      },
    });

    // Connect tags
    const tagIds = art.tagSlugs.map(s => tagMap.get(s)).filter(Boolean) as string[];
    if (tagIds.length > 0) {
      for (const tagId of tagIds) {
        try {
          await prisma.blogPostTag.create({
            data: { postId: post.id, tagId },
          });
        } catch {
          // Duplicate — skip
        }
      }
    }

    created++;
  }

  console.log(`   ✅ ${created} blog posts seeded`);
}

async function seedRoles() {
  console.log('🔐 Seeding roles...');

  const ALL_PERMS = [
    'dashboard.view','dashboard.create','dashboard.edit','dashboard.delete',
    'students.view','students.create','students.edit','students.delete',
    'tutors.view','tutors.create','tutors.edit','tutors.delete',
    'lessons.view','lessons.create','lessons.edit','lessons.delete',
    'bookings.view','bookings.create','bookings.edit','bookings.delete',
    'blog.view','blog.create','blog.edit','blog.delete',
    'articles.view','articles.create','articles.edit','articles.delete',
    'categories.view','categories.create','categories.edit','categories.delete',
    'media.view','media.create','media.edit','media.delete',
    'comments.view','comments.create','comments.edit','comments.delete',
    'pages.view','pages.create','pages.edit','pages.delete',
    'navigation.view','navigation.create','navigation.edit','navigation.delete',
    'theme.view','theme.create','theme.edit','theme.delete',
    'seo.view','seo.create','seo.edit','seo.delete',
    'analytics.view','analytics.create','analytics.edit','analytics.delete',
    'reports.view','reports.create','reports.edit','reports.delete',
    'invoices.view','invoices.create','invoices.edit','invoices.delete',
    'payments.view','payments.create','payments.edit','payments.delete',
    'wallet.view','wallet.create','wallet.edit','wallet.delete',
    'coupons.view','coupons.create','coupons.edit','coupons.delete',
    'referrals.view','referrals.create','referrals.edit','referrals.delete',
    'users.view','users.create','users.edit','users.delete',
    'roles.view','roles.create','roles.edit','roles.delete',
    'permissions.view','permissions.create','permissions.edit','permissions.delete',
    'system.view','system.create','system.edit','system.delete',
    'logs.view','logs.create','logs.edit','logs.delete',
    'backups.view','backups.create','backups.edit','backups.delete',
    'integrations.view','integrations.create','integrations.edit','integrations.delete',
    'email.view','email.create','email.edit','email.delete',
    'ai.view','ai.create','ai.edit','ai.delete',
    'support.view','support.create','support.edit','support.delete',
  ];

  const ADMIN_PERMS = ALL_PERMS.filter(p => !p.startsWith('system.') && !p.startsWith('backups.'));

  const TUTOR_PERMS = [
    'dashboard.view','lessons.view','lessons.create','lessons.edit',
    'bookings.view','bookings.create','bookings.edit','students.view',
    'blog.view','articles.view','pages.view','analytics.view',
    'support.view','support.create',
  ];

  const STUDENT_PERMS = [
    'dashboard.view','lessons.view','bookings.view','bookings.create',
    'blog.view','articles.view','pages.view','wallet.view','wallet.create',
    'support.view','support.create',
  ];

  const rolesData = [
    { name: 'super-admin', description: 'Full system access with all permissions', permissions: ALL_PERMS, isSystem: true },
    { name: 'admin', description: 'Administrative access to most features', permissions: ADMIN_PERMS, isSystem: true },
    { name: 'tutor', description: 'Tutor access for managing lessons and students', permissions: TUTOR_PERMS, isSystem: true },
    { name: 'student', description: 'Student access for learning and personal management', permissions: STUDENT_PERMS, isSystem: true },
  ];

  for (const rd of rolesData) {
    await prisma.role.upsert({
      where: { name: rd.name },
      update: { description: rd.description, permissions: JSON.stringify(rd.permissions), isSystem: rd.isSystem },
      create: { name: rd.name, description: rd.description, permissions: JSON.stringify(rd.permissions), isSystem: rd.isSystem },
    });
  }

  console.log(`   ✅ ${rolesData.length} roles seeded`);
}

async function seedMenuItems() {
  console.log('📋 Seeding menu items...');

  const mainMenuItems = [
    { title: 'Home', url: '/', icon: 'Home', sortOrder: 1 },
    { title: 'Tutors', url: '/tutors', icon: 'GraduationCap', sortOrder: 2 },
    { title: 'Find Tutor', url: '/find-tutor', icon: 'Search', sortOrder: 3 },
    { title: 'Categories', url: '/categories', icon: 'LayoutGrid', sortOrder: 4 },
    { title: 'Blog', url: '/blog', icon: 'BookOpen', sortOrder: 5 },
    { title: 'Pricing', url: '/pricing', icon: 'CreditCard', sortOrder: 6 },
    { title: 'About', url: '/about', icon: 'Info', sortOrder: 7 },
    { title: 'Contact', url: '/contact', icon: 'Mail', sortOrder: 8 },
    { title: 'Help', url: '/help', icon: 'HelpCircle', sortOrder: 9 },
    { title: 'FAQ', url: '/faq', icon: 'CircleHelp', sortOrder: 10 },
    { title: 'Become a Tutor', url: '/become-a-tutor', icon: 'Award', sortOrder: 11 },
    { title: 'Organizations', url: '/organizations', icon: 'Building2', sortOrder: 12 },
    { title: 'Careers', url: '/careers', icon: 'Briefcase', sortOrder: 13 },
    { title: 'Privacy', url: '/privacy', icon: 'Shield', sortOrder: 14 },
    { title: 'Terms', url: '/terms', icon: 'FileText', sortOrder: 15 },
  ];

  const dashboardMenuItems = [
    { title: 'Dashboard', url: '/dashboard', icon: 'LayoutDashboard', sortOrder: 1, roles: [] },
    { title: 'Profile', url: '/dashboard/profile', icon: 'User', sortOrder: 2, roles: [] },
    { title: 'Settings', url: '/dashboard/settings', icon: 'Settings', sortOrder: 3, roles: [] },
    { title: 'Security', url: '/dashboard/security', icon: 'ShieldCheck', sortOrder: 4, roles: [] },
    { title: 'Notifications', url: '/dashboard/notifications', icon: 'Bell', sortOrder: 5, roles: [] },
    { title: 'Calendar', url: '/dashboard/calendar', icon: 'Calendar', sortOrder: 6, roles: [] },
    { title: 'Messages', url: '/dashboard/messages', icon: 'MessageSquare', sortOrder: 7, roles: [] },
    { title: 'Lessons', url: '/dashboard/lessons', icon: 'BookOpen', sortOrder: 8, roles: [] },
    { title: 'Bookings', url: '/dashboard/bookings', icon: 'CalendarCheck', sortOrder: 9, roles: [] },
    { title: 'Wallet', url: '/dashboard/wallet', icon: 'Wallet', sortOrder: 10, roles: [] },
    { title: 'Blog', url: '/dashboard/blog', icon: 'PenTool', sortOrder: 11, roles: ['admin'] },
    { title: 'Analytics', url: '/dashboard/analytics', icon: 'BarChart3', sortOrder: 12, roles: ['admin'] },
    { title: 'Users', url: '/dashboard/users', icon: 'Users', sortOrder: 13, roles: ['admin', 'super-admin'] },
    { title: 'Roles', url: '/dashboard/roles', icon: 'UserCog', sortOrder: 14, roles: ['admin', 'super-admin'] },
    { title: 'System', url: '/dashboard/system', icon: 'Server', sortOrder: 15, roles: ['super-admin'] },
  ];

  // Seed main menu
  for (const item of mainMenuItems) {
    const existing = await prisma.menuItem.findFirst({ where: { title: item.title, menuLocation: 'main' } });
    if (!existing) {
      await prisma.menuItem.create({
        data: {
          title: item.title, url: item.url, icon: item.icon,
          menuLocation: 'main', sortOrder: item.sortOrder,
          isVisible: true, isOpenInNew: false, roles: '[]', status: 'PUBLISHED',
        },
      });
    }
  }

  // Seed dashboard menu
  for (const item of dashboardMenuItems) {
    const existing = await prisma.menuItem.findFirst({ where: { title: item.title, menuLocation: 'dashboard' } });
    if (!existing) {
      const roles = (item.roles || []) as string[];
      await prisma.menuItem.create({
        data: {
          title: item.title, url: item.url, icon: item.icon,
          menuLocation: 'dashboard', sortOrder: item.sortOrder,
          isVisible: true, isOpenInNew: false,
          roles: JSON.stringify(roles), status: 'PUBLISHED',
        },
      });
    }
  }

  console.log(`   ✅ ${mainMenuItems.length + dashboardMenuItems.length} menu items seeded`);
}

async function seedCmsPages() {
  console.log('📄 Seeding CMS pages...');

  const pages = [
    {
      slug: 'help-center',
      title: 'Help Center',
      content: `<h1>Help Center</h1>
<h2>Getting Started</h2>
<p>Welcome to ZabanYar's Help Center. Here you will find answers to the most common questions about our platform, from creating an account and booking your first lesson to managing payments and using advanced features.</p>
<h2>Frequently Asked Topics</h2>
<h3>Account & Profile</h3>
<p>To get started, create a free account using your email address or social login. Complete your profile by adding your learning goals, preferred schedule, and language interests. A complete profile helps us match you with the most suitable tutors.</p>
<h3>Booking Lessons</h3>
<p>Browse our tutor directory, filter by language, price, and availability, then select a tutor that fits your needs. Choose a convenient time slot from their calendar, confirm your booking, and you will receive a confirmation email with the lesson details and meeting link.</p>
<h3>Payments & Wallet</h3>
<p>We support multiple payment methods including credit cards, PayPal, and bank transfers. You can add funds to your in-platform wallet for faster checkout. All transactions are encrypted and secure. Refunds are available for cancellations made at least 24 hours before the scheduled lesson.</p>
<h3>Technical Support</h3>
<p>If you experience any technical issues, try clearing your browser cache, updating your browser, or using a different browser. If the problem persists, contact our support team through the in-app chat or email us at support@zabanyar.com. We typically respond within 2 hours during business hours.</p>
<h2>Contact Us</h2>
<p>Our support team is available 7 days a week. Reach out through the platform chat, email, or phone for assistance with any questions or concerns.</p>`,
      metaTitle: 'Help Center - ZabanYar',
      metaDescription: 'Find answers to common questions about ZabanYar platform, booking lessons, payments, and account management.',
    },
    {
      slug: 'community-guidelines',
      title: 'Community Guidelines',
      content: `<h1>Community Guidelines</h1>
<p>ZabanYar is a global community of language learners and educators. These guidelines help us maintain a safe, respectful, and productive environment for everyone.</p>
<h2>Respect and Professionalism</h2>
<p>Treat all community members with respect and courtesy. Discrimination, harassment, hate speech, or bullying of any kind will not be tolerated. Maintain professional conduct in all interactions, whether in lessons, messages, or public forums.</p>
<h2>Lesson Conduct</h2>
<p>Attend your scheduled lessons on time. If you need to cancel or reschedule, provide at least 24 hours notice. Be prepared for your lessons by completing any assigned homework or materials. Provide constructive feedback to your tutor to help improve the learning experience.</p>
<h2>Communication Standards</h2>
<p>Use appropriate language in all communications. Do not share personal contact information outside the platform until both parties agree. Report any suspicious or inappropriate behavior to our support team immediately.</p>
<h2>Academic Integrity</h2>
<p>Do not share test questions, exam materials, or copyrighted content without permission. Tutors should provide original instruction and not plagiarize materials. Reviews should be honest and based on genuine experiences.</p>
<h2>Privacy and Security</h2>
<p>Protect your account credentials and do not share your login information. Respect the privacy of other users by not sharing their personal information. Report any security vulnerabilities to our technical team.</p>
<h2>Enforcement</h2>
<p>Violations of these guidelines may result in warnings, temporary account suspension, or permanent account termination depending on the severity of the violation. We review all reports carefully and take appropriate action.</p>`,
      metaTitle: 'Community Guidelines - ZabanYar',
      metaDescription: 'Read ZabanYar community guidelines to understand our standards for respectful, professional, and productive interactions.',
    },
  ];

  for (const page of pages) {
    await prisma.cmsPage.upsert({
      where: { slug: page.slug },
      update: { title: page.title, content: page.content, status: 'PUBLISHED', metaTitle: page.metaTitle, metaDescription: page.metaDescription },
      create: { title: page.title, slug: page.slug, content: page.content, status: 'PUBLISHED', metaTitle: page.metaTitle, metaDescription: page.metaDescription },
    });
  }

  console.log(`   ✅ ${pages.length} CMS pages seeded`);
}

async function seedStudentProfiles() {
  console.log('🎓 Seeding student profiles...');
  const students = await prisma.user.findMany({ where: { role: { in: ['STUDENT', 'VISITOR'] } }, select: { id: true } });
  const proficiencyLevels = ['BEGINNER', 'ELEMENTARY', 'INTERMEDIATE', 'UPPER_INTERMEDIATE', 'ADVANCED'];
  const targetLanguages = LANGUAGES.map(l => l.code);
  const goals = ['مکالمه روزمره', 'آمادگی آیلتس', 'مهاجرت', 'تجارت', 'سفر', 'تحصیل'];
  let created = 0;
  for (const u of students) {
    const exists = await prisma.studentProfile.findUnique({ where: { userId: u.id } });
    if (exists) continue;
    await prisma.studentProfile.create({
      data: {
        userId: u.id,
        targetLanguage: targetLanguages[Math.floor(Math.random() * targetLanguages.length)],
        proficiencyLevel: proficiencyLevels[Math.floor(Math.random() * proficiencyLevels.length)],
        learningGoals: goals[Math.floor(Math.random() * goals.length)],
        preferredStyle: ['تعاملی', 'ساختارمند', 'غوطه‌ور'][Math.floor(Math.random()*3)],
        weeklyBudget: [50, 100, 200, 300][Math.floor(Math.random()*4)],
        xp: Math.floor(Math.random() * 5000),
        level: Math.floor(Math.random() * 10) + 1,
        streak: Math.floor(Math.random() * 30),
        longestStreak: Math.floor(Math.random() * 60) + 5,
        totalStudyTime: Math.floor(Math.random() * 10000),
        lessonsCompleted: Math.floor(Math.random() * 100),
      },
    });
    created++;
  }
  console.log(`   ✅ ${created} student profiles seeded`);
}

async function seedWallets() {
  console.log('💰 Seeding wallets...');
  const users = await prisma.user.findMany({ select: { id: true } });
  let created = 0;
  for (const u of users) {
    const exists = await prisma.wallet.findUnique({ where: { userId: u.id } });
    if (exists) continue;
    await prisma.wallet.create({
      data: {
        userId: u.id,
        balance: Math.floor(Math.random() * 50000) / 100, // 0-500 USD
        currency: 'USD',
      },
    });
    created++;
  }
  console.log(`   ✅ ${created} wallets seeded`);
}

async function seedCoupons() {
  console.log('🎟️  Seeding coupons...');
  const coupons = [
    { code: 'WELCOME20', type: 'PERCENT', value: 20, minAmount: 20, maxUses: 1000, description: '20% off first lesson' },
    { code: 'SAVE10', type: 'FIXED', value: 10, minAmount: 30, maxUses: 500, description: '$10 off orders over $30' },
    { code: 'STUDENT15', type: 'PERCENT', value: 15, minAmount: 0, maxUses: 200, description: 'Student discount 15%' },
    { code: 'NEWYEAR50', type: 'PERCENT', value: 50, minAmount: 50, maxUses: 100, description: 'New Year 50% off' },
    { code: 'FREETRIAL', type: 'FIXED', value: 15, minAmount: 15, maxUses: 1000, description: 'Free trial lesson' },
    { code: 'SUMMER25', type: 'PERCENT', value: 25, minAmount: 25, maxUses: 300, description: 'Summer sale 25%' },
    { code: 'REFER10', type: 'FIXED', value: 10, minAmount: 20, maxUses: 1000, description: 'Referral reward' },
    { code: 'VIP30', type: 'PERCENT', value: 30, minAmount: 100, maxUses: 50, description: 'VIP 30% off' },
    { code: 'FLASH5', type: 'FIXED', value: 5, minAmount: 10, maxUses: 2000, description: '$5 flash discount' },
    { code: 'BUNDLE40', type: 'PERCENT', value: 40, minAmount: 80, maxUses: 100, description: 'Bundle 40% off' },
  ];
  let created = 0;
  for (const c of coupons) {
    const exists = await prisma.coupon.findUnique({ where: { code: c.code } });
    if (exists) continue;
    await prisma.coupon.create({
      data: {
        code: c.code,
        type: c.type,
        value: c.value,
        minAmount: c.minAmount,
        maxUses: c.maxUses,
        usedCount: Math.floor(Math.random() * Math.min(20, c.maxUses || 20)),
        validFrom: new Date(Date.now() - 30*24*60*60*1000),
        validUntil: new Date(Date.now() + 90*24*60*60*1000),
        isActive: true,
      },
    });
    created++;
  }
  console.log(`   ✅ ${created} coupons seeded`);
}

async function seedUserRoleAssignments() {
  console.log('👤 Seeding user role assignments...');
  const roles = await prisma.role.findMany({ select: { id: true, name: true } });
  const roleMap = new Map(roles.map(r => [r.name, r.id]));
  const users = await prisma.user.findMany({ select: { id: true, role: true } });
  let created = 0;
  for (const u of users) {
    const roleName = u.role === 'ADMIN' ? 'super-admin' : u.role === 'TUTOR' ? 'tutor' : 'student';
    const roleId = roleMap.get(roleName);
    if (!roleId) continue;
    const exists = await prisma.userRoleAssignment.findUnique({ where: { userId_roleId: { userId: u.id, roleId } } });
    if (exists) continue;
    await prisma.userRoleAssignment.create({
      data: { userId: u.id, roleId, assignedBy: null },
    });
    created++;
  }
  console.log(`   ✅ ${created} role assignments seeded`);
}

async function seedUserAchievements() {
  console.log('🏅 Seeding user achievements...');
  const achievements = await prisma.achievement.findMany({ select: { id: true } });
  const users = await prisma.user.findMany({ select: { id: true }, take: 30 });
  let created = 0;
  for (const u of users) {
    // Give each user 1-3 random achievements
    const shuffled = [...achievements].sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random()*3)+1);
    for (const a of shuffled) {
      const exists = await prisma.userAchievement.findUnique({ where: { userId_achievementId: { userId: u.id, achievementId: a.id } } });
      if (exists) continue;
      await prisma.userAchievement.create({ data: { userId: u.id, achievementId: a.id } });
      created++;
    }
  }
  console.log(`   ✅ ${created} user achievements seeded`);
}

async function seedLessons() {
  console.log('📅 Seeding lessons...');
  const tutors = await prisma.tutorProfile.findMany({ select: { id: true, hourlyRate: true, userId: true } });
  const students = await prisma.user.findMany({ where: { role: { in: ['STUDENT', 'VISITOR'] } }, select: { id: true } });
  if (tutors.length === 0 || students.length === 0) return;
  let created = 0;
  const statuses: Array<'SCHEDULED'|'COMPLETED'|'CANCELLED'> = ['SCHEDULED','COMPLETED','CANCELLED'];
  for (const tutor of tutors) {
    // Each tutor gets 5-8 lessons across subjects
    const lessonCount = 5 + Math.floor(Math.random()*4);
    for (let i=0;i<lessonCount;i++) {
      const student = students[Math.floor(Math.random()*students.length)];
      // Don't create lesson with tutor's own user
      if (student.id === tutor.userId) continue;
      const status = statuses[Math.floor(Math.random()*statuses.length)];
      const daysOffset = status === 'SCHEDULED' ? Math.floor(Math.random()*14)+1 : -Math.floor(Math.random()*30)-1;
      const startTime = new Date(); startTime.setDate(startTime.getDate()+daysOffset); startTime.setHours(10+Math.floor(Math.random()*8), [0,30][Math.floor(Math.random()*2)],0,0);
      const duration = [30,45,60,90][Math.floor(Math.random()*4)];
      const endTime = new Date(startTime.getTime()+duration*60*1000);
      const price = Math.round((tutor.hourlyRate * duration / 60) * 100)/100;
      try {
        await prisma.lesson.create({
          data: {
            tutorId: tutor.id,
            studentId: student.id,
            status,
            startTime,
            endTime,
            duration,
            price,
            currency: 'USD',
            topic: ['مکالمه روزمره','گرامر','تلفظ','بیزینس','آمادگی آزمون'][Math.floor(Math.random()*5)],
            studentRating: status==='COMPLETED' ? Math.round((3.5+Math.random()*1.5)*10)/10 : null,
          },
        });
        created++;
      } catch {}
    }
  }
  console.log(`   ✅ ${created} lessons seeded`);
}

async function seedEnrollmentsAndSubscriptions() {
  console.log('📚 Seeding enrollments & subscriptions...');
  const tutors = await prisma.tutorProfile.findMany({ select: { id: true } });
  const students = await prisma.user.findMany({ where: { role: { in: ['STUDENT','VISITOR'] } }, select: { id: true } });
  let eCreated=0, sCreated=0;
  for (let i=0;i< Math.min(30, students.length); i++) {
    const student = students[i];
    const tutor = tutors[i % tutors.length];
    try {
      await prisma.enrollment.create({
        data: {
          studentId: student.id,
          tutorId: tutor.id,
          status: ['ACTIVE','PAUSED','COMPLETED'][Math.floor(Math.random()*3)] as any,
          plan: ['BASIC','PRO','ORG'][Math.floor(Math.random()*3)] as any,
          totalLessons: [4,12,24][Math.floor(Math.random()*3)],
          completedLessons: Math.floor(Math.random()*4),
          isActive: true,
        },
      });
      eCreated++;
    } catch {}
    try {
      await prisma.subscription.create({
        data: {
          tutorId: tutor.id,
          studentId: student.id,
          planName: ['Basic','Pro','Org'][Math.floor(Math.random()*3)],
          lessonsCount: [4,12,24][Math.floor(Math.random()*3)],
          lessonsUsed: Math.floor(Math.random()*4),
          pricePerLesson: 10+Math.floor(Math.random()*20),
          totalPrice: 40+Math.floor(Math.random()*200),
          currency: 'USD',
          status: 'ACTIVE',
        },
      });
      sCreated++;
    } catch {}
  }
  console.log(`   ✅ ${eCreated} enrollments, ${sCreated} subscriptions seeded`);
}

async function seedTransactions() {
  console.log('💳 Seeding transactions...');
  const users = await prisma.user.findMany({ select: { id: true } });
  const wallets = await prisma.wallet.findMany({ select: { id: true, userId: true } });
  const walletMap = new Map(wallets.map(w=>[w.userId,w.id]));
  let created=0;
  for (const u of users.slice(0,20)) {
    for (let i=0;i<3;i++) {
      const types = ['lesson_payment','wallet_topup','refund','coupon_discount'];
      const statuses = ['COMPLETED','PENDING','FAILED'];
      await prisma.transaction.create({
        data: {
          userId: u.id,
          walletId: walletMap.get(u.id) || null,
          type: types[Math.floor(Math.random()*types.length)],
          amount: Math.round((10+Math.random()*100)*100)/100,
          currency: 'USD',
          status: statuses[Math.floor(Math.random()*statuses.length)],
          provider: ['zarinpal','stripe','manual'][Math.floor(Math.random()*3)],
          description: ['Lesson payment','Wallet top-up','Refund for cancelled lesson'][Math.floor(Math.random()*3)],
        },
      });
      created++;
    }
  }
  console.log(`   ✅ ${created} transactions seeded`);
}

async function seedFavorites() {
  console.log('❤️  Seeding favorites...');
  const students = await prisma.user.findMany({ where: { role: { in: ['STUDENT','VISITOR'] } }, select: { id: true } });
  const tutors = await prisma.tutorProfile.findMany({ select: { id: true } });
  let created=0;
  for (const s of students.slice(0,20)) {
    const shuffled = [...tutors].sort(()=>0.5-Math.random()).slice(0,Math.floor(Math.random()*3)+1);
    for (const t of shuffled) {
      try {
        await prisma.favorite.create({ data: { userId: s.id, tutorId: t.id } });
        created++;
      } catch {}
    }
  }
  console.log(`   ✅ ${created} favorites seeded`);
}

async function seedReferralCodes() {
  console.log('🔗 Seeding referral codes...');
  const users = await prisma.user.findMany({ select: { id: true }, take: 20 });
  let cCreated=0, uCreated=0;
  for (const u of users) {
    try {
      const code = await prisma.referralCode.create({
        data: {
          userId: u.id,
          code: `REF${u.id.slice(0,6).toUpperCase()}${Math.floor(100+Math.random()*900)}`,
          totalReferrals: Math.floor(Math.random()*5),
          totalEarnings: Math.round(Math.random()*50*100)/100,
        },
      });
      cCreated++;
      // Create 1-2 uses per code
      const otherUsers = users.filter(x=>x.id!==u.id).slice(0,2);
      for (const ou of otherUsers) {
        if (Math.random()>0.5) {
          try {
            await prisma.referralUse.create({
              data: {
                referralCodeId: code.id,
                referredUserId: ou.id,
                rewardAmount: Math.round(Math.random()*10*100)/100,
                claimedAt: Math.random()>0.5 ? new Date() : null,
              },
            });
            uCreated++;
          } catch {}
        }
      }
    } catch {}
  }
  console.log(`   ✅ ${cCreated} referral codes, ${uCreated} uses seeded`);
}

async function seedNotifications() {
  console.log('🔔 Seeding notifications...');
  const users = await prisma.user.findMany({ select: { id: true }, take: 20 });
  const types = ['lesson_reminder','payment_received','new_message','achievement_unlocked','system'];
  let created=0;
  for (const u of users) {
    for (let i=0;i<3;i++) {
      await prisma.notification.create({
        data: {
          userId: u.id,
          type: types[Math.floor(Math.random()*types.length)],
          title: ['یادآوری کلاس','پرداخت دریافت شد','پیام جدید','دستاورد جدید','به‌روزرسانی سیستم'][Math.floor(Math.random()*5)],
          message: 'این یک اعلان تستی برای نمایش قابلیت‌های سیستم است.',
          isRead: Math.random()>0.5,
          sentVia: 'in_app',
        },
      });
      created++;
    }
  }
  console.log(`   ✅ ${created} notifications seeded`);
}

async function seedSupportTickets() {
  console.log('🎫 Seeding support tickets...');
  const users = await prisma.user.findMany({ select: { id: true }, take: 15 });
  let created=0;
  for (const u of users) {
    for (let i=0;i<1+Math.floor(Math.random()*2);i++) {
      await prisma.supportTicket.create({
        data: {
          userId: u.id,
          subject: ['مشکل در پرداخت','کلاس لغو شد','سوال درباره معلم','درخواست بازگشت وجه'][Math.floor(Math.random()*4)],
          description: 'توضیحات تستی برای تیکت پشتیبانی. این محتوا برای پر کردن دیتابیس با داده‌های واقعی است.',
          status: ['OPEN','IN_PROGRESS','CLOSED'][Math.floor(Math.random()*3)],
          priority: ['low','medium','high'][Math.floor(Math.random()*3)],
          category: ['payment','lesson','technical','other'][Math.floor(Math.random()*4)],
        },
      });
      created++;
    }
  }
  console.log(`   ✅ ${created} support tickets seeded`);
}

async function seedConversationsAndMessages() {
  console.log('💬 Seeding conversations & messages...');
  const users = await prisma.user.findMany({ select: { id: true }, take: 10 });
  let cCreated=0, mCreated=0;
  for (let i=0;i<users.length-1;i++) {
    for (let j=i+1;j<Math.min(i+3, users.length);j++) {
      const p1 = users[i].id, p2 = users[j].id;
      // Ensure sorted to respect unique constraint if code expects sorted; store as given but avoid duplicate
      const sorted = [p1,p2].sort();
      try {
        const conv = await prisma.conversation.create({
          data: { participant1: sorted[0], participant2: sorted[1], lastMessageAt: new Date() },
        });
        cCreated++;
        // 2-4 messages per conversation
        for (let k=0;k<2+Math.floor(Math.random()*3);k++) {
          const sender = k%2===0 ? sorted[0] : sorted[1];
          const receiver = k%2===0 ? sorted[1] : sorted[0];
          await prisma.message.create({
            data: {
              conversationId: conv.id,
              senderId: sender,
              receiverId: receiver,
              content: ['سلام، وقت کلاس بعدی کی هست؟','می‌تونیم ساعت ۱۸ جلسه داشته باشیم؟','ممنون از راهنمایی‌تون!','فایل تمرین رو فرستادم'][k%4],
              isRead: Math.random()>0.3,
            },
          });
          mCreated++;
        }
      } catch {}
    }
  }
  console.log(`   ✅ ${cCreated} conversations, ${mCreated} messages seeded`);
}

async function seedSiteSettings() {
  console.log('⚙️  Seeding site settings...');
  const settings = [
    { key: 'site.name', value: 'زبان‌یار', type: 'string', group: 'general' },
    { key: 'site.tagline', value: 'یادگیری زبان با بهترین معلمان', type: 'string', group: 'general' },
    { key: 'site.theme', value: JSON.stringify({ primaryHue: 172, primarySaturation: 0.18 }), type: 'json', group: 'theme' },
    { key: 'seo.title', value: 'زبان‌یار | ZabanYar', type: 'string', group: 'seo' },
    { key: 'seo.description', value: 'پلتفرم آموزش زبان آنلاین با بهترین معلمان', type: 'string', group: 'seo' },
    { key: 'payment.provider', value: 'zarinpal', type: 'string', group: 'payment' },
    { key: 'features.ai', value: 'true', type: 'boolean', group: 'features' },
    { key: 'features.referral', value: 'true', type: 'boolean', group: 'features' },
  ];
  let created=0;
  for (const s of settings) {
    await prisma.siteSetting.upsert({ where: { key: s.key }, update: { value: s.value }, create: s });
    created++;
  }
  console.log(`   ✅ ${created} site settings seeded`);
}

async function seedAuditLogs() {
  console.log('📜 Seeding audit logs...');
  const users = await prisma.user.findMany({ select: { id: true }, take: 10 });
  let created=0;
  for (let i=0;i<30;i++) {
    const u = users[Math.floor(Math.random()*users.length)];
    await prisma.auditLog.create({
      data: {
        userId: u.id,
        action: ['create','update','delete','login'][Math.floor(Math.random()*4)],
        resource: ['User','TutorProfile','Lesson','Transaction'][Math.floor(Math.random()*4)],
        resourceId: u.id,
        ipAddress: `192.168.1.${Math.floor(Math.random()*255)}`,
        userAgent: 'Mozilla/5.0',
        metadata: JSON.stringify({ detail: 'seeded log' }),
      },
    });
    created++;
  }
  console.log(`   ✅ ${created} audit logs seeded`);
}

async function seedBlogCommentsLikes() {
  console.log('💭 Seeding blog comments, likes & bookmarks...');
  const posts = await prisma.blogPost.findMany({ select: { id: true }, take: 20 });
  const users = await prisma.user.findMany({ select: { id: true }, take: 10 });
  let cCreated=0, lCreated=0, bCreated=0;
  for (const post of posts) {
    // 2-3 comments per post
    for (let i=0;i<2+Math.floor(Math.random()*2);i++) {
      const author = users[Math.floor(Math.random()*users.length)];
      // Fetch user for name/email
      const u = await prisma.user.findUnique({ where: { id: author.id }, select: { name: true, email: true, displayName: true } });
      await prisma.blogComment.create({
        data: {
          postId: post.id,
          authorId: author.id,
          authorName: u?.displayName || u?.name || 'کاربر',
          authorEmail: u?.email || `user${i}@test.com`,
          content: 'نظر بسیار مفید بود، ممنون از مقاله عالی‌تون! اطلاعات کاربردی و جامعی ارائه دادید.',
          status: ['APPROVED','PENDING'][Math.floor(Math.random()*2)],
        },
      });
      cCreated++;
    }
    // Likes/bookmarks
    for (const u of users.slice(0,3)) {
      if (Math.random()>0.5) {
        try { await prisma.articleLike.create({ data: { postId: post.id, userId: u.id } }); lCreated++; } catch {}
      }
      if (Math.random()>0.7) {
        try { await prisma.articleBookmark.create({ data: { postId: post.id, userId: u.id } }); bCreated++; } catch {}
      }
    }
    // Update counts
    await prisma.blogPost.update({ where: { id: post.id }, data: { commentCount: 2, likeCount: 1 } });
  }
  console.log(`   ✅ ${cCreated} comments, ${lCreated} likes, ${bCreated} bookmarks seeded`);
}

// ──────────────────────────────────────────────────────────
// Main
// ──────────────────────────────────────────────────────────

async function main() {
  console.log('🌱 Seeding ZabanYar database...\n');

  const languages = await seedLanguages();
  await seedCategories();
  await seedUsers();
  const languageMap = new Map(languages.map((l) => [l.code, l.id]));
  await seedTutors(languageMap);
  await seedReviews();
  await seedAchievements();

  // New seed functions
  await seedBlogCategories();
  await seedBlogTags();
  await seedBlogPosts();
  await seedRoles();
  await seedMenuItems();
  await seedCmsPages();

  // ─── Extended: fill every subject/table ──────────────────
  await seedStudentProfiles();
  await seedWallets();
  await seedCoupons();
  await seedUserRoleAssignments();
  await seedUserAchievements();
  await seedLessons();
  await seedEnrollmentsAndSubscriptions();
  await seedTransactions();
  await seedFavorites();
  await seedReferralCodes();
  await seedNotifications();
  await seedSupportTickets();
  await seedConversationsAndMessages();
  await seedSiteSettings();
  await seedAuditLogs();
  await seedBlogCommentsLikes();

  // ─── Summary ─────────────────────────────────────────
  const [
    totalUsers, totalTutors, totalReviews, totalCategories, totalAchievements, totalBlogPosts, totalBlogCategories, totalBlogTags, totalRoles, totalMenuItems, totalCmsPages,
    totalStudentProfiles, totalWallets, totalCoupons, totalLessons, totalEnrollments, totalSubscriptions, totalTransactions, totalFavorites, totalReferralCodes, totalNotifications, totalSupportTickets, totalConversations, totalMessages, totalSiteSettings, totalAuditLogs, totalComments, totalLikes, totalBookmarks, totalUserAchievements
  ] = await Promise.all([
    prisma.user.count(),
    prisma.tutorProfile.count(),
    prisma.review.count(),
    prisma.category.count(),
    prisma.achievement.count(),
    prisma.blogPost.count(),
    prisma.blogCategory.count(),
    prisma.blogTag.count(),
    prisma.role.count(),
    prisma.menuItem.count(),
    prisma.cmsPage.count(),
    prisma.studentProfile.count(),
    prisma.wallet.count(),
    prisma.coupon.count(),
    prisma.lesson.count(),
    prisma.enrollment.count(),
    prisma.subscription.count(),
    prisma.transaction.count(),
    prisma.favorite.count(),
    prisma.referralCode.count(),
    prisma.notification.count(),
    prisma.supportTicket.count(),
    prisma.conversation.count(),
    prisma.message.count(),
    prisma.siteSetting.count(),
    prisma.auditLog.count(),
    prisma.blogComment.count(),
    prisma.articleLike.count(),
    prisma.articleBookmark.count(),
    prisma.userAchievement.count(),
  ]);

  console.log('\n══════════════════════════════════════════════');
  console.log('✅ ZabanYar Seed Completed Successfully!');
  console.log('══════════════════════════════════════════════');
  console.log(`   👥 Users:              ${totalUsers}`);
  console.log(`   👨‍🏫 Tutors:             ${totalTutors}`);
  console.log(`   🎓 StudentProfiles:    ${totalStudentProfiles}`);
  console.log(`   📚 Languages:          ${languages.length}`);
  console.log(`   📁 Categories:         ${totalCategories}`);
  console.log(`   ⭐ Reviews:            ${totalReviews}`);
  console.log(`   🏆 Achievements:       ${totalAchievements} (+ ${totalUserAchievements} unlocked)`);
  console.log(`   📂 Blog Categories:    ${totalBlogCategories}`);
  console.log(`   🏷️  Blog Tags:          ${totalBlogTags}`);
  console.log(`   📝 Blog Posts:         ${totalBlogPosts} (+ ${totalComments} comments, ${totalLikes} likes, ${totalBookmarks} bookmarks)`);
  console.log(`   🔐 Roles:              ${totalRoles}`);
  console.log(`   📋 Menu Items:         ${totalMenuItems}`);
  console.log(`   📄 CMS Pages:          ${totalCmsPages}`);
  console.log(`   💰 Wallets:            ${totalWallets}`);
  console.log(`   🎟️  Coupons:            ${totalCoupons}`);
  console.log(`   📅 Lessons:            ${totalLessons}`);
  console.log(`   📚 Enrollments:        ${totalEnrollments} / Subscriptions: ${totalSubscriptions}`);
  console.log(`   💳 Transactions:       ${totalTransactions}`);
  console.log(`   ❤️  Favorites:          ${totalFavorites}`);
  console.log(`   🔗 Referrals:          ${totalReferralCodes}`);
  console.log(`   🔔 Notifications:      ${totalNotifications}`);
  console.log(`   🎫 Support Tickets:    ${totalSupportTickets}`);
  console.log(`   💬 Conversations:      ${totalConversations} / Messages: ${totalMessages}`);
  console.log(`   ⚙️  Site Settings:      ${totalSiteSettings}`);
  console.log(`   📜 Audit Logs:         ${totalAuditLogs}`);
  console.log('══════════════════════════════════════════════\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });