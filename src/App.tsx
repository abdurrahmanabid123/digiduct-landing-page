import React, { useState, useEffect } from 'react';
import { LandingConfig } from './types/landing';
import { defaultLandingConfig } from './data/defaultData';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { DemoSection } from './components/DemoSection';
import { PackageOverview } from './components/PackageOverview';
import { WhatsInside } from './components/WhatsInside';
import { ProductPreview } from './components/ProductPreview';
import { WhyChoose } from './components/WhyChoose';
import { CustomerReviews } from './components/CustomerReviews';
import { FAQSection } from './components/FAQSection';
import { OrderSection } from './components/OrderSection';
import { StickyBottomBar } from './components/StickyBottomBar';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginModal } from './components/AdminLoginModal';
import { Toast } from './components/Toast';
import { recordVisit } from './utils/trafficTracker';
import { db, initAnalytics } from './lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { syncAllLocalOrdersToFirestore } from './utils/orderSync';

const STORAGE_KEY = 'digital_hub_landing_config_v4';

export default function App() {
  const [config, setConfig] = useState<LandingConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load config from localStorage', e);
    }
    return defaultLandingConfig;
  });

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize Analytics & Firebase Real-time Config Listener
  useEffect(() => {
    recordVisit();
    initAnalytics().catch(() => {});

    // Listen to live config updates from Firebase Firestore
    const unsubscribe = onSnapshot(doc(db, 'settings', 'landing_config'), (snapshot) => {
      if (snapshot.exists()) {
        const firebaseData = snapshot.data() as LandingConfig;
        if (firebaseData) {
          setConfig(firebaseData);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(firebaseData));
          } catch (e) {
            // ignore
          }
        }
      }
    }, (err) => {
      console.warn('Firebase config subscription notice:', err);
    });

    return () => unsubscribe();
  }, []);

  // Keyboard shortcut Ctrl+Shift+A or Alt+A to open Admin
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.shiftKey && e.key?.toLowerCase() === 'a') || (e.altKey && e.key?.toLowerCase() === 'a')) {
        e.preventDefault();
        handleTriggerAdmin();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdminAuthenticated]);

  const handleTriggerAdmin = () => {
    if (isAdminAuthenticated) {
      setIsAdminOpen(true);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const handleSaveConfig = (newConfig: LandingConfig) => {
    setConfig(newConfig);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
      setDoc(doc(db, 'settings', 'landing_config'), newConfig).catch((err) => {
        console.warn('Failed to save config to Firebase:', err);
      });
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  };

  const handleResetConfig = () => {
    setConfig(defaultLandingConfig);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem('digital_hub_orders_v1', JSON.stringify([]));
      localStorage.setItem('digital_hub_traffic_logs_v1', JSON.stringify([]));
      window.dispatchEvent(new Event('ordersUpdated'));
      setDoc(doc(db, 'settings', 'landing_config'), defaultLandingConfig).catch((err) => {
        console.warn('Failed to reset config in Firebase:', err);
      });
    } catch (e) {
      console.error('Failed to clear localStorage', e);
    }
  };

  const scrollToOrder = () => {
    const el = document.getElementById('order-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 font-['Hind_Siliguri',sans-serif] relative antialiased selection:bg-[#6C2CF1] selection:text-white">
      
      {/* 1. Sticky Header */}
      <Header
        config={config}
        onOpenAdmin={handleTriggerAdmin}
        onScrollToOrder={scrollToOrder}
      />

      <main>
        {/* 2. Hero Section */}
        {config.sectionVisibility?.hero !== false && (
          <Hero config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 3. Demo Section */}
        {config.sectionVisibility?.demo !== false && (
          <DemoSection config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 4. Package Overview Section */}
        {config.sectionVisibility?.packageOverview !== false && (
          <PackageOverview config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 5. What's Inside (Dynamic Categories) */}
        {config.sectionVisibility?.whatsInside !== false && (
          <WhatsInside config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 6. Product Preview (Screenshot Lightbox) */}
        {config.sectionVisibility?.productPreview !== false && (
          <ProductPreview config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 7. Why Choose This Package */}
        {config.sectionVisibility?.whyChoose !== false && (
          <WhyChoose config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 8. Customer Reviews */}
        {config.sectionVisibility?.customerReviews !== false && (
          <CustomerReviews config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 9. FAQ Section */}
        {config.sectionVisibility?.faq !== false && (
          <FAQSection config={config} onScrollToOrder={scrollToOrder} />
        )}

        {/* 10, 11, 12. Order & Payment Section (Invoice Style + WhatsApp Flow) */}
        {config.sectionVisibility?.order !== false && (
          <OrderSection config={config} onShowToast={showToast} />
        )}
      </main>

      {/* 13. Footer */}
      <Footer config={config} onOpenAdmin={handleTriggerAdmin} />

      {/* 14. CRO Sticky Bottom Bar */}
      {config.sectionVisibility?.stickyBottomBar !== false && (
        <StickyBottomBar config={config} onScrollToOrder={scrollToOrder} />
      )}

      {/* Admin Security Login Modal */}
      {isLoginModalOpen && (
        <AdminLoginModal
          config={config}
          onSuccess={() => {
            setIsAdminAuthenticated(true);
            setIsLoginModalOpen(false);
            setIsAdminOpen(true);
            showToast('অ্যাডমিন মোডে সফলভাবে লগইন হয়েছেন!');
          }}
          onClose={() => setIsLoginModalOpen(false)}
        />
      )}

      {/* Full Screen Admin Panel Dashboard */}
      {isAdminOpen && (
        <AdminPanel
          config={config}
          onSave={handleSaveConfig}
          onReset={handleResetConfig}
          onClose={() => {
            setIsAdminOpen(false);
            setIsAdminAuthenticated(false);
          }}
          onLogout={() => {
            setIsAdminOpen(false);
            setIsAdminAuthenticated(false);
            showToast('অ্যাডমিন প্যানেল থেকে সফলভাবে লগআউট হয়েছেন!');
          }}
          onShowToast={showToast}
        />
      )}

      {/* Toast Feedback */}
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

    </div>
  );
}
