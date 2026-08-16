import React, { useState } from 'react';
import { ShoppingCart, Sparkles } from 'lucide-react';
import { LandingConfig } from '../types/landing';

interface HeaderProps {
  config: LandingConfig;
  onOpenAdmin: () => void;
  onScrollToOrder: () => void;
}

const sizeClasses: Record<string, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
};

const weightClasses: Record<string, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
  black: 'font-black',
};

export const Header: React.FC<HeaderProps> = ({ config, onOpenAdmin, onScrollToOrder }) => {
  const [clickCount, setClickCount] = useState(0);

  const handleLogoClick = () => {
    const nextCount = clickCount + 1;
    setClickCount(nextCount);
    if (nextCount >= 3) {
      onOpenAdmin();
      setClickCount(0);
    } else {
      setTimeout(() => setClickCount(0), 2000);
    }
  };

  const logoTextSizeClass = sizeClasses[config.logoTextSize || 'sm'] || 'text-sm';
  const logoTextWeightClass = weightClasses[config.logoTextWeight || 'bold'] || 'font-bold';

  const logoSubtextSizeClass = sizeClasses[config.logoSubtextSize || 'base'] || 'text-base';
  const logoSubtextWeightClass = weightClasses[config.logoSubtextWeight || 'black'] || 'font-black';

  const headerNoticeSizeClass = sizeClasses[config.headerNoticeSize || 'xs'] || 'text-xs';
  const headerNoticeWeightClass = weightClasses[config.headerNoticeWeight || 'bold'] || 'font-bold';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] transition-all">
      {/* Top Announcement Bar */}
      {config.headerNoticeText && (
        <div className={`bg-gradient-to-r from-[#6C2CF1] via-[#4F19C8] to-[#6C2CF1] text-white ${headerNoticeSizeClass} ${headerNoticeWeightClass} py-1 px-3 sm:py-1.5 sm:px-4 text-center tracking-wide overflow-hidden shadow-inner flex items-center justify-center gap-1.5 leading-tight whitespace-nowrap`}>
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
          <span className="truncate max-w-[88vw] sm:max-w-none">{config.headerNoticeText}</span>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
        
        {/* Brand Logo (Secret 3-click trigger for Admin) */}
        <div 
          onClick={handleLogoClick}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer select-none group"
          title="Digiduct Mega Bundle"
        >
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-[#6C2CF1] to-[#4F19C8] flex items-center justify-center text-white shadow-md shadow-purple-500/20 shrink-0 group-hover:scale-105 transition-transform">
            {config.logoImageUrl ? (
              <img src={config.logoImageUrl} alt={config.logoText} className="w-full h-full object-cover rounded-xl" />
            ) : (
              <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300" />
            )}
          </div>
          <div>
            <span className={`${logoTextSizeClass} ${logoTextWeightClass} text-slate-800 tracking-tight block leading-tight`}>
              {config.logoText}
            </span>
            <span className={`${logoSubtextSizeClass} ${logoSubtextWeightClass} text-[#6C2CF1] tracking-tight block leading-tight uppercase`}>
              {config.logoSubtext}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Order Quick Button */}
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all hover:shadow-lg hover:shadow-purple-500/20 active:scale-[0.98] cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 text-amber-300" />
            <span>{config.contactButtonText || 'অর্ডার করুন'}</span>
          </button>
        </div>

      </div>
    </header>
  );
};
