import React, { useState } from 'react';
import { Bell, ShieldAlert, ChevronDown, User as UserIcon, RefreshCw, Layers, Sparkles, LogOut } from 'lucide-react';
import { User, UserRole } from '../types';

interface HeaderProps {
  user: User | null;
  activeRole: UserRole | null;
  onRoleChange: (role: UserRole) => void;
  onLogout: () => void;
  onNavigate: (page: string) => void;
  notifications: string[];
  onClearNotifications: () => void;
  onToggleAiIntelligence: () => void;
}

export default function Header({
  user,
  activeRole,
  onRoleChange,
  onLogout,
  onNavigate,
  notifications,
  onClearNotifications,
  onToggleAiIntelligence
}: HeaderProps) {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const roles: { value: UserRole; label: string; color: string; desc: string }[] = [
    { value: 'buyer', label: 'Buyer', color: 'bg-indigo-950/50 text-indigo-400 border-indigo-900/50', desc: 'Procure items & track orders' },
    { value: 'seller', label: 'Seller', color: 'bg-emerald-950/50 text-emerald-400 border-emerald-900/50', desc: 'Manage products & analytics' },
    { value: 'warehouse', label: 'Warehouse Operator', color: 'bg-amber-950/50 text-amber-400 border-amber-900/50', desc: 'Inventory layout & dispatch' },
    { value: 'logistics', label: 'Logistics Partner', color: 'bg-purple-950/50 text-purple-400 border-purple-900/50', desc: 'GPS route & cargo delivery' },
    { value: 'admin', label: 'System Admin', color: 'bg-blue-950/50 text-blue-400 border-blue-900/50', desc: 'Platform settings & audits' }
  ];

  const currentRoleConfig = roles.find(r => r.value === activeRole);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 backdrop-blur-md">
      {/* Brand or Portal Label */}
      <div className="flex items-center space-x-4">
        <div 
          onClick={() => onNavigate('landing')}
          className="flex cursor-pointer items-center space-x-2 text-slate-200 hover:text-white transition"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-black text-lg shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            S
          </div>
          <span className="hidden text-lg font-bold tracking-tight sm:block text-white">
            SupplySync <span className="text-blue-500">AI</span>
          </span>
        </div>

        {activeRole && (
          <div className="hidden h-5 w-px bg-slate-800 md:block" />
        )}

        {activeRole && currentRoleConfig && (
          <div className="hidden md:flex items-center space-x-3">
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${currentRoleConfig.color}`}>
              {currentRoleConfig.label} Portal
            </span>
            <div className="bg-slate-800 px-3 py-1 rounded-full text-[10px] flex items-center gap-1.5 border border-slate-700 text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Sandbox Environment
            </div>
          </div>
        )}
      </div>

      {/* Action center */}
      <div className="flex items-center space-x-3">
        {/* Real-time AI Intelligence Center trigger button */}
        <button
          onClick={onToggleAiIntelligence}
          className="flex items-center space-x-2 rounded-lg bg-blue-600/25 hover:bg-blue-600/40 border border-blue-500/40 px-3.5 py-1.5 text-xs font-black text-blue-400 hover:text-blue-300 tracking-wider uppercase transition shadow-[0_0_15px_rgba(59,130,246,0.15)] animate-pulse"
        >
          <Sparkles className="h-3.5 w-3.5 animate-spin-slow text-blue-400" />
          <span>AI Intelligence Cockpit</span>
        </button>

        {/* Quick switcher */}
        {activeRole && (
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="flex items-center space-x-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors"
            >
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              <span>Switch Role</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showRoleDropdown && (
              <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-lg border border-slate-800 bg-slate-900 p-2 shadow-xl ring-1 ring-black/20 focus:outline-none">
                <div className="border-b border-slate-800 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Select Role View
                </div>
                <div className="space-y-1 mt-1">
                  {roles.map((role) => (
                    <button
                      key={role.value}
                      onClick={() => {
                        onRoleChange(role.value);
                        setShowRoleDropdown(false);
                      }}
                      className={`flex w-full flex-col rounded-md px-3 py-2 text-left transition-colors hover:bg-slate-800/60 ${
                        activeRole === role.value ? 'bg-blue-600/10 border-l-2 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-200">{role.label}</span>
                        {activeRole === role.value && (
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        )}
                      </div>
                      <span className="text-[10px] text-slate-500 mt-0.5 leading-snug">{role.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Notifications */}
        {activeRole && (
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-lg border border-slate-800 bg-slate-900 shadow-xl ring-1 ring-black/20 focus:outline-none text-slate-200">
                <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                  <span className="text-xs font-bold text-slate-200">Notifications</span>
                  {notifications.length > 0 && (
                    <button
                      onClick={onClearNotifications}
                      className="text-[10px] font-semibold text-blue-400 hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto p-2">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-500">
                      No notifications yet
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {notifications.map((notif, index) => (
                        <div
                          key={index}
                          className="rounded-md bg-slate-800/40 p-2.5 text-xs text-slate-300 border-l-2 border-blue-500 border"
                        >
                          {notif}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Profile / Logged In State */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              className="flex items-center space-x-2 rounded-lg p-1.5 hover:bg-slate-800 transition"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white font-semibold text-sm shadow-[0_0_10px_rgba(37,99,235,0.3)]">
                {user.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="hidden flex-col text-left text-xs md:flex">
                <span className="font-semibold text-slate-200 leading-tight">{user.name}</span>
                <span className="text-[10px] text-slate-500 font-medium">{user.company}</span>
              </div>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-lg border border-slate-800 bg-slate-900 p-1 shadow-xl ring-1 ring-black/20 focus:outline-none">
                <div className="border-b border-slate-800 px-3 py-2 text-slate-200">
                  <p className="text-xs font-semibold text-slate-200">{user.name}</p>
                  <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                </div>
                <div className="py-1">
                  <button
                    onClick={() => {
                      onNavigate('role-select');
                      setShowProfileDropdown(false);
                    }}
                    className="flex w-full items-center space-x-2 rounded-md px-3 py-2 text-left text-xs text-slate-300 hover:bg-slate-800 transition-colors"
                  >
                    <Layers className="h-3.5 w-3.5 text-slate-400" />
                    <span>Change Portal Role</span>
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      setShowProfileDropdown(false);
                    }}
                    className="flex w-full items-center space-x-2 rounded-md px-3 py-2 text-left text-xs text-red-400 hover:bg-red-950/40 hover:text-red-300 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5 text-red-500" />
                    <span>Logout Sandbox</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onNavigate('login')}
              className="text-xs font-medium text-slate-400 hover:text-white px-3 py-1.5"
            >
              Log In
            </button>
            <button
              onClick={() => onNavigate('register')}
              className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-700 transition"
            >
              Register
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
