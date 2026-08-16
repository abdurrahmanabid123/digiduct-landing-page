import React, { useState } from 'react';
import { LandingConfig, OrderFormData, OrderRecord } from '../types/landing';
import { 
  ShoppingBag, 
  ShieldCheck, 
  Copy, 
  Check, 
  Send, 
  AlertCircle, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  MessageSquare, 
  Package, 
  User, 
  Phone, 
  CreditCard,
  Sparkles
} from 'lucide-react';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { saveOrderToFirestore, generateUniqueSecurityCode } from '../utils/orderSync';

interface OrderSectionProps {
  config: LandingConfig;
  onShowToast: (msg: string) => void;
  onOrderCreated?: (order: OrderRecord) => void;
}

export const OrderSection: React.FC<OrderSectionProps> = ({ config, onShowToast, onOrderCreated }) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  const [formData, setFormData] = useState<OrderFormData>({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    notes: '',
    paymentMethod: 'bkash',
    senderPhone: '',
    transactionId: '',
  });

  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [formError, setFormError] = useState('');

  const getPaymentNumber = (method: 'bkash' | 'nagad' | 'rocket') => {
    switch (method) {
      case 'bkash':
        return config.bkashNumber || '01700000000';
      case 'nagad':
        return config.nagadNumber || '01800000000';
      case 'rocket':
        return config.rocketNumber || '01900000000';
      default:
        return config.bkashNumber || '01700000000';
    }
  };

  const activeNumber = getPaymentNumber(formData.paymentMethod);

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(activeNumber);
    setCopiedNumber(true);
    onShowToast(`${formData.paymentMethod.toUpperCase()} নম্বর কপি করা হয়েছে!`);
    setTimeout(() => setCopiedNumber(false), 2500);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setFormError('');
  };

  const handlePaymentMethodSelect = (method: 'bkash' | 'nagad' | 'rocket') => {
    setFormData({
      ...formData,
      paymentMethod: method,
    });
  };

  // Step 1 -> Step 2 Validation
  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName.trim()) {
      setFormError('অনুগ্রহ করে আপনার নাম লিখুন।');
      return;
    }

    if (!formData.customerPhone.trim() || formData.customerPhone.replace(/[^0-9]/g, '').length < 11) {
      setFormError('অনুগ্রহ করে আপনার সঠিক ১১ ডিজিটের হোয়াটসঅ্যাপ নম্বর দিন।');
      return;
    }

    setFormError('');
    setCurrentStep(2);
  };

  // Step 2 -> Confirm Payment -> Step 3
  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.senderPhone.trim() || formData.senderPhone.replace(/[^0-9]/g, '').length < 11) {
      setFormError('অনুগ্রহ করে যে মোবাইল নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন।');
      return;
    }

    if (!formData.transactionId.trim() || formData.transactionId.trim().length < 4) {
      setFormError('অনুগ্রহ করে সঠিক Transaction ID (TrxID) লিখুন।');
      return;
    }

    setFormError('');

    // Create Order Record with Unique Security Code
    const securityCode = generateUniqueSecurityCode();
    const newOrderRecord: OrderRecord = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      customerName: formData.customerName.trim(),
      customerPhone: formData.customerPhone.trim(),
      customerEmail: formData.customerEmail.trim() || 'দেওয়া হয়নি',
      customerAddress: formData.customerAddress.trim() || 'দেওয়া হয়নি',
      notes: formData.notes.trim() || '',
      paymentMethod: formData.paymentMethod,
      senderPhone: formData.senderPhone.trim(),
      transactionId: formData.transactionId.trim().toUpperCase(),
      amount: config.currentPrice,
      productName: config.heroTitle || 'ডিজিটাল মেগা বান্ডেল',
      status: 'pending',
      createdAt: new Date().toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' }),
      securityCode: securityCode,
      timestamp: Date.now(),
    };

    try {
      const existingStr = localStorage.getItem('digital_hub_orders_v1');
      const existingOrders: OrderRecord[] = existingStr ? JSON.parse(existingStr) : [];
      const updatedOrders = [newOrderRecord, ...existingOrders];
      localStorage.setItem('digital_hub_orders_v1', JSON.stringify(updatedOrders));
      window.dispatchEvent(new Event('ordersUpdated'));
      if (onOrderCreated) {
        onOrderCreated(newOrderRecord);
      }

      // Sync order to Firebase Firestore
      saveOrderToFirestore(newOrderRecord).then((success) => {
        if (success) {
          console.log('Order successfully synced to Firebase Firestore!');
        }
      });
    } catch (e) {
      console.error('Failed to save order:', e);
    }

    setCreatedOrder(newOrderRecord);
    setCurrentStep(3);
    onShowToast('পেমেন্ট তথ্য সফলভাবে সংরক্ষিত হয়েছে!');
  };

  // Trigger WhatsApp with Auto Formatted Message
  const handleOpenWhatsApp = () => {
    const order = createdOrder || {
      id: 'ORD-PENDING',
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      senderPhone: formData.senderPhone,
      transactionId: formData.transactionId,
      paymentMethod: formData.paymentMethod,
      amount: config.currentPrice,
    };

    const paymentMethodName = order.paymentMethod.toUpperCase();

    const message = `আসসালামু আলাইকুম।
আমি পেমেন্ট সম্পন্ন করেছি।

অর্ডার তথ্য:
- অর্ডার আইডি: ${order.id}
- কাস্টমার নাম: ${order.customerName}
- ফোন নম্বর: ${order.customerPhone}

পেমেন্ট বিবরণ:
- মাধ্যম: ${paymentMethodName}
- যে নম্বর থেকে টাকা পাঠানো হয়েছে: ${order.senderPhone}
- ট্রানজেকশন আইডি (TrxID): ${order.transactionId}
- পরিমাণ: ${config.currencySymbol}${order.amount} টাকা

পেমেন্ট কনফার্ম হয়েছে, অনুগ্রহ করে দ্রুত প্রোডাক্টের এক্সেস দিন। ধন্যবাদ!`;

    const encodedMsg = encodeURIComponent(message);
    const targetWhatsApp = config.orderWhatsAppNumber || '01617944964';
    let cleanWaNumber = targetWhatsApp.replace(/[^0-9]/g, '');
    if (cleanWaNumber.startsWith('0')) {
      cleanWaNumber = '88' + cleanWaNumber;
    }

    const waUrl = `https://wa.me/${cleanWaNumber}?text=${encodedMsg}`;
    onShowToast('হোয়াটসঅ্যাপ অপেন হচ্ছে...');
    window.open(waUrl, '_blank');
  };

  // Scroll to Top for "অন্যান্য প্যাকেজ দেখুন"
  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section id="order-section" className="py-12 sm:py-20 bg-gradient-to-b from-white via-purple-50/40 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <span className="text-xs sm:text-sm font-bold text-[#6C2CF1] tracking-wider uppercase bg-purple-100/80 px-3.5 py-1 rounded-full border border-purple-200">
            সহজ ৩ ধাপের চেকআউট
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#111827] tracking-tight mt-3 mb-2">
            🛒 অফারটি পেতে এখনই অর্ডার সম্পন্ন করুন
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            মাত্র কয়েকটি ধাপে তথ্য ও পেমেন্ট নিশ্চিত করে ইনস্ট্যান্ট গুগল ড্রাইভ এক্সেস বুঝে নিন।
          </p>
        </div>

        {/* Multi-Step Stepper Header */}
        <div className="mb-8 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="grid grid-cols-3 gap-2 text-center relative">
            
            {/* Step 1 Indicator */}
            <div className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-2 sm:p-3 rounded-xl transition-all ${
              currentStep === 1 
                ? 'bg-purple-100/90 text-[#6C2CF1] font-bold border border-purple-300' 
                : currentStep > 1 
                ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                : 'bg-slate-50 text-slate-400 font-medium'
            }`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 1 
                  ? 'bg-[#6C2CF1] text-white shadow-sm' 
                  : currentStep > 1 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {currentStep > 1 ? <Check className="w-4 h-4" /> : '১'}
              </div>
              <span className="text-xs sm:text-sm leading-tight">আপনার তথ্য</span>
            </div>

            {/* Step 2 Indicator */}
            <div className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-2 sm:p-3 rounded-xl transition-all ${
              currentStep === 2 
                ? 'bg-purple-100/90 text-[#6C2CF1] font-bold border border-purple-300' 
                : currentStep > 2 
                ? 'bg-emerald-50 text-emerald-700 font-semibold' 
                : 'bg-slate-50 text-slate-400 font-medium'
            }`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 2 
                  ? 'bg-[#6C2CF1] text-white shadow-sm' 
                  : currentStep > 2 
                  ? 'bg-emerald-600 text-white' 
                  : 'bg-slate-200 text-slate-600'
              }`}>
                {currentStep > 2 ? <Check className="w-4 h-4" /> : '২'}
              </div>
              <span className="text-xs sm:text-sm leading-tight">পেমেন্ট করুন</span>
            </div>

            {/* Step 3 Indicator */}
            <div className={`flex flex-col sm:flex-row items-center justify-center gap-2 p-2 sm:p-3 rounded-xl transition-all ${
              currentStep === 3 
                ? 'bg-emerald-100 text-emerald-800 font-bold border border-emerald-300 shadow-sm' 
                : 'bg-slate-50 text-slate-400 font-medium'
            }`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 3 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'bg-slate-200 text-slate-600'
              }`}>
                ৩
              </div>
              <span className="text-xs sm:text-sm leading-tight">কনফার্মেশন</span>
            </div>

          </div>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
          
          {/* Top Invoice Bar */}
          <div className="bg-slate-900 text-white p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-xl bg-[#6C2CF1] flex items-center justify-center text-white shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base sm:text-lg">{config.heroTitle}</h3>
                <span className="text-xs text-amber-300 font-medium">আজকের অফার প্রাইস</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400 block">সর্বমোট প্রদেয় মূল্য:</span>
              <span className="text-2xl font-black text-amber-400">
                {config.currencySymbol}{config.currentPrice} <span className="text-sm font-normal text-slate-300">টাকা</span>
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8">

            {formError && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-semibold flex items-center gap-2.5 shadow-sm">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
                <span>{formError}</span>
              </div>
            )}

            {/* ================= STEP 1: CUSTOMER INFORMATION ================= */}
            {currentStep === 1 && (
              <form onSubmit={handleProceedToStep2} className="space-y-6">
                
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h4 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <User className="w-5 h-5 text-[#6C2CF1]" />
                    <span>ধাপ ১: গ্রাহকের সাধারণ তথ্য প্রদান করুন</span>
                  </h4>
                  <span className="text-xs text-slate-400">* চিহ্নিত ঘরগুলো বাধ্যতামূলক</span>
                </div>

                <div className="space-y-4">
                  {/* Name Input */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      আপনার নাম *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="নাম"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:border-[#6C2CF1] focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                    />
                  </div>

                  {/* Phone Input */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      আপনার হোয়াটসঅ্যাপ নম্বর * (১১ ডিজিট)
                    </label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      placeholder="01XXXXXXXXX"
                      maxLength={11}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:border-[#6C2CF1] focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                    />
                  </div>

                  {/* Email Input */}
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                      ইমেইল ঠিকানা (ঐচ্ছিক - গুগল ড্রাইভ পারমিশনের জন্য)
                    </label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleInputChange}
                      placeholder="যেমন: example@gmail.com"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:border-[#6C2CF1] focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Step 1 Action Button */}
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm sm:text-base rounded-2xl shadow-lg shadow-purple-600/25 hover:shadow-purple-600/35 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <span>পরবর্তী ধাপ (পেমেন্টে যান)</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>

              </form>
            )}

            {/* ================= STEP 2: PAYMENT METHOD & TRANSACTION ================= */}
            {currentStep === 2 && (
              <form onSubmit={handleConfirmPayment} className="space-y-6">
                
                <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                  <h4 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#6C2CF1]" />
                    <span>ধাপ ২: পেমেন্ট মেথড সিলেক্ট ও ট্রানজেকশন</span>
                  </h4>
                  <span className="text-xs font-bold text-[#6C2CF1] bg-purple-50 px-3 py-1 rounded-full border border-purple-100">
                    Send Money অপশন
                  </span>
                </div>

                {/* Payment Selection Boxes */}
                <div className="space-y-2">
                  <label className="block text-xs sm:text-sm font-bold text-slate-800">
                    পেমেন্ট মাধ্যমে ক্লিক করে সিলেক্ট করুন:
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    
                    {/* bKash Box */}
                    <button
                      type="button"
                      onClick={() => handlePaymentMethodSelect('bkash')}
                      className={`p-3 sm:p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
                        formData.paymentMethod === 'bkash'
                          ? 'border-pink-600 bg-pink-50 text-pink-900 shadow-md ring-2 ring-pink-200'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {formData.paymentMethod === 'bkash' && (
                        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-pink-600 text-white flex items-center justify-center text-[10px]">✓</span>
                      )}
                      <span className="text-base sm:text-xl font-extrabold text-pink-700">বিকাশ</span>
                      <span className="text-[11px] font-medium text-slate-500">Personal</span>
                    </button>

                    {/* Nagad Box */}
                    <button
                      type="button"
                      onClick={() => handlePaymentMethodSelect('nagad')}
                      className={`p-3 sm:p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
                        formData.paymentMethod === 'nagad'
                          ? 'border-orange-600 bg-orange-50 text-orange-900 shadow-md ring-2 ring-orange-200'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {formData.paymentMethod === 'nagad' && (
                        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-orange-600 text-white flex items-center justify-center text-[10px]">✓</span>
                      )}
                      <span className="text-base sm:text-xl font-extrabold text-orange-700">নগদ</span>
                      <span className="text-[11px] font-medium text-slate-500">Personal</span>
                    </button>

                    {/* Rocket Box */}
                    <button
                      type="button"
                      onClick={() => handlePaymentMethodSelect('rocket')}
                      className={`p-3 sm:p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer relative ${
                        formData.paymentMethod === 'rocket'
                          ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-md ring-2 ring-purple-200'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {formData.paymentMethod === 'rocket' && (
                        <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center text-[10px]">✓</span>
                      )}
                      <span className="text-base sm:text-xl font-extrabold text-purple-700">রকেট</span>
                      <span className="text-[11px] font-medium text-slate-500">Personal</span>
                    </button>

                  </div>
                </div>

                {/* Active Payment Number Box with 1-Click Copy */}
                <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 text-white space-y-3 shadow-md">
                  <div className="flex items-center justify-between text-xs sm:text-sm text-slate-300">
                    <span>{formData.paymentMethod.toUpperCase()} পার্সোনাল সেন্ড মানি নম্বর:</span>
                    <span className="text-amber-400 font-extrabold">পরিমাণ: {config.currencySymbol}{config.currentPrice} টাকা</span>
                  </div>

                  <div className="flex items-center justify-between bg-slate-800/90 p-3.5 rounded-xl border border-slate-700">
                    <span className="text-xl sm:text-2xl font-mono font-black tracking-wider text-amber-300">
                      {activeNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNumber}
                      className="px-4 py-2 bg-[#6C2CF1] hover:bg-[#581C87] text-white text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
                    >
                      {copiedNumber ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-300" />
                          <span>কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>কপি করুন</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Clear Send Money Instructions */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs sm:text-sm space-y-2">
                  <span className="font-extrabold text-amber-950 block">
                    📋 সেন্ড মানি করার নিয়মাবলী:
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-amber-900 font-medium leading-relaxed">
                    <li>আপনার {formData.paymentMethod.toUpperCase()} মোবাইল অ্যাপ বা ডায়াল কোডে যান।</li>
                    <li>উপরের <b>{activeNumber}</b> নম্বরে ঠিক <b>{config.currencySymbol}{config.currentPrice}</b> টাকা Send Money করুন।</li>
                    <li>টাকা পাঠানো শেষ হলে যে নম্বর থেকে পাঠিয়েছেন এবং полученное TrxID নিচের ঘরে দিন।</li>
                  </ol>
                </div>

                {/* Inputs: Sender Phone & Transaction ID */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                      যে নম্বর থেকে সেন্ড মানি করেছেন *
                    </label>
                    <input
                      type="tel"
                      name="senderPhone"
                      value={formData.senderPhone}
                      onChange={handleInputChange}
                      placeholder="যেমন: 017XXXXXXXX"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:bg-white focus:border-[#6C2CF1] focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                      ট্রানজেকশন আইডি (TrxID) *
                    </label>
                    <input
                      type="text"
                      name="transactionId"
                      value={formData.transactionId}
                      onChange={handleInputChange}
                      placeholder="যেমন: 9J472K1L9P"
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono uppercase font-bold focus:bg-white focus:border-[#6C2CF1] focus:ring-2 focus:ring-purple-100 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Action Buttons: Back & Confirm */}
                <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFormError('');
                      setCurrentStep(1);
                    }}
                    className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>পেছনে যান (আগের ধাপ)</span>
                  </button>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>কনফার্ম পেমেন্ট (Confirm Payment)</span>
                  </button>
                </div>

              </form>
            )}

            {/* ================= STEP 3: SUCCESS CONFIRMATION & WHATSAPP ACCESS ================= */}
            {currentStep === 3 && (
              <div className="space-y-6 text-center py-2">
                
                {/* Success Icon Badge */}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 border-4 border-emerald-50 mb-2 animate-bounce">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    ধন্যবাদ! আপনার পেমেন্ট তথ্য গৃহীত হয়েছে 🎉
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-lg mx-auto">
                    আমাদের কাস্টমার সাপোর্ট টিমের কাছে আপনার অর্ডার তথ্য পৌঁছে গেছে। ইনস্ট্যান্ট এক্সেস পাওয়ার জন্য নিচে হোয়াটসঅ্যাপে নক দিন।
                  </p>
                </div>

                {/* Order Summary Receipt Box */}
                {createdOrder && (
                  <div className="max-w-md mx-auto bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left space-y-2.5 text-xs sm:text-sm">
                    <div className="flex justify-between items-center pb-2 border-b border-slate-200 font-bold text-slate-900">
                      <span>অর্ডার আইডি:</span>
                      <span className="text-[#6C2CF1] font-mono text-base">{createdOrder.id}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>কাস্টমার নাম:</span>
                      <span className="font-semibold text-slate-900">{createdOrder.customerName}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>ফোন নম্বর:</span>
                      <span className="font-semibold text-slate-900">{createdOrder.customerPhone}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>পেমেন্ট মেথড:</span>
                      <span className="font-semibold text-slate-900 uppercase">{createdOrder.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>প্রেরক নম্বর:</span>
                      <span className="font-semibold text-slate-900">{createdOrder.senderPhone}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>ট্রানজেকশন আইডি:</span>
                      <span className="font-mono font-bold text-slate-900">{createdOrder.transactionId}</span>
                    </div>
                    <div className="flex justify-between items-baseline pt-2 border-t border-slate-200 font-bold text-slate-900">
                      <span>প্রদেয় পরিমাণ:</span>
                      <span className="text-xl font-black text-emerald-600">{config.currencySymbol}{createdOrder.amount}</span>
                    </div>
                  </div>
                )}

                {/* Two Main Action Buttons Required by User */}
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
                  
                  {/* Button 1: অন্য প্যাকেজ দেখুন */}
                  <button
                    type="button"
                    onClick={handleScrollToTop}
                    className="w-full sm:w-1/2 py-4 px-5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Package className="w-4 h-4 text-amber-400" />
                    <span>অন্যান্য প্যাকেজ দেখুন</span>
                  </button>

                  {/* Button 2: জরুরী এক্সেস নিতে হোয়াটসঅ্যাপে নক করুন */}
                  <button
                    type="button"
                    onClick={handleOpenWhatsApp}
                    className="w-full sm:w-1/2 py-4 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl transition-all shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <MessageSquare className="w-5 h-5 fill-white shrink-0" />
                    <span>জরুরী এক্সেস নিতে হোয়াটসঅ্যাপে নক করুন</span>
                  </button>

                </div>

                <p className="text-[11px] text-slate-400">
                  হোয়াটসঅ্যাপ বাটনে ক্লিক করলে আপনার মোবাইলের WhatsApp অ্যাপ্লিকেশন ওপেন হবে এবং ফরম পূরণ করা সমস্ত মেসেজ অটোমেটিক লেখা থাকবে।
                </p>

              </div>
            )}

          </div>

        </div>

      </div>
    </section>
  );
};

