import React, { useState } from 'react';
import { LandingConfig, ScreenshotItem } from '../types/landing';
import { Maximize2, X, ZoomIn, ArrowRight } from 'lucide-react';

interface ProductPreviewProps {
  config: LandingConfig;
  onScrollToOrder: () => void;
}

export const ProductPreview: React.FC<ProductPreviewProps> = ({ config, onScrollToOrder }) => {
  const [activeImage, setActiveImage] = useState<ScreenshotItem | null>(null);

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
            লাইভ প্রিভিউ গ্যালারি
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-3">
            {config.previewSectionTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            ছবিতে ক্লিক করে ফুল স্ক্রিনে ফাইল ও ড্রাইভ স্ট্রাকচারের স্পষ্ট নমুনা দেখুন
          </p>
        </div>

        {/* Screenshot Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-10">
          {config.screenshots.map((item) => (
            <div
              key={item.id}
              onClick={() => setActiveImage(item)}
              className="group relative rounded-2xl overflow-hidden border border-[#E5E7EB] bg-slate-900 cursor-pointer shadow-sm hover:shadow-lg transition-all"
            >
              <div className="aspect-4/3 w-full overflow-hidden bg-slate-900">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              {/* Hover Overlay */}
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4 text-white">
                <div className="flex justify-end">
                  <span className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-amber-300 font-semibold block uppercase">
                    ক্লিক করে বড় করে দেখুন
                  </span>
                  <p className="text-xs font-bold text-white line-clamp-2">
                    {item.title}
                  </p>
                </div>
              </div>

              {/* Caption Bar */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 text-xs font-semibold text-slate-800 truncate">
                {item.title}
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox Modal */}
        {activeImage && (
          <div
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveImage(null)}
          >
            <div
              className="relative max-w-4xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl p-2 sm:p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setActiveImage(null)}
                className="absolute top-4 right-4 z-10 p-2 bg-slate-800 text-white hover:bg-slate-700 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="max-h-[75vh] flex items-center justify-center overflow-hidden rounded-xl bg-slate-950">
                <img
                  src={activeImage.imageUrl}
                  alt={activeImage.title}
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>

              <div className="p-4 text-center">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {activeImage.title}
                </h3>
              </div>
            </div>
          </div>
        )}

        {/* Section CTA */}
        <div className="text-center">
          <button
            onClick={onScrollToOrder}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all cursor-pointer"
          >
            <span>👉 প্রিমিয়াম কোয়ালিটির এই প্যাকটি এখনই সংগ্রহ করুন</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
