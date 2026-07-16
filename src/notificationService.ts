import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

const NOTIFICATIONS_LOCAL_KEY = 'supplysync_local_notifications';

const getLocalNotifications = (): string[] => {
  const data = localStorage.getItem(NOTIFICATIONS_LOCAL_KEY);
  if (!data) {
    const initial = [
      'Welcome to the SupplySync AI interactive sandbox! Try checking out products as a Buyer, then route them to warehouses as a Seller.'
    ];
    localStorage.setItem(NOTIFICATIONS_LOCAL_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const saveLocalNotifications = (notifications: string[]) => {
  localStorage.setItem(NOTIFICATIONS_LOCAL_KEY, JSON.stringify(notifications));
};

export const notificationService = {
  getNotifications: async (): Promise<string[]> => {
    if (isFirebaseConfigured) {
      try {
        const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50));
        const querySnapshot = await getDocs(q);
        const fbNotifications: string[] = [];
        querySnapshot.forEach((docSnap) => {
          fbNotifications.push(docSnap.data().message);
        });
        if (fbNotifications.length > 0) {
          saveLocalNotifications(fbNotifications);
          return fbNotifications;
        }
      } catch (error) {
        console.error('Firestore getNotifications failed:', error);
      }
    }
    return getLocalNotifications();
  },

  createNotification: async (message: string): Promise<void> => {
    // Save to local cache first
    const local = getLocalNotifications();
    local.unshift(message);
    saveLocalNotifications(local);

    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'notifications'), {
          message,
          createdAt: serverTimestamp()
        });
      } catch (error) {
        console.error('Firestore createNotification failed:', error);
      }
    }
  },

  subscribeToNotifications: (onUpdate: (notifications: string[]) => void) => {
    if (isFirebaseConfigured) {
      const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(50));
      return onSnapshot(q, (snapshot) => {
        const fbNotifications: string[] = [];
        snapshot.forEach((docSnap) => {
          fbNotifications.push(docSnap.data().message);
        });
        if (fbNotifications.length > 0) {
          saveLocalNotifications(fbNotifications);
          onUpdate(fbNotifications);
        }
      }, (error) => {
        console.error('onSnapshot notifications error:', error);
        onUpdate(getLocalNotifications());
      });
    } else {
      // Offline fallback: poll or just call immediately
      onUpdate(getLocalNotifications());
      return () => {};
    }
  }
};
