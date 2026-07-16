import { useState, useEffect } from 'react';
import { Product, Order, Warehouse, Driver, Vendor, AuditLog } from '../types';
import { productService } from '../productService';
import { orderService } from '../orderService';
import { warehouseService } from '../warehouseService';
import { deliveryService } from '../deliveryService';
import { notificationService } from '../notificationService';
import { auditService } from '../auditService';
import { inventoryService, InventoryDoc } from '../inventoryService';

export function useFirebase() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [inventory, setInventory] = useState<InventoryDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    // Load initial data
    const loadAllData = async () => {
      try {
        const [prods, whs, drvs, logs, notifs] = await Promise.all([
          productService.getProducts(),
          warehouseService.getWarehouses(),
          deliveryService.getDrivers(),
          auditService.getLogs(),
          notificationService.getNotifications()
        ]);

        if (active) {
          setProducts(prods);
          setWarehouses(whs);
          setDrivers(drvs);
          setAuditLogs(logs);
          setNotifications(notifs);
        }
      } catch (err) {
        console.error('Error loading initialization databases from services:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAllData();

    // Subscribe to real-time streams
    const unsubscribeOrders = orderService.subscribeToOrders((updatedOrders) => {
      if (active) setOrders(updatedOrders);
    });

    const unsubscribeNotifications = notificationService.subscribeToNotifications((updatedNotifs) => {
      if (active) setNotifications(updatedNotifs);
    });

    const unsubscribeInventory = inventoryService.subscribeToInventory((updatedInv) => {
      if (active) setInventory(updatedInv);
    });

    return () => {
      active = false;
      unsubscribeOrders();
      unsubscribeNotifications();
      unsubscribeInventory();
    };
  }, []);

  const refreshProducts = async () => {
    const list = await productService.getProducts();
    setProducts(list);
  };

  const refreshWarehouses = async () => {
    const list = await warehouseService.getWarehouses();
    setWarehouses(list);
  };

  const refreshDrivers = async () => {
    const list = await deliveryService.getDrivers();
    setDrivers(list);
  };

  const refreshAuditLogs = async () => {
    const list = await auditService.getLogs();
    setAuditLogs(list);
  };

  return {
    products,
    orders,
    warehouses,
    drivers,
    auditLogs,
    notifications,
    inventory,
    loading,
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
  };
}
