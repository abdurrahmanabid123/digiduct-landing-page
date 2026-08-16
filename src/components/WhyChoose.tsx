import React from 'react';
import { LandingConfig } from '../types/landing';
import { DynamicIcon } from './DynamicIcon';
import { ArrowRight } from 'lucide-react';

interface WhyChooseProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const WhyChoose: React.FC<WhyChooseProps> = ({ config, onScrollToOrder }) => {
  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-t border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
            সুবিধাসমূহ
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-3">
            {config.whyChooseSectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            আমাদের ডিজিটাল রিসোর্স প্যাকেজের বিশেষত্ব ও আপনার লাভ
          </p>
        </div>

        {/* Benefits Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {config.benefits.map((item) => (
            <div
              key={item.id}
              className="bg-white p-6 rounded-2xl border border-[#E5E7EB] hover:border-[#6C2CF1]/40 shadow-xs hover:shadow-md transition-all group"
            >
              <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6C2CF1] flex items-center justify-center border border-purple-100 mb-4 group-hover:bg-[#6C2CF1] group-hover:text-white transition-colors">
                <DynamicIcon name={item.iconName} className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#111827] mb-2 group-hover:text-[#6C2CF1] transition-colors">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Section CTA */}
        <div className="text-center">
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all cursor-pointer"
          >
            <span>👉 অফারটি গ্রহণ করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
