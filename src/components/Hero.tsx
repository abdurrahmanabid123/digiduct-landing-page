import React, { useState, useEffect } from 'react';
import { ShoppingCart, ShieldCheck, Zap, Clock, CheckCircle2, ArrowRight, Download, Sparkles } from 'lucide-react';
import { LandingConfig } from '../types/landing';

interface HeroProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const Hero: React.FC<HeroProps> = ({ config, onScrollToOrder }) => {
  // Live Timer Countdown State based on offerEndsInHours
  const [timeLeft, setTimeLeft] = useState({
    hours: config.offerEndsInHours || 5,
    minutes: 42,
    seconds: 18,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: 59, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDigit = (num: number) => num.toString().padStart(2, '0');

  const discountPercent = Math.round(
    ((config.regularPrice - config.currentPrice) / config.regularPrice) * 100
  );

  return (
    <section className="relative pt-6 sm:pt-10 pb-12 sm:pb-16 bg-gradient-to-b from-purple-50/40 via-white to-white overflow-hidden">
      
      {/* Decorative clean background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-purple-100/30 blur-3xl pointer-events-none rounded-full" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
        
        {/* Urgency Badge with Live Timer */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm font-semibold shadow-xs mb-6 sm:mb-8">
          <span className="flex items-center gap-1.5 text-amber-700 font-bold">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
            {config.heroBadge}
          </span>
          <span className="text-amber-300 hidden sm:inline">•</span>
          <div className="flex items-center gap-1 text-xs font-mono font-bold bg-amber-200/80 px-2 py-0.5 rounded text-amber-950">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {formatDigit(timeLeft.hours)}:{formatDigit(timeLeft.minutes)}:{formatDigit(timeLeft.seconds)}
            </span>
          </div>
        </div>

        {/* Main Heading */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-[#111827] leading-[1.25] sm:leading-[1.2] tracking-tight mb-4 sm:mb-6">
          <span className="block text-[#111827]">{config.heroTitle}</span>
          {(config.heroHighlightText || config.logoSubtext) && (
            <span className="block text-[#6C2CF1] font-black uppercase text-3xl sm:text-5xl md:text-6xl tracking-tight mt-1 sm:mt-2">
              {config.heroHighlightText || config.logoSubtext}
            </span>
          )}
        </h1>

        {/* Subtitle / Description */}
        {config.heroSubTitle ? (
          <p className="text-base sm:text-lg md:text-xl text-slate-600 font-normal leading-relaxed max-w-3xl mx-auto mb-6 sm:mb-8">
            {config.heroSubTitle}
          </p>
        ) : null}

        {/* Price Display Section */}
        <div className="flex flex-col items-center justify-center my-6 sm:my-8 gap-3">
          
          {/* Top Row: Regular Price and Discount Badge */}
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm text-slate-500 font-semibold">নিয়মিত মূল্য:</span>
              <span className="text-lg sm:text-xl text-slate-400 line-through font-extrabold decoration-red-500 decoration-2">
                {config.currencySymbol}{config.regularPrice.toLocaleString()} টাকা
              </span>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-red-500 to-rose-600 text-white font-extrabold text-xs sm:text-sm px-3.5 py-1 rounded-full shadow-sm border border-red-400/30">
                🔥 {discountPercent}% ছাড়!
              </span>
            </div>
          </div>

          {/* Bottom Row: Compact Offer Price Box */}
          <div className="inline-flex items-center justify-center bg-gradient-to-r from-[#6C2CF1] to-[#581C87] text-white px-5 sm:px-6 py-2.5 rounded-2xl shadow-md border border-purple-400/30">
            <span className="text-xs sm:text-sm text-amber-300 font-bold mr-2">
              অফার মূল্য:
            </span>
            <span className="text-2xl sm:text-4xl font-black text-amber-300 tracking-tight">
              {config.currencySymbol}{config.currentPrice.toLocaleString()}
            </span>
            <span className="text-sm sm:text-base font-bold text-white ml-1">
              টাকা
            </span>
          </div>

        </div>

        {/* Big Banner Image / Preview */}
        <div className="relative mb-8 rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-xl bg-slate-900 group">
          <img
            src={config.bannerImageUrl}
            alt={config.heroTitle}
            className="w-full h-auto max-h-[460px] object-cover group-hover:scale-[1.01] transition-transform duration-500"
          />
        </div>

        {/* Big CTA Button */}
        <div className="max-w-md mx-auto mb-8">
          <button
            onClick={onScrollToOrder}
            className="w-full py-4 sm:py-5 px-6 sm:px-8 bg-gradient-to-r from-[#6C2CF1] via-[#581C87] to-[#6C2CF1] hover:opacity-95 text-white text-lg sm:text-xl font-bold rounded-2xl shadow-lg shadow-purple-600/30 hover:shadow-purple-600/40 transition-all flex items-center justify-center gap-3 active:scale-[0.98] group cursor-pointer"
          >
            <ShoppingCart className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300 group-hover:scale-110 transition-transform" />
            <span>{config.heroCtaText}</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <p className="text-xs text-slate-500 mt-2.5 font-medium">
            ⚡ পেমেন্টের পরই ড্রাইভে ইনস্ট্যান্ট অ্যাক্সেস পাঠানো হবে
          </p>
        </div>

        {/* Trust Badges Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#E5E7EB] text-left sm:text-center text-xs sm:text-sm font-medium text-slate-700">
          <div className="flex items-center sm:justify-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <Zap className="w-4 h-4 text-[#6C2CF1] shrink-0" />
            <span>তাৎক্ষণিক ডাউনলোড</span>
          </div>
          <div className="flex items-center sm:justify-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <Download className="w-4 h-4 text-[#6C2CF1] shrink-0" />
            <span>লাইফটাইম অ্যাক্সেস</span>
          </div>
          <div className="flex items-center sm:justify-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-[#6C2CF1] shrink-0" />
            <span>ফ্রি রেগুলার আপডেট</span>
          </div>
          <div className="flex items-center sm:justify-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
            <ShieldCheck className="w-4 h-4 text-[#6C2CF1] shrink-0" />
            <span>১০০% সেফ প্রসেস</span>
          </div>
        </div>

      </div>
    </section>
  );
};
