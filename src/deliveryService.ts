import { 
  collection, 
  doc, 
  updateDoc, 
  getDocs, 
  setDoc,
  getDoc
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { Driver, Order, User } from './types';
import { INITIAL_DRIVERS } from './data';
import { orderService } from './orderService';
import { notificationService } from './notificationService';
import { auditService } from './auditService';

const DRIVERS_LOCAL_KEY = 'supplysync_local_drivers';

const getLocalDrivers = (): Driver[] => {
  const data = localStorage.getItem(DRIVERS_LOCAL_KEY);
  if (!data) {
    localStorage.setItem(DRIVERS_LOCAL_KEY, JSON.stringify(INITIAL_DRIVERS));
    return INITIAL_DRIVERS;
  }
  return JSON.parse(data);
};

const saveLocalDrivers = (drivers: Driver[]) => {
  localStorage.setItem(DRIVERS_LOCAL_KEY, JSON.stringify(drivers));
};

export const deliveryService = {
  getDrivers: async (): Promise<Driver[]> => {
    if (isFirebaseConfigured) {
      try {
        const querySnapshot = await getDocs(collection(db, 'drivers'));
        const fbDrivers: Driver[] = [];
        querySnapshot.forEach((docSnap) => {
          fbDrivers.push({ id: docSnap.id, ...docSnap.data() } as Driver);
        });
        if (fbDrivers.length > 0) {
          saveLocalDrivers(fbDrivers);
          return fbDrivers;
        }
      } catch (error) {
        console.error('Firestore getDrivers failed:', error);
      }
    }
    return getLocalDrivers();
  },

  updateDriver: async (driverId: string, updates: Partial<Driver>): Promise<void> => {
    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'drivers', driverId), updates);
      } catch (error) {
        console.error('Firestore updateDriver failed:', error);
      }
    }

    const local = getLocalDrivers();
    const idx = local.findIndex(d => d.id === driverId);
    if (idx !== -1) {
      local[idx] = { ...local[idx], ...updates };
      saveLocalDrivers(local);
    }
  },

  assignDelivery: async (
    orderId: string, 
    driverId: string, 
    currentUser: User
  ): Promise<void> => {
    const driversList = getLocalDrivers();
    const driver = driversList.find(d => d.id === driverId);
    if (!driver) return;

    // 1. Update order status to "Dispatched" / "In Transit"
    const timelineNote = `Package packed and loaded. Outbound dispatch cleared. Transferred to carrier driver: ${driver.name} on ${driver.vehicle} (${driver.vehicleNumber}).`;
    await orderService.updateOrderStatus(orderId, 'Dispatched', currentUser, timelineNote, {
      driverId,
      driverName: driver.name
    });

    // 2. Set driver status to "Delivering"
    await deliveryService.updateDriver(driverId, { status: 'Delivering' });

    // 3. Create a delivery record in the deliveries collection
    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'deliveries', orderId), {
          id: orderId,
          orderId,
          driverId,
          driverName: driver.name,
          vehicle: driver.vehicle,
          status: 'Dispatched',
          assignedAt: new Date().toISOString()
        });
      } catch (error) {
        console.error('Firestore save delivery failed:', error);
      }
    }

    // 4. Trigger assignment notifications
    await notificationService.createNotification(`🚚 Delivery Assigned: Cargo Order #${orderId} assigned to driver ${driver.name}.`);

    // 5. Audit logs
    await auditService.createLog(currentUser, 'Warehouse/Dispatch', `Dispatched Cargo Order #${orderId} via carrier ID ${driverId}`, 'Success');
  },

  updateDeliveryStatus: async (
    orderId: string, 
    status: 'Processing' | 'Warehoused' | 'In Transit' | 'Delivered' | 'Cancelled' | 'Picked Up', 
    currentUser: User,
    timelineNote?: string
  ): Promise<void> => {
    // 1. Update order status
    await orderService.updateOrderStatus(orderId, status, currentUser, timelineNote);

    // 2. Update status inside deliveries collection
    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'deliveries', orderId), {
          status,
          updatedAt: new Date().toISOString()
        });
      } catch (error) {
        // may not exist, silent catch
      }
    }

    // 3. If delivered, update driver statistics
    if (status === 'Delivered') {
      const ordersLocal = localStorage.getItem('supplysync_local_orders');
      if (ordersLocal) {
        const orders: Order[] = JSON.parse(ordersLocal);
        const orderObj = orders.find(o => o.id === orderId);
        if (orderObj && orderObj.driverId) {
          const driversList = getLocalDrivers();
          const driver = driversList.find(d => d.id === orderObj.driverId);
          if (driver) {
            await deliveryService.updateDriver(orderObj.driverId, {
              status: 'Idle',
              completedDeliveries: driver.completedDeliveries + 1
            });
          }
        }
      }
      // Trigger notification
      await notificationService.createNotification(`🎉 Delivery Completed: Order #${orderId} was signed and successfully delivered.`);
      await auditService.createLog(currentUser, 'Logistics/Carrier', `Logistics Delivery Complete: Cargo #${orderId}`, 'Success');
    } else {
      await auditService.createLog(currentUser, 'Logistics/Carrier', `Carrier location beacon updated for #${orderId}: status ${status}`, 'Success');
    }
  }
};
