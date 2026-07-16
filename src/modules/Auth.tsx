import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Mail, Lock, User as UserIcon, Building2, Store, Truck, Warehouse, Users, ShoppingBag } from 'lucide-react';
import { User, UserRole } from '../types';
import { authService } from '../authService';

interface AuthProps {
  initialUsers: User[];
  onLogin: (user: User) => void;
  onNavigate: (page: string) => void;
  type: 'login' | 'register' | 'role-select';
}

export default function Auth({ initialUsers, onLogin, onNavigate, type }: AuthProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('password123'); // Default for easy testing
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('buyer');
  const [error, setError] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const user = await authService.signIn(email, password);
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !name || !company) {
      setError('Please fill in all details.');
      return;
    }

    try {
      const user = await authService.signUp(email, password, name, company, selectedRole);
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    }
  };

  const handleQuickLogin = async (emailAddress: string) => {
    setError('');
    setEmail(emailAddress);
    setPassword('password123');
    try {
      const user = await authService.signIn(emailAddress, 'password123');
      onLogin(user);
    } catch (err: any) {
      // Fallback if user doesn't exist yet in Firebase but is in initialUsers list
      const matched = initialUsers.find(u => u.email === emailAddress);
      if (matched) {
        onLogin(matched);
      } else {
        setError(err.message || 'Quick login failed.');
      }
    }
  };

  if (type === 'role-select') {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-xl w-full space-y-8 bg-slate-900/60 p-8 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-sm">
          <div className="text-center">
            <h2 className="text-2xl font-black text-white tracking-tight">Select Sandbox Role</h2>
            <p className="mt-2 text-xs text-slate-400">
              Select which account role you would like to test. This updates the sidebar controls and metrics immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {initialUsers.map((u) => {
              const getRoleIcon = (role: UserRole) => {
                switch (role) {
                  case 'buyer': return ShoppingBag;
                  case 'seller': return Store;
                  case 'warehouse': return Warehouse;
                  case 'logistics': return Truck;
                  case 'admin': return Users;
                }
              };
              const Icon = getRoleIcon(u.role);
              const getRoleColor = (role: UserRole) => {
                switch (role) {
                  case 'buyer': return 'bg-indigo-950/30 border-indigo-900/50 text-indigo-400 hover:bg-indigo-900/30';
                  case 'seller': return 'bg-emerald-950/30 border-emerald-900/50 text-emerald-400 hover:bg-emerald-900/30';
                  case 'warehouse': return 'bg-amber-950/30 border-amber-900/50 text-amber-400 hover:bg-amber-900/30';
                  case 'logistics': return 'bg-purple-950/30 border-purple-900/50 text-purple-400 hover:bg-purple-900/30';
                  case 'admin': return 'bg-blue-950/30 border-blue-900/50 text-blue-400 hover:bg-blue-900/30';
                }
              };

              return (
                <button
                  key={u.id}
                  onClick={() => onLogin(u)}
                  className={`flex items-center justify-between p-4 rounded-xl border text-left transition ${getRoleColor(u.role)}`}
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="p-2.5 bg-slate-850 rounded-lg border border-slate-700/60 shadow-inner">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{u.name}</h4>
                      <p className="text-[10px] text-slate-400 font-medium">
                        {u.company} · <span className="font-mono text-slate-500">{u.email}</span>
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center rounded-full bg-slate-950 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider border border-slate-800 shadow-sm text-slate-400">
                    {u.role}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="text-center pt-2 border-t border-slate-800">
            <button 
              onClick={() => onNavigate('landing')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 hover:underline"
            >
              Back to Landing Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-slate-950 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-slate-900/60 p-8 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-sm">
        
        {/* Banner header */}
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-blue-600 flex items-center justify-center text-white font-black text-2xl shadow-[0_0_15px_rgba(37,99,235,0.4)]">
            S
          </div>
          <h2 className="mt-4 text-xl font-black text-white tracking-tight">
            {type === 'login' ? 'SupplySync Enterprise' : 'Create Sandbox Account'}
          </h2>
          <p className="mt-2 text-xs text-slate-400 leading-normal">
            {type === 'login' 
              ? 'Provide credentials below or use the fast quick-logins to skip.' 
              : 'Sign up to register a new vendor merchant, buyer, or carrier.'}
          </p>
        </div>

        {error && (
          <div className="rounded-lg bg-red-950/50 border border-red-900/50 p-3 text-xs text-red-400 text-center font-medium">
            {error}
          </div>
        )}

        {type === 'login' ? (
          /* LOGIN FORM */
          <form className="mt-6 space-y-4" onSubmit={handleLoginSubmit}>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. buyer@supplysync.com"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-800 rounded-lg text-xs placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-950 text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-9 pr-3 py-2 border border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-950 text-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 border border-transparent rounded-lg shadow-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 mt-2"
            >
              <span>Verify & Access Console</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            {/* Quick Demo Logins section */}
            <div className="mt-6 pt-5 border-t border-slate-800">
              <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center mb-3">Quick Sandbox Hotlinks</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('buyer@supplysync.com')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-indigo-950/30 hover:border-indigo-900/50 text-left text-xs transition group"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                  <span className="font-semibold text-slate-300 group-hover:text-indigo-400 truncate">Buyer Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('seller@supplysync.com')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-emerald-950/30 hover:border-emerald-900/50 text-left text-xs transition group"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="font-semibold text-slate-300 group-hover:text-emerald-400 truncate">Seller Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('warehouse@supplysync.com')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-amber-950/30 hover:border-amber-900/50 text-left text-xs transition group"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <span className="font-semibold text-slate-300 group-hover:text-amber-400 truncate">Warehouse Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@supplysync.com')}
                  className="flex items-center space-x-2 p-2 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-blue-950/30 hover:border-blue-900/50 text-left text-xs transition group"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                  <span className="font-semibold text-slate-300 group-hover:text-blue-400 truncate">Admin Demo</span>
                </button>
              </div>
            </div>

            <div className="text-center mt-4">
              <span className="text-xs text-slate-400">Don't have an account? </span>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline"
              >
                Create Account
              </button>
            </div>
          </form>
        ) : (
          /* REGISTER FORM */
          <form className="mt-6 space-y-4" onSubmit={handleRegisterSubmit}>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Elena Rostova"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-800 rounded-lg text-xs placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-950 text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. elena@company.com"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-800 rounded-lg text-xs placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-950 text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Company Name</label>
              <div className="relative rounded-lg shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Building2 className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Apex Industrial Parts Inc."
                  className="block w-full pl-9 pr-3 py-2 border border-slate-800 rounded-lg text-xs placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-950 text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Choose Password</label>
              <div className="relative rounded-lg shadow-sm mb-4">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="block w-full pl-9 pr-3 py-2 border border-slate-800 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-950 text-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Register Role</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { r: 'buyer', l: 'Buyer' },
                  { r: 'seller', l: 'Seller' },
                  { r: 'warehouse', l: 'Warehouse Ops' },
                  { r: 'logistics', l: 'Logistics Partner' }
                ].map((opt) => (
                  <button
                    key={opt.r}
                    type="button"
                    onClick={() => setSelectedRole(opt.r as UserRole)}
                    className={`p-2.5 rounded-lg border text-xs text-center font-bold transition ${
                      selectedRole === opt.r 
                        ? 'border-blue-500 bg-blue-950/40 text-blue-400'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {opt.l}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 border border-transparent rounded-lg shadow-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 mt-2"
            >
              <span>Initialize Workspace Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <div className="text-center mt-4">
              <span className="text-xs text-slate-400">Already registered? </span>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="text-xs font-bold text-blue-400 hover:text-blue-300 hover:underline"
              >
                Login Instead
              </button>
            </div>
          </form>
        )}

        <div className="text-center pt-2 border-t border-slate-800">
          <button 
            type="button"
            onClick={() => onNavigate('landing')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-300 transition"
          >
            ← Back to SupplySync Homepage
          </button>
        </div>
      </div>
    </div>
  );
}
