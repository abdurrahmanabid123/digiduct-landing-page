import React, { useState } from 'react';
import { LandingConfig } from '../types/landing';
import { ChevronDown, HelpCircle, ArrowRight } from 'lucide-react';

interface FAQSectionProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const FAQSection: React.FC<FAQSectionProps> = ({ config, onScrollToOrder }) => {
  const [openId, setOpenId] = useState<string | null>(config.faqs[0]?.id || null);

  const toggleAccordion = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-t border-[#E5E7EB]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
            প্রশ্ন উত্তর
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-3">
            {config.faqSectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            আপনার মনে থাকা সম্ভাব্য যেকোনো প্রশ্নের সহজ সমাধান
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-3 mb-10">
          {config.faqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div
                key={faq.id}
                className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden transition-all shadow-2xs"
              >
                <button
                  onClick={() => toggleAccordion(faq.id)}
                  className="w-full p-4 sm:p-5 text-left font-bold text-sm sm:text-base text-[#111827] flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <HelpCircle className="w-5 h-5 text-[#6C2CF1] shrink-0" />
                    <span>{faq.question}</span>
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#6C2CF1]' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Section CTA */}
        <div className="text-center">
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all cursor-pointer"
          >
            <span>👉 কোনো প্রশ্ন নেই? এখনই অর্ডার করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
