import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyAID23MrP2SdnVCgNTDogHYztVDSXkKP20",
  authDomain: "digiduct-landing-page.firebaseapp.com",
  projectId: "digiduct-landing-page",
  storageBucket: "digiduct-landing-page.firebasestorage.app",
  messagingSenderId: "740894517064",
  appId: "1:740894517064:web:edc596eb4394a26702757d",
  measurementId: "G-HZLD78VXD6"
};

// Initialize Firebase App (prevent duplicate app initialization)
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firestore with forced long polling for cloud sandbox network compatibility
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

// Initialize Analytics safely
export const initAnalytics = async () => {
  if (typeof window !== 'undefined' && await isSupported()) {
    return getAnalytics(app);
  }
  return null;
};
