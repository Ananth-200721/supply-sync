import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  getDocs,
  getDoc
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { Warehouse, User, Product } from './types';
import { INITIAL_WAREHOUSES } from './data';
import { inventoryService } from './inventoryService';
import { auditService } from './auditService';

const WAREHOUSES_LOCAL_KEY = 'supplysync_local_warehouses';

const getLocalWarehouses = (): Warehouse[] => {
  const data = localStorage.getItem(WAREHOUSES_LOCAL_KEY);
  if (!data) {
    localStorage.setItem(WAREHOUSES_LOCAL_KEY, JSON.stringify(INITIAL_WAREHOUSES));
    return INITIAL_WAREHOUSES;
  }
  return JSON.parse(data);
};

const saveLocalWarehouses = (whs: Warehouse[]) => {
  localStorage.setItem(WAREHOUSES_LOCAL_KEY, JSON.stringify(whs));
};

export const warehouseService = {
  getWarehouses: async (): Promise<Warehouse[]> => {
    if (isFirebaseConfigured) {
      try {
        const querySnapshot = await getDocs(collection(db, 'warehouses'));
        const fbWhs: Warehouse[] = [];
        querySnapshot.forEach((docSnap) => {
          fbWhs.push({ id: docSnap.id, ...docSnap.data() } as Warehouse);
        });
        if (fbWhs.length > 0) {
          saveLocalWarehouses(fbWhs);
          return fbWhs;
        }
      } catch (error) {
        console.error('Firestore getWarehouses failed:', error);
      }
    }
    return getLocalWarehouses();
  },

  updateWarehouse: async (whId: string, updates: Partial<Warehouse>): Promise<void> => {
    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'warehouses', whId), updates);
      } catch (error) {
        console.error('Firestore updateWarehouse failed:', error);
      }
    }

    const local = getLocalWarehouses();
    const idx = local.findIndex(w => w.id === whId);
    if (idx !== -1) {
      local[idx] = { ...local[idx], ...updates };
      saveLocalWarehouses(local);
    }
  },

  receiveStock: async (
    whId: string, 
    productId: string, 
    quantity: number, 
    currentUser: User
  ): Promise<void> => {
    // 1. Update product stock (increase)
    await inventoryService.updateStock(productId, quantity);

    // 2. Adjust warehouse utilization metrics
    const localWhs = getLocalWarehouses();
    const wh = localWhs.find(w => w.id === whId);
    if (wh) {
      // increase utilization slightly to reflect new pallets
      const updatedUtilized = Math.min(100, wh.utilized + Math.ceil(quantity / 50));
      await warehouseService.updateWarehouse(whId, { utilized: updatedUtilized });
    }

    // 3. Log audit action
    await auditService.createLog(
      currentUser, 
      'Warehouse/Inventory', 
      `Received ${quantity} units of SKU ${productId} at depot ${whId}`, 
      'Success'
    );
  },

  dispatchStock: async (
    whId: string, 
    orderId: string, 
    quantity: number, 
    currentUser: User
  ): Promise<void> => {
    // 1. Adjust warehouse utilization metrics down
    const localWhs = getLocalWarehouses();
    const wh = localWhs.find(w => w.id === whId);
    if (wh) {
      const updatedUtilized = Math.max(10, wh.utilized - Math.ceil(quantity / 50));
      const updatedDispatches = wh.dispatchesCount + 1;
      await warehouseService.updateWarehouse(whId, { 
        utilized: updatedUtilized,
        dispatchesCount: updatedDispatches
      });
    }

    // 2. Log audit action
    await auditService.createLog(
      currentUser, 
      'Warehouse/Dispatch', 
      `Dispatched Order #${orderId} (cargo load count: ${quantity}) from depot ${whId}`, 
      'Success'
    );
  }
};
