import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  ShoppingCart, 
  ClipboardList, 
  PackageOpen, 
  Boxes, 
  TrendingUp, 
  Send, 
  Navigation, 
  Users, 
  Store, 
  Warehouse, 
  FileText, 
  History,
  Layers,
  HelpCircle,
  Settings
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeRole: UserRole;
  currentPage: string;
  onPageChange: (page: string) => void;
  cartCount: number;
}

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

export default function Sidebar({ activeRole, currentPage, onPageChange, cartCount }: SidebarProps) {
  
  const getSidebarItems = (role: UserRole): SidebarItem[] => {
    switch (role) {
      case 'buyer':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
          { id: 'cart', label: `My Cart (${cartCount})`, icon: ShoppingCart },
          { id: 'orders', label: 'My Orders', icon: ClipboardList },
        ];
      case 'seller':
        return [
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'products', label: 'Products Catalog', icon: PackageOpen },
          { id: 'inventory', label: 'Inventory Controls', icon: Boxes },
          { id: 'orders', label: 'Fulfillment Orders', icon: ClipboardList },
          { id: 'analytics', label: 'Store Analytics', icon: TrendingUp },
        ];
      case 'warehouse':
        return [
          { id: 'dashboard', label: 'Warehouse DB', icon: LayoutDashboard },
          { id: 'inventory', label: 'Bays Inventory', icon: Boxes },
          { id: 'dispatch-queue', label: 'Dispatch Queue', icon: Send },
        ];
      case 'logistics':
        return [
          { id: 'dashboard', label: 'Logistics Overview', icon: LayoutDashboard },
          { id: 'deliveries', label: 'Assigned Shipments', icon: ClipboardList },
          { id: 'tracking', label: 'Active Delivery Way', icon: Navigation },
        ];
      case 'admin':
        return [
          { id: 'dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
          { id: 'users', label: 'User Directory', icon: Users },
          { id: 'vendors', label: 'Vendor Directory', icon: Store },
          { id: 'warehouses', label: 'Warehouse Units', icon: Warehouse },
          { id: 'reports', label: 'Financial Reports', icon: FileText },
          { id: 'audit-logs', label: 'Security Audits', icon: History },
        ];
      default:
        return [];
    }
  };

  const menuItems = getSidebarItems(activeRole);

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'buyer': return 'bg-indigo-600';
      case 'seller': return 'bg-emerald-600';
      case 'warehouse': return 'bg-amber-600';
      case 'logistics': return 'bg-purple-600';
      case 'admin': return 'bg-blue-600';
      default: return 'bg-slate-600';
    }
  };

  return (
    <aside className="fixed bottom-0 left-0 top-16 hidden w-64 flex-col border-r border-slate-800 bg-slate-900/95 text-slate-400 md:flex backdrop-blur-md">
      {/* Role Indicator Banner */}
      <div className="flex items-center space-x-3 px-6 py-5 border-b border-slate-800/80 bg-slate-950/60">
        <span className={`h-2 w-2 rounded-full ${getRoleBadgeColor(activeRole)} animate-pulse shadow-[0_0_8px_currentColor]`} />
        <span className="text-xs font-bold uppercase tracking-widest text-slate-300">
          {activeRole === 'warehouse' ? 'Warehouse Ops' : activeRole === 'logistics' ? 'Logistics Partner' : `${activeRole} Portal`}
        </span>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-2 px-3 py-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`flex w-full items-center space-x-3 rounded-lg px-4 py-2.5 text-xs font-semibold tracking-wide transition-all duration-150 border ${
                isActive
                  ? 'bg-blue-600/15 text-blue-400 border-blue-500/20 shadow-[0_0_12px_rgba(59,130,246,0.1)]'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border-transparent'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
              <span className="truncate">{item.label}</span>
              {item.id === 'cart' && cartCount > 0 && !isActive && (
                <span className="ml-auto inline-block rounded-full bg-indigo-950 text-indigo-400 border border-indigo-900/50 px-2 py-0.5 text-[10px] font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-slate-800/80 p-4 bg-slate-950/40">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-400 cursor-not-allowed">
            <Settings className="h-4 w-4" />
            <span>Preferences</span>
          </div>
          <div className="flex items-center space-x-2 rounded-lg px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-400 cursor-not-allowed">
            <HelpCircle className="h-4 w-4" />
            <span>Support Docs</span>
          </div>
        </div>
        <div className="mt-4 px-4 text-[10px] text-slate-600 font-mono">
          SupplySync v1.4.2-sb
        </div>
      </div>
    </aside>
  );
}
