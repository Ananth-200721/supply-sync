import React, { useState } from 'react';
import { 
  Users, 
  Store, 
  Warehouse, 
  FileText, 
  History, 
  TrendingUp, 
  UserMinus, 
  UserCheck, 
  Plus, 
  Trash2, 
  Download, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  LayoutDashboard,
  Coins,
  Search
} from 'lucide-react';
import { User, Vendor, Warehouse as WarehouseType, AuditLog, Order } from '../types';

interface AdminModuleProps {
  users: User[];
  vendors: Vendor[];
  warehouses: WarehouseType[];
  auditLogs: AuditLog[];
  orders: Order[];
  onAddUser: (user: Omit<User, 'id' | 'status' | 'joinedDate'>) => void;
  onUpdateUserStatus: (userId: string, status: 'Active' | 'Suspended') => void;
  onUpdateVendorStatus: (vendorId: string, status: 'Approved' | 'Suspended') => void;
  currentPage: string;
}

export default function AdminModule({
  users,
  vendors,
  warehouses,
  auditLogs,
  orders,
  onAddUser,
  onUpdateUserStatus,
  onUpdateVendorStatus,
  currentPage
}: AdminModuleProps) {
  // Add user form state
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserCompany, setNewUserCompany] = useState('');
  const [newUserRole, setNewUserRole] = useState<'buyer' | 'seller' | 'warehouse' | 'logistics' | 'admin'>('buyer');

  // Search and Filter states
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');

  // Export CSV state
  const [csvExported, setCsvExported] = useState<string | null>(null);

  // Load balancing interactive states
  const [loadBalanced, setLoadBalanced] = useState(false);
  const [seattleLoad, setSeattleLoad] = useState(82);
  const [portlandLoad, setPortlandLoad] = useState(38);

  // Platform trade totals
  const totalTradeVolume = orders.reduce((sum, o) => sum + o.total, 0);

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserCompany) return;

    onAddUser({
      name: newUserName,
      email: newUserEmail,
      company: newUserCompany,
      role: newUserRole
    });

    // Reset
    setNewUserName('');
    setNewUserEmail('');
    setNewUserCompany('');
    setShowAddUserForm(false);
  };

  const handleExportCSV = () => {
    // Generate compiled string
    let csv = "ID,Timestamp,User,Action,Module,Status\n";
    auditLogs.forEach(log => {
      csv += `"${log.id}","${log.timestamp}","${log.userEmail}","${log.action}","${log.module}","${log.status}"\n`;
    });
    setCsvExported(csv);
    setTimeout(() => {
      setCsvExported(null);
    }, 4000);
  };

  return (
    <div className="space-y-6">

      {/* SCREEN 1: ADMIN DASHBOARD */}
      {currentPage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">System Admin Console</h1>
              <p className="text-xs text-slate-500">Central telemetry supervisor console and corporate directories</p>
            </div>
            
            <span className="text-xs text-blue-800 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 font-bold">
              Root Permissions: Verified
            </span>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider text-[10px]">Total Trade Vol</span>
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <Coins className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-black text-slate-900">${totalTradeVolume.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Sum of all marketplace invoices</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider text-[10px]">Total Users</span>
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-black text-slate-900">{users.length}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Corporate sandbox profiles</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider text-[10px]">Active Vendors</span>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <Store className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-black text-slate-900">{vendors.length}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Multi-merchant suppliers</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider text-[10px]">Warehouse Hubs</span>
                <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                  <Warehouse className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-black text-slate-900">{warehouses.length}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Physical logistical depots</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider text-[10px]">Audit Event Pings</span>
                <div className="rounded-lg bg-red-50 p-2 text-red-600">
                  <History className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xl font-black text-slate-900">{auditLogs.length}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Recorded security and flow items</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Quick Audit visual Feed */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Latest System Activities</h3>
              <div className="space-y-3.5 max-h-56 overflow-y-auto">
                {auditLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="text-xs flex items-center justify-between p-2.5 rounded bg-slate-50 border border-slate-100">
                    <div>
                      <p className="font-bold text-slate-800">{log.action}</p>
                      <p className="text-[10px] text-slate-500">{log.userEmail} · {log.module}</p>
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold">{log.timestamp.split(' ')[1]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Warehouse capacities summary */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3">Storage Depot Capacities</h3>
              {warehouses.map(wh => {
                const utilizedVal = wh.id === 'wh-1' ? seattleLoad : wh.id === 'wh-2' ? portlandLoad : wh.utilized;
                return (
                  <div key={wh.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-800">{wh.name}</span>
                      <span className="text-[10px] font-bold text-slate-500">{utilizedVal}% Utilized</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1">
                      <div 
                        className={`h-1 rounded-full transition-all duration-300 ${
                          utilizedVal > 80 ? 'bg-red-500' : utilizedVal > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${utilizedVal}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Admin Platform Volume Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-3">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Platform Cumulative Trade Volume Index ($ USD Thousands)</h3>
              <div className="h-44 w-full flex items-end justify-between pt-6 px-4 relative">
                <div className="absolute left-0 right-0 top-1/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-2/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-3/4 border-t border-slate-100" />

                {[
                  { month: 'Jan', volume: 15.2, audits: 120, vh: 'h-1/5', ah: 'h-1/6' },
                  { month: 'Feb', volume: 28.9, audits: 230, vh: 'h-2/5', ah: 'h-1/3' },
                  { month: 'Mar', volume: 42.5, audits: 450, vh: 'h-3/5', ah: 'h-2/4' },
                  { month: 'Apr', volume: 64.1, audits: 610, vh: 'h-3.5/5', ah: 'h-3/5' },
                  { month: 'May', volume: 89.4, audits: 780, vh: 'h-4/5', ah: 'h-4/5 bg-indigo-500' },
                  { month: 'Jun (YTD)', volume: 124.8, audits: 950, vh: 'h-full bg-blue-600', ah: 'h-full bg-indigo-500' }
                ].map((col, idx) => (
                  <div key={idx} className="flex flex-col items-center space-y-2 z-10 w-24">
                    <div className="flex items-end space-x-1.5 h-28 w-full justify-center">
                      {/* Volume Bar */}
                      <div className={`w-3.5 rounded-t-sm bg-blue-500 transition-all duration-500 ${col.vh}`} title={`Trade Volume: $${col.volume}k`} />
                      {/* Audits Bar */}
                      <div className={`w-3.5 rounded-t-sm bg-indigo-400 transition-all duration-500 ${col.ah}`} title={`Audits: ${col.audits}`} />
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">{col.month}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-center space-x-6 mt-4 pt-3 border-t border-slate-100 text-[10px] font-bold uppercase tracking-wider">
                <div className="flex items-center space-x-1.5 text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
                  <span>Platform Trade Vol ($)</span>
                </div>
                <div className="flex items-center space-x-1.5 text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-sm bg-indigo-400" />
                  <span>Security Audit Logs</span>
                </div>
              </div>
            </div>

          </div>

          {/* AI Corporate Command Center & Spatial Depot Balancing */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 font-sans animate-fade-in">
            
            {/* Health Scorecard & Stats Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldAlert className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
                  AI Corporate Platform Health Index
                </h3>
                <span className="text-[10px] bg-blue-50 text-blue-700 font-extrabold px-2 py-0.5 rounded-full font-sans">Secure</span>
              </div>

              <div className="flex items-center space-x-4">
                <div className="h-16 w-16 rounded-full border-4 border-indigo-600 flex items-center justify-center font-black text-slate-800 text-sm bg-indigo-50">
                  98.2%
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Optimal Operating Margin</p>
                  <p className="text-[10px] text-slate-400 font-sans">Security: Tier-1 PCI Compliance</p>
                  <p className="text-[10px] text-slate-400 font-sans">API health: 99.99% uptime</p>
                </div>
              </div>

              <div className="space-y-1.5 pt-1.5 text-[10px]">
                <div className="flex justify-between font-bold text-slate-500">
                  <span>Merchant Compliance SLA Score</span>
                  <span className="text-emerald-600 font-sans">99.4% Acc.</span>
                </div>
                <div className="flex justify-between font-bold text-slate-500">
                  <span>System Logistical Safety Coefficient</span>
                  <span className="text-indigo-600 font-sans">0.9997 Nominal</span>
                </div>
              </div>
            </div>

            {/* AI Predictive Dispatch Routing Recommendations & Load Balancing Override */}
            <div className="md:col-span-2 rounded-xl border border-blue-200 bg-gradient-to-br from-indigo-50/20 to-blue-50/30 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-blue-150 pb-3 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <History className="h-4.5 w-4.5 text-indigo-600 animate-spin-slow" />
                    AI Platform-wide Load Balancer Optimizer
                  </h3>
                  <span className="text-[9px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full uppercase font-sans">Network Balancing</span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  Our system-wide machine learning model detected Seattle Depot Hub Alpha's load at **{seattleLoad}% capacity**, while Portland Terminal is at **{portlandLoad}% capacity**. Predictive routing recommends balancing freight allocation to prevent incoming cargo queuing delays.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-2.5 rounded-lg bg-white border border-slate-100 text-center">
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Seattle Load Index</p>
                    <p className={`text-sm font-black mt-0.5 ${seattleLoad > 80 ? 'text-red-500' : 'text-emerald-600'}`}>{seattleLoad}% Capacity</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white border border-slate-100 text-center">
                    <p className="text-[9px] text-slate-400 font-bold uppercase">Portland Load Index</p>
                    <p className="text-sm font-black text-indigo-600 mt-0.5">{portlandLoad}% Capacity</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => {
                    if (loadBalanced) {
                      setSeattleLoad(82);
                      setPortlandLoad(38);
                      setLoadBalanced(false);
                      alert('Baseline logistical values restored. Seattle returned to 82% load, Portland returned to 38% load.');
                    } else {
                      setSeattleLoad(62);
                      setPortlandLoad(58);
                      setLoadBalanced(true);
                      alert('AI Route Load Balancer Override Activated! Seattle Depot load reduced to 62%, Portland Terminal adjusted to 58%. Overload risk eliminated.');
                    }
                  }}
                  className={`flex-1 py-2 rounded-lg font-bold text-xs transition shadow-sm ${
                    loadBalanced 
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white font-sans' 
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white font-sans'
                  }`}
                >
                  {loadBalanced ? '✓ Load Balancing Active (Reset Baseline)' : 'Execute AI Logistics Load Override'}
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* SCREEN 2: USER DIRECTORY */}
      {currentPage === 'users' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Enterprise User Directory</h1>
              <p className="text-xs text-slate-500">Edit, activate, and suspend sandbox profile entities</p>
            </div>
            <button
              onClick={() => setShowAddUserForm(!showAddUserForm)}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition animate-fade-in"
            >
              <Plus className="h-4 w-4" />
              <span>Add Sandbox User</span>
            </button>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search users by name, email, or corporate entity..."
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50"
              />
            </div>
            
            <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
              {['All', 'Buyer', 'Seller', 'Warehouse', 'Logistics', 'Admin'].map((role) => (
                <button
                  key={role}
                  onClick={() => setUserRoleFilter(role)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                    userRoleFilter === role
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-800 border-transparent'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* ADD USER CARD */}
          {showAddUserForm && (
            <div className="rounded-xl border border-blue-200 bg-white p-5 shadow-md">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-2 mb-4">Initialize New Profile</h3>
              <form onSubmit={handleAddUserSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="e.g. Elena Rostova"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Corporate Email</label>
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="e.g. elena@apexparts.com"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Registered Company</label>
                    <input
                      type="text"
                      required
                      value={newUserCompany}
                      onChange={(e) => setNewUserCompany(e.target.value)}
                      placeholder="e.g. Apex Industrial Parts Inc."
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">System Role Access</label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as any)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    >
                      <option value="buyer">buyer</option>
                      <option value="seller">seller</option>
                      <option value="warehouse">warehouse</option>
                      <option value="logistics">logistics</option>
                      <option value="admin">admin</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-150">
                  <button
                    type="button"
                    onClick={() => setShowAddUserForm(false)}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 font-semibold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shadow-sm"
                  >
                    Create User
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* User directory table */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  <th className="p-4">Name & Profile</th>
                  <th className="p-4">Corporate Entity</th>
                  <th className="p-4">Scope Role</th>
                  <th className="p-4">Onboarding Date</th>
                  <th className="p-4">Security Level</th>
                  <th className="p-4 text-right">Account Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {users.filter(u => {
                  const matchesSearch = u.name.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                                        u.email.toLowerCase().includes(userSearchQuery.toLowerCase()) || 
                                        u.company.toLowerCase().includes(userSearchQuery.toLowerCase());
                  const matchesRole = userRoleFilter === 'All' || u.role === userRoleFilter.toLowerCase();
                  return matchesSearch && matchesRole;
                }).map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono">{u.email}</p>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-slate-800">{u.company}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        u.role === 'admin' ? 'bg-blue-100 text-blue-800' :
                        u.role === 'buyer' ? 'bg-indigo-100 text-indigo-800' :
                        u.role === 'seller' ? 'bg-emerald-100 text-emerald-800' :
                        u.role === 'warehouse' ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 text-slate-500 font-semibold">{u.joinedDate}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold ${
                        u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {u.status === 'Active' ? (
                        <button
                          onClick={() => onUpdateUserStatus(u.id, 'Suspended')}
                          className="text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-2 py-1 rounded inline-flex items-center"
                        >
                          <UserMinus className="h-3 w-3 mr-0.5" />
                          Suspend
                        </button>
                      ) : (
                        <button
                          onClick={() => onUpdateUserStatus(u.id, 'Active')}
                          className="text-[10px] font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded inline-flex items-center"
                        >
                          <UserCheck className="h-3 w-3 mr-0.5" />
                          Activate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCREEN 3: VENDOR MANAGEMENT */}
      {currentPage === 'vendors' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Onboarded Merchant Suppliers</h1>
            <p className="text-xs text-slate-500">Approve or suspend B2B warehouse merchant accounts</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  <th className="p-4">Merchant Vendor</th>
                  <th className="p-4">Scope Category</th>
                  <th className="p-4">Representative</th>
                  <th className="p-4">Cumulative Revenue</th>
                  <th className="p-4">Trust Score</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {vendors.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4">
                      <div>
                        <p className="font-bold text-slate-900">{v.name}</p>
                        <p className="text-[10px] text-slate-400">ID: {v.id}</p>
                      </div>
                    </td>
                    <td className="p-4">{v.category}</td>
                    <td className="p-4 font-medium">{v.contactName} ({v.email})</td>
                    <td className="p-4 font-bold text-slate-900">${v.revenue.toLocaleString()}</td>
                    <td className="p-4">
                      <span className="font-bold text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded">
                        {v.rating} ★
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end space-x-1.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold mr-2 ${
                          v.status === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                          v.status === 'Pending' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {v.status}
                        </span>

                        {v.status === 'Approved' ? (
                          <button
                            onClick={() => onUpdateVendorStatus(v.id, 'Suspended')}
                            className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded text-[10px] font-bold border border-red-200"
                          >
                            Suspend Vendor
                          </button>
                        ) : (
                          <button
                            onClick={() => onUpdateVendorStatus(v.id, 'Approved')}
                            className="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded text-[10px] font-bold border border-emerald-200"
                          >
                            Approve Vendor
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCREEN 4: WAREHOUSE UNITS */}
      {currentPage === 'warehouses' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Logistics Warehousing Assets</h1>
            <p className="text-xs text-slate-500">Edit capacities, locations, and terminal managers</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {warehouses.map(wh => (
              <div key={wh.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <span className="font-black text-slate-900 text-xs">{wh.name}</span>
                  <Warehouse className="h-4.5 w-4.5 text-slate-400" />
                </div>

                <div className="space-y-2 text-xs text-slate-600">
                  <p><strong>Aisle coordinates:</strong> {wh.location}</p>
                  <p><strong>Depot supervisor:</strong> {wh.manager}</p>
                  <p><strong>Storage pallets:</strong> {wh.capacity} pallets</p>
                </div>

                <div className="pt-2">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1">
                    <span>Aisle occupancy</span>
                    <span>{wh.utilized}% occupied</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div 
                      className={`h-1.5 rounded-full ${
                        wh.utilized > 80 ? 'bg-red-500' : wh.utilized > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${wh.utilized}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SCREEN 5: REPORTS */}
      {currentPage === 'reports' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Enterprise Ledger Reports</h1>
              <p className="text-xs text-slate-500">Download system transaction audits and CSV data records</p>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
            >
              <Download className="h-4 w-4" />
              <span>Export Audit Ledger (CSV)</span>
            </button>
          </div>

          {csvExported && (
            <div className="p-4 bg-slate-900 text-slate-200 rounded-lg font-mono text-[10px] max-h-48 overflow-y-auto animate-fade-in border border-slate-700">
              <span className="text-emerald-400 font-bold block mb-1">✓ Simulated CSV compiled in memory successfully:</span>
              <pre>{csvExported}</pre>
            </div>
          )}

          {/* Table list */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  <th className="p-4">Receipt Invoice</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Client Buyer</th>
                  <th className="p-4">Delivery Node</th>
                  <th className="p-4 text-right">Sum Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 font-bold text-slate-900">#{o.id}</td>
                    <td className="p-4">{o.date}</td>
                    <td className="p-4 font-medium">{o.buyerName}</td>
                    <td className="p-4 truncate max-w-xs">{o.deliveryAddress}</td>
                    <td className="p-4 text-right font-black text-blue-600">${o.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCREEN 6: SECURITY AUDIT LOGS */}
      {currentPage === 'audit-logs' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Security Audit Logs Ledger</h1>
            <p className="text-xs text-slate-500">Live timeline telemetry feed of sandbox events and API request outcomes</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="divide-y divide-slate-150">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition">
                  <div className="flex items-start space-x-3.5">
                    <div className={`p-2 rounded ${
                      log.status === 'Success' ? 'bg-emerald-50 text-emerald-600' :
                      log.status === 'Warning' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                    }`}>
                      <ShieldAlert className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-900">{log.action}</span>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                          log.status === 'Success' ? 'bg-emerald-100 text-emerald-800' :
                          log.status === 'Warning' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {log.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Triggered by {log.userEmail} · Scope: <span className="font-mono text-slate-600 font-bold">{log.module}</span></p>
                    </div>
                  </div>

                  <div className="text-slate-400 text-[10px] font-mono sm:text-right">
                    {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
