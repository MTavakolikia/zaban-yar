import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | ZabanYar',
  description: 'ZabanYar privacy policy. Learn how we protect your data and privacy.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="section-padding">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2 animate-slide-up">Privacy Policy</h1>
        <p className="text-muted-foreground mb-10 animate-fade-in">Last updated: July 2025</p>
        <div className="prose-zy space-y-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <section><h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2><p className="text-muted-foreground leading-7 mb-4">We collect information you provide directly, including your name, email address, phone number, and language learning preferences when you create an account, book lessons, or use our services. This information is necessary to provide you with a personalized learning experience.</p><p className="text-muted-foreground leading-7">We also collect usage data automatically, including pages visited, features used, session duration, device information, browser type, and IP address. This data helps us improve our platform and provide better recommendations.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">2. How We Use Your Information</h2><p className="text-muted-foreground leading-7 mb-4">We use your information to provide and improve our language tutoring services, match you with suitable tutors, process payments securely, communicate important updates about your account, and provide customer support. We also use anonymized data for analytics to improve the overall user experience.</p><p className="text-muted-foreground leading-7">We may use your email address to send you newsletters, promotional content, and learning tips, but only with your explicit consent. You can opt out of marketing communications at any time through your account settings.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">3. Data Protection</h2><p className="text-muted-foreground leading-7 mb-4">We implement industry-standard security measures to protect your personal information, including end-to-end encryption, access controls, regular security audits, and secure data centers. Your data is encrypted both in transit and at rest.</p><p className="text-muted-foreground leading-7">Access to your personal data is strictly limited to authorized personnel who need it to perform their duties. All team members undergo data protection training and are bound by confidentiality agreements.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">4. Data Sharing</h2><p className="text-muted-foreground leading-7">We do not sell your personal information to third parties. We may share your data with tutors you book with (name and profile information), payment processors (for transaction processing), and analytics providers (in anonymized form only). We may also share data when required by law.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">5. Your Rights</h2><p className="text-muted-foreground leading-7 mb-4">You have the right to access, correct, delete, or export your personal data at any time through your account dashboard. You can manage your privacy settings, notification preferences, and data sharing options directly from your profile settings.</p><p className="text-muted-foreground leading-7">If you wish to exercise any of these rights or have questions about our data practices, please contact our privacy team at privacy@zabanyar.com. We will respond to all requests within 30 days.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">6. Cookies</h2><p className="text-muted-foreground leading-7">We use essential cookies to maintain your session, remember your preferences, and ensure security. Analytics cookies help us understand how you use our platform so we can improve it. You can manage your cookie preferences through your browser settings or our cookie consent banner.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">7. Third-Party Services</h2><p className="text-muted-foreground leading-7">Our platform may integrate with third-party services such as video conferencing tools, payment processors, and analytics providers. Each of these services has their own privacy policies, and we encourage you to review them. We only share the minimum data necessary for these services to function.</p></section>
          <section><h2 className="text-2xl font-bold mb-4">8. Contact</h2><p className="text-muted-foreground leading-7">For any privacy-related questions or concerns, contact us at privacy@zabanyar.com or through our contact page. We are committed to protecting your privacy and will address all concerns promptly and transparently.</p></section>
        </div>
      </div>
    </div>
  );
}