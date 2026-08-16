import React from 'react';
import { LandingConfig } from '../types/landing';
import { DynamicIcon } from './DynamicIcon';
import { ArrowRight } from 'lucide-react';

interface PackageOverviewProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const PackageOverview: React.FC<PackageOverviewProps> = ({ config, onScrollToOrder }) => {
  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Section Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
            সম্পূর্ণ প্যাকেজ সমাহার
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-3">
            {config.packageSectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            {config.packageSectionSubtitle}
          </p>
        </div>

        {/* Packages Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
          {config.packages.map((pkg) => (
            <div
              key={pkg.id}
              className="p-5 rounded-2xl border border-[#E5E7EB] bg-white hover:border-[#6C2CF1]/40 hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-[#6C2CF1] flex items-center justify-center border border-purple-100 group-hover:bg-[#6C2CF1] group-hover:text-white transition-colors">
                    <DynamicIcon name={pkg.iconName} className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-full border border-amber-200">
                    {pkg.count}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#111827] mb-1.5 group-hover:text-[#6C2CF1] transition-colors">
                  {pkg.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {pkg.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Action Callout */}
        <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="text-center sm:text-left space-y-1">
            <h3 className="text-lg sm:text-xl font-bold text-amber-300">
              ⚡ এই সবগুলো ক্যাটাগরি একসাথে পাচ্ছেন মাত্র {config.currencySymbol}{config.currentPrice}-এ!
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              লাইফটাইম অ্যাক্সেস ও আনলিমিটেড ডাউনলোডের নিশ্চয়তা সহ।
            </p>
          </div>
          <button
            onClick={onScrollToOrder}
            className="w-full sm:w-auto px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white text-sm font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <span>এখনই অর্ডার করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
