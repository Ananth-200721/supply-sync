import React, { useState } from 'react';
import { 
  Store, 
  Plus, 
  PlusCircle, 
  Edit, 
  TrendingUp, 
  Boxes, 
  ClipboardList, 
  Sparkles, 
  Search, 
  Check, 
  Trash2, 
  ArrowRight,
  AlertTriangle,
  LayoutDashboard,
  ShieldCheck,
  Building
} from 'lucide-react';
import { Product, Order, Warehouse, User } from '../types';

interface SellerModuleProps {
  user: User;
  products: Product[];
  orders: Order[];
  warehouses: Warehouse[];
  onAddProduct: (product: Omit<Product, 'id' | 'sellerId' | 'sellerName' | 'rating' | 'salesCount'>) => void;
  onUpdateStock: (productId: string, stock: number, reorderPoint?: number) => void;
  onFulfillOrder: (orderId: string, warehouseId: string) => void;
  currentPage: string;
}

export default function SellerModule({
  user,
  products,
  orders,
  warehouses,
  onAddProduct,
  onUpdateStock,
  onFulfillOrder,
  currentPage
}: SellerModuleProps) {
  // Add product form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Electronics & IoT');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  const [newProdReorder, setNewProdReorder] = useState('10');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  // Search and inventory states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [fulfillWarehouse, setFulfillWarehouse] = useState(warehouses[0]?.id || '');

  // Filter products owned by this seller
  const allSellerProducts = products.filter(p => p.sellerId === 'ven-1'); // Assume seller corresponds to ven-1
  const sellerProducts = allSellerProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });
  const sellerOrders = orders.filter(o => o.items.some(item => item.sellerId === 'ven-1'));

  const pendingOrders = sellerOrders.filter(o => o.status === 'Processing');
  const lowStockProducts = allSellerProducts.filter(p => p.stock <= p.reorderPoint);

  const totalSalesRevenue = sellerOrders
    .filter(o => o.status === 'Delivered')
    .reduce((sum, o) => {
      const sellerTotal = o.items
        .filter(item => item.sellerId === 'ven-1')
        .reduce((s, item) => s + (item.price * item.quantity), 0);
      return sum + sellerTotal;
    }, 0);

  const handleAddProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice || !newProdStock) return;

    onAddProduct({
      name: newProdName,
      category: newProdCategory,
      price: parseFloat(newProdPrice),
      stock: parseInt(newProdStock),
      reorderPoint: parseInt(newProdReorder),
      description: newProdDesc || 'No product catalog description available.',
      image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=600', // standard generic high-tech photo
    });

    // Reset Form
    setNewProdName('');
    setNewProdPrice('');
    setNewProdStock('');
    setNewProdReorder('10');
    setNewProdDesc('');
    setShowAddForm(false);
  };

  const handleAiGenerateDescription = () => {
    if (!newProdName) return;
    setAiGenerating(true);

    setTimeout(() => {
      setAiGenerating(false);
      let desc = '';
      const nameLower = newProdName.toLowerCase();
      if (nameLower.includes('sensor') || nameLower.includes('probe') || nameLower.includes('meter')) {
        desc = `Enterprise-grade ${newProdName} with Modbus serial communication, reinforced silicone alloy wiring, and real-time smart integration. Engineered for extreme operating environments with zero telemetry drift.`;
      } else if (nameLower.includes('box') || nameLower.includes('carton') || nameLower.includes('pack')) {
        desc = `Reinforced shipping package structure. Offers dual-layer defense, optimized volume coefficients, and robust security seals to guarantee maximum freight survivability.`;
      } else if (nameLower.includes('tool') || nameLower.includes('drill') || nameLower.includes('wrench')) {
        desc = `Heavy-duty professional-grade tooling. Hardened premium vanadium compound build, ergonomic grip mechanics, and industrial compliance certification for high-intensity logistics warehouses.`;
      } else {
        desc = `SupplySync approved professional ${newProdName} crafted specifically for high-capacity corporate warehouses and vendor distribution operations. High reliability guaranteed.`;
      }
      setNewProdDesc(desc);
    }, 1000);
  };

  return (
    <div className="space-y-6">

      {/* SCREEN 1: SELLER DASHBOARD */}
      {currentPage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Seller Dashboard</h1>
              <p className="text-xs text-slate-500">Merchant Hub: {user.company}</p>
            </div>
            <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg font-bold">
              Merchant Rating: 4.8 / 5.0 ★
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Store Revenue</span>
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">${totalSalesRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Completed and delivered invoices</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Pending Orders</span>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <ClipboardList className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{pendingOrders.length}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Awaiting warehouse assignment</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Reorder Alerts</span>
                <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                  <AlertTriangle className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{lowStockProducts.length} items</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Products near or below reorder limit</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Unique SKUs</span>
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Boxes className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{sellerProducts.length} cataloged</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Active items listed on marketplace</p>
              </div>
            </div>
          </div>

          {/* Quick info and chart */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sales Chart SVG */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Merchant Revenue Projection</h3>
              <div className="h-48 w-full flex items-end justify-between pt-6 px-4 relative">
                <div className="absolute left-0 right-0 top-1/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-2/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-3/4 border-t border-slate-100" />

                {[
                  { label: 'Q1 Sales', amt: '$12,400', h: 'h-1/4' },
                  { label: 'Q2 Sales', amt: '$28,900', h: 'h-2/4' },
                  { label: 'Q3 Forecast', amt: '$41,000', h: 'h-3/4' },
                  { label: 'Q4 Forecast', amt: '$64,200', h: 'h-full bg-emerald-500' }
                ].map((col, idx) => (
                  <div key={idx} className="flex flex-col items-center space-y-2 z-10 w-24">
                    <span className="text-[10px] font-bold text-slate-700">{col.amt}</span>
                    <div className={`w-12 rounded-t-lg bg-slate-300 transition-all duration-500 ${col.h}`} />
                    <span className="text-[10px] text-slate-400 font-bold">{col.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top selling items */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Top Performance Catalog</h3>
              <div className="space-y-3.5">
                {sellerProducts.slice(0, 3).map((prod) => (
                  <div key={prod.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2.5">
                      <img 
                        src={prod.image} 
                        alt={prod.name} 
                        className="h-8 w-8 rounded-md object-cover bg-slate-150"
                        referrerPolicy="no-referrer"
                      />
                      <div className="max-w-[140px]">
                        <p className="font-bold text-slate-900 truncate">{prod.name}</p>
                        <p className="text-[9px] text-slate-400">{prod.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">${prod.price.toFixed(2)}</p>
                      <p className="text-[9px] text-emerald-600 font-bold">{prod.salesCount} sold</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* AI Vendor Performance Scorecard & AI Inventory Planning */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="h-4.5 w-4.5 text-emerald-500" />
                  Vendor SLA Performance Scorecard
                </h3>
                <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold px-2 py-0.5 rounded-full">Top Tier</span>
              </div>
              
              {/* Score breakdown bar & labels */}
              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Order On-Time Dispatch Rate</span>
                    <span className="font-extrabold text-slate-900">99.1% (Excellent)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full rounded-full" style={{ width: '99.1%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Inventory Supply SLA Accuracy</span>
                    <span className="font-extrabold text-slate-900">98.6% (Target &gt;95%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full" style={{ width: '98.6%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Product Quality Acceptance Coefficient</span>
                    <span className="font-extrabold text-slate-900">99.88% (Defect &lt;0.12%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full" style={{ width: '99.8%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-indigo-50/20 to-blue-50/30 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-blue-100 pb-3 mb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
                    AI Predictive Inventory Recommendations
                  </h3>
                  <span className="text-[9px] bg-indigo-100 text-indigo-700 font-bold px-2 py-0.5 rounded-full uppercase">ML Optimizer</span>
                </div>
                <p className="text-xs text-slate-600 leading-normal">
                  Our neural network analyzed the **Buyer procurement rate for IoT Temp Sensors** and forecasts a **45% increase in pallet demand** in Seattle Hub Alpha. 
                </p>
                
                <div className="mt-3 p-3 rounded-lg bg-white border border-indigo-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-950">Industrial IoT Temp Sensor</p>
                    <p className="text-[10px] text-slate-500">Pre-stock suggestion: <span className="text-indigo-600 font-bold">+50 units</span></p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Low Stock Risk</span>
                </div>
              </div>

              <button
                onClick={() => {
                  const prod = products.find(p => p.id === 'prod-1');
                  if (prod) {
                    onUpdateStock(prod.id, prod.stock + 50);
                    alert('AI Suggestion Approved! Stage qty +50 was dispatched to Seattle Warehouse Hub Alpha.');
                  }
                }}
                className="mt-4 flex w-full items-center justify-center space-x-1.5 rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition"
              >
                <span>Approve & Pre-Stock Suggestion</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 2: PRODUCTS */}
      {currentPage === 'products' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Merchant Products</h1>
              <p className="text-xs text-slate-500">Edit, remove, or append to your marketplace sales listings</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Product</span>
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search products by SKU or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 bg-slate-50"
              />
            </div>
            
            <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
              {['All', 'Electronics & IoT', 'Industrial Tools', 'Packaging Materials', 'Office Supplies', 'Safety Gear'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                    selectedCategory === cat
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-400 hover:bg-slate-800 border-transparent'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* ADD PRODUCT FORM */}
          {showAddForm && (
            <div className="rounded-xl border border-blue-200 bg-white p-6 shadow-md animate-fade-in">
              <h3 className="text-sm font-extrabold text-slate-950 border-b border-slate-100 pb-3 mb-4 flex items-center space-x-1.5">
                <PlusCircle className="h-4 w-4 text-blue-600" />
                <span>Onboard New Industrial Catalog Item</span>
              </h3>

              <form onSubmit={handleAddProductSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Product Display Name</label>
                    <input
                      type="text"
                      required
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="e.g. Ultra-Sensory Pressure Probe"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Category Class</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    >
                      <option>Electronics & IoT</option>
                      <option>Industrial Tools</option>
                      <option>Packaging Materials</option>
                      <option>Office Supplies</option>
                      <option>Safety Gear</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Unit Selling Price ($ USD)</label>
                    <input
                      type="number"
                      required
                      step="0.01"
                      min="1"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      placeholder="e.g. 195.00"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Initial Stock Quantity</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Reorder Warning Threshold</label>
                    <input
                      type="number"
                      min="0"
                      value={newProdReorder}
                      onChange={(e) => setNewProdReorder(e.target.value)}
                      placeholder="e.g. 10"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                  </div>
                </div>

                {/* DESCRIPTION & AI GENERATOR */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product Catalog Description</label>
                    <button
                      type="button"
                      onClick={handleAiGenerateDescription}
                      disabled={aiGenerating || !newProdName}
                      className="inline-flex items-center space-x-1 text-[10px] font-bold text-blue-600 hover:text-blue-800 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                      <span>{aiGenerating ? 'Writing description...' : 'Draft Description with SupplySync AI'}</span>
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={newProdDesc}
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    placeholder="Describe item technical specs..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-slate-150">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-xs text-slate-600 font-semibold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 shadow-sm"
                  >
                    Add ProductSKU
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Seller product list */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 text-[10px] uppercase tracking-wider">
                  <th className="p-4">SKU Product</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock Level</th>
                  <th className="p-4">Cumulative Sales</th>
                  <th className="p-4 text-right">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {sellerProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 flex items-center space-x-3">
                      <img 
                        src={p.image} 
                        alt={p.name} 
                        className="h-9 w-9 rounded object-cover bg-slate-100"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-[10px] text-slate-400">ID: <span className="font-mono">{p.id}</span></p>
                      </div>
                    </td>
                    <td className="p-4">{p.category}</td>
                    <td className="p-4 font-bold text-slate-900">${p.price.toFixed(2)}</td>
                    <td className="p-4">
                      {p.stock === 0 ? (
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-[9px] font-bold text-red-800">
                          Out of Stock
                        </span>
                      ) : p.stock <= p.reorderPoint ? (
                        <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-800">
                          Low Stock ({p.stock})
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-800">
                          {p.stock} units
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-semibold">{p.salesCount} units</td>
                    <td className="p-4 text-right font-bold text-slate-900">{p.rating} ★</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCREEN 3: INVENTORY CONTROLS */}
      {currentPage === 'inventory' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Stock & Inventory Controls</h1>
            <p className="text-xs text-slate-500">Adjust stock quantities, reorder levels, and check physical statuses</p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Low stock alerts panel */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/20 p-5 shadow-sm space-y-4">
              <div className="flex items-center space-x-2 text-amber-800">
                <AlertTriangle className="h-5 w-5 text-amber-600 animate-bounce" />
                <h3 className="text-xs font-bold uppercase tracking-widest">Active Stock Alerts</h3>
              </div>
              <p className="text-xs text-amber-700 leading-normal">
                {lowStockProducts.length === 0 
                  ? 'All listed catalog items are currently above critical reorder levels!' 
                  : `You have ${lowStockProducts.length} product(s) that require stock allocation to prevent procurement delivery delays.`}
              </p>

              <div className="space-y-2">
                {lowStockProducts.map(p => (
                  <div key={p.id} className="p-3 bg-white rounded-lg border border-amber-100 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{p.name}</p>
                      <p className="text-[10px] text-slate-500">Current: {p.stock} units / Reorder limit: {p.reorderPoint}</p>
                    </div>
                    <span className="text-red-600 font-extrabold font-mono text-[10px]">CRITICAL</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Inventory table adjuster */}
            <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-950">Update Global Warehouse Stocks</h3>
              
              <div className="space-y-3">
                {sellerProducts.map((p) => (
                  <div key={p.id} className="p-3.5 rounded-lg border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
                    <div className="space-y-0.5 max-w-sm">
                      <p className="text-xs font-bold text-slate-900">{p.name}</p>
                      <p className="text-[10px] text-slate-400">Reorder limit: {p.reorderPoint} units</p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-slate-500 font-medium">Qty:</span>
                        <input
                          type="number"
                          value={p.stock}
                          onChange={(e) => onUpdateStock(p.id, parseInt(e.target.value) || 0)}
                          className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-xs font-bold bg-white"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-slate-500 font-medium">Reorder Alert:</span>
                        <input
                          type="number"
                          value={p.reorderPoint}
                          onChange={(e) => onUpdateStock(p.id, p.stock, parseInt(e.target.value) || 0)}
                          className="w-16 px-2 py-1 border border-slate-300 rounded text-center text-xs font-bold bg-white"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 4: FULFILLMENT ORDERS */}
      {currentPage === 'orders' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Fulfillment Order Hub</h1>
            <p className="text-xs text-slate-500">Route incoming buyer purchases to physical warehouse centers</p>
          </div>

          {sellerOrders.length === 0 ? (
            <div className="text-center py-12 rounded-xl bg-white border border-slate-200 text-slate-400 text-xs">
              No orders received yet for your product list.
            </div>
          ) : (
            <div className="space-y-4">
              {sellerOrders.map((o) => {
                const containsMyGoods = o.items.filter(i => i.sellerId === 'ven-1');
                return (
                  <div key={o.id} className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                    {/* Top Order head */}
                    <div className="bg-slate-50 px-4 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">Purchase Order #{o.id}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                            o.status === 'In Transit' ? 'bg-purple-100 text-purple-800' :
                            o.status === 'Warehoused' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {o.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-0.5">Purchased on {o.date} by {o.buyerName} ({o.deliveryAddress})</p>
                      </div>

                      <div className="sm:text-right font-medium">
                        <p className="text-[10px] text-slate-400">Merchant Invoice Value</p>
                        <p className="font-bold text-slate-950">
                          ${containsMyGoods.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* Order action */}
                    <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      {/* Goods List */}
                      <div className="space-y-1.5 flex-1">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Ordered Cargo Items</span>
                        <div className="space-y-1">
                          {containsMyGoods.map((item, idx) => (
                            <p key={idx} className="text-xs text-slate-700 font-semibold">
                              • {item.name} <span className="text-slate-400 text-[10px]">(x{item.quantity} units)</span>
                            </p>
                          ))}
                        </div>
                      </div>

                      {/* Warehouse fulfillment dispatch */}
                      {o.status === 'Processing' ? (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                          <div className="space-y-0.5">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center">
                              <Building className="h-3.5 w-3.5 text-indigo-600 mr-1" />
                              Fulfill Warehouse Hub
                            </label>
                            <select
                              value={fulfillWarehouse}
                              onChange={(e) => setFulfillWarehouse(e.target.value)}
                              className="px-2 py-1 border border-slate-300 rounded text-xs bg-white"
                            >
                              {warehouses.map(wh => (
                                <option key={wh.id} value={wh.id}>{wh.name}</option>
                              ))}
                            </select>
                          </div>
                          
                          <button
                            onClick={() => onFulfillOrder(o.id, fulfillWarehouse)}
                            className="rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm flex items-center justify-center space-x-1.5 whitespace-nowrap self-end"
                          >
                            <span>Dispatch to Hub</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="p-2.5 rounded bg-emerald-50 border border-emerald-100 flex items-center space-x-2 text-xs text-emerald-800">
                          <ShieldCheck className="h-4 w-4 text-emerald-600" />
                          <span>Routed to <strong>{o.warehouseName || 'Global Hub Alpha'}</strong></span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SCREEN 5: ANALYTICS */}
      {currentPage === 'analytics' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Merchant Store Analytics</h1>
            <p className="text-xs text-slate-500">Live reporting, transaction audits, and corporate margins</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* KPI Cards */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-950">Fulfillment Performance Speed</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 text-center">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Average Dispatch Delay</p>
                  <p className="text-lg font-black text-slate-900 mt-1">4.2 hours</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 text-center">
                  <p className="text-[10px] text-slate-400 font-bold uppercase">Accuracy Coefficient</p>
                  <p className="text-lg font-black text-slate-900 mt-1">99.4%</p>
                </div>
              </div>
            </div>

            {/* Simulated Pie Chart / Categorized Margins SVG */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-950 mb-1">Revenue by Category Class</h3>
                <p className="text-[10px] text-slate-400">Simulated portfolio diversification</p>
              </div>

              {/* Mock pie chart rings */}
              <div className="flex items-center justify-around py-4">
                <div className="h-20 w-20 rounded-full border-8 border-indigo-600 flex items-center justify-center font-bold text-xs text-indigo-900 bg-indigo-50">
                  72%
                </div>
                <div className="space-y-1.5 text-[10px]">
                  <div className="flex items-center space-x-1.5 font-bold text-slate-700">
                    <span className="h-2 w-2 rounded bg-indigo-600" />
                    <span>Electronics & IoT (72%)</span>
                  </div>
                  <div className="flex items-center space-x-1.5 font-bold text-slate-700">
                    <span className="h-2 w-2 rounded bg-emerald-500" />
                    <span>Industrial Tools (18%)</span>
                  </div>
                  <div className="flex items-center space-x-1.5 font-bold text-slate-700">
                    <span className="h-2 w-2 rounded bg-amber-400" />
                    <span>Office Supplies (10%)</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
