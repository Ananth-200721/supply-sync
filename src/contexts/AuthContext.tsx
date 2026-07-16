import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authService } from '../authService';

interface AuthContextType {
  currentUser: User | null;
  activeRole: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string, name: string, company: string, role: UserRole) => Promise<User>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  switchActiveRole: (role: UserRole) => void;
  setCurrentUserDirectly: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeRole, setActiveRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try restoring local user session first for fast boot
    const stored = authService.getCurrentLocalUser();
    if (stored) {
      setCurrentUser(stored);
      setActiveRole(stored.role);
    }

    const unsubscribe = authService.subscribeToAuthChanges((userProfile) => {
      if (userProfile) {
        setCurrentUser(userProfile);
        setActiveRole(userProfile.role);
        authService.setCurrentLocalUser(userProfile);
      } else {
        // If not authenticated via Firebase but we have offline local storage, keep it
        const fallback = authService.getCurrentLocalUser();
        if (fallback) {
          setCurrentUser(fallback);
          setActiveRole(fallback.role);
        } else {
          setCurrentUser(null);
          setActiveRole(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    try {
      const userProfile = await authService.signIn(email, password);
      setCurrentUser(userProfile);
      setActiveRole(userProfile.role);
      authService.setCurrentLocalUser(userProfile);
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (email: string, password: string, name: string, company: string, role: UserRole) => {
    setLoading(true);
    try {
      const userProfile = await authService.signUp(email, password, name, company, role);
      setCurrentUser(userProfile);
      setActiveRole(userProfile.role);
      authService.setCurrentLocalUser(userProfile);
      return userProfile;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      await authService.signOut();
      setCurrentUser(null);
      setActiveRole(null);
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email: string) => {
    await authService.forgotPassword(email);
  };

  const switchActiveRole = (role: UserRole) => {
    setActiveRole(role);
  };

  const setCurrentUserDirectly = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      setActiveRole(user.role);
      authService.setCurrentLocalUser(user);
    } else {
      setActiveRole(null);
      authService.setCurrentLocalUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      activeRole,
      loading,
      signIn,
      signUp,
      signOut,
      forgotPassword,
      switchActiveRole,
      setCurrentUserDirectly
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
