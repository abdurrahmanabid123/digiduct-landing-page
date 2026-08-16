import React, { useState } from 'react';
import { ExternalLink, Youtube, HardDrive, Play, ArrowRight, CheckCircle2 } from 'lucide-react';
import { LandingConfig } from '../types/landing';

interface DemoSectionProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const DemoSection: React.FC<DemoSectionProps> = ({ config, onScrollToOrder }) => {
  const [activeTab, setActiveTab] = useState<'drive' | 'youtube'>('youtube');

  // Convert raw YouTube link or ID to clean embed URL
  const getEmbedUrl = (urlStr: string) => {
    if (!urlStr) return '';
    if (urlStr.includes('youtube.com/embed/')) return urlStr;
    const match = urlStr.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
    return urlStr;
  };

  const embedUrl = getEmbedUrl(config.youtubeEmbedUrl);

  return (
    <section className="py-12 sm:py-16 bg-slate-50 border-y border-[#E5E7EB]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight mb-3">
            {config.demoTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            {config.demoSubtitle}
          </p>
        </div>

        {/* Tab Selection Switches */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex p-1.5 bg-slate-200/80 rounded-xl border border-slate-300/60 max-w-md w-full">
            <button
              onClick={() => setActiveTab('youtube')}
              className={`flex-1 py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'youtube'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Youtube className="w-4 h-4 text-red-600 shrink-0" />
              <span>ইউটিউব ডেমো ভিডিও</span>
            </button>
            <button
              onClick={() => setActiveTab('drive')}
              className={`flex-1 py-2.5 px-4 rounded-lg font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'drive'
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HardDrive className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>গুগল ড্রাইভ লাইভ লিংক</span>
            </button>
          </div>
        </div>

        {/* Demo Content Containers */}
        <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-md p-4 sm:p-6 mb-8">
          {activeTab === 'youtube' ? (
            <div className="space-y-4">
              <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 shadow-inner">
                {embedUrl ? (
                  <iframe
                    src={embedUrl}
                    title="Product Demo Video"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                    <Play className="w-12 h-12 mb-2 text-slate-600" />
                    <p className="text-sm">কোনো ইউটিউব ভিডিও লিংক যুক্ত করা হয়নি।</p>
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 pt-2 px-1">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  রিসোর্স প্যাকের ভেতরের কোয়ালিটি সরাসরি দেখুন
                </span>
                <span className="text-[#6C2CF1] font-semibold">1080p HD Preview</span>
              </div>
            </div>
          ) : (
            <div className="py-8 sm:py-12 px-4 text-center space-y-6">
              <div className="w-16 h-16 mx-auto bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center border border-emerald-100 shadow-sm">
                <HardDrive className="w-8 h-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="text-lg font-bold text-[#111827]">
                  গুগল ড্রাইভ স্যাম্পল ফোল্ডার ডেমো
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  সরাসরি গুগল ড্রাইভ ফোল্ডারে ঢুকা যাবে এবং ফাইলগুলোর অর্গানাইজেশন স্ট্রাকচার পরোক্ষভাবে পরোক্ষ করে দেখা যাবে।
                </p>
              </div>
              <div>
                <a
                  href={config.googleDriveLink || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all active:scale-[0.98]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>গুগল ডেমো ড্রাইভ দেখুন</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Section CTA */}
        <div className="text-center">
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-xl shadow-md hover:shadow-purple-500/20 transition-all cursor-pointer"
          >
            <span>👉 ডেমো দেখা শেষ? এখনই বান্ডেলটি সংগ্রহ করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
