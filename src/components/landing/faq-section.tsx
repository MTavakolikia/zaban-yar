'use client';

import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { useLocaleStore } from '@/stores';
import fa from '@/i18n/fa';
import en from '@/i18n/en';
import { useTranslation } from '@/i18n';

const spring = { type: 'spring' as const, stiffness: 260, damping: 22 };

export function FAQSection() {
  const { t } = useTranslation();
  const { locale: storeLocale } = useLocaleStore();
  const faqItems = storeLocale === 'fa' ? fa.faq.items : en.faq.items;

  return (
    <section id="faq-section" className="py-20 sm:py-28 lg:py-36">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={spring}
          className="text-center mb-16 sm:mb-20"
        >
          <Badge
            variant="secondary"
            className="mb-5 px-4 py-1.5 text-xs font-medium tracking-wide uppercase border-0 bg-primary/8 text-primary"
          >
            <HelpCircle className="h-3.5 w-3.5 me-1.5" />
            {t('faq', 'title')}
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t('faq', 'title')}
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
            {t('faq', 'subtitle')}
          </p>
        </motion.div>

        {/* Accordion */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={spring}
          className="max-w-3xl mx-auto"
        >
          <Accordion type="single" collapsible className="space-y-3">
            {faqItems.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="border-0 rounded-2xl glass shadow-soft px-1 transition-shadow duration-300 data-[state=open]:shadow-elevated data-[state=open]:border-primary/15 border"
              >
                <AccordionTrigger className="text-start text-sm sm:text-base font-medium hover:no-underline py-5 px-5 transition-colors duration-200 hover:text-primary [&>svg]:shrink-0">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-5 px-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}