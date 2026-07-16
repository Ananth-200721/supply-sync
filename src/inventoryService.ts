import { 
  collection, 
  doc, 
  runTransaction, 
  getDocs,
  onSnapshot,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { Product } from './types';
import { notificationService } from './notificationService';

const INVENTORY_LOCAL_KEY = 'supplysync_local_inventory_docs';

export interface InventoryDoc {
  productId: string;
  productName: string;
  stock: number;
  reorderPoint: number;
  lastUpdated: string;
}

const getLocalInventory = (): InventoryDoc[] => {
  const data = localStorage.getItem(INVENTORY_LOCAL_KEY);
  if (!data) {
    return [];
  }
  return JSON.parse(data);
};

const saveLocalInventory = (inv: InventoryDoc[]) => {
  localStorage.setItem(INVENTORY_LOCAL_KEY, JSON.stringify(inv));
};

export const inventoryService = {
  // Synchronize stock updates in the products & inventory collections atomically
  updateStock: async (productId: string, stockChange: number, isAbsolute = false): Promise<void> => {
    if (isFirebaseConfigured) {
      try {
        const productRef = doc(db, 'products', productId);
        const inventoryRef = doc(db, 'inventory', productId);
        
        await runTransaction(db, async (transaction) => {
          const productDoc = await transaction.get(productRef);
          if (!productDoc.exists()) {
            throw new Error(`Product ${productId} does not exist!`);
          }
          
          const currentStock = productDoc.data().stock || 0;
          const newStock = isAbsolute ? stockChange : Math.max(0, currentStock + stockChange);
          const reorderPoint = productDoc.data().reorderPoint || 0;
          const productName = productDoc.data().name || '';
          
          // Update product document
          transaction.update(productRef, { stock: newStock });
          
          // Set/Update inventory document
          transaction.set(inventoryRef, {
            productId,
            productName,
            stock: newStock,
            reorderPoint,
            lastUpdated: new Date().toISOString()
          }, { merge: true });
        });

        // Check for low stock alert
        const freshProductDoc = await getDoc(doc(db, 'products', productId));
        if (freshProductDoc.exists()) {
          const p = freshProductDoc.data() as Product;
          if (p.stock <= p.reorderPoint) {
            await notificationService.createNotification(`⚠️ Low Stock Alert: Product "${p.name}" has fell to ${p.stock} units!`);
          }
        }
        return;
      } catch (error) {
        console.error('Firestore inventory update transaction failed, using fallback:', error);
      }
    }

    // Fallback updating of local state
    const productsData = localStorage.getItem('supplysync_local_products');
    if (productsData) {
      const prods: Product[] = JSON.parse(productsData);
      const idx = prods.findIndex(p => p.id === productId);
      if (idx !== -1) {
        const currentStock = prods[idx].stock;
        const newStock = isAbsolute ? stockChange : Math.max(0, currentStock + stockChange);
        prods[idx].stock = newStock;
        localStorage.setItem('supplysync_local_products', JSON.stringify(prods));
        
        // Update local inventory state
        const inv = getLocalInventory();
        const invIdx = inv.findIndex(i => i.productId === productId);
        const invDoc: InventoryDoc = {
          productId,
          productName: prods[idx].name,
          stock: newStock,
          reorderPoint: prods[idx].reorderPoint,
          lastUpdated: new Date().toISOString()
        };
        if (invIdx !== -1) {
          inv[invIdx] = invDoc;
        } else {
          inv.push(invDoc);
        }
        saveLocalInventory(inv);

        // Notify low stock
        if (newStock <= prods[idx].reorderPoint) {
          await notificationService.createNotification(`⚠️ Low Stock Alert: Product "${prods[idx].name}" has fell to ${newStock} units!`);
        }
      }
    }
  },

  subscribeToInventory: (onUpdate: (inventory: InventoryDoc[]) => void) => {
    if (isFirebaseConfigured) {
      return onSnapshot(collection(db, 'inventory'), (snapshot) => {
        const invList: InventoryDoc[] = [];
        snapshot.forEach(docSnap => {
          invList.push(docSnap.data() as InventoryDoc);
        });
        if (invList.length > 0) {
          saveLocalInventory(invList);
          onUpdate(invList);
        }
      }, (error) => {
        console.error('onSnapshot inventory error:', error);
        onUpdate(getLocalInventory());
      });
    } else {
      onUpdate(getLocalInventory());
      return () => {};
    }
  }
};
