import React, { useState } from 'react';
import { 
  ShoppingBag, 
  ShoppingCart, 
  Search, 
  Filter, 
  ChevronRight, 
  Plus, 
  Minus, 
  Trash2, 
  Compass, 
  Truck, 
  CheckCircle2, 
  Sparkles, 
  TrendingUp, 
  MapPin, 
  Clock, 
  Tag, 
  Package,
  Heart,
  Eye,
  CheckSquare,
  Shield,
  Battery,
  Gauge,
  Timer,
  AlertTriangle,
  Map
} from 'lucide-react';
import { Product, CartItem, Order, User } from '../types';

interface BuyerModuleProps {
  user: User;
  products: Product[];
  orders: Order[];
  cart: CartItem[];
  onAddToCart: (product: Product, qty: number) => void;
  onUpdateCartQty: (productId: string, qty: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onCheckout: (address: string) => void;
  currentPage: string;
  onPageChange: (page: string) => void;
}

export default function BuyerModule({
  user,
  products,
  orders,
  cart,
  onAddToCart,
  onUpdateCartQty,
  onRemoveFromCart,
  onCheckout,
  currentPage,
  onPageChange
}: BuyerModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiFinding, setAiFinding] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);
  const [deliveryAddress, setDeliveryAddress] = useState(user.company + ', Suite 400, Seattle Industrial Zone, WA');
  const [activeOrderTab, setActiveOrderTab] = useState<'All' | 'Processing' | 'In Transit' | 'Delivered'>('All');
  
  // Enterprise Wishlist & Order Tracking States
  const [wishlist, setWishlist] = useState<string[]>(['prod-1', 'prod-3']);
  const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const toggleWishlist = (productId: string) => {
    setWishlist(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  const categories = ['All', 'Electronics & IoT', 'Industrial Tools', 'Packaging Materials', 'Office Supplies', 'Safety Gear'];

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.sellerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesWishlist = !showWishlistOnly || wishlist.includes(p.id);
    return matchesSearch && matchesCategory && matchesWishlist;
  });

  const cartTotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const totalSpent = orders.filter(o => o.buyerId === user.id).reduce((sum, o) => sum + o.total, 0);
  const activeOrders = orders.filter(o => o.buyerId === user.id && o.status !== 'Delivered');

  const handleAiSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiFinding(true);
    setAiResult(null);

    setTimeout(() => {
      setAiFinding(false);
      const query = aiPrompt.toLowerCase();
      if (query.includes('temp') || query.includes('sensor') || query.includes('hot') || query.includes('heat')) {
        setSelectedCategory('Electronics & IoT');
        setSearchQuery('Temp Sensor');
        setAiResult('💡 AI Suggestion: Found "Industrial Grade IoT Temp Sensor" by Apex Parts. It supports Modbus RTU, has IP67 protection, and fits your description perfectly!');
      } else if (query.includes('box') || query.includes('carton') || query.includes('ship') || query.includes('pack')) {
        setSelectedCategory('Packaging Materials');
        setSearchQuery('Shipping Boxes');
        setAiResult('💡 AI Suggestion: I recommend "Reinforced Shipping Boxes" by EcoPack Solutions. Double-walled corrugated build handles rugged shipping!');
      } else if (query.includes('lift') || query.includes('jack') || query.includes('pallet') || query.includes('pump')) {
        setSelectedCategory('Industrial Tools');
        setSearchQuery('Pallet Jack');
        setAiResult('💡 AI Suggestion: Identified "Heavy Duty Steel Pallet Jack". Built with 5,500 lbs capacity, entry rollers, and ergonomic hydraulic seals.');
      } else if (query.includes('chair') || query.includes('seat') || query.includes('desk') || query.includes('office')) {
        setSelectedCategory('Office Supplies');
        setSearchQuery('Chair');
        setAiResult('💡 AI Suggestion: Matching "Ergonomic Desk Lumbar Chair" by SwiftParts. Highlights include 3D lumbar mesh and pneumatic altitude rods.');
      } else {
        setSearchQuery('');
        setAiResult('💡 AI Recommendation: Based on your industrial supply query, we recommend looking at our Safety Gear and IoT Sensors categories.');
      }
    }, 1200);
  };

  return (
    <div className="space-y-6">
      
      {/* SCREEN 1: BUYER DASHBOARD */}
      {currentPage === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Buyer Dashboard</h1>
              <p className="text-xs text-slate-500">Corporate procurement console for {user.company}</p>
            </div>
            <div className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              Welcome back, <span className="font-bold text-slate-800">{user.name}</span> (Procurement Officer)
            </div>
          </div>

          {/* KPI CARDS */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Deliveries</span>
                <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                  <Truck className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{activeOrders.length}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Shipments currently in progress</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Procurement</span>
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">${totalSpent.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Invested across all sellers</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Shopping Basket</span>
                <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                  <ShoppingCart className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-2xl font-black text-slate-900">{cart.length} items</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Pending check-out total: ${cartTotal.toFixed(2)}</p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow transition bg-gradient-to-br from-indigo-50/20 to-blue-50/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">SupplySync AI Status</span>
                <div className="rounded-lg bg-indigo-100 p-2 text-indigo-700">
                  <Sparkles className="h-4 w-4 animate-spin-slow" />
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-sm font-bold text-slate-900">Telemetry Online</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Synchronized with Seattle & Chicago warehouse dispatches</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Purchase Trend SVG Chart */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                <h3 className="text-sm font-bold text-slate-900">Procurement Expenditures Trend</h3>
                <span className="text-[10px] text-slate-500 font-medium">Last 6 Months (Simulated USD)</span>
              </div>
              
              {/* SVG Chart */}
              <div className="h-48 w-full flex items-end justify-between relative pt-6 px-4">
                {/* Horizontal guide lines */}
                <div className="absolute left-0 right-0 top-1/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-2/4 border-t border-slate-100" />
                <div className="absolute left-0 right-0 top-3/4 border-t border-slate-100" />

                {/* Simulated charts bar */}
                {[
                  { month: 'Feb', amt: 450, h: 'h-1/5' },
                  { month: 'Mar', amt: 900, h: 'h-2/5' },
                  { month: 'Apr', amt: 310, h: 'h-12' },
                  { month: 'May', amt: 1200, h: 'h-3/5' },
                  { month: 'Jun', amt: 850, h: 'h-2.5/5' },
                  { month: 'Jul (YTD)', amt: 1800, h: 'h-4/5 bg-blue-600' }
                ].map((bar, i) => (
                  <div key={i} className="flex flex-col items-center space-y-2 z-10 w-12">
                    <span className="text-[9px] font-bold text-slate-600">${bar.amt}</span>
                    <div className={`w-6 rounded-t-md bg-slate-300 transition-all duration-500 ${bar.h}`} />
                    <span className="text-[10px] text-slate-400 font-semibold">{bar.month}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Procurement AI Recommendation */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 border-b border-slate-100 pb-3 mb-3">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-900">Smart AI Reorders</h3>
                </div>
                <p className="text-xs text-slate-600 leading-normal">
                  Our machine learning pipeline analyzed your organization's pallet volume and warehouse humidity readings. We suggest:
                </p>
                <div className="mt-4 p-3 rounded-lg bg-indigo-50/50 border border-indigo-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">Industrial IoT Temp Sensor</span>
                    <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded-full font-bold">Recommended</span>
                  </div>
                  <p className="text-[10px] text-slate-500">Your Seattle hub recorded a 5% increase in temperature deviations. Secure equipment calibration early.</p>
                </div>
              </div>

              <button
                onClick={() => onAddToCart(products[0], 1)}
                className="mt-6 flex w-full items-center justify-center space-x-1.5 rounded-lg bg-indigo-600 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition"
              >
                <span>Add Recommended to Cart</span>
                <ChevronRight className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Dashboard Grid Row 2: Live Tracked Orders & Saved Wishlist */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Orders Overview */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">Ongoing Orders Live Track</h3>
              {orders.filter(o => o.buyerId === user.id).length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  You have not placed any orders yet. Visit the Marketplace to purchase equipment!
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.filter(o => o.buyerId === user.id).slice(0, 2).map((o) => (
                    <div key={o.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-slate-900">Order #{o.id}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                            o.status === 'In Transit' ? 'bg-purple-100 text-purple-800' :
                            o.status === 'Warehoused' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {o.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium truncate max-w-sm">
                          Items: {o.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                        </p>
                        <p className="text-[10px] text-slate-400">Placed on {o.date} · Tracking: <span className="font-mono text-slate-600">{o.trackingNumber}</span></p>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs font-black text-slate-900">${o.total.toFixed(2)}</p>
                          <p className="text-[9px] text-slate-400">Estimated delivery: {o.estimatedDelivery}</p>
                        </div>
                        <button
                          onClick={() => {
                            setTrackingOrder(o);
                            onPageChange('orders');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-[10px] hover:bg-blue-700 transition uppercase tracking-wider"
                        >
                          Track Live
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Saved Wishlist Panel */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                  Saved Wishlist
                </h3>
                <span className="text-[10px] font-bold bg-slate-150 text-slate-600 px-2 py-0.5 rounded-full">
                  {wishlist.length} Items
                </span>
              </div>

              {wishlist.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Your wishlist is empty. Tap the heart on products in Marketplace to save them here!
                </div>
              ) : (
                <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
                  {products
                    .filter(p => wishlist.includes(p.id))
                    .map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center space-x-2 truncate">
                          <img src={p.image} className="h-9 w-9 rounded object-cover" alt="" referrerPolicy="no-referrer" />
                          <div className="truncate">
                            <p className="font-bold text-slate-900 truncate max-w-[120px]">{p.name}</p>
                            <p className="text-[10px] text-slate-500 font-extrabold">${p.price.toFixed(2)}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => onAddToCart(p, 1)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[9px] px-2 py-1 rounded uppercase tracking-wider"
                          >
                            Procure
                          </button>
                          <button
                            onClick={() => toggleWishlist(p.id)}
                            className="text-slate-300 hover:text-red-500 p-1"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* SCREEN 2: MARKETPLACE */}
      {currentPage === 'marketplace' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">SupplySync Marketplace</h1>
              <p className="text-xs text-slate-500">Multi-vendor B2B procurement catalog</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    selectedCategory === cat 
                      ? 'bg-blue-600 text-white shadow-sm' 
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                onClick={() => setShowWishlistOnly(!showWishlistOnly)}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  showWishlistOnly 
                    ? 'bg-red-600 text-white shadow-sm hover:bg-red-700' 
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${showWishlistOnly ? 'fill-white text-white' : 'text-red-500'}`} />
                <span>My Wishlist ({wishlist.length})</span>
              </button>
            </div>
          </div>

          {/* AI SMART FINDER BAR */}
          <div className="rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50/50 to-blue-50/50 p-4 shadow-sm">
            <form onSubmit={handleAiSearch} className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="flex items-center space-x-2 text-indigo-800">
                <Sparkles className="h-4 w-4 text-indigo-600 animate-pulse" />
                <span className="text-xs font-bold whitespace-nowrap">AI Smart Assistant:</span>
              </div>
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g., 'I need temperature sensors for testing Seattle humidity' or 'heavy duty box cartons'"
                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
              />
              <button
                type="submit"
                disabled={aiFinding}
                className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {aiFinding ? 'Thinking...' : 'AI Search'}
              </button>
            </form>
            {aiResult && (
              <div className="mt-3 text-xs bg-white border border-indigo-100 rounded-lg p-2.5 text-indigo-800 animate-fade-in font-medium">
                {aiResult}
              </div>
            )}
          </div>

          {/* SEARCH & PRODUCT GRID */}
          <div className="space-y-4">
            <div className="relative rounded-lg shadow-sm max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, catalog, sellers..."
                className="block w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              />
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 rounded-xl bg-white border border-slate-200 text-slate-400 text-xs">
                No products found matching your search. Try resetting filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((p) => {
                  const itemInCart = cart.find(c => c.product.id === p.id);
                  const isLow = p.stock <= p.reorderPoint && p.stock > 0;
                  const isOutOfStock = p.stock === 0;
                  const isWishlisted = wishlist.includes(p.id);

                  return (
                    <div key={p.id} className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white hover:shadow-md transition duration-200">
                      {/* Image container */}
                      <div className="aspect-video w-full overflow-hidden bg-slate-100 relative">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute top-2.5 left-2.5 inline-flex items-center rounded-md bg-white/90 backdrop-blur-sm px-2 py-0.5 text-[9px] font-bold text-slate-800 uppercase tracking-wide">
                          {p.category}
                        </span>
                        
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleWishlist(p.id);
                          }}
                          className="absolute top-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-slate-500 hover:text-red-500 hover:bg-white shadow-sm transition"
                        >
                          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
                        </button>
                      </div>

                      {/* Details */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{p.sellerName}</p>
                          <h3 className="text-xs font-bold text-slate-900 leading-snug line-clamp-2 h-9">
                            {p.name}
                          </h3>
                          <p className="text-[10px] text-slate-500 line-clamp-2 mt-1 font-medium">
                            {p.description}
                          </p>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          {/* Stock Badging */}
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-slate-950">${p.price.toFixed(2)}</span>
                            {isOutOfStock ? (
                              <span className="text-[9px] font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded-full">Out of Stock</span>
                            ) : isLow ? (
                              <span className="text-[9px] font-bold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full">Low Stock ({p.stock})</span>
                            ) : (
                              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded-full">In Stock ({p.stock})</span>
                            )}
                          </div>

                          {/* Action Button */}
                          {itemInCart ? (
                            <div className="flex items-center justify-between rounded-lg bg-indigo-50 border border-indigo-100 p-1">
                              <button
                                onClick={() => onUpdateCartQty(p.id, itemInCart.quantity - 1)}
                                className="p-1 rounded bg-white hover:bg-slate-100 text-slate-700"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-indigo-900">{itemInCart.quantity}</span>
                              <button
                                onClick={() => onUpdateCartQty(p.id, itemInCart.quantity + 1)}
                                className="p-1 rounded bg-white hover:bg-slate-100 text-slate-700"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => onAddToCart(p, 1)}
                              disabled={isOutOfStock}
                              className={`w-full flex items-center justify-center space-x-1.5 py-2 px-3 rounded-lg text-[11px] font-bold text-white transition ${
                                isOutOfStock ? 'bg-slate-300 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
                              }`}
                            >
                              <ShoppingCart className="h-3.5 w-3.5" />
                              <span>Procure Product</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCREEN 3: CART */}
      {currentPage === 'cart' && (
        <div className="space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Procurement Basket</h1>
            <p className="text-xs text-slate-500">Secure corporate cart checkout</p>
          </div>

          {cart.length === 0 ? (
            <div className="text-center py-12 rounded-xl bg-white border border-slate-200">
              <ShoppingBag className="mx-auto h-12 w-12 text-slate-300 mb-3" />
              <p className="text-xs text-slate-500">Your basket is empty. Add equipment from the Marketplace.</p>
              <button
                onClick={() => onPageChange('marketplace')}
                className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition"
              >
                Browse Marketplace
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Basket list */}
              <div className="lg:col-span-2 space-y-3.5">
                {cart.map((item) => (
                  <div key={item.product.id} className="rounded-xl border border-slate-200 bg-white p-4 flex items-center space-x-4 shadow-sm hover:shadow transition">
                    <img 
                      src={item.product.image} 
                      alt={item.product.name} 
                      className="h-16 w-16 rounded-lg object-cover bg-slate-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 space-y-1">
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">{item.product.sellerName}</p>
                      <h4 className="text-xs font-bold text-slate-900">{item.product.name}</h4>
                      <p className="text-[10px] text-slate-500">${item.product.price.toFixed(2)} / unit</p>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onUpdateCartQty(item.product.id, item.quantity - 1)}
                        className="p-1 rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold text-slate-800 w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateCartQty(item.product.id, item.quantity + 1)}
                        className="p-1 rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right pl-4">
                      <p className="text-xs font-black text-slate-900">${(item.product.price * item.quantity).toFixed(2)}</p>
                      <button
                        onClick={() => onRemoveFromCart(item.product.id)}
                        className="text-[10px] text-red-500 hover:text-red-700 font-bold mt-1 inline-flex items-center"
                      >
                        <Trash2 className="h-3 w-3 mr-0.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary Checkout Block */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-md flex flex-col justify-between h-fit space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-950 border-b border-slate-100 pb-3 mb-4">Procurement Summary</h3>
                  
                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span className="font-semibold text-slate-900">${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Enterprise Tax (8.2%)</span>
                      <span className="font-semibold text-slate-900">${(cartTotal * 0.082).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Carrier Logistics Fee</span>
                      <span className="font-semibold text-emerald-600 font-bold">FREE Sandbox Care</span>
                    </div>
                    <div className="border-t border-slate-100 pt-2.5 flex justify-between text-sm font-black text-slate-950">
                      <span>Total Invoice</span>
                      <span>${(cartTotal * 1.082).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Delivery Location */}
                  <div className="mt-6 pt-4 border-t border-slate-100 space-y-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center">
                      <MapPin className="h-3.5 w-3.5 text-blue-600 mr-1" />
                      Delivery Destination Address
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Enter site warehouse address"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-blue-500 bg-slate-50 focus:outline-none"
                    />
                    <div className="flex items-center space-x-1 text-[10px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      <span>Estimated Arrival: 2-3 Days via Intelligent Dispatch</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onCheckout(deliveryAddress)}
                  className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg shadow-md text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Commit Purchase Order</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SCREEN 4: ORDERS */}
      {currentPage === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">Procurement Orders</h1>
              <p className="text-xs text-slate-500">Track and manage active corporate shipments</p>
            </div>
            
            <div className="flex space-x-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
              {['All', 'Processing', 'In Transit', 'Delivered'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveOrderTab(tab as any)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition ${
                    activeOrderTab === tab 
                      ? 'bg-white text-slate-900 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* REAL-TIME DYNAMIC ORDER LIFECYCLE TRACKER */}
          {trackingOrder && (
            <div className="rounded-2xl border border-blue-900 bg-slate-900 text-slate-100 p-6 shadow-xl relative overflow-hidden transition-all duration-300">
              {/* Decorative cyber backdrop pattern */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-600/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div>
                  <div className="flex items-center space-x-2 text-blue-400">
                    <Sparkles className="h-4 w-4 animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Enterprise Smart Route Tracking</span>
                  </div>
                  <h2 className="text-lg font-black text-white tracking-tight">
                    Real-Time Telemetry: Purchase Order #{trackingOrder.id}
                  </h2>
                </div>
                <button 
                  onClick={() => setTrackingOrder(null)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 hover:bg-slate-700 transition"
                >
                  Close Live Tracker
                </button>
              </div>

              {/* Progress Steps for 6 stages of Order Lifecycle */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">6-Stage Chain-of-Custody Lifecycle</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 relative">
                    {[
                      { stage: 1, label: '1. PO Placed', desc: 'Buyer places order', icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-500/20 border-blue-400/50' },
                      { stage: 2, label: '2. Accepted', desc: 'Seller confirms specs', icon: CheckSquare, color: 'text-indigo-400', bg: 'bg-indigo-500/20 border-indigo-400/50' },
                      { stage: 3, label: '3. Packed', desc: 'Warehouse staging', icon: Package, color: 'text-amber-400', bg: 'bg-amber-500/20 border-amber-400/50' },
                      { stage: 4, label: '4. Dispatched', desc: 'Logistics pickup', icon: Compass, color: 'text-purple-400', bg: 'bg-purple-500/20 border-purple-400/50' },
                      { stage: 5, label: '5. Out for Delivery', desc: 'Last-mile active', icon: Truck, color: 'text-sky-400', bg: 'bg-sky-500/20 border-sky-400/50' },
                      { stage: 6, label: '6. Delivered', desc: 'Signed & closed', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/20 border-emerald-400/50' }
                    ].map((step, idx) => {
                      const currentStatus = trackingOrder.status;
                      let isActive = false;
                      let isCompleted = false;

                      // Map order status to active & completed steps
                      if (currentStatus === 'Processing') {
                        isCompleted = step.stage <= 1;
                        isActive = step.stage === 2;
                      } else if (currentStatus === 'Warehoused') {
                        isCompleted = step.stage <= 2;
                        isActive = step.stage === 3;
                      } else if (currentStatus === 'In Transit') {
                        isCompleted = step.stage <= 3;
                        isActive = step.stage === 4 || step.stage === 5;
                      } else if (currentStatus === 'Delivered') {
                        isCompleted = step.stage <= 5;
                        isActive = step.stage === 6;
                      } else {
                        // Pending
                        isActive = step.stage === 1;
                      }

                      return (
                        <div 
                          key={step.stage} 
                          className={`p-3.5 rounded-xl border transition ${
                            isActive ? 'bg-blue-900/30 border-blue-500 ring-2 ring-blue-500/20' :
                            isCompleted ? 'bg-slate-800/80 border-emerald-500/30 opacity-90' :
                            'bg-slate-800/40 border-slate-800/80 opacity-40'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <step.icon className={`h-5 w-5 ${isActive ? 'text-blue-400 animate-bounce' : isCompleted ? 'text-emerald-400' : 'text-slate-500'}`} />
                            {isCompleted && (
                              <span className="text-[8px] font-bold bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded uppercase">Done</span>
                            )}
                            {isActive && (
                              <span className="text-[8px] font-bold bg-blue-500/15 text-blue-400 px-1.5 py-0.5 rounded uppercase animate-pulse">Active</span>
                            )}
                          </div>
                          <p className="text-xs font-black text-white">{step.label}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{step.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Sub-Layout: Map + Telemetry Dashboard */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-slate-800">
                  
                  {/* Left: Interactive Simulated Map Component */}
                  <div className="lg:col-span-8 bg-slate-950 rounded-xl border border-slate-800 p-4 relative min-h-[220px] flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between z-10">
                      <span className="text-[10px] font-bold bg-slate-800 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 bg-green-500 rounded-full animate-ping" />
                        Live Vector Route Stream
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">SAT_ID: GPS-7729X</span>
                    </div>

                    {/* Styled Blueprint Vector Grid representing route */}
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
                    
                    {/* Simulated Path Line */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                      <path 
                        d="M 50,150 C 150,50 250,220 350,120 S 450,40 550,140" 
                        fill="none" 
                        stroke="#334155" 
                        strokeWidth="3" 
                        strokeLinecap="round" 
                      />
                      <path 
                        d="M 50,150 C 150,50 250,220 350,120 S 450,40 550,140" 
                        fill="none" 
                        stroke="#2563eb" 
                        strokeWidth="3" 
                        strokeDasharray="6 4" 
                        strokeLinecap="round"
                        className="animate-[dash_12s_linear_infinite]"
                      />
                    </svg>

                    {/* Nodes on Map */}
                    <div className="absolute left-[5%] top-[65%] flex flex-col items-center z-10">
                      <div className="h-3.5 w-3.5 bg-slate-800 border border-slate-400 rounded-full flex items-center justify-center font-bold text-[8px]">A</div>
                      <span className="text-[9px] text-slate-400 font-bold mt-1 bg-slate-950/80 px-1 py-0.5 rounded">Origin Hub</span>
                    </div>

                    <div className="absolute left-[50%] top-[40%] flex flex-col items-center z-10">
                      <div className="h-3.5 w-3.5 bg-blue-600 rounded-full flex items-center justify-center font-bold text-[8px] animate-pulse">
                        <Truck className="h-2 w-2 text-white" />
                      </div>
                      <span className="text-[9px] text-blue-400 font-black mt-1 bg-slate-950/80 px-1.5 py-0.5 rounded border border-blue-900/50">Carrying Vessel</span>
                    </div>

                    <div className="absolute left-[90%] top-[60%] flex flex-col items-center z-10">
                      <div className="h-3.5 w-3.5 bg-emerald-600 rounded-full flex items-center justify-center font-bold text-[8px]">B</div>
                      <span className="text-[9px] text-emerald-400 font-bold mt-1 bg-slate-950/80 px-1 py-0.5 rounded">Site Delivery</span>
                    </div>

                    <div className="z-10 bg-slate-900/90 border border-slate-800 p-3 rounded-lg text-xs flex justify-between gap-6 max-w-sm ml-auto mt-20 backdrop-blur-sm">
                      <div>
                        <p className="text-[9px] text-slate-500 uppercase font-bold">Consignee Site Destination</p>
                        <p className="font-bold text-white text-[11px] truncate max-w-[200px]">{trackingOrder.deliveryAddress || deliveryAddress}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] text-slate-500 uppercase font-bold">Logistics Carrier</p>
                        <p className="font-bold text-white text-[11px]">{trackingOrder.driverName || 'Taylor Brooks'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Right: AI Telemetry & Predictive Risk */}
                  <div className="lg:col-span-4 bg-slate-950 rounded-xl border border-slate-800 p-4 space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800 pb-2">AI Logistics Diagnostics</h4>
                    
                    {/* Predictive Delay Alert */}
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-start space-x-2.5">
                      <Shield className="h-4.5 w-4.5 text-emerald-400 mt-0.5 shrink-0" />
                      <div>
                        <div className="flex items-center space-x-1">
                          <span className="text-[11px] font-black text-emerald-400">Route Status Nominal</span>
                          <span className="text-[8px] bg-emerald-400/20 text-emerald-400 px-1 rounded">AI Prediction</span>
                        </div>
                        <p className="text-[10px] text-slate-300 mt-0.5 leading-relaxed">
                          AI predictive logistics model estimates **99.2% probability of on-time delivery** under current environmental and traffic conditions.
                        </p>
                      </div>
                    </div>

                    {/* Physical Fleet Telemetry */}
                    <div className="space-y-2.5 pt-2">
                      <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Connected Vessel Telemetry</p>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1"><Gauge className="h-3 w-3 text-blue-400" /> Vessel Cruising Speed</span>
                        <span className="font-mono text-white font-bold">58 mph</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1"><Battery className="h-3 w-3 text-emerald-400" /> Battery/Fuel Battery</span>
                        <span className="font-mono text-emerald-400 font-bold">78% Nominal</span>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1"><Timer className="h-3 w-3 text-purple-400" /> Dispatch EST</span>
                        <span className="font-bold text-purple-300">{trackingOrder.estimatedDelivery}</span>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-amber-400" /> Environmental Temp</span>
                        <span className="font-mono text-amber-400 font-bold">-4.2°C (Coldchain Safe)</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {orders.filter(o => o.buyerId === user.id).length === 0 ? (
            <div className="text-center py-12 rounded-xl bg-white border border-slate-200 text-slate-400 text-xs">
              No orders found. Use the Marketplace to place your first industrial order.
            </div>
          ) : (
            <div className="space-y-6">
              {orders
                .filter(o => o.buyerId === user.id)
                .filter(o => activeOrderTab === 'All' || o.status === activeOrderTab)
                .map((o) => (
                  <div key={o.id} className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                    {/* Header bar */}
                    <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-3">
                          <span className="text-xs font-black text-slate-900">Purchase Order #{o.id}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                            o.status === 'In Transit' ? 'bg-purple-100 text-purple-800' :
                            o.status === 'Warehoused' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {o.status}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">Placed on {o.date} · Tracking #: <span className="font-mono text-slate-600 font-bold">{o.trackingNumber}</span></p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 sm:text-right">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Estimated Delivery</p>
                          <p className="text-xs font-black text-slate-800">{o.estimatedDelivery}</p>
                        </div>
                        <div className="h-8 w-px bg-slate-200 hidden sm:block" />
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Value</p>
                          <p className="text-xs font-black text-blue-600">${o.total.toFixed(2)}</p>
                        </div>
                        <div className="h-8 w-px bg-slate-200 hidden sm:block" />
                        <button
                          onClick={() => {
                            setTrackingOrder(o);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] tracking-wider uppercase transition shadow-sm"
                        >
                          Track Shipment
                        </button>
                      </div>
                    </div>

                    {/* Order items and timeline */}
                    <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
                      
                      {/* Left: Items list */}
                      <div className="lg:col-span-7 space-y-4">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-1.5">Cargo Manifest</h4>
                        <div className="divide-y divide-slate-100">
                          {o.items.map((item, idx) => (
                            <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                              <div className="space-y-0.5">
                                <p className="font-bold text-slate-900">{item.name}</p>
                                <p className="text-[10px] text-slate-400">Merchant Code: {item.sellerId}</p>
                              </div>
                              <span className="font-medium text-slate-600">x{item.quantity} · <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span></span>
                            </div>
                          ))}
                        </div>

                        {/* Courier Partner Info */}
                        <div className="mt-4 p-3 rounded-lg bg-blue-50/40 border border-blue-100 flex items-center justify-between text-xs text-blue-800">
                          <div className="space-y-0.5">
                            <p className="font-bold">Estimated Courier Carrier</p>
                            <p className="text-[10px] text-slate-500">{o.driverName ? `Assigned Operator: ${o.driverName}` : 'Awaiting Warehouse Routing'}</p>
                          </div>
                          <Truck className="h-5 w-5 text-blue-500" />
                        </div>
                      </div>

                      {/* Right: Steps tracking timeline */}
                      <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-slate-100 pt-4 lg:pt-0 lg:pl-6">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100 pb-1.5 mb-3">Shipment Status Logs</h4>
                        
                        <div className="relative pl-5 space-y-4 border-l border-slate-200">
                          {o.timeline.map((step, idx) => {
                            const isLast = idx === o.timeline.length - 1;
                            return (
                              <div key={idx} className="relative">
                                {/* Bullet indicator */}
                                <span className={`absolute -left-[25px] top-0 flex h-2.5 w-2.5 items-center justify-center rounded-full ring-4 ring-white ${
                                  isLast ? 'bg-blue-600 animate-pulse' : 'bg-slate-300'
                                }`} />
                                <div className="text-xs">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-slate-800">{step.status}</span>
                                    <span className="text-[9px] text-slate-400 font-semibold">{step.time}</span>
                                  </div>
                                  <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                                    {step.description}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
