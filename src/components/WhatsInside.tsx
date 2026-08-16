import React, { useState } from 'react';
import { LandingConfig, InsideCategory } from '../types/landing';
import { DynamicIcon } from './DynamicIcon';
import { ListFilter, X, CheckCircle2, Folder, ArrowRight } from 'lucide-react';

interface WhatsInsideProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const WhatsInside: React.FC<WhatsInsideProps> = ({ config, onScrollToOrder }) => {
  const [selectedCategory, setSelectedCategory] = useState<InsideCategory | null>(null);

  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-t border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
            ক্যাটালগ ব্রাউজিং
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-3">
            {config.insideSectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            {config.insideSectionSubtitle}
          </p>
        </div>

        {/* Dynamic Category Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {config.categories.map((cat) => (
            <div
              key={cat.id}
              className="bg-white p-6 rounded-2xl border border-[#E5E7EB] hover:border-[#6C2CF1]/50 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 text-[#6C2CF1] flex items-center justify-center border border-purple-100 shrink-0">
                    <DynamicIcon name={cat.iconName} className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#111827] mb-1">
                      {cat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                {/* Sub items quick preview */}
                <div className="space-y-1.5 py-3 border-t border-slate-100 mb-4">
                  {cat.itemsList.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs sm:text-sm text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{item}</span>
                    </div>
                  ))}
                  {cat.itemsList.length > 3 && (
                    <span className="text-xs text-[#6C2CF1] font-semibold block pt-1">
                      + আরও {cat.itemsList.length - 3} টি আইটেম রয়েছে...
                    </span>
                  )}
                </div>
              </div>

              {/* Preview Button */}
              <button
                onClick={() => setSelectedCategory(cat)}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-purple-50 text-slate-800 hover:text-[#6C2CF1] text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Folder className="w-4 h-4" />
                <span>সম্পূর্ণ ফাইল লিস্ট দেখুন</span>
              </button>
            </div>
          ))}
        </div>

        {/* Section CTA */}
        <div className="text-center">
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all cursor-pointer"
          >
            <span>👉 এখনই অফার মূল্যে প্যাকেজটি অর্ডার করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Category Detail Modal */}
      {selectedCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-[#E5E7EB] p-6 max-h-[85vh] overflow-y-auto relative animate-in fade-in zoom-in duration-200">
            <button
              onClick={() => setSelectedCategory(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4 pr-8">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-[#6C2CF1] flex items-center justify-center shrink-0">
                <DynamicIcon name={selectedCategory.iconName} className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#111827]">
                  {selectedCategory.title}
                </h3>
                <p className="text-xs text-slate-500">ফাইল ক্যাটালগ সমাহার</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 mb-4 pb-3 border-b border-slate-100">
              {selectedCategory.description}
            </p>

            <div className="space-y-2 mb-6">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                এই ক্যাটাগরিতে যেসকল ড্রাইভ ফোল্ডার ও ফাইল থাকবে:
              </span>
              {selectedCategory.itemsList.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm rounded-xl hover:bg-slate-200 transition-colors"
              >
                বন্ধ করুন
              </button>
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  onScrollToOrder();
                }}
                className="flex-1 py-2.5 bg-[#6C2CF1] text-white font-bold text-xs sm:text-sm rounded-xl hover:bg-[#581C87] transition-colors"
              >
                অর্ডার করুন
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
