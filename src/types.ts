export type UserRole = 'buyer' | 'seller' | 'warehouse' | 'logistics' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company: string;
  status: 'Active' | 'Suspended';
  joinedDate: string;
}

export interface Product {
  id: string;
  name: string;
  sellerId: string;
  sellerName: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  reorderPoint: number;
  rating: number;
  salesCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderTimeline {
  status: string;
  time: string;
  description: string;
}

export interface Order {
  id: string;
  buyerId: string;
  buyerName: string;
  items: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
    sellerId: string;
  }[];
  total: number;
  date: string;
  status: 'Processing' | 'Warehoused' | 'In Transit' | 'Delivered';
  warehouseId?: string;
  warehouseName?: string;
  driverId?: string;
  driverName?: string;
  deliveryAddress: string;
  estimatedDelivery: string;
  trackingNumber: string;
  timeline: OrderTimeline[];
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number; // in pallets or units
  utilized: number; // percentage
  manager: string;
  dispatchesCount: number;
}

export interface Driver {
  id: string;
  name: string;
  vehicle: string;
  vehicleNumber: string;
  status: 'Idle' | 'Delivering' | 'Offline';
  phone: string;
  completedDeliveries: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userEmail: string;
  action: string;
  module: string;
  status: 'Success' | 'Warning' | 'Failed';
}

export interface Vendor {
  id: string;
  name: string;
  contactName: string;
  email: string;
  category: string;
  rating: number;
  status: 'Approved' | 'Pending' | 'Suspended';
  revenue: number;
}
