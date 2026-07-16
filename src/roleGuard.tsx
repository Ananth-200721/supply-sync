import React from 'react';
import { User, UserRole } from './types';

interface RoleGuardProps {
  user: User | null;
  allowedRoles: UserRole[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export default function RoleGuard({ 
  user, 
  allowedRoles, 
  fallback, 
  children 
}: RoleGuardProps) {
  if (!user) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-slate-800">
        <h3 className="text-sm font-bold text-red-400">Authentication Required</h3>
        <p className="text-xs text-slate-400 mt-1">Please sign in to access this enterprise portal area.</p>
      </div>
    );
  }

  const hasAccess = allowedRoles.includes(user.role);

  if (!hasAccess) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-red-900/50">
        <h3 className="text-sm font-bold text-red-400">Unauthorized Perspective Access</h3>
        <p className="text-xs text-slate-400 mt-1">
          Your active role profile ({user.role.toUpperCase()}) does not possess authorizations to view this module.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

// Simple helper to check if a user has access
export function hasRoleAccess(user: User | null, allowedRoles: UserRole[]): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

// Redirect mapping function to route to respective dashboards
export function getDashboardForRole(role: UserRole): string {
  switch (role) {
    case 'buyer':
      return 'dashboard';
    case 'seller':
      return 'dashboard';
    case 'warehouse':
      return 'dashboard';
    case 'logistics':
      return 'dashboard';
    case 'admin':
      return 'dashboard';
    default:
      return 'landing';
  }
}
