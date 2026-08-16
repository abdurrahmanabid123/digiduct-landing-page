import React, { useState, useEffect } from 'react';
import { LandingConfig, PackageItem, InsideCategory, ScreenshotItem, ReviewItem, FAQItem, OrderRecord, OrderStatus, SectionVisibility, SecurityCodeRecord } from '../types/landing';
import {
  X, Save, RotateCcw, Plus, Trash2, Download, Upload, Settings,
  HardDrive, Youtube, CreditCard, Layers, MessageSquare, HelpCircle,
  Image as ImageIcon, ShieldCheck, Lock, Sparkles, CheckCircle2,
  ExternalLink, KeyRound, Monitor, ShoppingCart, Search, Filter,
  Phone, Mail, MapPin, Hash, Calendar, Check, AlertCircle, Clock,
  RefreshCw, User, MessageCircle, Eye, EyeOff, ToggleLeft, ToggleRight, Sliders, FileSpreadsheet, Copy, Activity, LogOut
} from 'lucide-react';
import { TrafficSection } from './TrafficSection';
import { db } from '../lib/firebase';
import { collection, doc, onSnapshot, setDoc, deleteDoc } from 'firebase/firestore';
import { saveOrderToFirestore, deleteOrderFromFirestore, clearAllOrdersFromFirestore, syncAllLocalOrdersToFirestore, saveSecurityCodeToFirestore, generateUniqueSecurityCode, fetchSecurityCodesFromFirestore } from '../utils/orderSync';

interface AdminPanelProps {
  config: LandingConfig;
  onSave: (newConfig: LandingConfig) => void;
  onReset: () => void;
  onClose: () => void;
  onLogout?: () => void;
  onShowToast: (msg: string) => void;
}

type TabType = 'orders' | 'traffic' | 'sections' | 'header' | 'general' | 'delivery' | 'links' | 'packages' | 'categories' | 'screenshots' | 'reviews' | 'faqs' | 'security';

const DEMO_ORDER_IDS = ['ORD-948102', 'ORD-839215', 'ORD-729104', 'ORD-610293'];

// Helper to parse order timestamp for newest-first sorting
const parseOrderTimestamp = (order: { timestamp?: number; createdAt?: string; id?: string }): number => {
  if (order.timestamp && typeof order.timestamp === 'number') {
    return order.timestamp;
  }
  if (order.createdAt) {
    const enStr = order.createdAt.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d).toString());
    const parsed = Date.parse(enStr);
    if (!isNaN(parsed)) return parsed;
  }
  if (order.id) {
    const digits = order.id.replace(/\D/g, '');
    if (digits.length >= 6) {
      const num = parseInt(digits, 10);
      if (!isNaN(num)) return num;
    }
  }
  return 0;
};

const sortOrdersNewestFirst = <T extends { timestamp?: number; createdAt?: string; id?: string }>(items: T[]): T[] => {
  return [...items].sort((a, b) => parseOrderTimestamp(b) - parseOrderTimestamp(a));
};

const fontSizesMap: Record<string, string> = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl',
};

const fontWeightsMap: Record<string, string> = {
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
  black: 'font-black',
};

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  onSave,
  onReset,
  onClose,
  onLogout,
  onShowToast,
}) => {
  const [formData, setFormData] = useState<LandingConfig>({ ...config });
  const [activeTab, setActiveTab] = useState<TabType>('orders');

  useEffect(() => {
    setFormData({ ...config });
  }, [config]);

  // Orders State (No fake sample demo orders, sorted newest first)
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem('digital_hub_orders_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return sortOrdersNewestFirst(parsed.filter((o) => !DEMO_ORDER_IDS.includes(o.id)));
        }
      }
    } catch (e) {
      console.error('Failed to load orders', e);
    }
    return [];
  });

  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<'all' | string>('all');
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<OrderRecord | null>(null);
  const [isManualOrderModalOpen, setIsManualOrderModalOpen] = useState(false);
  const [manualOrderError, setManualOrderError] = useState('');
  const [securityCodesList, setSecurityCodesList] = useState<SecurityCodeRecord[]>([]);

  // Security Verification Code State
  const REQUIRED_SECURITY_CODE = '01617944964';
  const [securityCodeInput, setSecurityCodeInput] = useState('');
  const [securityCodeError, setSecurityCodeError] = useState('');

  // Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    confirmStyle?: 'danger' | 'primary';
    onConfirm: () => void;
  } | null>(null);

  // Manual Order Form State
  const [manualOrder, setManualOrder] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    customerAddress: '',
    notes: '',
    paymentMethod: 'bkash',
    senderPhone: '',
    transactionId: '',
    amount: config.currentPrice || 199,
    status: 'pending' as OrderStatus,
  });

  // Keep orders updated from localStorage and Firebase Firestore real-time
  useEffect(() => {
    const handleOrdersUpdated = () => {
      try {
        const saved = localStorage.getItem('digital_hub_orders_v1');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setOrders(sortOrdersNewestFirst(parsed.filter((o) => !DEMO_ORDER_IDS.includes(o.id))));
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('ordersUpdated', handleOrdersUpdated);

    // Subscribe to Firebase Firestore orders collection
    const unsubscribe = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const firebaseOrders: OrderRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as OrderRecord;
        if (data && !DEMO_ORDER_IDS.includes(data.id)) {
          firebaseOrders.push(data);
        }
      });
      const sorted = sortOrdersNewestFirst(firebaseOrders);
      setOrders(sorted);
      try {
        localStorage.setItem('digital_hub_orders_v1', JSON.stringify(sorted));
      } catch (err) {}
    }, (err) => {
      console.warn('Firebase orders snapshot warning:', err);
    });

    // Subscribe to Firebase Firestore security_codes collection
    const unsubscribeCodes = onSnapshot(collection(db, 'security_codes'), (snapshot) => {
      const codes: SecurityCodeRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as SecurityCodeRecord;
        if (data) {
          codes.push(data);
        }
      });
      setSecurityCodesList(sortOrdersNewestFirst(codes));
    }, (err) => {
      console.warn('Firebase security codes snapshot warning:', err);
    });

    return () => {
      window.removeEventListener('ordersUpdated', handleOrdersUpdated);
      unsubscribe();
      unsubscribeCodes();
    };
  }, []);

  const saveOrdersToStorage = (updated: OrderRecord[]) => {
    const sorted = sortOrdersNewestFirst(updated);
    setOrders(sorted);
    try {
      localStorage.setItem('digital_hub_orders_v1', JSON.stringify(sorted));
      window.dispatchEvent(new Event('ordersUpdated'));
    } catch (e) {
      console.error('Failed to save orders to localStorage', e);
    }
  };

  const handleUpdateOrderStatus = (orderId: string, newStatus: OrderStatus) => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
    saveOrdersToStorage(updated);

    // Sync status change to Firebase
    const targetOrder = updated.find((o) => o.id === orderId);
    if (targetOrder) {
      saveOrderToFirestore(targetOrder);
    }

    onShowToast(`অর্ডার #${orderId}-এর স্ট্যাটাস পরিবর্তন করা হয়েছে!`);
    if (selectedOrderDetails && selectedOrderDetails.id === orderId) {
      setSelectedOrderDetails({ ...selectedOrderDetails, status: newStatus });
    }
  };

  const handleDeleteOrder = (orderId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'অর্ডার মুছে ফেলার নিশ্চিতকরণ',
      message: `আপনি কি নিশ্চিতভাবে অর্ডার #${orderId} রেকর্ড থেকে মুছে ফেলতে চান?`,
      confirmText: 'হ্যাঁ, ডিলিট করুন',
      confirmStyle: 'danger',
      onConfirm: () => {
        const updated = orders.filter((o) => o.id !== orderId);
        saveOrdersToStorage(updated);

        // Delete from Firebase Firestore
        deleteOrderFromFirestore(orderId);

        onShowToast(`অর্ডার #${orderId} সফলভাবে মুছে ফেলা হয়েছে!`);
        if (selectedOrderDetails?.id === orderId) {
          setSelectedOrderDetails(null);
        }
        setConfirmModal(null);
      },
    });
  };

  const handleClearAllOrders = () => {
    setConfirmModal({
      isOpen: true,
      title: 'সমস্ত অর্ডার ডিলিট নিশ্চিতকরণ',
      message: 'সতর্কতা! আপনি কি ড্যাশবোর্ডের সমস্ত কাস্টমার অর্ডার হিস্ট্রি স্থায়ীভাবে মুছে ফেলতে চান?',
      confirmText: 'হ্যাঁ, সব ক্লিয়ার করুন',
      confirmStyle: 'danger',
      onConfirm: () => {
        const ordersToDelete = [...orders];
        saveOrdersToStorage([]);
        setOrders([]);
        setSecurityCodesList([]);
        clearAllOrdersFromFirestore();
        ordersToDelete.forEach((o) => {
          deleteOrderFromFirestore(o.id);
        });
        setSelectedOrderDetails(null);
        onShowToast('সমস্ত কাস্টমার অর্ডার, সিকিউরিটি কোড ও সেশন ডাটা মুছে ফেলা হয়েছে!');
        setConfirmModal(null);
      },
    });
  };

  const handleCreateManualOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualOrder.customerName.trim() || !manualOrder.customerPhone.trim()) {
      setManualOrderError('অনুগ্রহ করে গ্রাহকের নাম ও সঠিক ফোন নম্বর প্রদান করুন');
      return;
    }
    setManualOrderError('');

    const manualSecurityCode = generateUniqueSecurityCode();
    const newOrd: OrderRecord = {
      id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      customerName: manualOrder.customerName.trim(),
      customerPhone: manualOrder.customerPhone.trim(),
      customerEmail: manualOrder.customerEmail.trim() || 'দেওয়া হয়নি',
      customerAddress: manualOrder.customerAddress.trim() || 'দেওয়া হয়নি',
      notes: manualOrder.notes.trim(),
      paymentMethod: manualOrder.paymentMethod,
      senderPhone: manualOrder.senderPhone.trim() || manualOrder.customerPhone.trim(),
      transactionId: manualOrder.transactionId.trim() || 'MANUAL-' + Date.now().toString().slice(-6),
      amount: manualOrder.amount || config.currentPrice || 199,
      productName: config.logoSubtext ? `Digiduct - ${config.logoSubtext}` : 'ডিজিটাল মেগা বান্ডেল',
      status: manualOrder.status,
      createdAt: new Date().toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' }),
      securityCode: manualSecurityCode,
      timestamp: Date.now(),
    };

    saveOrdersToStorage([newOrd, ...orders]);

    // Save manual order to Firebase Firestore
    saveOrderToFirestore(newOrd);
    setIsManualOrderModalOpen(false);
    setManualOrder({
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      customerAddress: '',
      notes: '',
      paymentMethod: 'bkash',
      senderPhone: '',
      transactionId: '',
      amount: config.currentPrice || 199,
      status: 'pending',
    });
    onShowToast('নতুন ম্যানুয়াল অর্ডার সফলভাবে যুক্ত হয়েছে!');
  };

  // Parse WhatsApp message placeholders
  const parseWhatsAppMessage = (template: string, replacements: Record<string, string>) => {
    let result = template;
    Object.entries(replacements).forEach(([key, val]) => {
      result = result.split(`[${key}]`).join(val || '');
    });
    return result;
  };

  // 1. Open WhatsApp chat with customer for Order Confirmation
  const handleOpenCustomerWhatsApp = (order: OrderRecord) => {
    let phone = order.customerPhone.replace(/[^0-9]/g, '');
    if (phone.startsWith('0')) {
      phone = '88' + phone;
    }
    const brandName = formData.heroHighlightText || formData.logoSubtext || config.heroHighlightText || config.logoSubtext || 'Digiduct BD';
    const statusText = order.status === 'completed' ? 'সম্পন্ন (Completed)' : order.status === 'processing' ? 'প্রসেসিং (Processing)' : 'পেন্ডিং (Pending)';

    const defaultTemplate = `আসসালামু আলাইকুম [CUSTOMER_NAME]।
আপনার ডিজিটাল বান্ডেল অর্ডারটি ([ORDER_ID]) আমাদের সিস্টেমে রিসিভ করা হয়েছে।

পেমেন্ট ট্রানজেকশন ID: [TRX_ID]
অর্ডার স্ট্যাটাস: [STATUS]

ধন্যবাদ, 
[BRAND_NAME]`;

    const rawTemplate = formData.whatsappConfirmationTemplate || config.whatsappConfirmationTemplate || defaultTemplate;

    const message = parseWhatsAppMessage(rawTemplate, {
      CUSTOMER_NAME: order.customerName || 'গ্রাহক',
      ORDER_ID: order.id || '',
      TRX_ID: order.transactionId || 'N/A',
      STATUS: statusText,
      BRAND_NAME: brandName
    });

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  // 2. Open WhatsApp chat with customer for Product Access / Bundle Delivery
  const handleOpenCustomerDeliveryWhatsApp = (order: OrderRecord) => {
    let phone = order.customerPhone.replace(/[^0-9]/g, '');
    if (phone.startsWith('0')) {
      phone = '88' + phone;
    }
    const brandName = formData.heroHighlightText || formData.logoSubtext || config.heroHighlightText || config.logoSubtext || 'Digiduct BD';
    const accessLink = formData.deliveryAccessLink || config.deliveryAccessLink || formData.googleDriveLink || config.googleDriveLink || 'https://drive.google.com';
    const accessPass = formData.deliveryAccessPassword || config.deliveryAccessPassword || 'DIGIDUCT@2026';
    
    // Unique security code for this specific order/customer
    let securityCode = order.securityCode;
    if (!securityCode) {
      securityCode = generateUniqueSecurityCode(order.id);
      order.securityCode = securityCode;
    }

    // Save and sync unique security code record in Firebase Firestore "security_codes" collection
    saveSecurityCodeToFirestore(order, true);

    const defaultTemplate = `আসসালামু আলাইকুম [CUSTOMER_NAME]।
অভিনন্দন! আপনার ডিজিটাল বান্ডেল মেগা প্যাকেজের এক্সেস সফলভাবে প্রস্তুত করা হয়েছে। 🎉

অর্ডার নম্বর: [ORDER_ID]

🔑 আপনার এক্সেস লিংক: [ACCESS_LINK]
🔐 পাসওয়ার্ড: [PASSWORD]
🛡️ ইউনিক সিকিউরিটি কোড: [SECURITY_CODE]

ধন্যবাদ, 
[BRAND_NAME]`;

    const rawTemplate = formData.whatsappDeliveryTemplate || config.whatsappDeliveryTemplate || defaultTemplate;

    const message = parseWhatsAppMessage(rawTemplate, {
      CUSTOMER_NAME: order.customerName || 'গ্রাহক',
      ORDER_ID: order.id || '',
      TRX_ID: order.transactionId || 'N/A',
      ACCESS_LINK: accessLink,
      PASSWORD: accessPass,
      SECURITY_CODE: securityCode,
      BRAND_NAME: brandName
    });

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  // Copy order details to clipboard
  const handleCopyOrderDetails = (order: OrderRecord) => {
    const text = `অর্ডার আইডি: ${order.id}
নাম: ${order.customerName}
ফোন: ${order.customerPhone}
ইমেইল: ${order.customerEmail}
ঠিকানা: ${order.customerAddress}
পেমেন্ট মেথড: ${order.paymentMethod.toUpperCase()}
প্রেরক নম্বর: ${order.senderPhone}
TrxID: ${order.transactionId}
মূল্য: ${config.currencySymbol}${order.amount}
স্ট্যাটাস: ${order.status}`;
    navigator.clipboard.writeText(text);
    onShowToast('অর্ডারের সমস্ত বিস্তারিত তথ্য কপি করা হয়েছে!');
  };

  // Export CSV
  const handleExportCSV = () => {
    if (orders.length === 0) {
      onShowToast('এক্সপোর্ট করার মতো কোনো অর্ডার নেই!');
      return;
    }
    const headers = ['Order ID', 'Customer Name', 'Phone', 'Email', 'Address', 'Payment Method', 'Sender Phone', 'Transaction ID', 'Amount', 'Status', 'Date'];
    const rows = orders.map((o) => [
      o.id,
      `"${o.customerName}"`,
      `"${o.customerPhone}"`,
      `"${o.customerEmail}"`,
      `"${o.customerAddress}"`,
      o.paymentMethod.toUpperCase(),
      `"${o.senderPhone}"`,
      `"${o.transactionId}"`,
      o.amount,
      o.status,
      `"${o.createdAt}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `customer_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShowToast('CSV অর্ডারের তালিকা ডাউনলোড সম্পন্ন হয়েছে!');
  };

  // Filtered Orders (Sorted Newest First)
  const filteredOrders: OrderRecord[] = sortOrdersNewestFirst<OrderRecord>(
    orders.filter((order) => {
      if (!order) return false;
      const q = (orderSearchQuery || '').toLowerCase();
      const matchesQuery =
        (order.id || '').toLowerCase().includes(q) ||
        (order.customerName || '').toLowerCase().includes(q) ||
        (order.customerPhone || '').includes(q) ||
        (order.customerEmail || '').toLowerCase().includes(q) ||
        (order.customerAddress || '').toLowerCase().includes(q) ||
        (order.transactionId || '').toLowerCase().includes(q) ||
        (order.senderPhone || '').includes(q);

      const matchesStatus = orderStatusFilter === 'all' || order.status === orderStatusFilter;
      const matchesPayment = orderPaymentFilter === 'all' || order.paymentMethod === orderPaymentFilter;

      return matchesQuery && matchesStatus && matchesPayment;
    })
  );

  // Calculate Order KPIs
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const processingOrdersCount = orders.filter((o) => o.status === 'processing').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;
  const totalRevenue = orders.filter((o) => o.status !== 'cancelled').reduce((acc, curr) => acc + (curr.amount || 199), 0);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'number' ? Number(value) : value,
    });
  };

  const handleSave = () => {
    const isUsernameChanged = (formData.adminUsername || 'admin') !== (config.adminUsername || 'admin');
    const isPasswordChanged = (formData.adminPassword || 'admin1234') !== (config.adminPassword || 'admin1234');

    if ((isUsernameChanged || isPasswordChanged) && securityCodeInput.trim() !== REQUIRED_SECURITY_CODE) {
      setSecurityCodeError('সঠিক সিকিউরিটি কোড ছাড়া এডমিন ইউজারনেম বা পাসওয়ার্ড পরিবর্তন করা সম্ভব নয়! অনুগ্রহ করে সিকিউরিটি কোড প্রদান করুন।');
      onShowToast('ভুল সিকিউরিটি কোড! ইউজারনেম বা পাসওয়ার্ড সেভ করা হয়নি।');
      setActiveTab('security');
      return;
    }

    setSecurityCodeError('');
    onSave(formData);
    onShowToast('অ্যাডমিন প্যানেলের পরিবর্তনসমূহ সফলভাবে সংরক্ষিত হয়েছে!');
  };

  const handleResetDefaults = () => {
    setConfirmModal({
      isOpen: true,
      title: 'ডিফল্ট সেটিংসে রিস্টোর ও ডাটা রিসেট',
      message: 'আপনি কি সমস্ত তথ্য, কাস্টমার অর্ডার এবং ওয়েবসাইট কনফিগারেশন মুছে ডিফল্ট অবস্থায় নিতে চান?',
      confirmText: 'হ্যাঁ, সম্পূর্ণ রিসেট করুন',
      confirmStyle: 'danger',
      onConfirm: () => {
        onReset();
        saveOrdersToStorage([]);
        setOrders([]);
        setSecurityCodesList([]);
        clearAllOrdersFromFirestore();
        onShowToast('ডিফল্ট সেটিং ও ডাটা সফলভাবে রিসেট করা হয়েছে!');
        onClose();
        setConfirmModal(null);
      },
    });
  };

  // Export JSON Backup
  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(formData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `landing-config-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('কনফিগারেশন ব্যাকআপ ডাউনলোড হয়েছে!');
  };

  // Import JSON Backup
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        setFormData(imported);
        onShowToast('কনফিগারেশন ফাইল সফলভাবে ইম্পোর্ট হয়েছে!');
      } catch (err) {
        onShowToast('অকার্যকর JSON ব্যাকআপ ফাইল!');
      }
    };
    reader.readAsText(file);
  };

  // Package Management
  const addPackage = () => {
    const newPkg: PackageItem = {
      id: 'p_' + Date.now(),
      title: 'নতুন প্রিমিয়াম রিসোর্স ক্যাটাগরি',
      count: '১,০০০+',
      description: 'রিসোর্সের সংক্ষিপ্ত তথ্য ও কাজের সুবিধা লিখুন',
      iconName: 'Folder',
    };
    setFormData({ ...formData, packages: [...formData.packages, newPkg] });
    onShowToast('নতুন প্যাকেজ যোগ করা হয়েছে!');
  };

  const removePackage = (id: string) => {
    setFormData({ ...formData, packages: formData.packages.filter((p) => p.id !== id) });
    onShowToast('প্যাকেজ ডিলিট করা হয়েছে!');
  };

  const updatePackage = (id: string, field: keyof PackageItem, val: string) => {
    setFormData({
      ...formData,
      packages: formData.packages.map((p) => (p.id === id ? { ...p, [field]: val } : p)),
    });
  };

  // Category Management
  const addCategory = () => {
    const newCat: InsideCategory = {
      id: 'cat_' + Date.now(),
      iconName: 'Folder',
      title: 'নতুন ক্যাটালগ ক্যাটাগরি',
      description: 'ক্যাটাগরির বিবরণ',
      itemsList: ['প্যাক ১', 'প্যাক ২'],
    };
    setFormData({ ...formData, categories: [...formData.categories, newCat] });
    onShowToast('নতুন ক্যাটালগ সেকশন যোগ করা হয়েছে!');
  };

  const removeCategory = (id: string) => {
    setFormData({ ...formData, categories: formData.categories.filter((c) => c.id !== id) });
    onShowToast('ক্যাটাগরি ডিলিট করা হয়েছে!');
  };

  const updateCategory = (id: string, field: keyof InsideCategory, val: any) => {
    setFormData({
      ...formData,
      categories: formData.categories.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    });
  };

  // Screenshot Management
  const addScreenshot = () => {
    const newShot: ScreenshotItem = {
      id: 's_' + Date.now(),
      title: 'নতুন স্ক্রিনশট প্রিভিউ',
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    };
    setFormData({ ...formData, screenshots: [...formData.screenshots, newShot] });
    onShowToast('নতুন স্ক্রিনশট প্রিভিউ যুক্ত হয়েছে!');
  };

  const removeScreenshot = (id: string) => {
    setFormData({ ...formData, screenshots: formData.screenshots.filter((s) => s.id !== id) });
    onShowToast('স্ক্রিনশট ডিলিট করা হয়েছে!');
  };

  const updateScreenshot = (id: string, field: keyof ScreenshotItem, val: string) => {
    setFormData({
      ...formData,
      screenshots: formData.screenshots.map((s) => (s.id === id ? { ...s, [field]: val } : s)),
    });
  };

  // Reviews Management
  const addReview = () => {
    const newRev: ReviewItem = {
      id: 'r_' + Date.now(),
      name: 'নতুন গ্রাহক',
      role: 'কনটেন্ট ক্রিয়েটর / এডিটর',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
      comment: 'খুবই চমৎকার ও প্রয়োজনীয় একটি মেগা বান্ডেল।',
      rating: 5,
      date: 'আজকে',
    };
    setFormData({ ...formData, reviews: [...formData.reviews, newRev] });
    onShowToast('নতুন কাস্টমার রিভিউ যোগ করা হয়েছে!');
  };

  const removeReview = (id: string) => {
    setFormData({ ...formData, reviews: formData.reviews.filter((r) => r.id !== id) });
    onShowToast('রিভিউ ডিলিট করা হয়েছে!');
  };

  const updateReview = (id: string, field: keyof ReviewItem, val: any) => {
    setFormData({
      ...formData,
      reviews: formData.reviews.map((r) => (r.id === id ? { ...r, [field]: val } : r)),
    });
  };

  // FAQ Management
  const addFAQ = () => {
    const newFaq: FAQItem = {
      id: 'f_' + Date.now(),
      question: 'নতুন প্রশ্ন লিখুন?',
      answer: 'এখানে প্রশ্নের উত্তর প্রদান করুন।',
    };
    setFormData({ ...formData, faqs: [...formData.faqs, newFaq] });
    onShowToast('নতুন FAQ প্রশ্ন যোগ করা হয়েছে!');
  };

  const removeFAQ = (id: string) => {
    setFormData({ ...formData, faqs: formData.faqs.filter((f) => f.id !== id) });
    onShowToast('FAQ ডিলিট করা হয়েছে!');
  };

  const updateFAQ = (id: string, field: keyof FAQItem, val: string) => {
    setFormData({
      ...formData,
      faqs: formData.faqs.map((f) => (f.id === id ? { ...f, [field]: val } : f)),
    });
  };

  const navItems: { id: TabType; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'orders', label: 'কাস্টমার অর্ডার ড্যাশবোর্ড', icon: <ShoppingCart className="w-4 h-4 text-emerald-400" />, badge: pendingOrdersCount },
    { id: 'traffic', label: 'ট্রাফিক ও ভিজিটর সেকশন', icon: <Activity className="w-4 h-4 text-purple-400" /> },
    { id: 'sections', label: 'সেকশন অন/অফ (Visibility)', icon: <Sliders className="w-4 h-4 text-pink-400" /> },
    { id: 'header', label: 'হেডার লোগো ও বাটন সেটআপ', icon: <Sparkles className="w-4 h-4 text-amber-400" /> },
    { id: 'general', label: 'হিরো সেকশন', icon: <Settings className="w-4 h-4 text-purple-400" /> },
    { id: 'delivery', label: 'এক্সেস ও মেসেজ সেটিংস', icon: <KeyRound className="w-4 h-4 text-amber-400" /> },
    { id: 'links', label: 'পেমেন্ট ও হেল্পলাইন', icon: <CreditCard className="w-4 h-4 text-emerald-400" /> },
    { id: 'packages', label: 'প্যাকেজ মেগা তালিকা', icon: <Layers className="w-4 h-4 text-amber-400" /> },
    { id: 'categories', label: 'ক্যাটালগ আইটেমস', icon: <HardDrive className="w-4 h-4 text-sky-400" /> },
    { id: 'screenshots', label: 'স্ক্রিনশট গ্যালারি', icon: <ImageIcon className="w-4 h-4 text-rose-400" /> },
    { id: 'reviews', label: 'কাস্টমার রিভিউজ', icon: <MessageSquare className="w-4 h-4 text-indigo-400" /> },
    { id: 'faqs', label: 'প্রশ্ন ও উত্তর (FAQ)', icon: <HelpCircle className="w-4 h-4 text-teal-400" /> },
    { id: 'security', label: 'এডমিন সিকিউরিটি', icon: <Lock className="w-4 h-4 text-red-400" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-slate-100 flex flex-col w-screen h-screen overflow-hidden font-['Hind_Siliguri',sans-serif]">
      
      {/* FULL-SCREEN TOP NAVIGATION HEADER */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 px-4 sm:px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#6C2CF1] to-[#4F19C8] flex items-center justify-center text-white shadow-lg shadow-purple-500/30">
            <ShieldCheck className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-tight text-white">
              অ্যাডমিন প্যানেল
            </h1>
          </div>
        </div>

        {/* Top Header Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={handleExportJSON}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 transition-colors"
            title="ব্যাকআপ ফাইল ডাউনলোড করুন"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>কনফিগ ব্যাকআপ</span>
          </button>

          <label className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700 transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-emerald-400" />
            <span>ইম্পোর্ট</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          <button
            onClick={handleSave}
            className="px-4 py-2 bg-gradient-to-r from-[#6C2CF1] to-[#4F19C8] hover:from-[#581C87] hover:to-[#3B0764] text-white text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4 text-amber-300" />
            <span>সেভ করুন</span>
          </button>

          <button
            onClick={onLogout || onClose}
            className="px-3 py-2 bg-red-950/90 hover:bg-red-800 border border-red-700/80 text-red-200 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
            title="সিকিউরভাবে লগআউট করুন"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span className="hidden sm:inline">লগআউট</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors ml-1"
            title="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* LEFT SIDEBAR NAVIGATION */}
        <aside className="w-full md:w-64 bg-slate-900/90 border-r border-slate-800 p-3 shrink-0 flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-y-auto no-scrollbar">
          <div className="px-3 py-2 text-[11px] font-bold text-slate-500 uppercase tracking-wider hidden md:block">
            কন্ট্রোল সেকশনসমূহ
          </div>

          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer text-left w-full ${
                  isActive
                    ? 'bg-[#6C2CF1] text-white shadow-md shadow-purple-900/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}

          <div className="mt-auto pt-4 border-t border-slate-800 hidden md:flex flex-col gap-2">
            <button
              onClick={onLogout || onClose}
              className="w-full px-3 py-2.5 bg-red-950/80 hover:bg-red-900 text-red-200 text-xs font-bold rounded-xl border border-red-800/80 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-red-400" />
              <span>এডমিন লগআউট (Logout)</span>
            </button>

            <button
              onClick={handleResetDefaults}
              className="w-full px-3 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-[11px] font-bold rounded-xl border border-slate-700/80 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ডিফল্ট রিস্টোর</span>
            </button>
          </div>
        </aside>

        {/* RIGHT FORM / DASHBOARD WORKSPACE AREA */}
        <main className="flex-1 bg-slate-950 p-3 sm:p-6 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto space-y-6 pb-12">
            
            {/* TAB 0: CUSTOMER ORDERS TRACKING DASHBOARD */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                
                {/* Dashboard KPI Metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                  
                  <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between text-slate-400">
                      <span className="text-xs font-bold">মোট অর্ডার</span>
                      <ShoppingCart className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl sm:text-3xl font-black text-white">{totalOrdersCount}</span>
                      <span className="text-[11px] text-slate-500 block">সর্বমোট অর্ডার তথ্য</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-amber-500/30 p-4 rounded-2xl flex flex-col justify-between shadow-sm bg-amber-500/5">
                    <div className="flex items-center justify-between text-amber-400">
                      <span className="text-xs font-bold">পেন্ডিং অর্ডার</span>
                      <Clock className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl sm:text-3xl font-black text-amber-300">{pendingOrdersCount}</span>
                      <span className="text-[11px] text-amber-500/80 block">যাচাইয়ের অপেক্ষায়</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-blue-500/30 p-4 rounded-2xl flex flex-col justify-between shadow-sm bg-blue-500/5">
                    <div className="flex items-center justify-between text-blue-400">
                      <span className="text-xs font-bold">প্রসেসিং</span>
                      <RefreshCw className="w-4 h-4 text-blue-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl sm:text-3xl font-black text-blue-300">{processingOrdersCount}</span>
                      <span className="text-[11px] text-blue-400/80 block">এক্সেস প্রদানাধীন</span>
                    </div>
                  </div>

                  <div className="bg-slate-900/90 border border-emerald-500/30 p-4 rounded-2xl flex flex-col justify-between shadow-sm bg-emerald-500/5">
                    <div className="flex items-center justify-between text-emerald-400">
                      <span className="text-xs font-bold">সম্পন্ন (Done)</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl sm:text-3xl font-black text-emerald-300">{completedOrdersCount}</span>
                      <span className="text-[11px] text-emerald-500/80 block">সাফল্যের সাথে ডেলিভার্ড</span>
                    </div>
                  </div>

                  <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-[#6C2CF1]/20 via-slate-900 to-purple-900/20 border border-purple-500/40 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                    <div className="flex items-center justify-between text-purple-300">
                      <span className="text-xs font-bold">মোট বিক্রি আয়</span>
                      <Sparkles className="w-4 h-4 text-amber-300" />
                    </div>
                    <div className="mt-3">
                      <span className="text-2xl sm:text-3xl font-black text-amber-300">
                        {config.currencySymbol}{totalRevenue.toLocaleString()}
                      </span>
                      <span className="text-[11px] text-purple-300/80 block">মোট সংগৃহীত পেমেন্ট</span>
                    </div>
                  </div>

                </div>

                {/* Dashboard Header Bar & Controls */}
                <div className="bg-slate-900/80 border border-slate-800 p-4 sm:p-5 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5 text-[#6C2CF1]" />
                        <span>কাস্টমার অর্ডার ও ট্রানজেকশন লিস্ট</span>
                      </h2>
                      <p className="text-xs text-slate-400 mt-0.5">
                        গ্রাহকদের নাম, ফোন নম্বর, ঠিকানা, ইমেইল, পেমেন্ট মাধ্যম ও TrxID ট্রাক করুন
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                      <button
                        onClick={() => setIsManualOrderModalOpen(true)}
                        className="px-3 py-2 bg-[#6C2CF1] hover:bg-[#581C87] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>ম্যানুয়াল অর্ডার</span>
                      </button>

                      <button
                        onClick={handleClearAllOrders}
                        className="px-3 py-2 bg-red-950/80 hover:bg-red-800 text-red-200 border border-red-700/80 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-md"
                        title="সমস্ত কাস্টমার অর্ডার ডাটা মুছে ফেলার জন্য ক্লিক করুন"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                        <span>সব অর্ডার ক্লিয়ার</span>
                      </button>

                      <button
                        onClick={handleExportCSV}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="CSV ফাইলে এক্সপোর্ট করুন"
                      >
                        <FileSpreadsheet className="w-4 h-4" />
                        <span className="hidden sm:inline">CSV ডাউনলোড</span>
                      </button>
                    </div>
                  </div>

                  {/* Search and Filters Bar */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    {/* Search Input */}
                    <div className="sm:col-span-6 relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={orderSearchQuery}
                        onChange={(e) => setOrderSearchQuery(e.target.value)}
                        placeholder="নাম, ফোন, ইমেইল, ঠিকানা বা TrxID লিখে খুঁজুন..."
                        className="w-full bg-slate-800/90 border border-slate-700 focus:border-[#6C2CF1] text-white text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-xl outline-none transition-colors"
                      />
                      {orderSearchQuery && (
                        <button
                          onClick={() => setOrderSearchQuery('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                        >
                          ✕
                        </button>
                      )}
                    </div>

                    {/* Status Filter */}
                    <div className="sm:col-span-3">
                      <select
                        value={orderStatusFilter}
                        onChange={(e) => setOrderStatusFilter(e.target.value as any)}
                        className="w-full bg-slate-800/90 border border-slate-700 text-white text-xs sm:text-sm px-3 py-2.5 rounded-xl outline-none focus:border-[#6C2CF1]"
                      >
                        <option value="all">সব স্ট্যাটাস ({orders.length})</option>
                        <option value="pending">⏳ পেন্ডিং ({pendingOrdersCount})</option>
                        <option value="processing">🔄 প্রসেসিং ({processingOrdersCount})</option>
                        <option value="completed">✅ সম্পন্ন ({completedOrdersCount})</option>
                        <option value="cancelled">❌ বাতিল</option>
                      </select>
                    </div>

                    {/* Payment Method Filter */}
                    <div className="sm:col-span-3">
                      <select
                        value={orderPaymentFilter}
                        onChange={(e) => setOrderPaymentFilter(e.target.value)}
                        className="w-full bg-slate-800/90 border border-slate-700 text-white text-xs sm:text-sm px-3 py-2.5 rounded-xl outline-none focus:border-[#6C2CF1]"
                      >
                        <option value="all">সব পেমেন্ট মাধ্যম</option>
                        <option value="bkash">bKash (বিকাশ)</option>
                        <option value="nagad">Nagad (নগদ)</option>
                        <option value="rocket">Rocket (রকেট)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* ORDERS TABLE CONTAINER */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
                  {filteredOrders.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 space-y-3">
                      <ShoppingCart className="w-12 h-12 text-slate-600 mx-auto opacity-50" />
                      <p className="text-sm font-semibold">কোনো অর্ডার পাওয়া যায়নি!</p>
                      <p className="text-xs text-slate-500">
                        সার্চ ফিল্টার পরিবর্তন করুন অথবা নতুন কাস্টমার অর্ডারের জন্য অপেক্ষা করুন।
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-800/80 text-slate-400 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800">
                          <tr>
                            <th className="p-3.5 sm:p-4">অর্ডার আইডি ও তারিখ</th>
                            <th className="p-3.5 sm:p-4">গ্রাহকের তথ্য</th>
                            <th className="p-3.5 sm:p-4">টাকা পাঠানোর নম্বর</th>
                            <th className="p-3.5 sm:p-4">পেমেন্ট ও TrxID</th>
                            <th className="p-3.5 sm:p-4">মূল্য</th>
                            <th className="p-3.5 sm:p-4">স্ট্যাটাস</th>
                            <th className="p-3.5 sm:p-4 text-center">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80">
                          {filteredOrders.map((order) => (
                            <tr key={order.id} className="hover:bg-slate-800/40 transition-colors">
                              
                              {/* Order ID & Date */}
                              <td className="p-3.5 sm:p-4 whitespace-nowrap">
                                <span className="font-mono font-bold text-purple-400 text-xs block">
                                  {order.id}
                                </span>
                                <span className="text-[10px] font-mono font-bold text-amber-300 bg-amber-950/80 border border-amber-800/80 px-1.5 py-0.5 rounded mt-1 inline-block" title="Firebase সিকিউরিটি এক্সেস কোড">
                                  🛡️ {order.securityCode || (order.id ? `SEC-${order.id.replace('ORD-', '')}` : 'SEC-N/A')}
                                </span>
                                <span className="text-[11px] text-slate-400 block mt-0.5">
                                  {order.createdAt}
                                </span>
                              </td>

                              {/* Customer Details */}
                              <td className="p-3.5 sm:p-4">
                                <span className="font-bold text-white text-xs block">
                                  {order.customerName}
                                </span>
                                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                                  <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                                  <span className="font-mono">{order.customerPhone}</span>
                                </div>
                                {order.customerEmail && order.customerEmail !== 'দেওয়া হয়নি' && (
                                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mt-0.5">
                                    <Mail className="w-3 h-3 text-sky-400 shrink-0" />
                                    <span>{order.customerEmail}</span>
                                  </div>
                                )}
                              </td>

                              {/* Sender Phone Number */}
                              <td className="p-3.5 sm:p-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5 text-slate-200">
                                  <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                  <span className="font-mono font-bold text-amber-300 text-xs sm:text-sm">
                                    {order.senderPhone || order.customerPhone || 'দেওয়া হয়নি'}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400 block mt-0.5">
                                  মেথড: <strong className="text-slate-200 uppercase">{order.paymentMethod}</strong>
                                </span>
                              </td>

                              {/* Payment & TrxID */}
                              <td className="p-3.5 sm:p-4 whitespace-nowrap">
                                <div className="flex items-center gap-1.5 mb-1">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                                      order.paymentMethod === 'bkash'
                                        ? 'bg-pink-950 text-pink-400 border border-pink-800'
                                        : order.paymentMethod === 'nagad'
                                        ? 'bg-orange-950 text-orange-400 border border-orange-800'
                                        : 'bg-purple-950 text-purple-400 border border-purple-800'
                                    }`}
                                  >
                                    {order.paymentMethod}
                                  </span>
                                </div>
                                <div className="text-xs font-mono font-bold text-amber-300">
                                  TrxID: {order.transactionId}
                                </div>
                              </td>

                              {/* Amount */}
                              <td className="p-3.5 sm:p-4 whitespace-nowrap">
                                <span className="font-black text-amber-300 text-sm">
                                  {config.currencySymbol}{order.amount || config.currentPrice}
                                </span>
                              </td>

                              {/* Status Dropdown Select */}
                              <td className="p-3.5 sm:p-4 whitespace-nowrap">
                                <select
                                  value={order.status}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold outline-none border cursor-pointer ${
                                    order.status === 'completed'
                                      ? 'bg-emerald-950 text-emerald-300 border-emerald-700/60'
                                      : order.status === 'processing'
                                      ? 'bg-blue-950 text-blue-300 border-blue-700/60'
                                      : order.status === 'cancelled'
                                      ? 'bg-red-950 text-red-300 border-red-700/60'
                                      : 'bg-amber-950 text-amber-300 border-amber-700/60'
                                  }`}
                                >
                                  <option value="pending">⏳ পেন্ডিং</option>
                                  <option value="processing">🔄 প্রসেসিং</option>
                                  <option value="completed">✅ সম্পন্ন</option>
                                  <option value="cancelled">❌ বাতিল</option>
                                </select>
                              </td>

                              {/* Actions */}
                              <td className="p-3.5 sm:p-4 whitespace-nowrap text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {/* 1st WhatsApp Button: Order Confirmation */}
                                  <button
                                    onClick={() => handleOpenCustomerWhatsApp(order)}
                                    className="p-1.5 text-emerald-400 hover:text-white bg-emerald-950/80 hover:bg-emerald-600 rounded-lg border border-emerald-700 transition-colors flex items-center justify-center"
                                    title="১ম মেসেজ: অর্ডার কনফার্মেশন মেসেজ পাঠান"
                                  >
                                    <MessageCircle className="w-4 h-4" />
                                  </button>

                                  {/* 2nd WhatsApp Button: Bundle Access Delivery */}
                                  <button
                                    onClick={() => handleOpenCustomerDeliveryWhatsApp(order)}
                                    className="p-1.5 text-amber-300 hover:text-white bg-purple-950/90 hover:bg-purple-600 rounded-lg border border-purple-700/80 transition-colors flex items-center justify-center shadow-sm"
                                    title="২য় মেসেজ: প্রোডাক্ট এক্সেস লিংক, পাসওয়ার্ড ও সিকিউরিটি কোড মেসেজ পাঠান"
                                  >
                                    <KeyRound className="w-4 h-4 text-amber-300" />
                                  </button>

                                  {/* View Details */}
                                  <button
                                    onClick={() => setSelectedOrderDetails(order)}
                                    className="p-1.5 text-sky-400 hover:text-white bg-sky-950/60 hover:bg-sky-600 rounded-lg border border-sky-800 transition-colors"
                                    title="অর্ডারের বিবরণ দেখুন"
                                  >
                                    <Eye className="w-4 h-4" />
                                  </button>

                                  {/* Delete */}
                                  <button
                                    onClick={() => handleDeleteOrder(order.id)}
                                    className="p-1.5 text-red-400 hover:text-white bg-red-950/60 hover:bg-red-600 rounded-lg border border-red-800 transition-colors"
                                    title="অর্ডার ডিলিট করুন"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>

                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>প্রদর্শিত মোট অর্ডার: {filteredOrders.length} টি</span>
                    {orders.length > 0 && (
                      <button
                        onClick={handleClearAllOrders}
                        className="text-red-400 hover:text-red-300 text-[11px] underline cursor-pointer"
                      >
                        সমস্ত অর্ডার হিস্ট্রি ক্লিয়ার করুন
                      </button>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB: WEBSITE TRAFFIC & ANALYTICS */}
            {activeTab === 'traffic' && (
              <TrafficSection orders={orders} onShowToast={onShowToast} />
            )}

            {/* TAB: WEBSITE SECTION VISIBILITY CONTROL */}
            {activeTab === 'sections' && (
              <div className="space-y-6">
                
                {/* TOP HEADER SUMMARY CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-amber-300 font-extrabold text-base mb-1">
                      <Sliders className="w-5 h-5 text-pink-400" />
                      <span>ওয়েবসাইট সেকশন অন/অফ কাস্টমাইজেশন (Section Visibility)</span>
                    </div>
                    <p className="text-xs text-slate-400 max-w-xl">
                      আপনার ওয়েবসাইটের যেকোনো সেকশন (যেমন: কাস্টমার রিভিউ, ডেমো ভিডিও, FAQ ইত্যাদি) এক ক্লিকে হাইড (লুকানো) অথবা শো (দৃশ্যমান) করতে পারবেন।
                    </p>
                  </div>

                  {/* BULK TOGGLE BUTTONS */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          sectionVisibility: {
                            hero: true,
                            demo: true,
                            packageOverview: true,
                            whatsInside: true,
                            productPreview: true,
                            whyChoose: true,
                            customerReviews: true,
                            faq: true,
                            order: true,
                            stickyBottomBar: true,
                          },
                        });
                        onShowToast('সকল সেকশন ওয়েবসাইটে চালু (Show) করা হয়েছে!');
                      }}
                      className="px-3.5 py-2 bg-emerald-950/80 hover:bg-emerald-800 text-emerald-200 border border-emerald-700/80 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-emerald-300" />
                      <span>সব অন (Show All)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          sectionVisibility: {
                            hero: false,
                            demo: false,
                            packageOverview: false,
                            whatsInside: false,
                            productPreview: false,
                            whyChoose: false,
                            customerReviews: false,
                            faq: false,
                            order: false,
                            stickyBottomBar: false,
                          },
                        });
                        onShowToast('সকল সেকশন হাইড (Hide) করা হয়েছে!');
                      }}
                      className="px-3.5 py-2 bg-red-950/80 hover:bg-red-800 text-red-200 border border-red-700/80 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <EyeOff className="w-3.5 h-3.5 text-red-300" />
                      <span>সব অফ (Hide All)</span>
                    </button>
                  </div>
                </div>

                {/* SECTIONS GRID */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      key: 'hero' as keyof SectionVisibility,
                      title: '১. হিরো ব্যানার সেকশন (Hero Banner)',
                      desc: 'ওয়েবসাইটের প্রারম্ভিক টাইটেল, অফার প্রাইস, কাউন্টডাউন টাইমার এবং ব্যানার ইমেজ',
                      icon: <Sparkles className="w-5 h-5 text-amber-400" />,
                    },
                    {
                      key: 'demo' as keyof SectionVisibility,
                      title: '২. ডেমো ভিডিও ও ড্রাইভ প্রিভিউ (Demo Video & Drive)',
                      desc: 'ইউটিউব ডেমো ভিডিও, ফাইল প্রিভিউ এবং ফ্রি গুগল ড্রাইভ এক্সেস লিংক সেকশন',
                      icon: <Youtube className="w-5 h-5 text-red-400" />,
                    },
                    {
                      key: 'packageOverview' as keyof SectionVisibility,
                      title: '৩. প্যাকেজ ওভারভিউ কার্ডস (Package Overview)',
                      desc: 'বান্ডেলের প্রধান হাইলাইট মেগা কার্ড এবং আইকন গ্রিড',
                      icon: <Layers className="w-5 h-5 text-amber-400" />,
                    },
                    {
                      key: 'whatsInside' as keyof SectionVisibility,
                      title: '৪. কি কি থাকছে ক্যাটালগ সেকশন (What\'s Inside)',
                      desc: 'ক্যাটাগরি ভিত্তিক বিস্তারিত ফাইল তালিকা ও ফিল্টার ইন্টারেক্টিভ ক্যাটালগ',
                      icon: <HardDrive className="w-5 h-5 text-sky-400" />,
                    },
                    {
                      key: 'productPreview' as keyof SectionVisibility,
                      title: '৫. স্ক্রিনশট গ্যালারি (Product Screenshots)',
                      desc: 'প্যাকেজের অরিজিনাল ড্রাইভের লাইভ হাই-রেজুলেশন স্ক্রিনশট গ্যালারি',
                      icon: <ImageIcon className="w-5 h-5 text-rose-400" />,
                    },
                    {
                      key: 'whyChoose' as keyof SectionVisibility,
                      title: '৬. কেন আমাদের প্যাকেজ নিবেন (Why Choose Us)',
                      desc: 'লাইফটাইম এক্সেস, ইনস্ট্যান্ট ডেলিভারি ও প্রধান সুফল সমূহ',
                      icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
                    },
                    {
                      key: 'customerReviews' as keyof SectionVisibility,
                      title: '৭. কাস্টমারদের রিভিউ সেকশন (Customer Reviews)',
                      desc: 'গ্রাহকদের ফেসবুক ও অনলাইন সতস্পুর্ত মতামত, রেটিং ও রিভিউ কার্ডসমূহ',
                      icon: <MessageSquare className="w-5 h-5 text-indigo-400" />,
                    },
                    {
                      key: 'faq' as keyof SectionVisibility,
                      title: '৮. প্রশ্ন ও উত্তর সেকশন (FAQ Section)',
                      desc: 'কাস্টমারদের সচরাচর জিজ্ঞাসিত প্রশ্ন ও স্পষ্ট উত্তর তালিকা',
                      icon: <HelpCircle className="w-5 h-5 text-teal-400" />,
                    },
                    {
                      key: 'order' as keyof SectionVisibility,
                      title: '৯. কাস্টমার অর্ডার ও পেমেন্ট ফর্ম (Order Form)',
                      desc: 'কাস্টমারের নাম, মোবাইল, বিকাশ/নগদ পেমেন্ট ফর্ম ও অর্ডার জমা দেওয়ার সেকশন',
                      icon: <ShoppingCart className="w-5 h-5 text-emerald-400" />,
                    },
                    {
                      key: 'stickyBottomBar' as keyof SectionVisibility,
                      title: '১০. স্টিকি বটম অর্ডার বার (Sticky Bottom CRO Bar)',
                      desc: 'মোবাইল ও ডেসকটপে স্ক্রিনের একদম নিচে সর্বদা ভেসে থাকা দ্রুত অর্ডার বাটন',
                      icon: <Monitor className="w-5 h-5 text-purple-400" />,
                    },
                  ].map((sec) => {
                    const isVisible = formData.sectionVisibility?.[sec.key] !== false;
                    return (
                      <div
                        key={sec.key}
                        className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 ${
                          isVisible
                            ? 'bg-slate-900/90 border-slate-700/80 shadow-lg'
                            : 'bg-slate-950/60 border-slate-800/80 opacity-70'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              <div className="p-2 bg-slate-800 rounded-xl border border-slate-700/60 shrink-0">
                                {sec.icon}
                              </div>
                              <h3 className="text-sm font-extrabold text-white">{sec.title}</h3>
                            </div>

                            {/* VISIBILITY BADGE */}
                            <span
                              className={`text-[10px] font-black px-2.5 py-1 rounded-full border shrink-0 flex items-center gap-1 ${
                                isVisible
                                  ? 'bg-emerald-950/90 text-emerald-300 border-emerald-700/80 shadow-sm'
                                  : 'bg-red-950/80 text-red-300 border-red-800/80'
                              }`}
                            >
                              {isVisible ? (
                                <>
                                  <Eye className="w-3 h-3 text-emerald-400" />
                                  <span>SHOW (চালু)</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3 h-3 text-red-400" />
                                  <span>HIDE (বন্ধ)</span>
                                </>
                              )}
                            </span>
                          </div>

                          <p className="text-xs text-slate-400 pl-11">{sec.desc}</p>
                        </div>

                        {/* TOGGLE BUTTON */}
                        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                          <span className="text-[11px] text-slate-400 font-semibold">
                            স্ট্যাটাস: <strong className={isVisible ? 'text-emerald-400' : 'text-red-400'}>{isVisible ? 'ভিজিবল' : 'লুকানো (হাইড)'}</strong>
                          </span>

                          <button
                            type="button"
                            onClick={() => {
                              const currentVis = formData.sectionVisibility || {
                                hero: true,
                                demo: true,
                                packageOverview: true,
                                whatsInside: true,
                                productPreview: true,
                                whyChoose: true,
                                customerReviews: true,
                                faq: true,
                                order: true,
                                stickyBottomBar: true,
                              };
                              const nextVal = currentVis[sec.key] === false ? true : false;
                              const updatedVis = {
                                ...currentVis,
                                [sec.key]: nextVal,
                              };
                              setFormData({
                                ...formData,
                                sectionVisibility: updatedVis,
                              });
                              onShowToast(`${sec.title.split('(')[0].trim()} ${nextVal ? 'ওয়েবসাইটে চালু (Show) করা হয়েছে' : 'ওয়েবসাইট থেকে বন্ধ (Hide) করা হয়েছে'}!`);
                            }}
                            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                              isVisible
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                            }`}
                          >
                            {isVisible ? (
                              <>
                                <ToggleRight className="w-5 h-5 text-amber-300" />
                                <span>হাইড করতে ক্লিক করুন</span>
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-5 h-5 text-slate-400" />
                                <span>শো করতে ক্লিক করুন</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* TAB: HEADER & LOGO CUSTOMIZATION */}
            {activeTab === 'header' && (
              <div className="space-y-6">
                
                {/* LIVE PREVIEW HEADER BOX */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2 text-amber-400 font-black text-sm">
                      <Eye className="w-4 h-4" />
                      <span>লাইভ হেডার প্রিভিউ (Live Website Header Preview)</span>
                    </div>
                    <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800/80 px-2.5 py-0.5 rounded-full font-bold">
                      ওয়েবসাইটে যা দেখাবে
                    </span>
                  </div>

                  {/* Simulated Top Notice Bar */}
                  {formData.headerNoticeText && (
                    <div className={`bg-gradient-to-r from-[#6C2CF1] via-[#4F19C8] to-[#6C2CF1] text-white ${fontSizesMap[formData.headerNoticeSize || 'xs'] || 'text-xs'} ${fontWeightsMap[formData.headerNoticeWeight || 'bold'] || 'font-bold'} py-1.5 px-4 text-center rounded-xl flex items-center justify-center gap-2 shadow-inner`}>
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse shrink-0" />
                      <span className="truncate">{formData.headerNoticeText}</span>
                    </div>
                  )}

                  {/* Simulated Header Row */}
                  <div className="bg-white/95 text-slate-800 p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C2CF1] to-[#4F19C8] flex items-center justify-center text-white shadow-md shrink-0 overflow-hidden">
                        {formData.logoImageUrl ? (
                          <img src={formData.logoImageUrl} alt="Logo" className="w-full h-full object-cover" />
                        ) : (
                          <Sparkles className="w-5 h-5 text-amber-300" />
                        )}
                      </div>
                      <div>
                        <span className={`${fontSizesMap[formData.logoTextSize || 'sm'] || 'text-sm'} ${fontWeightsMap[formData.logoTextWeight || 'bold'] || 'font-bold'} text-slate-800 block leading-tight`}>
                          {formData.logoText || 'ওয়েবসাইটের নাম'}
                        </span>
                        <span className={`${fontSizesMap[formData.logoSubtextSize || 'base'] || 'text-base'} ${fontWeightsMap[formData.logoSubtextWeight || 'black'] || 'font-black'} text-[#6C2CF1] tracking-tight block leading-tight uppercase`}>
                          {formData.logoSubtext || 'SUBTITLE / TAGLINE'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="px-4 py-2 bg-[#6C2CF1] text-white text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-amber-300" />
                      <span>{formData.contactButtonText || 'অর্ডার করুন'}</span>
                    </button>
                  </div>
                </div>

                {/* LOGO & BRAND NAME CUSTOMIZATION CARD */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-base font-extrabold text-amber-300 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>১. ওয়েবসাইট লোগো ও টেক্সট সেটিংস</span>
                  </h2>

                  {/* Logo Image Settings */}
                  <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    <label className="block text-xs font-bold text-amber-300">
                      লোগো পিকচার বা আইকন আপলোড (Logo Setup)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      লোগো ব্যবহারের জন্য কম্পিউটার/মোবাইল থেকে সরাসরি ছবি আপলোড করুন অথবা পিকচারের লিংক (URL) দিন।
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-8">
                        <input
                          type="text"
                          name="logoImageUrl"
                          placeholder="https://example.com/my-logo.png"
                          value={formData.logoImageUrl || ''}
                          onChange={handleChange}
                          className="w-full bg-slate-800 border border-slate-700 text-amber-300 font-mono px-3.5 py-2.5 rounded-xl text-xs outline-none focus:border-[#6C2CF1]"
                        />
                      </div>

                      <div className="sm:col-span-4 flex items-center gap-2">
                        <label className="flex-1 px-3 py-2.5 bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center">
                          <Upload className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          <span>ছবি আপলোড</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (uploadEvent) => {
                                  const result = uploadEvent.target?.result as string;
                                  setFormData({ ...formData, logoImageUrl: result });
                                  onShowToast('লোগো ছবি সফলভাবে আপলোড করা হয়েছে!');
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                        </label>

                        {formData.logoImageUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, logoImageUrl: '' });
                              onShowToast('কাস্টম লোগো মুছে ফেলা হয়েছে!');
                            }}
                            className="p-2.5 bg-red-950 hover:bg-red-800 text-red-300 border border-red-800 rounded-xl transition-colors cursor-pointer"
                            title="লোগো রিমুভ করুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {formData.logoImageUrl && (
                      <div className="flex items-center gap-3 pt-2">
                        <span className="text-[11px] text-slate-400 font-bold">লোগো প্রিভিউ:</span>
                        <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 p-1 flex items-center justify-center">
                          <img src={formData.logoImageUrl} alt="Logo preview" className="w-full h-full object-contain rounded-lg" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Brand Title and Subtitle Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        প্রধান নাম / টাইটেল (Main Title)
                      </label>
                      <input
                        type="text"
                        name="logoText"
                        value={formData.logoText}
                        onChange={handleChange}
                        placeholder="যেমন: বাংলাদেশের সবচেয়ে বড়"
                        className="w-full bg-slate-800 border border-slate-700 text-white font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1]"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">হেডারে লোগোর পাশে উপরে দেখাবে</span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        সাবটাইটেল / ব্র্যান্ড ট্যাগলাইন (Subtext / Tagline)
                      </label>
                      <input
                        type="text"
                        name="logoSubtext"
                        value={formData.logoSubtext}
                        onChange={handleChange}
                        placeholder="যেমন: CREATOR MEGA BUNDLE"
                        className="w-full bg-slate-800 border border-slate-700 text-purple-300 font-black px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1] uppercase"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">প্রধান নামের নিচে দেখাবে</span>
                    </div>
                  </div>

                  {/* Top Notice Bar Setup */}
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <label className="block text-xs font-bold text-emerald-400 mb-1">
                      হেডারের স্পেশাল নোটিশ / ঘোষণা বার (Top Announcement Bar)
                    </label>
                    <input
                      type="text"
                      name="headerNoticeText"
                      value={formData.headerNoticeText || ''}
                      onChange={handleChange}
                      placeholder="যেমন: 🔥 বিশেষ অফার! সীমিত সময়ের জন্য মেগা প্যাকেজে ৯০% ছাড় চলছে!"
                      className="w-full bg-slate-800 border border-slate-700 text-emerald-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Header Button and Contact Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        হেডার অ্যাকশন বাটন টেক্সট (Button Label)
                      </label>
                      <input
                        type="text"
                        name="contactButtonText"
                        value={formData.contactButtonText}
                        onChange={handleChange}
                        placeholder="অর্ডার করুন"
                        className="w-full bg-slate-800 border border-slate-700 text-white px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        হেডার কন্টাক্ট নম্বর (WhatsApp Number)
                      </label>
                      <input
                        type="text"
                        name="contactWhatsAppNumber"
                        value={formData.contactWhatsAppNumber}
                        onChange={handleChange}
                        placeholder="01617944964"
                        className="w-full bg-slate-800 border border-slate-700 text-emerald-300 font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                </div>

                {/* FONT SIZE & WEIGHT CUSTOMIZATION CARD */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                  <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-amber-300 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-amber-400" />
                      <span>২. ফন্ট সাইজ ও থিকনেস স্টাইলিং (Font Size & Weight Customization)</span>
                    </h2>
                    <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded-full font-bold">
                      বড়/ছোট ও মোটা/পাতলা করুন
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    এখানে আপনি হেডারের প্রতিটি লেখার ফন্ট বড়-ছোট (Size) এবং মোটা-পাতলা (Weight / Boldness) পরিবর্তন করতে পারবেন।
                  </p>

                  <div className="space-y-4">
                    {/* 1. Main Title Font Controls */}
                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="text-xs font-extrabold text-amber-300 flex items-center justify-between">
                        <span>ক) প্রধান টাইটেল ফন্ট স্টাইল (Main Title Font)</span>
                        <span className="text-[11px] font-bold text-white bg-slate-800 px-2 py-0.5 rounded">
                          {formData.logoText || 'বাংলাদেশের সবচেয়ে বড়'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            ফন্ট সাইজ (Font Size - বড় / ছোট)
                          </label>
                          <select
                            name="logoTextSize"
                            value={formData.logoTextSize || 'sm'}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-white font-bold px-3 py-2 rounded-xl text-xs outline-none focus:border-[#6C2CF1]"
                          >
                            <option value="xs">XS - অতি ছোট (Extra Small)</option>
                            <option value="sm">SM - ছোট (Small - Default)</option>
                            <option value="base">Base - মাঝারি (Standard)</option>
                            <option value="lg">LG - বড় (Large)</option>
                            <option value="xl">XL - খুব বড় (Extra Large)</option>
                            <option value="2xl">2XL - বিশাল (Huge)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            ফন্ট থিকনেস (Font Weight - মোটা / পাতলা)
                          </label>
                          <select
                            name="logoTextWeight"
                            value={formData.logoTextWeight || 'bold'}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-white font-bold px-3 py-2 rounded-xl text-xs outline-none focus:border-[#6C2CF1]"
                          >
                            <option value="normal">Normal - পাতলা (Regular 400)</option>
                            <option value="medium">Medium - সাধারণ (500)</option>
                            <option value="semibold">SemiBold - মাঝারি মোটা (600)</option>
                            <option value="bold">Bold - মোটা (Bold 700 - Default)</option>
                            <option value="extrabold">ExtraBold - অনেক মোটা (800)</option>
                            <option value="black">Black - সর্বোচ্চ মোটা (900)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* 2. Subtitle Font Controls */}
                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="text-xs font-extrabold text-purple-300 flex items-center justify-between">
                        <span>খ) সাবটাইটেল / ব্র্যান্ড ট্যাগলাইন ফন্ট (Subtitle Font)</span>
                        <span className="text-[11px] font-black text-purple-300 uppercase bg-slate-800 px-2 py-0.5 rounded">
                          {formData.logoSubtext || 'CREATOR MEGA BUNDLE'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            ফন্ট সাইজ (Font Size - বড় / ছোট)
                          </label>
                          <select
                            name="logoSubtextSize"
                            value={formData.logoSubtextSize || 'base'}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-purple-300 font-bold px-3 py-2 rounded-xl text-xs outline-none focus:border-[#6C2CF1]"
                          >
                            <option value="xs">XS - অতি ছোট (Extra Small)</option>
                            <option value="sm">SM - ছোট (Small)</option>
                            <option value="base">Base - মাঝারি (Standard - Default)</option>
                            <option value="lg">LG - বড় (Large)</option>
                            <option value="xl">XL - খুব বড় (Extra Large)</option>
                            <option value="2xl">2XL - বিশাল (Huge)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            ফন্ট থিকনেস (Font Weight - মোটা / পাতলা)
                          </label>
                          <select
                            name="logoSubtextWeight"
                            value={formData.logoSubtextWeight || 'black'}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-purple-300 font-bold px-3 py-2 rounded-xl text-xs outline-none focus:border-[#6C2CF1]"
                          >
                            <option value="normal">Normal - পাতলা (Regular 400)</option>
                            <option value="medium">Medium - সাধারণ (500)</option>
                            <option value="semibold">SemiBold - মাঝারি মোটা (600)</option>
                            <option value="bold">Bold - মোটা (Bold 700)</option>
                            <option value="extrabold">ExtraBold - অনেক মোটা (800)</option>
                            <option value="black">Black - সর্বোচ্চ মোটা (900 - Default)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* 3. Announcement Bar Font Controls */}
                    <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                      <div className="text-xs font-extrabold text-emerald-400 flex items-center justify-between">
                        <span>গ) ঘোষণা / নোটিশ বার ফন্ট (Notice Bar Font)</span>
                        <span className="text-[11px] font-bold text-emerald-300 bg-slate-800 px-2 py-0.5 rounded truncate max-w-[180px]">
                          {formData.headerNoticeText || 'নোটিশ টেক্সট'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            ফন্ট সাইজ (Font Size)
                          </label>
                          <select
                            name="headerNoticeSize"
                            value={formData.headerNoticeSize || 'xs'}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-emerald-300 font-bold px-3 py-2 rounded-xl text-xs outline-none focus:border-emerald-500"
                          >
                            <option value="xs">XS - অতি ছোট (Extra Small - Default)</option>
                            <option value="sm">SM - ছোট (Small)</option>
                            <option value="base">Base - মাঝারি (Standard)</option>
                            <option value="lg">LG - বড় (Large)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold text-slate-300 mb-1">
                            ফন্ট থিকনেস (Font Weight)
                          </label>
                          <select
                            name="headerNoticeWeight"
                            value={formData.headerNoticeWeight || 'bold'}
                            onChange={handleChange}
                            className="w-full bg-slate-800 border border-slate-700 text-emerald-300 font-bold px-3 py-2 rounded-xl text-xs outline-none focus:border-emerald-500"
                          >
                            <option value="normal">Normal - পাতলা (Regular 400)</option>
                            <option value="medium">Medium - সাধারণ (500)</option>
                            <option value="semibold">SemiBold - মাঝারি মোটা (600)</option>
                            <option value="bold">Bold - মোটা (Bold 700 - Default)</option>
                            <option value="extrabold">ExtraBold - অনেক মোটা (800)</option>
                            <option value="black">Black - সর্বোচ্চ মোটা (900)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* TAB: HERO BANNER & HEADLINE CUSTOMIZATION */}
            {activeTab === 'general' && (
              <div className="space-y-6">

                {/* TOP HEADER EXPLANATION CARD */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-purple-300 font-extrabold text-base mb-1">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <span>হিরো সেকশন, ব্যানার ও মেগা হেডলাইন সেটিংস (Hero Banner Setup)</span>
                    </div>
                    <p className="text-xs text-slate-400 max-w-2xl">
                      আপনার ওয়েবসাইটের প্রথম দর্শনেই যে মূল হেডলাইন (যেমন: "বাংলাদেশের সবচেয়ে বড় DIGIDUCT BD"), কাউন্টডাউন অফার ব্যাজ, অফার প্রাইস বক্স এবং মেগা ব্যানার পিকচার দেখতে পান—তা এখান থেকে সহজে পরিবর্তন করতে পারবেন।
                    </p>
                  </div>
                </div>

                {/* HERO TITLE & BADGE CARD */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-base font-extrabold text-amber-300 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>১. মেগা হেডলাইন ও কাউন্টডাউন ব্যাজ সেটিংস</span>
                  </h2>

                  <div className="space-y-4">
                    {/* Top Urgency Badge */}
                    <div>
                      <label className="block text-xs font-bold text-amber-300 mb-1">
                        উপরে কাউন্টডাউন স্পেশাল অফার ব্যাজ (Urgency Top Badge Text)
                      </label>
                      <input
                        type="text"
                        name="heroBadge"
                        value={formData.heroBadge}
                        onChange={handleChange}
                        placeholder="🔥 লিমিটেড টাইম স্পেশাল অফার - আজই ৯০% ছাড়!"
                        className="w-full bg-slate-800 border border-slate-700 text-amber-200 font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm outline-none focus:border-amber-500"
                      />
                      <span className="text-[10px] text-slate-400 mt-1 block">ঘড়ির কাউন্টডাউন টাইমারের বামপাশে ছোট বক্সে দেখাবে</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Main Hero Headline */}
                      <div>
                        <label className="block text-xs font-bold text-slate-200 mb-1">
                          প্রধান মেগা হেডলাইন (Main Hero Title)
                        </label>
                        <input
                          type="text"
                          name="heroTitle"
                          value={formData.heroTitle}
                          onChange={handleChange}
                          placeholder="যেমন: বাংলাদেশের সবচেয়ে বড়"
                          className="w-full bg-slate-800 border border-slate-700 text-white font-extrabold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1]"
                        />
                        <span className="text-[10px] text-slate-400 mt-1 block">ওয়েবসাইটের মূল মেগা হেডলাইনের প্রথম লাইন</span>
                      </div>

                      {/* Sub Headline / Company Branding */}
                      <div>
                        <label className="block text-xs font-bold text-purple-300 mb-1">
                          কোম্পানির নাম / রঙীন হাইলাইট টেক্সট (Highlighted Brand Text)
                        </label>
                        <input
                          type="text"
                          name="heroHighlightText"
                          value={formData.heroHighlightText ?? formData.logoSubtext ?? ''}
                          onChange={handleChange}
                          placeholder="যেমন: DIGIDUCT BD"
                          className="w-full bg-slate-800 border border-slate-700 text-purple-300 font-black px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1] uppercase"
                        />
                        <span className="text-[10px] text-slate-400 mt-1 block">প্রধান হেডলাইনের ঠিক নিচে বেগুনি রঙে বড় করে দেখাবে</span>
                      </div>
                    </div>

                    {/* Optional Hero Subtitle / Description */}
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        অতিরিক্ত বিবরণ / ডেসক্রিপশন (Optional Sub-Description)
                      </label>
                      <textarea
                        name="heroSubTitle"
                        rows={2}
                        value={formData.heroSubTitle || ''}
                        onChange={handleChange}
                        placeholder="হেডলাইনের নিচে অতিরিক্ত কোনো লাইন বা ডেসক্রিপশন দিতে চাইলে এখানে লিখুন..."
                        className="w-full bg-slate-800 border border-slate-700 text-slate-200 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm outline-none focus:border-[#6C2CF1]"
                      />
                    </div>
                  </div>
                </div>

                {/* OFFER PRICING & COUNTDOWN CARD */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-base font-extrabold text-emerald-400 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                    <span>২. অফার প্রাইসিং, ডিসকাউন্ট ও টাইমার সেটিংস</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-amber-300 mb-1">
                        অফার মূল্য (Current Offer Price)
                      </label>
                      <input
                        type="number"
                        name="currentPrice"
                        value={formData.currentPrice}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-amber-300 font-black px-3.5 py-2.5 rounded-xl text-base outline-none focus:border-[#6C2CF1]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-400 mb-1">
                        নিয়মিত মূল্য (Regular Price)
                      </label>
                      <input
                        type="number"
                        name="regularPrice"
                        value={formData.regularPrice}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-slate-400 font-bold px-3.5 py-2.5 rounded-xl text-base outline-none focus:border-[#6C2CF1]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        মুদ্রা প্রতীক (Currency Symbol)
                      </label>
                      <input
                        type="text"
                        name="currencySymbol"
                        value={formData.currencySymbol}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white font-bold px-3.5 py-2.5 rounded-xl text-base outline-none focus:border-[#6C2CF1]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-sky-300 mb-1">
                        কাউন্টডাউন টাইমার (Hours)
                      </label>
                      <input
                        type="number"
                        name="offerEndsInHours"
                        value={formData.offerEndsInHours || 6}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-sky-300 font-bold px-3.5 py-2.5 rounded-xl text-base outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  {/* Order Button Text */}
                  <div>
                    <label className="block text-xs font-bold text-slate-200 mb-1">
                      হিরো সেকশন অর্ডার বোতামের টেক্সট (Order CTA Button Text)
                    </label>
                    <input
                      type="text"
                      name="heroCtaText"
                      value={formData.heroCtaText}
                      onChange={handleChange}
                      placeholder="🛒 এখনই অর্ডার করুন"
                      className="w-full bg-slate-800 border border-slate-700 text-white font-extrabold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1]"
                    />
                  </div>
                </div>

                {/* BANNER IMAGE / VIDEO SETUP CARD */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
                  <h2 className="text-base font-extrabold text-pink-400 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <ImageIcon className="w-4 h-4 text-pink-400" />
                    <span>৩. হিরো ব্যানার পিকচার বা ভিডিও থাম্বনেইল (Banner Setup)</span>
                  </h2>

                  <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                    <label className="block text-xs font-bold text-pink-300">
                      ব্যানার ইমেজ আপলোড বা লিংক (Hero Banner Image)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      আপনার ডিভাইসে থাকা যেকোনো সুন্দর ব্যানার পিকচার আপলোড করুন অথবা পিকচারের সরাসরি লিংক (URL) বসান।
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                      <div className="sm:col-span-8">
                        <input
                          type="text"
                          name="bannerImageUrl"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={formData.bannerImageUrl || ''}
                          onChange={handleChange}
                          className="w-full bg-slate-800 border border-slate-700 text-amber-300 font-mono px-3.5 py-2.5 rounded-xl text-xs outline-none focus:border-pink-500"
                        />
                      </div>

                      <div className="sm:col-span-4 flex items-center gap-2">
                        <label className="flex-1 px-3 py-2.5 bg-pink-900/80 hover:bg-pink-800 text-pink-200 border border-pink-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer text-center">
                          <Upload className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                          <span>ছবি আপলোড</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (uploadEvent) => {
                                  const result = uploadEvent.target?.result as string;
                                  setFormData({ ...formData, bannerImageUrl: result });
                                  onShowToast('ব্যানার ছবি সফলভাবে আপলোড করা হয়েছে!');
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                        </label>

                        {formData.bannerImageUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, bannerImageUrl: '' });
                              onShowToast('কাস্টম ব্যানার রিমুভ করা হয়েছে!');
                            }}
                            className="p-2.5 bg-red-950 hover:bg-red-800 text-red-300 border border-red-800 rounded-xl transition-colors cursor-pointer"
                            title="ব্যানার রিমুভ করুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Banner Image Preview Box */}
                    {formData.bannerImageUrl && (
                      <div className="pt-3 border-t border-slate-800/80 space-y-2">
                        <span className="text-[11px] text-slate-400 font-bold block">ব্যানার ইমেজ প্রিভিউ:</span>
                        <div className="w-full max-w-xl h-48 sm:h-64 rounded-2xl overflow-hidden border border-slate-700/80 shadow-md bg-slate-900">
                          <img
                            src={formData.bannerImageUrl}
                            alt="Hero Banner Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: PAYMENT & HELPLINE NUMBERS */}
            {activeTab === 'links' && (
              <div className="space-y-6">
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-extrabold text-emerald-400 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <CreditCard className="w-4 h-4" />
                    <span>পেমেন্ট অ্যাকাউন্ট নম্বরসমূহ</span>
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-pink-400 mb-1">
                        বিকাশ নম্বর (bKash)
                      </label>
                      <input
                        type="text"
                        name="bkashNumber"
                        value={formData.bkashNumber}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-pink-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-orange-400 mb-1">
                        নগদ নম্বর (Nagad)
                      </label>
                      <input
                        type="text"
                        name="nagadNumber"
                        value={formData.nagadNumber}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-purple-400 mb-1">
                        রকেট নম্বর (Rocket)
                      </label>
                      <input
                        type="text"
                        name="rocketNumber"
                        value={formData.rocketNumber}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-purple-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-emerald-400 mb-1">
                      অর্ডার ও সাপোর্টের হোয়াটসঅ্যাপ (WhatsApp Number)
                    </label>
                    <input
                      type="text"
                      name="orderWhatsAppNumber"
                      value={formData.orderWhatsAppNumber}
                      onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 text-emerald-300 font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* DRIVE & DEMO LINKS */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-extrabold text-sky-400 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <HardDrive className="w-4 h-4" />
                    <span>ড্রাইভ ফাইল ও ভিডিও ডেমো লিংক</span>
                  </h2>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      গুগল ড্রাইভ ডেমো ফোল্ডার লিংক (Google Drive Link)
                    </label>
                    <input
                      type="text"
                      name="googleDriveLink"
                      value={formData.googleDriveLink}
                      onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 text-sky-300 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">
                      ইউটিউব প্রিভিউ ভিডিও লিঙ্ক (YouTube Video Embed Link)
                    </label>
                    <input
                      type="text"
                      name="youtubeEmbedUrl"
                      value={formData.youtubeEmbedUrl}
                      onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 text-rose-300 px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

              </div>
            )}

            {/* TAB: DIGITAL ACCESS & WHATSAPP MESSAGE TEMPLATES */}
            {activeTab === 'delivery' && (
              <div className="space-y-6">
                <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-black text-amber-400 flex items-center gap-2">
                      <KeyRound className="w-5 h-5 text-amber-400" />
                      <span>এক্সেস লিংক, পাসওয়ার্ড ও হোয়াটসঅ্যাপ বার্তা সেটিংস</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      এখানে আপনার প্রোডাক্ট এক্সেস লিংক, পাসওয়ার্ড এবং কাস্টমারদের হোয়াটসঅ্যাপে পাঠানোর বার্তা ২টি নিজের মতো করে কাস্টমাইজ করতে পারবেন।
                    </p>
                  </div>
                </div>

                {/* SECTION 1: ACCESS CREDENTIALS */}
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-2 border-b border-slate-800/80 pb-2.5">
                    <KeyRound className="w-4 h-4 text-amber-400" />
                    <span>১. প্রোডাক্ট এক্সেস ড্রাইভ/ওয়েবসাইট লিংক, পাসওয়ার্ড ও সিকিউরিটি কোড</span>
                  </h3>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-sky-300 mb-1">
                        🔑 প্রোডাক্ট এক্সেস ড্রাইভ / ওয়েবসাইট লিংক (Product Access Link)
                      </label>
                      <input
                        type="text"
                        name="deliveryAccessLink"
                        value={formData.deliveryAccessLink || ''}
                        onChange={handleChange}
                        placeholder="https://drive.google.com/drive/folders/your-bundle-folder"
                        className="w-full bg-slate-800 border border-slate-700 text-sky-300 font-mono px-3.5 py-2.5 rounded-xl text-xs sm:text-sm outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-purple-300 mb-1">
                          🔐 এক্সেস পাসওয়ার্ড (Access Password)
                        </label>
                        <input
                          type="text"
                          name="deliveryAccessPassword"
                          value={formData.deliveryAccessPassword || ''}
                          onChange={handleChange}
                          placeholder="DIGIDUCT@2026"
                          className="w-full bg-slate-800 border border-slate-700 text-purple-200 font-mono font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm outline-none focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-emerald-300 mb-1">
                          🛡️ ইউনিক সিকিউরিটি কোড (Unique Security Code)
                        </label>
                        <input
                          type="text"
                          name="deliverySecurityCode"
                          value={formData.deliverySecurityCode || ''}
                          onChange={handleChange}
                          placeholder="SEC-BD-99824"
                          className="w-full bg-slate-800 border border-slate-700 text-emerald-300 font-mono font-bold px-3.5 py-2.5 rounded-xl text-xs sm:text-sm outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* SECTION 2: 1ST WHATSAPP MESSAGE TEMPLATE (CONFIRMATION) */}
                <div className="bg-slate-900/80 border border-emerald-900/60 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                    <h3 className="text-sm font-extrabold text-emerald-400 flex items-center gap-2">
                      <MessageCircle className="w-4 h-4 text-emerald-400" />
                      <span>২. ১ম হোয়াটসঅ্যাপ বার্তা (অর্ডার কনফার্মেশন মেসেজ কাস্টমাইজেশন)</span>
                    </h3>
                    <span className="text-[10px] font-extrabold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full">
                      ১ম বাটন: [১. কনফার্ম]
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      মেসেজের টেক্সট টেমপ্লেট কাস্টমাইজ করুন:
                    </label>
                    <textarea
                      name="whatsappConfirmationTemplate"
                      rows={6}
                      value={formData.whatsappConfirmationTemplate ?? ''}
                      onChange={handleChange}
                      placeholder={`আসসালামু আলাইকুম [CUSTOMER_NAME]।\nআপনার ডিজিটাল বান্ডেল অর্ডারটি ([ORDER_ID]) আমাদের সিস্টেমে রিসিভ করা হয়েছে...`}
                      className="w-full bg-slate-800 border border-slate-700 text-emerald-200 font-sans p-3.5 rounded-xl text-xs sm:text-sm outline-none focus:border-emerald-500 leading-relaxed"
                    />
                  </div>

                  {/* PLACEHOLDERS TAGS HELP */}
                  <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 block">💡 মেসেজে ব্যবহারের জন্য পরিবর্তনশীল ট্যাগসমূহ:</span>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="bg-slate-800 text-emerald-300 font-mono px-2 py-0.5 rounded border border-slate-700">[CUSTOMER_NAME]</span>
                      <span className="bg-slate-800 text-emerald-300 font-mono px-2 py-0.5 rounded border border-slate-700">[ORDER_ID]</span>
                      <span className="bg-slate-800 text-emerald-300 font-mono px-2 py-0.5 rounded border border-slate-700">[TRX_ID]</span>
                      <span className="bg-slate-800 text-emerald-300 font-mono px-2 py-0.5 rounded border border-slate-700">[STATUS]</span>
                      <span className="bg-slate-800 text-emerald-300 font-mono px-2 py-0.5 rounded border border-slate-700">[BRAND_NAME]</span>
                    </div>
                  </div>

                  {/* LIVE PREVIEW BOX FOR 1ST MESSAGE */}
                  <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>১ম বার্তা লাইভ প্রিভিউ (1st Message Live Preview):</span>
                    </span>
                    <pre className="text-xs font-sans text-emerald-200/90 bg-slate-900 p-3 rounded-lg border border-slate-800 whitespace-pre-wrap leading-relaxed">
{parseWhatsAppMessage(
  formData.whatsappConfirmationTemplate || `আসসালামু আলাইকুম [CUSTOMER_NAME]।\nআপনার ডিজিটাল বান্ডেল অর্ডারটি ([ORDER_ID]) আমাদের সিস্টেমে রিসিভ করা হয়েছে।\n\nপেমেন্ট ট্রানজেকশন ID: [TRX_ID]\nঅর্ডার স্ট্যাটাস: [STATUS]\n\nধন্যবাদ, \n[BRAND_NAME]`,
  {
    CUSTOMER_NAME: 'আব্দুর রহমান আবিদ',
    ORDER_ID: 'ORD-112456',
    TRX_ID: 'JFDHFJJCJXHHXJDJ',
    STATUS: 'পেন্ডিং (Pending)',
    BRAND_NAME: formData.heroHighlightText || formData.logoSubtext || 'Digiduct BD'
  }
)}
                    </pre>
                  </div>
                </div>

                {/* SECTION 3: 2ND WHATSAPP MESSAGE TEMPLATE (DELIVERY ACCESS) */}
                <div className="bg-slate-900/80 border border-purple-900/60 rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                    <h3 className="text-sm font-extrabold text-purple-300 flex items-center gap-2">
                      <KeyRound className="w-4 h-4 text-amber-300" />
                      <span>৩. ২য় হোয়াটসঅ্যাপ বার্তা (ডিজিটাল প্রোডাক্ট এক্সেস, পাসওয়ার্ড ও কোড কাস্টমাইজেশন)</span>
                    </h3>
                    <span className="text-[10px] font-extrabold bg-purple-950 text-amber-300 border border-purple-800 px-2 py-0.5 rounded-full">
                      ২য় বাটন: [২. এক্সেস]
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">
                      মেসেজের টেক্সট টেমপ্লেট কাস্টমাইজ করুন:
                    </label>
                    <textarea
                      name="whatsappDeliveryTemplate"
                      rows={8}
                      value={formData.whatsappDeliveryTemplate ?? ''}
                      onChange={handleChange}
                      placeholder={`আসসালামু আলাইকুম [CUSTOMER_NAME]।\nঅভিনন্দন! আপনার ডিজিটাল বান্ডেল মেগা প্যাকেজের এক্সেস প্রস্তুত করা হয়েছে...`}
                      className="w-full bg-slate-800 border border-slate-700 text-purple-200 font-sans p-3.5 rounded-xl text-xs sm:text-sm outline-none focus:border-purple-500 leading-relaxed"
                    />
                  </div>

                  {/* PLACEHOLDERS TAGS HELP */}
                  <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-400 block">💡 মেসেজে ব্যবহারের জন্য পরিবর্তনশীল ট্যাগসমূহ:</span>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">[CUSTOMER_NAME]</span>
                      <span className="bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">[ORDER_ID]</span>
                      <span className="bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">[ACCESS_LINK]</span>
                      <span className="bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">[PASSWORD]</span>
                      <span className="bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">[SECURITY_CODE]</span>
                      <span className="bg-slate-800 text-amber-300 font-mono px-2 py-0.5 rounded border border-slate-700">[BRAND_NAME]</span>
                    </div>
                  </div>

                  {/* LIVE PREVIEW BOX FOR 2ND MESSAGE */}
                  <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-xl space-y-1.5">
                    <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                      <span>২য় বার্তা লাইভ প্রিভিউ (Delivery Message Live Preview):</span>
                    </span>
                    <pre className="text-xs font-sans text-purple-200/90 bg-slate-900 p-3 rounded-lg border border-slate-800 whitespace-pre-wrap leading-relaxed">
{parseWhatsAppMessage(
  formData.whatsappDeliveryTemplate || `আসসালামু আলাইকুম [CUSTOMER_NAME]।\nঅভিনন্দন! আপনার ডিজিটাল বান্ডেল মেগা প্যাকেজের এক্সেস সফলভাবে প্রস্তুত করা হয়েছে। 🎉\n\nঅর্ডার নম্বর: [ORDER_ID]\n\n🔑 আপনার এক্সেস লিংক: [ACCESS_LINK]\n🔐 পাসওয়ার্ড: [PASSWORD]\n🛡️ ইউনিক সিকিউরিটি কোড: [SECURITY_CODE]\n\nধন্যবাদ, \n[BRAND_NAME]`,
  {
    CUSTOMER_NAME: 'আব্দুর রহমান আবিদ',
    ORDER_ID: 'ORD-112456',
    ACCESS_LINK: formData.deliveryAccessLink || 'https://drive.google.com/...',
    PASSWORD: formData.deliveryAccessPassword || 'DIGIDUCT@2026',
    SECURITY_CODE: formData.deliverySecurityCode || 'SEC-BD-99824',
    BRAND_NAME: formData.heroHighlightText || formData.logoSubtext || 'Digiduct BD'
  }
)}
                    </pre>
                  </div>
                </div>

                {/* SECTION 4: FIREBASE CUSTOMER SECURITY ACCESS CODES DATABASE */}
                <div className="bg-slate-900/90 border border-emerald-900/80 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <h3 className="text-base font-black text-emerald-400 flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-emerald-400" />
                        <span>ফায়ারবেজ ডাটাবেজে সংরক্ষিত কাস্টমার সিকিউরিটি কোড তালিকা</span>
                      </h3>
                      <p className="text-xs text-slate-400">
                        প্রত্যেক কাস্টমার অর্ডারের জন্য স্বয়ংক্রিয়ভাবে জেনারেট হওয়া ইউনিক সিকিউরিটি কোড ও ডেলিভারি তথ্য।
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-emerald-300 bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
                        মোট রেকর্ড: {securityCodesList.length > 0 ? securityCodesList.length : orders.length} টি
                      </span>
                    </div>
                  </div>

                  {/* Security Codes Table */}
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-800/90 text-emerald-300 font-bold uppercase tracking-wider text-[11px] border-b border-slate-800">
                        <tr>
                          <th className="p-3">অর্ডার আইডি</th>
                          <th className="p-3">কাস্টমারের নাম</th>
                          <th className="p-3">ফোন নম্বর (WhatsApp)</th>
                          <th className="p-3">ইউনিক সিকিউরিটি কোড</th>
                          <th className="p-3">এক্সেস ডেলিভারি স্ট্যাটাস</th>
                          <th className="p-3 text-center">অ্যাকশন</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-950/60">
                        {sortOrdersNewestFirst<SecurityCodeRecord>(
                          securityCodesList.length > 0
                            ? securityCodesList
                            : orders.map((o) => ({
                                id: o.id,
                                orderId: o.id,
                                customerName: o.customerName,
                                customerPhone: o.customerPhone,
                                securityCode: o.securityCode || (o.id ? `SEC-${o.id.replace('ORD-', '')}` : 'SEC-N/A'),
                                status: o.status,
                                createdAt: o.createdAt,
                                timestamp: o.timestamp,
                                accessSent: false,
                              }))
                        ).map((sec) => (
                          <tr key={sec.id} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3 font-mono font-bold text-purple-400">{sec.orderId}</td>
                            <td className="p-3 font-bold text-white">{sec.customerName}</td>
                            <td className="p-3 font-mono text-emerald-400">{sec.customerPhone}</td>
                            <td className="p-3">
                              <span className="font-mono font-bold text-amber-300 bg-amber-950/80 border border-amber-800/80 px-2.5 py-1 rounded-lg text-xs">
                                🛡️ {sec.securityCode}
                              </span>
                            </td>
                            <td className="p-3">
                              {sec.accessSent ? (
                                <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                                  <Check className="w-3 h-3 text-emerald-400" />
                                  <span>এক্সেস প্রদান করা হয়েছে</span>
                                </span>
                              ) : (
                                <span className="text-[11px] font-bold text-amber-400 bg-amber-950 border border-amber-800 px-2 py-0.5 rounded-full flex items-center gap-1 w-fit">
                                  <Clock className="w-3 h-3 text-amber-400" />
                                  <span>অপেক্ষমাণ</span>
                                </span>
                              )}
                            </td>
                            <td className="p-3 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(sec.securityCode);
                                  onShowToast(`সিকিউরিটি কোড ${sec.securityCode} কপি করা হয়েছে!`);
                                }}
                                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1 mx-auto cursor-pointer"
                                title="সিকিউরিটি কোড কপি করুন"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>কপি</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: PACKAGES OVERVIEW */}
            {activeTab === 'packages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-black text-amber-400">প্যাকেজ মেগা তালিকা কাস্টমাইজেশন</h2>
                    <p className="text-xs text-slate-400">ল্যান্ডিং পেজে প্রদর্শিত প্রতিটি ডিজিটাল প্যাকের শিরোনাম ও ফাইল কাউন্ট</p>
                  </div>
                  <button
                    onClick={addPackage}
                    className="px-3.5 py-2 bg-[#6C2CF1] hover:bg-[#581C87] text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন প্যাক যোগ করুন</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.packages.map((pkg) => (
                    <div key={pkg.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 relative group">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={pkg.title}
                          onChange={(e) => updatePackage(pkg.id, 'title', e.target.value)}
                          className="font-bold text-sm text-white bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 flex-1 outline-none"
                          placeholder="প্যাকেজ শিরোনাম"
                        />
                        <button
                          type="button"
                          onClick={() => removePackage(pkg.id)}
                          className="p-1.5 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="মুছে ফেলুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block">আইটেম সংখ্যা</label>
                          <input
                            type="text"
                            value={pkg.count}
                            onChange={(e) => updatePackage(pkg.id, 'count', e.target.value)}
                            className="text-xs font-bold text-amber-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-full outline-none"
                            placeholder="যেমন: ১,০০০+"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block">আইকন ক্লাস</label>
                          <input
                            type="text"
                            value={pkg.iconName}
                            onChange={(e) => updatePackage(pkg.id, 'iconName', e.target.value)}
                            className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-full outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block">বিবরণ</label>
                        <textarea
                          value={pkg.description}
                          onChange={(e) => updatePackage(pkg.id, 'description', e.target.value)}
                          className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-full outline-none"
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: WHAT'S INSIDE CATEGORIES */}
            {activeTab === 'categories' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-black text-sky-400">ক্যাটালগ কন্টেন্ট ও আইটেম লিস্ট</h2>
                    <p className="text-xs text-slate-400">প্রতিটি ক্যাটাগরির ভেতরে কী কী ফাইল থাকছে তার তালিকা সংকলন করুন</p>
                  </div>
                  <button
                    onClick={addCategory}
                    className="px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন ক্যাটালগ সেকশন</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {formData.categories.map((cat) => (
                    <div key={cat.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={cat.title}
                          onChange={(e) => updateCategory(cat.id, 'title', e.target.value)}
                          className="font-bold text-sm text-sky-300 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 flex-1 outline-none"
                          placeholder="ক্যাটাগরি টাইটেল"
                        />
                        <button
                          type="button"
                          onClick={() => removeCategory(cat.id)}
                          className="p-1.5 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={cat.description}
                        onChange={(e) => updateCategory(cat.id, 'description', e.target.value)}
                        className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 w-full outline-none"
                        placeholder="সংক্ষিপ্ত বিবরণ"
                      />

                      <div>
                        <label className="text-[11px] text-slate-400 font-bold block mb-1">
                          ফাইলসমূহের তালিকা (কমা দিয়ে আলাদা করুন)
                        </label>
                        <input
                          type="text"
                          value={cat.itemsList.join(', ')}
                          onChange={(e) =>
                            updateCategory(
                              cat.id,
                              'itemsList',
                              e.target.value.split(',').map((item) => item.trim())
                            )
                          }
                          className="text-xs text-emerald-300 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 w-full outline-none"
                          placeholder="যেমন: ৪K ওভারলে, ৫০+ ফন্ট, সাউন্ড ইফেক্ট"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: SCREENSHOTS */}
            {activeTab === 'screenshots' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-black text-rose-400">স্ক্রিনশট গ্যালারি প্রিভিউ</h2>
                    <p className="text-xs text-slate-400">প্রোডাক্টের ছবি ও স্ক্রিনশটের ইমেজ লিংক যুক্ত করুন</p>
                  </div>
                  <button
                    onClick={addScreenshot}
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন স্ক্রিনশট</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {formData.screenshots.map((shot) => (
                    <div key={shot.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={shot.title}
                          onChange={(e) => updateScreenshot(shot.id, 'title', e.target.value)}
                          className="font-bold text-xs text-white bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 flex-1 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeScreenshot(shot.id)}
                          className="p-1 text-red-400 hover:bg-red-500/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <img src={shot.imageUrl} alt={shot.title} className="w-14 h-14 object-cover rounded-xl border border-slate-700 shrink-0" />
                        <input
                          type="text"
                          value={shot.imageUrl}
                          onChange={(e) => updateScreenshot(shot.id, 'imageUrl', e.target.value)}
                          className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-full outline-none"
                          placeholder="Image URL"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: REVIEWS */}
            {activeTab === 'reviews' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-black text-indigo-400">কাস্টমার রিভিউ কাস্টমাইজেশন</h2>
                    <p className="text-xs text-slate-400">গ্রাহকদের মন্তব্য ও রেটিং পরিচালনা করুন</p>
                  </div>
                  <button
                    onClick={addReview}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন রিভিউ</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.reviews.map((rev) => (
                    <div key={rev.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={rev.name}
                          onChange={(e) => updateReview(rev.id, 'name', e.target.value)}
                          placeholder="গ্রাহকের নাম"
                          className="font-bold text-xs text-white bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 outline-none"
                        />
                        <input
                          type="text"
                          value={rev.role}
                          onChange={(e) => updateReview(rev.id, 'role', e.target.value)}
                          placeholder="পেশা / রোল"
                          className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 outline-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={rev.rating}
                            onChange={(e) => updateReview(rev.id, 'rating', Number(e.target.value))}
                            className="text-xs font-bold text-amber-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-16 outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => removeReview(rev.id)}
                            className="p-1 text-red-400 hover:bg-red-500/20 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        value={rev.comment}
                        onChange={(e) => updateReview(rev.id, 'comment', e.target.value)}
                        placeholder="রিভিউ এর বিবরণ"
                        rows={2}
                        className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-full outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: FAQS */}
            {activeTab === 'faqs' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <h2 className="text-base font-black text-teal-400">সাধারণ জিজ্ঞাসা (FAQ)</h2>
                    <p className="text-xs text-slate-400">গ্রাহকদের সম্ভাব্য প্রশ্নের সহজ উত্তর তৈরি করুন</p>
                  </div>
                  <button
                    onClick={addFAQ}
                    className="px-3.5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                    <span>নতুন FAQ</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {formData.faqs.map((faq) => (
                    <div key={faq.id} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => updateFAQ(faq.id, 'question', e.target.value)}
                          placeholder="প্রশ্ন"
                          className="font-bold text-xs text-white bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 flex-1 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeFAQ(faq.id)}
                          className="p-1 text-red-400 hover:bg-red-500/20 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <textarea
                        value={faq.answer}
                        onChange={(e) => updateFAQ(faq.id, 'answer', e.target.value)}
                        placeholder="উত্তর"
                        rows={2}
                        className="text-xs text-slate-300 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 w-full outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 8: SECURITY SETTINGS */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h2 className="text-base font-extrabold text-red-400 flex items-center gap-2 border-b border-slate-800 pb-3">
                    <KeyRound className="w-4 h-4 text-red-400" />
                    <span>এডমিন লগইন সিকিউরিটি চেঞ্জ</span>
                  </h2>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    এখান থেকে আপনার এডমিন লগইনের ইউজারনেম ও পাসওয়ার্ড পরিবর্তন করতে পারবেন। অননুমোদিত পরিবর্তন রোধে ইউজারনেম বা পাসওয়ার্ড পরিবর্তন করতে অবশ্যই সিকিউরিটি কোড প্রদান করতে হবে।
                  </p>

                  {securityCodeError && (
                    <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                      <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                      <span>{securityCodeError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        নতুন এডমিন ইউজারনেম
                      </label>
                      <input
                        type="text"
                        name="adminUsername"
                        value={formData.adminUsername || 'admin'}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-white font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-300 mb-1">
                        নতুন এডমিন পাসওয়ার্ড
                      </label>
                      <input
                        type="text"
                        name="adminPassword"
                        value={formData.adminPassword || 'admin1234'}
                        onChange={handleChange}
                        className="w-full bg-slate-800 border border-slate-700 text-[#6C2CF1] font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-[#6C2CF1]"
                      />
                    </div>
                  </div>

                  {/* Security Code Verification Field */}
                  <div className="pt-3 border-t border-slate-800">
                    <div className="p-4 bg-slate-950/80 border border-amber-500/40 rounded-2xl space-y-2">
                      <label className="block text-xs font-bold text-amber-300 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>সিকিউরিটি কোড (Security Verification Code) *</span>
                      </label>
                      <input
                        type="password"
                        value={securityCodeInput}
                        onChange={(e) => {
                          setSecurityCodeInput(e.target.value);
                          setSecurityCodeError('');
                        }}
                        placeholder="পাসওয়ার্ড/ইউজারনেম পরিবর্তনের জন্য সিকিউরিটি কোড টাইপ করুন"
                        className="w-full bg-slate-800 border border-slate-700 text-amber-300 font-mono font-bold px-3.5 py-2.5 rounded-xl text-sm outline-none focus:border-amber-500"
                      />
                      <p className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                        <span>ইউজারনেম বা পাসওয়ার্ড পরিবর্তন সংক্রান্ত সুরক্ষার জন্য সিকিউরিটি কোড ভেরিফিকেশন আবশ্যক।</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </main>

      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 text-slate-200 relative shadow-2xl">
            <button
              onClick={() => setSelectedOrderDetails(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full cursor-pointer transition-colors"
              title="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400 font-mono font-bold text-lg shrink-0">
                #
              </div>
              <div>
                <h3 className="text-lg font-black text-white">
                  অর্ডার বিস্তারিত ({selectedOrderDetails.id})
                </h3>
                <p className="text-xs text-slate-400">{selectedOrderDetails.createdAt}</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {/* Status Change Bar inside Modal */}
              <div className="bg-slate-800/80 p-3 rounded-xl flex items-center justify-between gap-2 border border-slate-700/60">
                <span className="text-slate-300 font-bold">অর্ডার স্ট্যাটাস আপডেট:</span>
                <select
                  value={selectedOrderDetails.status}
                  onChange={(e) => handleUpdateOrderStatus(selectedOrderDetails.id, e.target.value as OrderStatus)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold outline-none border cursor-pointer ${
                    selectedOrderDetails.status === 'completed'
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                      : selectedOrderDetails.status === 'processing'
                      ? 'bg-blue-950 text-blue-300 border-blue-700'
                      : selectedOrderDetails.status === 'cancelled'
                      ? 'bg-red-950 text-red-300 border-red-700'
                      : 'bg-amber-950 text-amber-300 border-amber-700'
                  }`}
                >
                  <option value="pending">⏳ পেন্ডিং</option>
                  <option value="processing">🔄 প্রসেসিং</option>
                  <option value="completed">✅ সম্পন্ন</option>
                  <option value="cancelled">❌ বাতিল</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-800/60 p-3 rounded-xl">
                <div>
                  <span className="text-slate-400 font-bold block">গ্রাহকের নাম:</span>
                  <span className="font-bold text-white text-sm">{selectedOrderDetails.customerName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">ফোন নম্বর:</span>
                  <span className="font-mono text-emerald-400 text-sm font-bold">{selectedOrderDetails.customerPhone}</span>
                </div>
              </div>

              {/* Unique Firebase Security Code Display */}
              <div className="bg-emerald-950/40 border border-emerald-800/80 p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-emerald-400 font-bold block text-xs">🛡️ ফায়ারবেজ সিকিউরিটি এক্সেস কোড:</span>
                  <span className="font-mono font-bold text-amber-300 text-sm block mt-0.5">
                    {selectedOrderDetails.securityCode || `SEC-${selectedOrderDetails.id.replace('ORD-', '')}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const code = selectedOrderDetails.securityCode || `SEC-${selectedOrderDetails.id.replace('ORD-', '')}`;
                    navigator.clipboard.writeText(code);
                    onShowToast('সিকিউরিটি কোড কপি করা হয়েছে!');
                  }}
                  className="px-2.5 py-1.5 bg-emerald-900/80 hover:bg-emerald-700 text-emerald-200 text-xs font-bold rounded-lg border border-emerald-700 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>কপি</span>
                </button>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-xl space-y-1">
                <span className="text-slate-400 font-bold block">জেলা / পূর্ণ ঠিকানা:</span>
                <span className="text-slate-200">{selectedOrderDetails.customerAddress || 'দেওয়া হয়নি'}</span>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-xl space-y-1">
                <span className="text-slate-400 font-bold block">ইমেইল এড্রেস:</span>
                <span className="text-sky-300 font-mono">{selectedOrderDetails.customerEmail || 'দেওয়া হয়নি'}</span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-800/60 p-3 rounded-xl">
                <div>
                  <span className="text-slate-400 font-bold block">পেমেন্ট মেথড:</span>
                  <span className="font-black uppercase text-amber-300">{selectedOrderDetails.paymentMethod}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold block">প্রেরক নম্বর:</span>
                  <span className="font-mono text-slate-200">{selectedOrderDetails.senderPhone}</span>
                </div>
              </div>

              <div className="bg-slate-800/60 p-3 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-slate-400 font-bold block">Transaction ID (TrxID):</span>
                  <span className="font-mono font-bold text-amber-300 text-sm">{selectedOrderDetails.transactionId}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 font-bold block">পরিশোধিত মূল্য:</span>
                  <span className="font-black text-emerald-400 text-base">{config.currencySymbol}{selectedOrderDetails.amount}</span>
                </div>
              </div>

              {selectedOrderDetails.notes && (
                <div className="bg-slate-800/60 p-3 rounded-xl">
                  <span className="text-slate-400 font-bold block">গ্রাহকের নোট:</span>
                  <span className="text-slate-300 italic">{selectedOrderDetails.notes}</span>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleOpenCustomerWhatsApp(selectedOrderDetails)}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                title="১ম মেসেজ: অর্ডার কনফার্মেশন মেসেজ পাঠান"
              >
                <MessageCircle className="w-4 h-4" />
                <span>১. কনফার্মেশন মেসেজ পাঠান</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenCustomerDeliveryWhatsApp(selectedOrderDetails)}
                className="py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                title="২য় মেসেজ: ফাইল এক্সেস লিংক, পাসওয়ার্ড ও সিকিউরিটি কোড মেসেজ পাঠান"
              >
                <KeyRound className="w-4 h-4 text-amber-300" />
                <span>২. এক্সেস লিংক ও পাসওয়ার্ড পাঠান</span>
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-800">
              <button
                type="button"
                onClick={() => handleCopyOrderDetails(selectedOrderDetails)}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-700 text-sky-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
                title="ডিটেইলস কপি করুন"
              >
                <Copy className="w-4 h-4" />
                <span>কপি</span>
              </button>

              <button
                type="button"
                onClick={() => handleDeleteOrder(selectedOrderDetails.id)}
                className="py-2 px-3 bg-red-950/80 hover:bg-red-600 text-red-300 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer border border-red-800 transition-colors"
                title="অর্ডার মুছে ফেলুন"
              >
                <Trash2 className="w-4 h-4" />
                <span>ডিলিট</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANUAL ADD ORDER MODAL */}
      {isManualOrderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 text-slate-100 relative shadow-2xl">
            <button
              onClick={() => {
                setIsManualOrderModalOpen(false);
                setManualOrderError('');
              }}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#6C2CF1]" />
              <span>নতুন কাস্টমার অর্ডার যুক্ত করুন</span>
            </h3>

            {manualOrderError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{manualOrderError}</span>
              </div>
            )}

            <form onSubmit={handleCreateManualOrder} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">গ্রাহকের নাম *</label>
                <input
                  type="text"
                  required
                  value={manualOrder.customerName}
                  onChange={(e) => setManualOrder({ ...manualOrder, customerName: e.target.value })}
                  placeholder="যেমন: তানজিম আহমেদ"
                  className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">ফোন নম্বর *</label>
                  <input
                    type="text"
                    required
                    value={manualOrder.customerPhone}
                    onChange={(e) => setManualOrder({ ...manualOrder, customerPhone: e.target.value })}
                    placeholder="01700000000"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-xl outline-none font-mono focus:border-[#6C2CF1]"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">ইমেইল এড্রেস</label>
                  <input
                    type="email"
                    value={manualOrder.customerEmail}
                    onChange={(e) => setManualOrder({ ...manualOrder, customerEmail: e.target.value })}
                    placeholder="example@gmail.com"
                    className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">ঠিকানা / জেলা</label>
                <input
                  type="text"
                  value={manualOrder.customerAddress}
                  onChange={(e) => setManualOrder({ ...manualOrder, customerAddress: e.target.value })}
                  placeholder="যেমন: মিরপুর, ঢাকা"
                  className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">পেমেন্ট মেথড</label>
                  <select
                    value={manualOrder.paymentMethod}
                    onChange={(e) => setManualOrder({ ...manualOrder, paymentMethod: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 text-white px-2 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                  >
                    <option value="bkash">bkash</option>
                    <option value="nagad">nagad</option>
                    <option value="rocket">rocket</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">TrxID</label>
                  <input
                    type="text"
                    value={manualOrder.transactionId}
                    onChange={(e) => setManualOrder({ ...manualOrder, transactionId: e.target.value })}
                    placeholder="TrxID"
                    className="w-full bg-slate-800 border border-slate-700 text-amber-300 font-mono px-2 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">মূল্য (৳)</label>
                  <input
                    type="number"
                    value={manualOrder.amount}
                    onChange={(e) => setManualOrder({ ...manualOrder, amount: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 text-white font-bold px-2 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">অর্ডার স্ট্যাটাস</label>
                <select
                  value={manualOrder.status}
                  onChange={(e) => setManualOrder({ ...manualOrder, status: e.target.value as OrderStatus })}
                  className="w-full bg-slate-800 border border-slate-700 text-white px-3 py-2 rounded-xl outline-none focus:border-[#6C2CF1]"
                >
                  <option value="pending">⏳ পেন্ডিং</option>
                  <option value="processing">🔄 প্রসেসিং</option>
                  <option value="completed">✅ সম্পন্ন</option>
                  <option value="cancelled">❌ বাতিল</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#6C2CF1] hover:bg-[#581C87] text-white font-bold text-sm rounded-xl transition-all mt-2 cursor-pointer"
              >
                অর্ডার যুক্ত করুন
              </button>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION DIALOG MODAL */}
      {confirmModal && confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 text-slate-100 relative shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-400 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  {confirmModal.title}
                </h3>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {confirmModal.message}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className={`px-4 py-2 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                  confirmModal.confirmStyle === 'danger'
                    ? 'bg-red-600 hover:bg-red-700 shadow-md shadow-red-900/30'
                    : 'bg-[#6C2CF1] hover:bg-[#581C87]'
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER ACTION BAR */}
      <footer className="h-16 bg-slate-900 border-t border-slate-800 px-4 sm:px-8 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-xl border border-red-500/20 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ডিফল্ট রিসেট</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            বাতিল
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 bg-gradient-to-r from-[#6C2CF1] to-[#4F19C8] hover:from-[#581C87] text-white text-xs sm:text-sm font-black rounded-xl shadow-lg shadow-purple-500/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4 text-amber-300" />
            <span>পরিবর্তনসমূহ সেভ করুন</span>
          </button>
        </div>
      </footer>

    </div>
  );
};
