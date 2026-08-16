import React, { useState, useEffect } from 'react';
import { ShoppingCart, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { LandingConfig } from '../types/landing';

interface StickyBottomBarProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const StickyBottomBar: React.FC<StickyBottomBarProps> = ({ config, onScrollToOrder }) => {
  const [visible, setVisible] = useState(false);

  const discountPercent = Math.round(
    ((config.regularPrice - config.currentPrice) / config.regularPrice) * 100
  );

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky bar after scrolling down 400px
      if (window.scrollY > 400) {
        setVisible(true);
      } else {
        setVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 text-white shadow-2xl py-3 px-4 transition-all duration-300 animate-in slide-in-from-bottom">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
        
        {/* Left Side: Price & Offer Details */}
        <div className="flex items-center gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-amber-300 font-bold hidden sm:inline">আজকের ডিসকাউন্ট মূল্য:</span>
              <span className="text-xs text-slate-400 line-through hidden sm:inline">{config.currencySymbol}{config.regularPrice}</span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-black text-amber-400 tracking-tight">
                {config.currencySymbol}{config.currentPrice}
              </span>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-1.5 py-0.5 rounded border border-emerald-800">
                {discountPercent}% ছাড়
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: CTA Button */}
        <button
          onClick={onScrollToOrder}
          className="px-5 py-2.5 sm:px-7 sm:py-3 bg-gradient-to-r from-[#6C2CF1] to-[#581C87] hover:opacity-95 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
        >
          <ShoppingCart className="w-4 h-4 text-amber-300" />
          <span>অর্ডার করুন</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
};
