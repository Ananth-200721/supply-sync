import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { AuditLog, User } from './types';
import { INITIAL_AUDIT_LOGS } from './data';

// Local storage keys
const AUDIT_LOCAL_KEY = 'supplysync_local_audit_logs';

const getLocalAudits = (): AuditLog[] => {
  const data = localStorage.getItem(AUDIT_LOCAL_KEY);
  if (!data) {
    localStorage.setItem(AUDIT_LOCAL_KEY, JSON.stringify(INITIAL_AUDIT_LOGS));
    return INITIAL_AUDIT_LOGS;
  }
  return JSON.parse(data);
};

const saveLocalAudits = (logs: AuditLog[]) => {
  localStorage.setItem(AUDIT_LOCAL_KEY, JSON.stringify(logs));
};

export const auditService = {
  createLog: async (
    user: User | null,
    module: string,
    action: string,
    status: 'Success' | 'Warning' | 'Failed' = 'Success'
  ): Promise<AuditLog> => {
    const timestampStr = new Date().toLocaleString();
    
    const newLog: AuditLog & { userId?: string; role?: string } = {
      id: `log-${Date.now()}`,
      timestamp: timestampStr,
      userEmail: user?.email || 'unauthenticated@supplysync.com',
      userId: user?.id || 'unauthenticated',
      role: user?.role || 'none',
      action,
      module,
      status
    };

    if (isFirebaseConfigured) {
      try {
        await addDoc(collection(db, 'auditLogs'), {
          ...newLog,
          createdAt: serverTimestamp() // for server ordering
        });
      } catch (error) {
        console.error('Firestore audit logging failed, falling back to local:', error);
      }
    }

    // Always maintain a local state copy for immediate UI responsiveness or offline modes
    const logs = getLocalAudits();
    logs.unshift(newLog);
    saveLocalAudits(logs);
    
    return newLog;
  },

  getLogs: async (): Promise<AuditLog[]> => {
    if (isFirebaseConfigured) {
      try {
        const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(100));
        const querySnapshot = await getDocs(q);
        const fbLogs: AuditLog[] = [];
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data();
          fbLogs.push({
            id: docSnap.id,
            timestamp: data.timestamp || new Date().toLocaleString(),
            userEmail: data.userEmail || '',
            action: data.action || '',
            module: data.module || '',
            status: data.status || 'Success'
          });
        });
        if (fbLogs.length > 0) {
          return fbLogs;
        }
      } catch (error) {
        console.error('Error fetching Firestore audit logs:', error);
      }
    }
    return getLocalAudits();
  }
};
