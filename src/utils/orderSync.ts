import { db } from '../lib/firebase';
import { doc, setDoc, deleteDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { OrderRecord, SecurityCodeRecord } from '../types/landing';

const ORDERS_STORAGE_KEY = 'digital_hub_orders_v1';

// All related Firestore collection names that store order-related data
export const ORDER_COLLECTION_NAMES = [
  'orders',
  'security_codes',
  'customers',
  'active_sessions',
  'active-sessions',
  'active_session',
  'sessions',
] as const;

// Generate unique 6-digit alphanumeric security code
export function generateUniqueSecurityCode(orderId?: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `SEC-${randomPart}`;
}

// Sanitize object to remove any `undefined` values that cause Firestore setDoc failures
export function sanitizeForFirestore<T extends Record<string, any>>(obj: T): Record<string, any> {
  const clean: Record<string, any> = {};
  Object.keys(obj).forEach((key) => {
    const val = obj[key];
    if (val !== undefined && val !== null) {
      if (typeof val === 'object' && !Array.isArray(val) && !(val instanceof Date)) {
        clean[key] = sanitizeForFirestore(val);
      } else {
        clean[key] = val;
      }
    } else {
      clean[key] = '';
    }
  });
  return clean;
}

// Save security code record into Firebase Firestore "security_codes" collection
export async function saveSecurityCodeToFirestore(order: OrderRecord, accessSent = false): Promise<boolean> {
  try {
    const code = order.securityCode || generateUniqueSecurityCode(order.id);
    if (!order.securityCode) {
      order.securityCode = code;
    }

    const codeRecord: SecurityCodeRecord = {
      id: order.id,
      orderId: order.id,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail || 'দেওয়া হয়নি',
      securityCode: code,
      productName: order.productName || 'ডিজিটাল মেগা বান্ডেল',
      status: order.status || 'pending',
      createdAt: order.createdAt || new Date().toLocaleString('bn-BD'),
      accessSent: accessSent,
      accessSentAt: accessSent ? new Date().toLocaleString('bn-BD') : '',
      timestamp: order.timestamp || Date.now(),
    };

    const cleanData = sanitizeForFirestore(codeRecord);
    await setDoc(doc(db, 'security_codes', order.id), cleanData, { merge: true });
    return true;
  } catch (err) {
    console.error(`[Firebase Security Code Sync Error] Failed for order #${order.id}:`, err);
    return false;
  }
}

// Save customer profile record into Firebase Firestore "customers" collection
export async function saveCustomerToFirestore(order: OrderRecord): Promise<boolean> {
  try {
    const customerRecord = {
      id: order.id,
      orderId: order.id,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerEmail: order.customerEmail || 'দেওয়া হয়নি',
      customerAddress: order.customerAddress || 'দেওয়া হয়নি',
      paymentMethod: order.paymentMethod,
      lastOrderAmount: order.amount,
      status: order.status || 'pending',
      securityCode: order.securityCode || '',
      createdAt: order.createdAt || new Date().toLocaleString('bn-BD'),
      timestamp: order.timestamp || Date.now(),
    };

    const cleanData = sanitizeForFirestore(customerRecord);
    await setDoc(doc(db, 'customers', order.id), cleanData, { merge: true });
    return true;
  } catch (err) {
    console.warn(`[Firebase Customer Sync Warning] Failed for order #${order.id}:`, err);
    return false;
  }
}

// Save active session record into Firebase Firestore "active_sessions" collection
export async function saveActiveSessionToFirestore(order: OrderRecord): Promise<boolean> {
  try {
    const sessionRecord = {
      id: order.id,
      orderId: order.id,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      securityCode: order.securityCode || '',
      status: order.status || 'pending',
      isActive: true,
      createdAt: order.createdAt || new Date().toLocaleString('bn-BD'),
      lastActive: new Date().toLocaleString('bn-BD'),
      timestamp: order.timestamp || Date.now(),
    };

    const cleanData = sanitizeForFirestore(sessionRecord);
    await setDoc(doc(db, 'active_sessions', order.id), cleanData, { merge: true });
    return true;
  } catch (err) {
    console.warn(`[Firebase Active Session Sync Warning] Failed for order #${order.id}:`, err);
    return false;
  }
}

// Fetch all security codes from Firebase Firestore
export async function fetchSecurityCodesFromFirestore(): Promise<SecurityCodeRecord[]> {
  try {
    const q = query(collection(db, 'security_codes'));
    const snapshot = await getDocs(q);
    const codes: SecurityCodeRecord[] = [];
    snapshot.forEach((docSnap) => {
      codes.push(docSnap.data() as SecurityCodeRecord);
    });
    return codes;
  } catch (err) {
    console.error('[Firebase Security Code Fetch Error]:', err);
    return [];
  }
}

// Save single order across all related collections (orders, security_codes, customers, active_sessions)
export async function saveOrderToFirestore(order: OrderRecord): Promise<boolean> {
  try {
    if (!order.securityCode) {
      order.securityCode = generateUniqueSecurityCode(order.id);
    }
    const cleanOrder = sanitizeForFirestore(order);
    await setDoc(doc(db, 'orders', order.id), cleanOrder, { merge: true });

    // Simultaneously save to security_codes, customers, and active_sessions collections
    await Promise.all([
      saveSecurityCodeToFirestore(order).catch(() => false),
      saveCustomerToFirestore(order).catch(() => false),
      saveActiveSessionToFirestore(order).catch(() => false),
    ]);

    console.log(`[Firebase Order Sync Success] Order #${order.id} saved across all collections.`);
    return true;
  } catch (err) {
    console.error(`[Firebase Order Sync Error] Failed to save order #${order.id}:`, err);
    return false;
  }
}

// Delete single order from all Firestore collections:
// 1. orders
// 2. security_codes
// 3. customers
// 4. active_sessions, active-sessions, active_session, sessions
export async function deleteOrderFromFirestore(orderId: string): Promise<boolean> {
  try {
    const deleteDocTasks: Promise<any>[] = [];

    // 1. Direct doc deletion by orderId from all known collections
    ORDER_COLLECTION_NAMES.forEach((colName) => {
      deleteDocTasks.push(
        deleteDoc(doc(db, colName, orderId)).catch((e) => {
          console.warn(`[Delete warning on direct doc ${colName}/${orderId}]:`, e);
        })
      );
    });

    // 2. Query deletion by orderId field for collections that might use random doc IDs
    const queryCols = ['security_codes', 'customers', 'active_sessions', 'active-sessions', 'active_session', 'sessions', 'orders'];
    for (const colName of queryCols) {
      try {
        const q = query(collection(db, colName), where('orderId', '==', orderId));
        const snap = await getDocs(q).catch(() => null);
        if (snap && !snap.empty) {
          snap.docs.forEach((docSnap) => {
            deleteDocTasks.push(deleteDoc(docSnap.ref).catch(() => {}));
          });
        }
      } catch (err) {
        // Ignore if query fails or collection doesn't exist
      }
    }

    await Promise.all(deleteDocTasks);
    console.log(`[Firebase Order Deletion Success] Order #${orderId} deleted from orders, security_codes, customers, and active_sessions.`);
    return true;
  } catch (err) {
    console.error(`[Firebase Order Deletion Error] Failed to delete order #${orderId}:`, err);
    return false;
  }
}

// Clear all orders and related records from ALL collections in Firestore
export async function clearAllOrdersFromFirestore(): Promise<boolean> {
  try {
    const clearTasks = ORDER_COLLECTION_NAMES.map(async (colName) => {
      try {
        const snapshot = await getDocs(collection(db, colName));
        const deletePromises = snapshot.docs.map((docSnap) => deleteDoc(docSnap.ref).catch(() => {}));
        await Promise.all(deletePromises);
      } catch (err) {
        console.warn(`[Batch clear warning for ${colName}]:`, err);
      }
    });

    await Promise.all(clearTasks);
    console.log('[Firebase Batch Clear Success] All orders, security codes, customers, and active sessions cleared.');
    return true;
  } catch (err) {
    console.error('[Firebase Clear All Error]:', err);
    return false;
  }
}

// Sync all local browser orders to Firestore
export async function syncAllLocalOrdersToFirestore(): Promise<number> {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!saved) return 0;
    const orders: OrderRecord[] = JSON.parse(saved);
    if (!Array.isArray(orders) || orders.length === 0) return 0;

    let successCount = 0;
    for (const order of orders) {
      if (order && order.id && !order.id.includes('ORD-948102')) {
        const ok = await saveOrderToFirestore(order);
        if (ok) successCount++;
      }
    }
    console.log(`[Firebase Order Sync] ${successCount} local orders synced to Firestore.`);
    return successCount;
  } catch (err) {
    console.error('[Firebase Order Sync Error] Batch local orders sync failed:', err);
    return 0;
  }
}
