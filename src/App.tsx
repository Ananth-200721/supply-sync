import React, { useState, useEffect } from 'react';
import { Menu, X, Layers, Sparkles, User as UserIcon } from 'lucide-react';
import { 
  User, 
  Product, 
  Order, 
  Warehouse, 
  Driver, 
  AuditLog, 
  Vendor, 
  CartItem, 
  UserRole 
} from './types';
import { 
  INITIAL_USERS, 
  INITIAL_PRODUCTS, 
  INITIAL_ORDERS, 
  INITIAL_WAREHOUSES, 
  INITIAL_DRIVERS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_VENDORS 
} from './data';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Landing from './modules/Landing';
import Auth from './modules/Auth';
import BuyerModule from './modules/BuyerModule';
import SellerModule from './modules/SellerModule';
import WarehouseModule from './modules/WarehouseModule';
import LogisticsModule from './modules/LogisticsModule';
import AdminModule from './modules/AdminModule';
import AIIntelligenceCenter from './components/AIIntelligenceCenter';

// Firebase Integrations
import { db, isFirebaseConfigured } from './firebase';
import { authService } from './authService';
import { productService } from './productService';
import { orderService } from './orderService';
import { inventoryService } from './inventoryService';
import { warehouseService } from './warehouseService';
import { deliveryService } from './deliveryService';
import { notificationService } from './notificationService';
import { auditService } from './auditService';
import { useFirebase } from './hooks/useFirebase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const { currentUser, activeRole, switchActiveRole, setCurrentUserDirectly } = useAuth();
  const [page, setPage] = useState<string>('dashboard'); // Current child screen
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [aiIntelligenceCenterOpen, setAiIntelligenceCenterOpen] = useState(false);

  // Sync databases via Firebase custom hook
  const {
    products,
    orders,
    warehouses,
    drivers,
    auditLogs,
    notifications,
    refreshProducts,
    refreshWarehouses,
    refreshDrivers,
    refreshAuditLogs,
    setProducts,
    setOrders,
    setWarehouses,
    setDrivers,
    setAuditLogs,
    setNotifications
  } = useFirebase();

  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [cart, setCart] = useState<CartItem[]>([]);

  // Synchronize users and vendors list dynamically
  useEffect(() => {
    const fetchUsersAndVendors = async () => {
      if (isFirebaseConfigured) {
        try {
          const userSnapshot = await getDocs(collection(db, 'users'));
          const fbUsers: User[] = [];
          userSnapshot.forEach(docSnap => {
            fbUsers.push(docSnap.data() as User);
          });
          if (fbUsers.length > 0) {
            setUsers(fbUsers);
          }

          const vendorSnapshot = await getDocs(collection(db, 'vendors'));
          const fbVendors: Vendor[] = [];
          vendorSnapshot.forEach(docSnap => {
            fbVendors.push(docSnap.data() as Vendor);
          });
          if (fbVendors.length > 0) {
            setVendors(fbVendors);
          }
        } catch (error) {
          console.error('Error prefetching administrative records:', error);
        }
      } else {
        const dataUsers = localStorage.getItem('supplysync_local_users');
        if (dataUsers) setUsers(JSON.parse(dataUsers));

        const dataVendors = localStorage.getItem('supplysync_local_vendors');
        if (dataVendors) {
          setVendors(JSON.parse(dataVendors));
        } else {
          localStorage.setItem('supplysync_local_vendors', JSON.stringify(INITIAL_VENDORS));
        }
      }
    };
    fetchUsersAndVendors();
  }, [currentUser]);

  // Set initial landing page state if not authenticated
  useEffect(() => {
    if (!currentUser) {
      setPage('landing');
    } else if (page === 'landing') {
      setPage('dashboard');
    }
  }, [currentUser]);

  // NOTIFICATION UTILITY
  const addNotification = async (msg: string) => {
    await notificationService.createNotification(msg);
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // AUDIT LOG LOGGER
  const addAuditLog = async (action: string, moduleName: string, status: 'Success' | 'Warning' | 'Failed' = 'Success') => {
    await auditService.createLog(currentUser, moduleName, action, status);
    await refreshAuditLogs();
  };

  // AUTHENTICATION FLOWS
  const handleLogin = (userProfile: User) => {
    setCurrentUserDirectly(userProfile);
    setPage('dashboard');
    addNotification(`Authentication Successful. Logged in as ${userProfile.name} (${userProfile.role.toUpperCase()})`);
    addAuditLog(`User Session Started: ${userProfile.name}`, 'Auth/Login', 'Success');
  };

  const handleLogout = async () => {
    if (currentUser) {
      await addAuditLog(`User Session Ended: ${currentUser.name}`, 'Auth/Logout', 'Success');
    }
    await authService.signOut();
    setCurrentUserDirectly(null);
    setCart([]);
    setPage('landing');
    await addNotification('Logged out successfully.');
  };

  const handleRoleChange = (role: UserRole) => {
    switchActiveRole(role);
    setPage('dashboard');
    addNotification(`Console context swapped to ${role.toUpperCase()} perspective.`);
    addAuditLog(`Role Swapped to ${role}`, 'System/Context', 'Success');
  };

  const handleNavigate = (destPage: string) => {
    if (destPage === 'landing') {
      handleLogout();
      return;
    }
    setPage(destPage);
    setMobileSidebarOpen(false);
  };

  // BUYER FLOW: CART & CHECKOUT
  const handleAddToCart = (product: Product, qty: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + qty } 
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    addNotification(`Added ${product.name} (x${qty}) to cart.`);
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => 
      item.product.id === productId ? { ...item, quantity: qty } : item
    ));
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
    addNotification('Item removed from cart.');
  };

  const handleCheckout = async (deliveryAddress: string) => {
    if (cart.length === 0) return;
    if (!currentUser) return;

    try {
      await orderService.createOrder(currentUser, cart, deliveryAddress);
      await refreshProducts();
      await refreshAuditLogs();
      setCart([]);
      setPage('orders');
    } catch (err: any) {
      addNotification(`Checkout failed: ${err.message}`);
    }
  };

  // SELLER FLOWS
  const handleAddProduct = async (newProductData: Omit<Product, 'id' | 'sellerId' | 'sellerName' | 'rating' | 'salesCount'>) => {
    if (!currentUser) return;
    try {
      const fullProductData: Omit<Product, 'id' | 'rating' | 'salesCount'> = {
        ...newProductData,
        sellerId: currentUser.id || 'ven-1',
        sellerName: currentUser.company || 'Apex Industrial Parts Inc.'
      };
      await productService.createProduct(fullProductData, currentUser);
      await refreshProducts();
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Adding product failed: ${err.message}`);
    }
  };

  const handleUpdateStock = async (productId: string, stock: number, reorderPoint?: number) => {
    if (!currentUser) return;
    try {
      await inventoryService.updateStock(productId, stock, true);
      if (reorderPoint !== undefined) {
        await productService.updateProduct(productId, { reorderPoint }, currentUser);
      }
      await refreshProducts();
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Stock update failed: ${err.message}`);
    }
  };

  const handleFulfillOrder = async (orderId: string, warehouseId: string) => {
    if (!currentUser) return;
    const selectedWh = warehouses.find(wh => wh.id === warehouseId);
    if (!selectedWh) return;

    try {
      await orderService.updateOrderStatus(orderId, 'Accepted', currentUser, `Approved by vendor Apex. Routed to local terminal: ${selectedWh.name}. Sorting and bay-packing initiated.`, {
        warehouseId,
        warehouseName: selectedWh.name
      });
      await warehouseService.updateWarehouse(warehouseId, {
        utilized: Math.min(100, selectedWh.utilized + 2),
        dispatchesCount: selectedWh.dispatchesCount + 1
      });
      await refreshWarehouses();
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Fulfillment failed: ${err.message}`);
    }
  };

  // WAREHOUSE FLOWS
  const handleDispatchOrder = async (orderId: string, driverId: string) => {
    if (!currentUser) return;
    try {
      await deliveryService.assignDelivery(orderId, driverId, currentUser);
      await refreshDrivers();
      await refreshWarehouses();
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Dispatch failed: ${err.message}`);
    }
  };

  const handleAuditBayStock = async (productId: string, stockChange: number) => {
    if (!currentUser) return;
    try {
      await inventoryService.updateStock(productId, stockChange, false);
      await refreshProducts();
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Audit failed: ${err.message}`);
    }
  };

  // LOGISTICS DRIVER FLOWS
  const handleUpdateDeliveryStatus = async (
    orderId: string, 
    status: 'Processing' | 'Warehoused' | 'In Transit' | 'Delivered', 
    timelineNote?: string
  ) => {
    if (!currentUser) return;
    try {
      let detailStatus: string = status;
      if (status === 'In Transit') {
        detailStatus = 'Picked Up';
      }
      await deliveryService.updateDeliveryStatus(orderId, detailStatus as any, currentUser, timelineNote);
      await refreshDrivers();
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Update failed: ${err.message}`);
    }
  };

  // ADMIN SYSTEM FLOWS
  const handleAddUser = async (newUserData: Omit<User, 'id' | 'status' | 'joinedDate'>) => {
    if (!currentUser) return;
    try {
      const dummyPassword = "password123";
      await authService.signUp(newUserData.email, dummyPassword, newUserData.name, newUserData.company, newUserData.role);
      
      if (isFirebaseConfigured) {
        const userSnapshot = await getDocs(collection(db, 'users'));
        const fbUsers: User[] = [];
        userSnapshot.forEach(docSnap => {
          fbUsers.push(docSnap.data() as User);
        });
        if (fbUsers.length > 0) {
          setUsers(fbUsers);
        }
      } else {
        const data = localStorage.getItem('supplysync_local_users');
        if (data) setUsers(JSON.parse(data));
      }
      await refreshAuditLogs();
    } catch (err: any) {
      addNotification(`Add user failed: ${err.message}`);
    }
  };

  const handleUpdateUserStatus = async (userId: string, status: 'Active' | 'Suspended') => {
    if (!currentUser) return;
    try {
      if (isFirebaseConfigured) {
        await updateDoc(doc(db, 'users', userId), { status });
      }
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status } : u));
      
      const data = localStorage.getItem('supplysync_local_users');
      if (data) {
        const parsed: User[] = JSON.parse(data);
        const idx = parsed.findIndex(u => u.id === userId);
        if (idx !== -1) {
          parsed[idx].status = status;
          localStorage.setItem('supplysync_local_users', JSON.stringify(parsed));
        }
      }

      await auditService.createLog(currentUser, 'Admin/Users', `Security Action: Set User Status to ${status} for ID ${userId}`, 'Warning');
      await refreshAuditLogs();
      await addNotification(`User status set to ${status}.`);
    } catch (err: any) {
      addNotification(`Update failed: ${err.message}`);
    }
  };

  const handleUpdateVendorStatus = async (vendorId: string, status: 'Approved' | 'Suspended') => {
    if (!currentUser) return;
    try {
      if (isFirebaseConfigured) {
        await updateDoc(doc(db, 'vendors', vendorId), { status });
      }
      setVendors(prev => prev.map(v => v.id === vendorId ? { ...v, status } : v));
      
      const data = localStorage.getItem('supplysync_local_vendors');
      if (data) {
        const parsed: Vendor[] = JSON.parse(data);
        const idx = parsed.findIndex(v => v.id === vendorId);
        if (idx !== -1) {
          parsed[idx].status = status;
          localStorage.setItem('supplysync_local_vendors', JSON.stringify(parsed));
        }
      } else {
        const copy = [...INITIAL_VENDORS];
        const idx = copy.findIndex(v => v.id === vendorId);
        if (idx !== -1) {
          copy[idx].status = status;
          localStorage.setItem('supplysync_local_vendors', JSON.stringify(copy));
        }
      }

      await auditService.createLog(currentUser, 'Admin/Vendors', `Security Action: Set Vendor Status to ${status} for ID ${vendorId}`, 'Warning');
      await refreshAuditLogs();
      await addNotification(`Vendor status set to ${status}.`);
    } catch (err: any) {
      addNotification(`Update failed: ${err.message}`);
    }
  };

  // VIEW RENDERING
  const renderModulePortal = () => {
    if (!activeRole) return null;

    switch (activeRole) {
      case 'buyer':
        return (
          <BuyerModule
            user={currentUser!}
            products={products}
            orders={orders}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateCartQty={handleUpdateCartQty}
            onRemoveFromCart={handleRemoveFromCart}
            onCheckout={handleCheckout}
            currentPage={page}
            onPageChange={handleNavigate}
          />
        );
      case 'seller':
        return (
          <SellerModule
            user={currentUser!}
            products={products}
            orders={orders}
            warehouses={warehouses}
            onAddProduct={handleAddProduct}
            onUpdateStock={handleUpdateStock}
            onFulfillOrder={handleFulfillOrder}
            currentPage={page}
          />
        );
      case 'warehouse':
        return (
          <WarehouseModule
            orders={orders}
            warehouses={warehouses}
            drivers={drivers}
            products={products}
            onDispatchOrder={handleDispatchOrder}
            onAuditBayStock={handleAuditBayStock}
            currentPage={page}
          />
        );
      case 'logistics':
        return (
          <LogisticsModule
            user={currentUser!}
            orders={orders}
            drivers={drivers}
            onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
            currentPage={page}
          />
        );
      case 'admin':
        return (
          <AdminModule
            users={users}
            vendors={vendors}
            warehouses={warehouses}
            auditLogs={auditLogs}
            orders={orders}
            onAddUser={handleAddUser}
            onUpdateUserStatus={handleUpdateUserStatus}
            onUpdateVendorStatus={handleUpdateVendorStatus}
            currentPage={page}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans antialiased text-slate-100" id="root-container">
      {/* Dynamic Header */}
      <Header
        user={currentUser}
        activeRole={activeRole}
        onRoleChange={handleRoleChange}
        onLogout={handleLogout}
        onNavigate={handleNavigate}
        notifications={notifications}
        onClearNotifications={clearNotifications}
        onToggleAiIntelligence={() => setAiIntelligenceCenterOpen(true)}
      />

      <AIIntelligenceCenter
        isOpen={aiIntelligenceCenterOpen}
        onClose={() => setAiIntelligenceCenterOpen(false)}
        products={products}
        warehouses={warehouses}
        orders={orders}
        vendors={vendors}
        addNotification={addNotification}
      />

      {/* RENDER VIEW SCHEMAS */}
      {activeRole ? (
        /* AUTHENTICATED PORTAL VIEW */
        <div className="flex pt-16 min-h-screen">
          {/* Sidebar Left Navigation */}
          <Sidebar
            activeRole={activeRole}
            currentPage={page}
            onPageChange={handleNavigate}
            cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
          />

          {/* Mobile Sidebar Button & Tray */}
          <div className="md:hidden fixed bottom-4 right-4 z-50">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="rounded-full bg-slate-900 p-3.5 text-white shadow-xl hover:bg-slate-800 transition"
            >
              {mobileSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile Sidebar Menu drawer */}
          {mobileSidebarOpen && (
            <div className="md:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
              <div className="fixed bottom-0 top-16 left-0 w-64 bg-slate-900 text-white p-4 flex flex-col justify-between">
                <div>
                  <div className="border-b border-slate-800 pb-3 mb-4 text-xs font-bold tracking-widest text-slate-400">
                    NAVIGATION MENU
                  </div>
                  {/* Reuse Sidebar styles inside simple mobile list */}
                  <div className="space-y-1.5">
                    {activeRole === 'buyer' && (
                      <>
                        <button onClick={() => handleNavigate('dashboard')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Dashboard</button>
                        <button onClick={() => handleNavigate('marketplace')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Marketplace</button>
                        <button onClick={() => handleNavigate('cart')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">My Cart</button>
                        <button onClick={() => handleNavigate('orders')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">My Orders</button>
                      </>
                    )}
                    {activeRole === 'seller' && (
                      <>
                        <button onClick={() => handleNavigate('dashboard')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Dashboard</button>
                        <button onClick={() => handleNavigate('products')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Products Catalog</button>
                        <button onClick={() => handleNavigate('inventory')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Inventory Controls</button>
                        <button onClick={() => handleNavigate('orders')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Fulfillment Orders</button>
                        <button onClick={() => handleNavigate('analytics')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Analytics</button>
                      </>
                    )}
                    {activeRole === 'warehouse' && (
                      <>
                        <button onClick={() => handleNavigate('dashboard')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Warehouse DB</button>
                        <button onClick={() => handleNavigate('inventory')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Bays Inventory</button>
                        <button onClick={() => handleNavigate('dispatch-queue')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Dispatch Queue</button>
                      </>
                    )}
                    {activeRole === 'logistics' && (
                      <>
                        <button onClick={() => handleNavigate('dashboard')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Logistics Overview</button>
                        <button onClick={() => handleNavigate('deliveries')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Assigned Shipments</button>
                        <button onClick={() => handleNavigate('tracking')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Active Delivery Way</button>
                      </>
                    )}
                    {activeRole === 'admin' && (
                      <>
                        <button onClick={() => handleNavigate('dashboard')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Admin Dashboard</button>
                        <button onClick={() => handleNavigate('users')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">User Directory</button>
                        <button onClick={() => handleNavigate('vendors')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Vendor Directory</button>
                        <button onClick={() => handleNavigate('warehouses')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Warehouse Units</button>
                        <button onClick={() => handleNavigate('reports')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Financial Reports</button>
                        <button onClick={() => handleNavigate('audit-logs')} className="flex w-full items-center space-x-3 p-2 text-xs rounded hover:bg-slate-800 text-left">Security Audits</button>
                      </>
                    )}
                  </div>
                </div>

                <div className="border-t border-slate-800 pt-4">
                  <button
                    onClick={handleLogout}
                    className="w-full text-center text-xs font-bold bg-red-600/20 text-red-400 py-2 rounded border border-red-500/20"
                  >
                    Logout Sandbox
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Content Pane Container with Footer */}
          <div className="flex-1 flex flex-col md:pl-64 min-h-[calc(100vh-4rem)] bg-slate-950">
            <main className="flex-1 min-w-0 p-6 md:p-8 overflow-y-auto bg-slate-950 text-slate-200">
              <div className="max-w-7xl mx-auto">
                {renderModulePortal()}
              </div>
            </main>
            
            <footer className="h-10 bg-slate-950 border-t border-slate-900 px-8 flex items-center justify-between text-[10px] text-slate-500 uppercase tracking-widest shrink-0">
              <div>Environment: Sandbox v1.4.2-Stable</div>
              <div className="hidden sm:block">Active Nodes: SEA, SFO, NYC, LON</div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> System Nominal
              </div>
            </footer>
          </div>
        </div>
      ) : (
        /* LANDING & PRE-AUTH PAGE SCHEMAS */
        <div className="pt-16">
          {page === 'landing' && (
            <Landing 
              onSelectRole={handleRoleChange} 
              onNavigate={handleNavigate} 
            />
          )}

          {page === 'login' && (
            <Auth
              initialUsers={users}
              onLogin={handleLogin}
              onNavigate={handleNavigate}
              type="login"
            />
          )}

          {page === 'register' && (
            <Auth
              initialUsers={users}
              onLogin={handleLogin}
              onNavigate={handleNavigate}
              type="register"
            />
          )}

          {page === 'role-select' && (
            <Auth
              initialUsers={users}
              onLogin={handleLogin}
              onNavigate={handleNavigate}
              type="role-select"
            />
          )}
        </div>
      )}
    </div>
  );
}
