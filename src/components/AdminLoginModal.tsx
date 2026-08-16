import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff, ShieldCheck, X, KeyRound } from 'lucide-react';
import { LandingConfig } from '../types/landing';

interface AdminLoginModalProps {
  config: LandingConfig;
  onSuccess: () => void;
  onClose: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  config,
  onSuccess,
  onClose,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const targetUser = config.adminUsername || 'admin';
  const targetPass = config.adminPassword || 'admin1234';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() === targetUser && password.trim() === targetPass) {
      setErrorMsg('');
      onSuccess();
    } else {
      setErrorMsg('ভুল ইউজারনেম অথবা পাসওয়ার্ড! সঠিক তথ্য প্রদান করুন।');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-slate-100">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-full transition-colors"
          title="বন্ধ করুন"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon & Title */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-gradient-to-tr from-[#6C2CF1] to-[#4F19C8] rounded-2xl flex items-center justify-center text-white mx-auto mb-3 shadow-lg shadow-purple-500/30">
            <ShieldCheck className="w-7 h-7 text-amber-300" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            অ্যাডমিন এক্সেস
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            প্যানেলে প্রবেশ করতে আপনার সিকিউরিটি ক্রেডেনশিয়াল প্রদান করুন
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs text-center font-medium animate-shake">
            {errorMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              এডমিন ইউজারনেম
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="ইউজারনেম লিখুন"
                className="w-full bg-slate-800/80 border border-slate-700 focus:border-[#6C2CF1] text-white pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              এডমিন পাসওয়ার্ড
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="পাসওয়ার্ড লিখুন"
                className="w-full bg-slate-800/80 border border-slate-700 focus:border-[#6C2CF1] text-white pl-10 pr-10 py-2.5 rounded-xl text-sm outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-[#6C2CF1] to-[#4F19C8] hover:from-[#581C87] hover:to-[#3B0764] text-white text-sm font-bold rounded-xl shadow-lg shadow-purple-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <KeyRound className="w-4 h-4 text-amber-300" />
            <span>লগইন করুন</span>
          </button>
        </form>



      </div>
    </div>
  );
};
