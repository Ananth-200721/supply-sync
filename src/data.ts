import { Product, Warehouse, Driver, User, Order, AuditLog, Vendor } from './types';

export const INITIAL_USERS: User[] = [
  { id: 'usr-1', name: 'Alex Mercer', email: 'buyer@supplysync.com', role: 'buyer', company: 'Mercer Logistics Solutions', status: 'Active', joinedDate: '2025-01-10' },
  { id: 'usr-2', name: 'Elena Rostova', email: 'seller@supplysync.com', role: 'seller', company: 'Apex Industrial Parts Inc.', status: 'Active', joinedDate: '2025-02-14' },
  { id: 'usr-3', name: 'Marcus Vance', email: 'warehouse@supplysync.com', role: 'warehouse', company: 'Global Hub Alpha', status: 'Active', joinedDate: '2025-03-01' },
  { id: 'usr-4', name: 'Devon Lane', email: 'logistics@supplysync.com', role: 'logistics', company: 'SwiftFleet Carriers', status: 'Active', joinedDate: '2025-03-15' },
  { id: 'usr-5', name: 'Sarah Jenkins', email: 'admin@supplysync.com', role: 'admin', company: 'SupplySync Systems LLC', status: 'Active', joinedDate: '2024-12-01' },
  { id: 'usr-6', name: 'Michael Chang', email: 'm.chang@techware.com', role: 'buyer', company: 'TechWare Tech Services', status: 'Active', joinedDate: '2025-04-18' },
  { id: 'usr-7', name: 'Sofia Rodriguez', email: 'sofia@swiftparts.com', role: 'seller', company: 'SwiftParts Logistics', status: 'Active', joinedDate: '2025-05-02' },
];

export const INITIAL_VENDORS: Vendor[] = [
  { id: 'ven-1', name: 'Apex Industrial Parts Inc.', contactName: 'Elena Rostova', email: 'seller@supplysync.com', category: 'Industrial Tools', rating: 4.8, status: 'Approved', revenue: 145200 },
  { id: 'ven-2', name: 'SwiftParts Logistics', contactName: 'Sofia Rodriguez', email: 'sofia@swiftparts.com', category: 'Automotive Parts', rating: 4.5, status: 'Approved', revenue: 98400 },
  { id: 'ven-3', name: 'Titan Metalware Corp', contactName: 'James Sterling', email: 'j.sterling@titanmetal.com', category: 'Raw Materials', rating: 4.9, status: 'Approved', revenue: 321000 },
  { id: 'ven-4', name: 'EcoPack Solutions', contactName: 'Laura Chen', email: 'laura@ecopack.com', category: 'Packaging Materials', rating: 4.2, status: 'Approved', revenue: 45000 },
  { id: 'ven-5', name: 'SensorTech Systems', contactName: 'David Vance', email: 'd.vance@sensortech.com', category: 'Electronics & IoT', rating: 3.9, status: 'Pending', revenue: 12000 },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Industrial Grade IoT Temp Sensor',
    sellerId: 'ven-1',
    sellerName: 'Apex Industrial Parts Inc.',
    description: 'High-precision temperature and humidity sensor with Modbus RTU interface and rugged IP67 enclosure, perfect for warehouse temperature monitoring.',
    price: 189.99,
    category: 'Electronics & IoT',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=600',
    stock: 120,
    reorderPoint: 20,
    rating: 4.7,
    salesCount: 340,
  },
  {
    id: 'prod-2',
    name: 'Heavy Duty Steel Pallet Jack',
    sellerId: 'ven-1',
    sellerName: 'Apex Industrial Parts Inc.',
    description: 'Manual hydraulic pallet pump jack with a 5500 lbs capacity, polyurethane entry rollers, and ergonomic handle for effortless pallet operations.',
    price: 349.50,
    category: 'Industrial Tools',
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600',
    stock: 14,
    reorderPoint: 5,
    rating: 4.9,
    salesCount: 85,
  },
  {
    id: 'prod-3',
    name: 'Reinforced Shipping Boxes (Pack of 50)',
    sellerId: 'ven-4',
    sellerName: 'EcoPack Solutions',
    description: 'Double-walled corrugated cardboard boxes (18x18x12 inches) perfect for securing heavy industrial shipments or buyer deliveries.',
    price: 85.00,
    category: 'Packaging Materials',
    image: 'https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&q=80&w=600',
    stock: 240,
    reorderPoint: 50,
    rating: 4.3,
    salesCount: 610,
  },
  {
    id: 'prod-4',
    name: 'High-Vis Safety Vest & Hard Hat Combo',
    sellerId: 'ven-1',
    sellerName: 'Apex Industrial Parts Inc.',
    description: 'OSHA-compliant PPE bundle including an adjustable class 2 high-visibility reflective neon vest and an ANSI certified hard hat.',
    price: 45.99,
    category: 'Safety Gear',
    image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600',
    stock: 45,
    reorderPoint: 15,
    rating: 4.5,
    salesCount: 220,
  },
  {
    id: 'prod-5',
    name: 'Optic Fiber Fiber-Transceiver 10G',
    sellerId: 'ven-3',
    sellerName: 'Titan Metalware Corp',
    description: 'High-speed 10G single-mode fiber optical SFP+ transceiver, tested up to 10km link distance, perfect for building robust network backbones.',
    price: 124.00,
    category: 'Electronics & IoT',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&q=80&w=600',
    stock: 4,
    reorderPoint: 10,
    rating: 4.6,
    salesCount: 150,
  },
  {
    id: 'prod-6',
    name: 'Ergonomic Desk Lumbar Chair',
    sellerId: 'ven-2',
    sellerName: 'SwiftParts Logistics',
    description: 'Full mesh ergonomic office/dispatch chair with 3D lumbar support, adjustable armrests, and dynamic pneumatic cylinder height adjuster.',
    price: 219.00,
    category: 'Office Supplies',
    image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=600',
    stock: 35,
    reorderPoint: 8,
    rating: 4.2,
    salesCount: 95,
  },
  {
    id: 'prod-7',
    name: 'Laser Scanning Barcode Reader (Wireless)',
    sellerId: 'ven-1',
    sellerName: 'Apex Industrial Parts Inc.',
    description: 'Industrial bluetooth 1D/2D barcode and QR scanner with durable rugged drop-proof shell, 100m range base station, and massive rechargeable battery.',
    price: 159.00,
    category: 'Industrial Tools',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=600',
    stock: 60,
    reorderPoint: 12,
    rating: 4.8,
    salesCount: 410,
  }
];

export const INITIAL_WAREHOUSES: Warehouse[] = [
  { id: 'wh-1', name: 'Global Hub Alpha (Seattle)', location: '1220 Industrial Pkwy, Seattle, WA', capacity: 5000, utilized: 76, manager: 'Marcus Vance', dispatchesCount: 412 },
  { id: 'wh-2', name: 'Midwest Logistics Depot', location: '445 Freight Rd, Chicago, IL', capacity: 8000, utilized: 42, manager: 'Janice Kowalski', dispatchesCount: 289 },
  { id: 'wh-3', name: 'Eastern Port Distribution', location: '80 Shipping Terminal, Newark, NJ', capacity: 12000, utilized: 89, manager: 'Raymond Holt', dispatchesCount: 711 },
];

export const INITIAL_DRIVERS: Driver[] = [
  { id: 'drv-1', name: 'Devon Lane', vehicle: 'Freightliner Sprinter Cargo', vehicleNumber: 'WA-889-SS', status: 'Idle', phone: '+1 (555) 321-4455', completedDeliveries: 124 },
  { id: 'drv-2', name: 'Jane Cooper', vehicle: 'Ford Transit 250', vehicleNumber: 'IL-142-SS', status: 'Delivering', phone: '+1 (555) 789-1122', completedDeliveries: 98 },
  { id: 'drv-3', name: 'Guy Hawkins', vehicle: 'Kenworth T680 Semi-Truck', vehicleNumber: 'NJ-502-TR', status: 'Offline', phone: '+1 (555) 604-3388', completedDeliveries: 231 },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    buyerId: 'usr-1',
    buyerName: 'Alex Mercer',
    items: [
      { productId: 'prod-1', name: 'Industrial Grade IoT Temp Sensor', price: 189.99, quantity: 2, sellerId: 'ven-1' },
      { productId: 'prod-4', name: 'High-Vis Safety Vest & Hard Hat Combo', price: 45.99, quantity: 5, sellerId: 'ven-1' }
    ],
    total: 609.93,
    date: '2026-07-12',
    status: 'In Transit',
    warehouseId: 'wh-1',
    warehouseName: 'Global Hub Alpha (Seattle)',
    driverId: 'drv-1',
    driverName: 'Devon Lane',
    deliveryAddress: '742 Evergreen Terrace, Seattle, WA 98101',
    estimatedDelivery: '2026-07-16',
    trackingNumber: 'TRK-9830219-A',
    timeline: [
      { status: 'Processing', time: '2026-07-12 10:30 AM', description: 'Order confirmed and transaction cleared. Transferred to Apex Industrial Parts Inc.' },
      { status: 'Warehoused', time: '2026-07-13 02:15 PM', description: 'Received at Seattle Warehouse Bay 4. Package packed and palletized.' },
      { status: 'In Transit', time: '2026-07-14 08:00 AM', description: 'Dispatched from Seattle Warehouse. Assigned to driver Devon Lane in Sprinter Cargo.' }
    ]
  },
  {
    id: 'ord-102',
    buyerId: 'usr-1',
    buyerName: 'Alex Mercer',
    items: [
      { productId: 'prod-2', name: 'Heavy Duty Steel Pallet Jack', price: 349.50, quantity: 1, sellerId: 'ven-1' }
    ],
    total: 349.50,
    date: '2026-07-14',
    status: 'Processing',
    deliveryAddress: '742 Evergreen Terrace, Seattle, WA 98101',
    estimatedDelivery: '2026-07-18',
    trackingNumber: 'TRK-1049285-B',
    timeline: [
      { status: 'Processing', time: '2026-07-14 03:45 PM', description: 'Order confirmed. Pending seller Apex Industrial Parts allocation.' }
    ]
  },
  {
    id: 'ord-103',
    buyerId: 'usr-6',
    buyerName: 'Michael Chang',
    items: [
      { productId: 'prod-3', name: 'Reinforced Shipping Boxes (Pack of 50)', price: 85.00, quantity: 10, sellerId: 'ven-4' }
    ],
    total: 850.00,
    date: '2026-07-09',
    status: 'Delivered',
    warehouseId: 'wh-2',
    warehouseName: 'Midwest Logistics Depot',
    driverId: 'drv-2',
    driverName: 'Jane Cooper',
    deliveryAddress: '900 Technology Parkway, Chicago, IL 60611',
    estimatedDelivery: '2026-07-13',
    trackingNumber: 'TRK-5829104-X',
    timeline: [
      { status: 'Processing', time: '2026-07-09 09:00 AM', description: 'Order verified by corporate buyer.' },
      { status: 'Warehoused', time: '2026-07-10 11:20 AM', description: 'Stored and sorted in Midwest Logistics Depot Aisle B7.' },
      { status: 'In Transit', time: '2026-07-11 01:15 PM', description: 'On vehicles. Jane Cooper reporting departure.' },
      { status: 'Delivered', time: '2026-07-13 04:30 PM', description: 'Delivered at corporate receiving dock. Signed by M. Chang.' }
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-1', timestamp: '2026-07-15 11:02:14 PM', userEmail: 'admin@supplysync.com', action: 'User Permissions Escalated', module: 'Admin/Users', status: 'Success' },
  { id: 'log-2', timestamp: '2026-07-15 10:45:00 PM', userEmail: 'seller@supplysync.com', action: 'Updated Stock: IoT Temp Sensor (+40)', module: 'Seller/Inventory', status: 'Success' },
  { id: 'log-3', timestamp: '2026-07-15 09:30:11 PM', userEmail: 'warehouse@supplysync.com', action: 'Dispatched Order ord-101', module: 'Warehouse/Dispatch', status: 'Success' },
  { id: 'log-4', timestamp: '2026-07-15 08:14:22 PM', userEmail: 'logistics@supplysync.com', action: 'GPS Beacon Sync Failure', module: 'Logistics/Tracking', status: 'Warning' },
  { id: 'log-5', timestamp: '2026-07-15 07:01:05 PM', userEmail: 'buyer@supplysync.com', action: 'Checkout Completed (ord-102)', module: 'Buyer/Cart', status: 'Success' },
  { id: 'log-6', timestamp: '2026-07-15 05:40:00 PM', userEmail: 'malicious@hacker.com', action: 'Invalid API Route Request', module: 'System/Gateway', status: 'Failed' },
];
