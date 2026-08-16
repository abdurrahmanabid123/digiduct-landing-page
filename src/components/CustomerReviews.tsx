import React from 'react';
import { LandingConfig } from '../types/landing';
import { Star, ShieldCheck, Quote, ArrowRight } from 'lucide-react';

interface CustomerReviewsProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const CustomerReviews: React.FC<CustomerReviewsProps> = ({ config, onScrollToOrder }) => {
  return (
    <section className="py-12 sm:py-16 bg-white border-t border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
            গ্রাহক পর্যালোচনা
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-3">
            {config.reviewsSectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            আমাদের ক্রিয়েটর রিসোর্স প্যাকেজ ব্যবহার করে গ্রাহকদের মতামত
          </p>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {config.reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-slate-50/70 p-6 rounded-2xl border border-[#E5E7EB] shadow-xs flex flex-col justify-between hover:border-purple-200 transition-colors"
            >
              <div>
                {/* Header with stars & date */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-200 text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-slate-400">{rev.date}</span>
                </div>

                {/* Review text */}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic mb-6">
                  "{rev.comment}"
                </p>
              </div>

              {/* User Info */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-200/60">
                <img
                  src={rev.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt={rev.name}
                  className="w-10 h-10 rounded-full object-cover border border-purple-200"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs sm:text-sm text-[#111827] truncate">
                      {rev.name}
                    </span>
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" title="ভেরিফাইড ক্রেতা" />
                  </div>
                  <span className="text-[11px] text-slate-500 block truncate">
                    {rev.role}
                  </span>
                </div>
              </div>

            </div>
          ))}
        </div>

        {/* Section CTA */}
        <div className="text-center">
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all cursor-pointer"
          >
            <span>👉 এখনই মেগা রিসোর্স প্যাকটি অর্ডার করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
