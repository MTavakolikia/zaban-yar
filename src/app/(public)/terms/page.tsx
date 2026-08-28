import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Service | ZabanYar',
  description: 'ZabanYar terms of service. Read our terms and conditions for using the platform.',
};

export default function TermsOfServicePage() {
  return (
    <div className="section-padding">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2 animate-slide-up">Terms of Service</h1>
        <p className="text-muted-foreground mb-10 animate-fade-in">Last updated: July 2025</p>
        <div className="prose-zy space-y-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <section><h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2><p className="text-muted-foreground leading-7 mb-4">By accessing or using ZabanYar, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform. These terms apply to all users, including students, tutors, and visitors.</p><p className="text-muted-foreground leading-7">We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting. Your continued use of the platform after changes constitutes acceptance of the modified terms.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">2. User Accounts</h2><p className="text-muted-foreground leading-7 mb-4">To access certain features, you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You must provide accurate and complete information during registration.</p><p className="text-muted-foreground leading-7">You must be at least 16 years old to create an account. If you are under 18, you may only use the platform with the consent of a parent or legal guardian who agrees to be bound by these terms.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">3. Tutoring Services</h2><p className="text-muted-foreground leading-7 mb-4">ZabanYar connects students with language tutors. We act as an intermediary platform and do not directly provide tutoring services. Tutors are independent contractors and are solely responsible for the quality of their instruction.</p><p className="text-muted-foreground leading-7">All lesson bookings are subject to availability and confirmation. Prices are set by individual tutors and may vary. We facilitate payments but are not a party to the tutoring agreement between students and tutors.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">4. Payments and Refunds</h2><p className="text-muted-foreground leading-7 mb-4">Payments are processed securely through our payment partners. All prices are displayed in the selected currency and include applicable taxes where required. We offer a satisfaction guarantee — if you are unsatisfied with a lesson, you may request a refund within 24 hours.</p><p className="text-muted-foreground leading-7">Refunds are processed within 5-10 business days and returned to the original payment method. Coupon codes and promotional credits are subject to their specific terms and conditions.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">5. Acceptable Use</h2><p className="text-muted-foreground leading-7 mb-4">You agree not to use the platform for any unlawful purpose, to harass or abuse other users, to share inappropriate content, to attempt to gain unauthorized access to our systems, or to interfere with the proper functioning of the platform. Violation of these rules may result in account suspension or termination.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">6. Intellectual Property</h2><p className="text-muted-foreground leading-7">All content on ZabanYar, including text, graphics, logos, and software, is the property of ZabanYar or its licensors. Users retain ownership of content they create (tutor profiles, lesson materials, reviews). By posting content, you grant us a license to display and distribute it on the platform.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">7. Limitation of Liability</h2><p className="text-muted-foreground leading-7 mb-4">ZabanYar provides the platform "as is" without warranties of any kind. We are not liable for the quality of tutoring services, actions of users, or any indirect, incidental, or consequential damages arising from your use of the platform.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">8. Contact</h2><p className="text-muted-foreground leading-7">For questions about these terms, contact us at legal@zabanyar.com or through our contact page.</p></section>
        </div>
      </div>
    </div>
  );
}