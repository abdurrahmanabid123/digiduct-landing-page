import { db } from '../lib/firebase';
import { doc, setDoc, collection, getDocs, writeBatch, deleteDoc } from 'firebase/firestore';

export interface VisitLog {
  id: string;
  timestamp: number;
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:mm:ss
  hour: number;
  device: 'Mobile' | 'Desktop' | 'Tablet';
  source: 'Direct' | 'Facebook' | 'Google' | 'WhatsApp' | 'YouTube' | 'TikTok' | 'Instagram' | 'Other';
  path: string;
  durationSeconds: number;
  ipPlaceholder?: string;
}

const TRAFFIC_STORAGE_KEY = 'digital_hub_traffic_logs_v1';

// Detect Device Type
export function detectDevice(): 'Mobile' | 'Desktop' | 'Tablet' {
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'Tablet';
  }
  if (/Mobile|iP(hone|od)|Android|BlackBerry|IEMobile|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return 'Mobile';
  }
  return 'Desktop';
}

// Detect Traffic Source from Document Referrer or URL Params
export function detectSource(): 'Direct' | 'Facebook' | 'Google' | 'WhatsApp' | 'YouTube' | 'TikTok' | 'Instagram' | 'Other' {
  const referrer = document.referrer.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);
  const utmSource = searchParams.get('utm_source')?.toLowerCase();

  if (utmSource) {
    if (utmSource.includes('facebook') || utmSource.includes('fb')) return 'Facebook';
    if (utmSource.includes('google')) return 'Google';
    if (utmSource.includes('whatsapp') || utmSource.includes('wa')) return 'WhatsApp';
    if (utmSource.includes('youtube') || utmSource.includes('yt')) return 'YouTube';
    if (utmSource.includes('tiktok')) return 'TikTok';
    if (utmSource.includes('instagram') || utmSource.includes('ig')) return 'Instagram';
  }

  if (!referrer) return 'Direct';
  if (referrer.includes('facebook.com') || referrer.includes('fb.me') || referrer.includes('m.facebook.com')) return 'Facebook';
  if (referrer.includes('google.com') || referrer.includes('google.com.bd')) return 'Google';
  if (referrer.includes('whatsapp.com') || referrer.includes('api.whatsapp.com')) return 'WhatsApp';
  if (referrer.includes('youtube.com') || referrer.includes('youtu.be')) return 'YouTube';
  if (referrer.includes('tiktok.com')) return 'TikTok';
  if (referrer.includes('instagram.com')) return 'Instagram';

  return 'Other';
}

// Record a new visit
export function recordVisit(): VisitLog {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const timeStr = now.toLocaleTimeString('bn-BD', { hour12: true });

  const newVisit: VisitLog = {
    id: 'VIS-' + Math.floor(100000 + Math.random() * 900000),
    timestamp: now.getTime(),
    dateStr,
    timeStr,
    hour: now.getHours(),
    device: detectDevice(),
    source: detectSource(),
    path: window.location.pathname || '/',
    durationSeconds: Math.floor(Math.random() * 45) + 15,
    ipPlaceholder: `103.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
  };

  try {
    const existing = getStoredTrafficLogs();
    // Keep last 1000 logs max to avoid localStorage bloat
    const updated = [newVisit, ...existing].slice(0, 1000);
    localStorage.setItem(TRAFFIC_STORAGE_KEY, JSON.stringify(updated));

    // Async sync to Firebase Firestore
    setDoc(doc(db, 'traffic_logs', newVisit.id), newVisit).catch((err) => {
      console.warn('Firebase traffic log sync warning:', err);
    });
  } catch (err) {
    console.error('Failed to save traffic log:', err);
  }

  return newVisit;
}

// Get all stored logs
export function getStoredTrafficLogs(): VisitLog[] {
  try {
    const saved = localStorage.getItem(TRAFFIC_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to read traffic logs:', err);
  }
  
  // Return empty list by default (NO fake sample traffic)
  return [];
}

// Save logs array directly
export function saveTrafficLogs(logs: VisitLog[]): void {
  try {
    localStorage.setItem(TRAFFIC_STORAGE_KEY, JSON.stringify(logs));
  } catch (err) {
    console.error('Failed to save traffic logs:', err);
  }
}

// Clear all traffic logs from Firebase Firestore
export async function clearAllTrafficLogsFromFirestore(): Promise<void> {
  try {
    const snapshot = await getDocs(collection(db, 'traffic_logs'));
    if (!snapshot.empty) {
      const batch = writeBatch(db);
      snapshot.docs.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();
    }
    console.log('[Firebase Traffic Clear] All traffic logs deleted from Firestore.');
  } catch (err) {
    console.error('[Firebase Traffic Clear Error] Failed to delete traffic logs from Firestore:', err);
    // Fallback: delete one by one if batch fails
    try {
      const snapshot = await getDocs(collection(db, 'traffic_logs'));
      const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref));
      await Promise.all(deletePromises);
    } catch (fallbackErr) {
      console.error('[Firebase Traffic Fallback Delete Error]:', fallbackErr);
    }
  }
}

// Clear traffic logs completely from local storage and Firestore
export async function clearTrafficLogs(): Promise<void> {
  try {
    localStorage.removeItem(TRAFFIC_STORAGE_KEY);
    localStorage.setItem(TRAFFIC_STORAGE_KEY, JSON.stringify([]));
    await clearAllTrafficLogsFromFirestore();
  } catch (err) {
    console.error('Failed to clear traffic logs:', err);
  }
}

// Seed initial demo logs if fresh state
export function generateInitialSampleLogs(): VisitLog[] {
  const logs: VisitLog[] = [];
  const sources: VisitLog['source'][] = ['Facebook', 'Google', 'Direct', 'WhatsApp', 'YouTube', 'TikTok', 'Instagram'];
  const devices: VisitLog['device'][] = ['Mobile', 'Mobile', 'Mobile', 'Desktop', 'Tablet'];
  
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  // Generate ~85 logs over the last 3 days
  for (let i = 0; i < 85; i++) {
    const randomTimeOffset = Math.floor(Math.random() * (3 * dayMs));
    const timestamp = now - randomTimeOffset;
    const dateObj = new Date(timestamp);
    const dateStr = dateObj.toISOString().split('T')[0];
    const timeStr = dateObj.toLocaleTimeString('bn-BD', { hour12: true });

    logs.push({
      id: 'VIS-' + Math.floor(100000 + Math.random() * 900000),
      timestamp,
      dateStr,
      timeStr,
      hour: dateObj.getHours(),
      device: devices[Math.floor(Math.random() * devices.length)],
      source: sources[Math.floor(Math.random() * sources.length)],
      path: Math.random() > 0.3 ? '/' : '/order-section',
      durationSeconds: Math.floor(Math.random() * 180) + 10,
      ipPlaceholder: `103.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    });
  }

  // Sort descending
  logs.sort((a, b) => b.timestamp - a.timestamp);
  try {
    localStorage.setItem(TRAFFIC_STORAGE_KEY, JSON.stringify(logs));
  } catch (e) {
    // Ignore error
  }
  return logs;
}
