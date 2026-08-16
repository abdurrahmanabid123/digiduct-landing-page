import React, { useState } from 'react';
import { LandingConfig } from '../types/landing';
import { Sparkles, MessageSquare, Facebook, ShieldCheck, FileText } from 'lucide-react';
import { PolicyModal } from './PolicyModal';

interface FooterProps {
  config: LandingConfig;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ config, onOpenAdmin }) => {
  const [activePolicy, setActivePolicy] = useState<'privacy' | 'refund' | null>(null);

  let cleanWaNumber = (config.orderWhatsAppNumber || '01617944964').replace(/[^0-9]/g, '');
  if (cleanWaNumber.startsWith('0')) {
    cleanWaNumber = '88' + cleanWaNumber;
  }

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-24 sm:pb-20 border-t border-slate-800 text-xs sm:text-sm relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-slate-800">
          
          {/* Brand Info */}
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="w-10 h-10 rounded-xl bg-[#6C2CF1] flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <span className="font-bold text-base text-white block">
                {config.logoText}
              </span>
              <span className="text-xs text-slate-400">
                {config.logoSubtext}
              </span>
            </div>
          </div>

          {/* Social & WhatsApp Buttons */}
          <div className="flex items-center gap-3">
            <a
              href={`https://wa.me/${cleanWaNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition-colors"
            >
              <MessageSquare className="w-4 h-4 fill-white" />
              <span>WhatsApp হেল্পডেস্ক</span>
            </a>

            {config.facebookUrl && (
              <a
                href={config.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl transition-colors border border-slate-700"
              >
                <Facebook className="w-4 h-4 text-blue-400 fill-blue-400" />
                <span>Facebook পেজ</span>
              </a>
            )}
          </div>

        </div>

        {/* Links & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 text-xs">
          <div className="flex items-center gap-2">
            <span>{config.footerCopyright}</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setActivePolicy('privacy')}
              className="hover:text-white transition-colors cursor-pointer flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
              <span>Privacy Policy</span>
            </button>
            <button
              onClick={() => setActivePolicy('refund')}
              className="hover:text-white transition-colors cursor-pointer flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Refund Policy</span>
            </button>
          </div>
        </div>

      </div>

      {/* Policy Modals */}
      {activePolicy === 'privacy' && (
        <PolicyModal
          title="Privacy Policy (গোপনীয়তা নীতি)"
          content={config.privacyPolicyText}
          onClose={() => setActivePolicy(null)}
        />
      )}

      {activePolicy === 'refund' && (
        <PolicyModal
          title="Refund Policy (রিফান্ড নীতি)"
          content={config.refundPolicyText}
          onClose={() => setActivePolicy(null)}
        />
      )}
    </footer>
  );
};
