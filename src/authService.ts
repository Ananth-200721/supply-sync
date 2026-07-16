import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './firebase';
import { User, UserRole } from './types';
import { INITIAL_USERS } from './data';

// Local storage keys for fallback simulation
const USERS_LOCAL_KEY = 'supplysync_local_users';
const CURRENT_USER_LOCAL_KEY = 'supplysync_current_user';

const getLocalUsers = (): User[] => {
  const data = localStorage.getItem(USERS_LOCAL_KEY);
  if (!data) {
    localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(INITIAL_USERS));
    return INITIAL_USERS;
  }
  return JSON.parse(data);
};

const saveLocalUsers = (users: User[]) => {
  localStorage.setItem(USERS_LOCAL_KEY, JSON.stringify(users));
};

export const authService = {
  getCurrentLocalUser: (): User | null => {
    const data = localStorage.getItem(CURRENT_USER_LOCAL_KEY);
    return data ? JSON.parse(data) : null;
  },

  setCurrentLocalUser: (user: User | null) => {
    if (user) {
      localStorage.setItem(CURRENT_USER_LOCAL_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_LOCAL_KEY);
    }
  },

  signUp: async (email: string, password: string, name: string, company: string, role: UserRole): Promise<User> => {
    const trimmedEmail = email.trim().toLowerCase();
    
    if (isFirebaseConfigured) {
      const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
      const firebaseUser = userCredential.user;
      
      const newUser: User = {
        id: firebaseUser.uid,
        name,
        email: trimmedEmail,
        role,
        company,
        status: 'Active',
        joinedDate: new Date().toISOString().split('T')[0]
      };
      
      // Save user to Firestore
      await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
      return newUser;
    } else {
      // Offline fallback
      const localUsers = getLocalUsers();
      if (localUsers.some(u => u.email.toLowerCase() === trimmedEmail)) {
        throw new Error('Email address already registered.');
      }
      
      const newUser: User = {
        id: `usr-local-${Date.now()}`,
        name,
        email: trimmedEmail,
        role,
        company,
        status: 'Active',
        joinedDate: new Date().toISOString().split('T')[0]
      };
      
      localUsers.push(newUser);
      saveLocalUsers(localUsers);
      authService.setCurrentLocalUser(newUser);
      return newUser;
    }
  },

  signIn: async (email: string, password: string): Promise<User> => {
    const trimmedEmail = email.trim().toLowerCase();
    
    if (isFirebaseConfigured) {
      const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
      const firebaseUser = userCredential.user;
      
      // Read profile from firestore
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (userDoc.exists()) {
        const profile = userDoc.data() as User;
        if (profile.status === 'Suspended') {
          throw new Error('This user account has been suspended by system administrator.');
        }
        return profile;
      } else {
        // Fallback user if profile was not created (e.g. legacy direct signup or seed missing)
        const parts = trimmedEmail.split('@');
        const defaultName = parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : 'User';
        const fallbackProfile: User = {
          id: firebaseUser.uid,
          name: defaultName,
          email: trimmedEmail,
          role: 'buyer',
          company: 'Enterprise Partner',
          status: 'Active',
          joinedDate: new Date().toISOString().split('T')[0]
        };
        await setDoc(doc(db, 'users', firebaseUser.uid), fallbackProfile);
        return fallbackProfile;
      }
    } else {
      // Offline fallback
      const localUsers = getLocalUsers();
      const matched = localUsers.find(u => u.email.toLowerCase() === trimmedEmail);
      if (matched) {
        if (matched.status === 'Suspended') {
          throw new Error('This user account has been suspended by system administrator.');
        }
        authService.setCurrentLocalUser(matched);
        return matched;
      }
      
      // Dynamic fallback for user to prevent blockages
      const parts = trimmedEmail.split('@');
      const fallbackName = parts[0] ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : 'Sandbox User';
      const fallbackUser: User = {
        id: `usr-custom-${Date.now()}`,
        name: fallbackName,
        email: trimmedEmail,
        role: 'buyer',
        company: 'Custom Enterprise Partners',
        status: 'Active',
        joinedDate: new Date().toISOString().split('T')[0]
      };
      
      localUsers.push(fallbackUser);
      saveLocalUsers(localUsers);
      authService.setCurrentLocalUser(fallbackUser);
      return fallbackUser;
    }
  },

  signOut: async (): Promise<void> => {
    if (isFirebaseConfigured) {
      await firebaseSignOut(auth);
    }
    authService.setCurrentLocalUser(null);
  },

  forgotPassword: async (email: string): Promise<void> => {
    if (isFirebaseConfigured) {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
    } else {
      // Simulate password reset
      console.log(`Simulated password reset email sent to: ${email}`);
    }
  },

  subscribeToAuthChanges: (callback: (user: User | null) => void) => {
    if (isFirebaseConfigured) {
      return onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            callback(userDoc.data() as User);
          } else {
            callback(null);
          }
        } else {
          callback(null);
        }
      });
    } else {
      // Static interval-free immediate resolve
      const current = authService.getCurrentLocalUser();
      callback(current);
      return () => {};
    }
  }
};
