import React from 'react';
import { 
  ArrowRight, 
  Bot, 
  ShieldCheck, 
  Truck, 
  Warehouse, 
  Store, 
  Users, 
  ShoppingBag, 
  Zap, 
  LineChart, 
  Sparkles,
  ClipboardList
} from 'lucide-react';
import { UserRole } from '../types';

interface LandingProps {
  onSelectRole: (role: UserRole) => void;
  onNavigate: (page: string) => void;
}

export default function Landing({ onSelectRole, onNavigate }: LandingProps) {
  const sandboxRoles: {
    role: UserRole;
    title: string;
    icon: React.ComponentType<any>;
    color: string;
    bgLight: string;
    desc: string;
    features: string[];
  }[] = [
    {
      role: 'buyer',
      title: 'Buyer Portal',
      icon: ShoppingBag,
      color: 'text-indigo-600 bg-indigo-100',
      bgLight: 'hover:border-indigo-300 hover:bg-indigo-50/20',
      desc: 'Browse multi-vendor catalogs, place orders, and check shipment tracking.',
      features: ['Marketplace Shopping', 'Real-time Cart', 'Visual Delivery Timeline']
    },
    {
      role: 'seller',
      title: 'Seller Portal',
      icon: Store,
      color: 'text-emerald-600 bg-emerald-100',
      bgLight: 'hover:border-emerald-300 hover:bg-emerald-50/20',
      desc: 'List products, adjust prices, auto-calculate stocks, and analyze sales reports.',
      features: ['AI description generator', 'Inventory alerts', 'Store Analytics']
    },
    {
      role: 'warehouse',
      title: 'Warehouse Manager',
      icon: Warehouse,
      color: 'text-amber-600 bg-amber-100',
      bgLight: 'hover:border-amber-300 hover:bg-amber-50/20',
      desc: 'Manage physical storage layouts, audit storage bays, and coordinate dispatches.',
      features: ['Bay Inventory Audits', 'Queue Fulfillments', 'Dispatch Assignment']
    },
    {
      role: 'logistics',
      title: 'Logistics Partner',
      icon: Truck,
      color: 'text-purple-600 bg-purple-100',
      bgLight: 'hover:border-purple-300 hover:bg-purple-50/20',
      desc: 'Track assigned cargo, simulate transit GPS points, and update shipment logs.',
      features: ['Carrier Route Logs', 'Simulated GPS tracking', 'Delivery confirmations']
    },
    {
      role: 'admin',
      title: 'System Admin',
      icon: Users,
      color: 'text-blue-600 bg-blue-100',
      bgLight: 'hover:border-blue-300 hover:bg-blue-50/20',
      desc: 'Oversee corporate user logs, vet merchants, review warehouse capacities, and audits.',
      features: ['Comprehensive Audit Logs', 'Onboard merchant check', 'Financial charts']
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200" id="landing-page">
      {/* Top Hero Accent Bar */}
      <div className="h-1 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-[0_0_15px_rgba(37,99,235,0.5)]" />

      {/* Main Hero Container */}
      <main className="mx-auto max-w-7xl px-6 py-12 md:py-20 lg:px-8">
        
        {/* Floating AI Notification */}
        <div className="mx-auto mb-6 flex max-w-fit items-center space-x-2 rounded-full border border-blue-900/40 bg-blue-950/30 px-4 py-1.5 text-xs text-blue-400 backdrop-blur-sm">
          <Bot className="h-4 w-4 text-blue-500 animate-pulse" />
          <span className="font-semibold">SupplySync AI v1.4</span>
          <span className="text-blue-600">|</span>
          <span>Autonomous Supply Chain Simulation</span>
        </div>

        {/* Hero Title & Subtitle */}
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl md:text-6xl lg:leading-[1.1]">
            Enterprise Logistics & Marketplace <br />
            <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Unified on One Platform
            </span>
          </h1>
          <p className="mt-6 text-sm text-slate-400 sm:text-base max-w-2xl mx-auto leading-relaxed">
            SupplySync AI bridges the gap between buyers, sellers, physical warehouse hubs, and carrier drivers. 
            Experience a simulated end-to-end multi-vendor marketplace with synchronized operations.
          </p>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a 
              href="#sandbox-launch" 
              className="flex items-center space-x-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-blue-700 hover:shadow-blue-600/20 transition duration-150"
            >
              <span>Explore Interactive Sandbox</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <button 
              onClick={() => onNavigate('login')}
              className="rounded-xl border border-slate-800 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 shadow-sm hover:bg-slate-800 transition duration-150"
            >
              Sign In to Dashboard
            </button>
          </div>
        </div>

        {/* Platform Workflow Connection Map */}
        <div className="mt-16 md:mt-24 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-2xl max-w-5xl mx-auto backdrop-blur-sm">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-800 pb-6 mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">End-to-End Dynamic Integration</h3>
              <p className="text-xs text-slate-500 mt-1">Actions in one module instantly updates the state across other roles in real-time.</p>
            </div>
            <div className="flex items-center space-x-2 bg-indigo-950/50 border border-indigo-900/40 rounded-lg px-3 py-1 text-xs text-indigo-400">
              <Zap className="h-3.5 w-3.5 text-indigo-500 animate-pulse" />
              <span>Full Interactive Flow Enabled</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-center">
            <div className="rounded-xl bg-slate-950/40 p-4 border border-slate-800/50 hover:shadow-md hover:border-slate-700 transition">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-950/50 text-indigo-400 font-bold mb-3 border border-indigo-900/40">1</div>
              <h4 className="text-xs font-bold text-slate-200">Buyer Portal</h4>
              <p className="text-[10px] text-slate-500 mt-1">Places order in the marketplace</p>
            </div>
            <div className="flex items-center justify-center text-slate-700 hidden md:flex">➔</div>
            <div className="rounded-xl bg-slate-950/40 p-4 border border-slate-800/50 hover:shadow-md hover:border-slate-700 transition">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-950/50 text-emerald-400 font-bold mb-3 border border-emerald-900/40">2</div>
              <h4 className="text-xs font-bold text-slate-200">Seller System</h4>
              <p className="text-[10px] text-slate-500 mt-1">Updates catalog & commits dispatch</p>
            </div>
            <div className="flex items-center justify-center text-slate-700 hidden md:flex">➔</div>
            <div className="rounded-xl bg-slate-950/40 p-4 border border-slate-800/50 hover:shadow-md hover:border-slate-700 transition">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-amber-950/50 text-amber-400 font-bold mb-3 border border-amber-900/40">3</div>
              <h4 className="text-xs font-bold text-slate-200">Warehouse Hub</h4>
              <p className="text-[10px] text-slate-500 mt-1">Packs cargo & assigns local driver</p>
            </div>
            <div className="flex items-center justify-center text-slate-700 hidden md:flex">➔</div>
            <div className="rounded-xl bg-slate-950/40 p-4 border border-slate-800/50 hover:shadow-md hover:border-slate-700 transition">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-purple-950/50 text-purple-400 font-bold mb-3 border border-purple-900/40">4</div>
              <h4 className="text-xs font-bold text-slate-200">Logistics Carrier</h4>
              <p className="text-[10px] text-slate-500 mt-1">Tracks routes & delivers to address</p>
            </div>
            <div className="flex items-center justify-center text-slate-700 hidden md:flex">➔</div>
            <div className="rounded-xl bg-slate-950/40 p-4 border border-slate-800/50 hover:shadow-md hover:border-slate-700 transition col-span-1">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-blue-950/50 text-blue-400 font-bold mb-3 border border-blue-900/40">5</div>
              <h4 className="text-xs font-bold text-slate-200">Admin Command</h4>
              <p className="text-[10px] text-slate-500 mt-1">Audits system logs & metrics</p>
            </div>
          </div>
        </div>

        {/* Sandbox Launcher Section */}
        <section id="sandbox-launch" className="mt-24 md:mt-32">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Interactive Sandbox Portal Launchers
            </h2>
            <p className="mt-3 text-xs text-slate-400 max-w-xl mx-auto">
              Skip traditional setup and explore the fully functional client-side modules immediately. 
              Click any of the roles below to enter their customized corporate workspace.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {sandboxRoles.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="flex flex-col justify-between rounded-2xl border border-slate-850 bg-slate-900/40 p-5 shadow-lg transition-all duration-200 hover:-translate-y-1 hover:border-slate-700 hover:bg-slate-900"
                >
                  <div>
                    {/* Role Icon */}
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-850 mb-4 border border-slate-700">
                      <Icon className="h-5 w-5 text-blue-400" />
                    </div>

                    <h3 className="text-xs font-bold text-white tracking-tight">{item.title}</h3>
                    <p className="mt-2 text-[11px] text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-slate-800 pt-3">
                      {item.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center text-[10px] text-slate-500 font-medium">
                          <span className="mr-1.5 h-1 w-1 rounded-full bg-blue-500" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => onSelectRole(item.role)}
                    className="mt-6 flex w-full items-center justify-center space-x-1.5 rounded-lg bg-blue-600/20 py-2 text-xs font-bold text-blue-400 border border-blue-500/20 hover:bg-blue-600 hover:text-white transition duration-150"
                  >
                    <span>Launch Portal</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Highlight Stats / Tech Specs */}
        <section className="mt-24 rounded-2xl bg-slate-900 border border-slate-800 text-white p-8 md:p-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="flex items-start space-x-4">
              <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-3 text-blue-400">
                <Bot className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">AI-Powered Optimization</h4>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Calculates smart reorder alert triggers, estimates logistics timelines dynamically, and drafts product summaries instantly.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-3 text-indigo-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Platform Auditing & Logs</h4>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Includes full security audit ledger logs, active platform vendor approvals, and centralized warehouse operations telemetry.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-emerald-400">
                <LineChart className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">KPI Telemetry Cards</h4>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Real-time reporting visuals for warehouse fill-capacities, driver dispatch times, seller revenue metrics, and buyer purchases.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 mt-20 text-center text-[11px] text-slate-500">
        <p>© 2026 SupplySync AI Technologies Inc. All Rights Reserved. Sandbox Environment.</p>
        <p className="mt-1 text-slate-600 font-mono">Designed for Next-Generation Connected Logistics & Commerce</p>
      </footer>
    </div>
  );
}
