import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  getDocs, 
  getDoc,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { Order, User, Product, OrderTimeline } from './types';
import { INITIAL_ORDERS } from './data';
import { inventoryService } from './inventoryService';
import { notificationService } from './notificationService';
import { auditService } from './auditService';

const ORDERS_LOCAL_KEY = 'supplysync_local_orders';

const getLocalOrders = (): Order[] => {
  const data = localStorage.getItem(ORDERS_LOCAL_KEY);
  if (!data) {
    localStorage.setItem(ORDERS_LOCAL_KEY, JSON.stringify(INITIAL_ORDERS));
    return INITIAL_ORDERS;
  }
  return JSON.parse(data);
};

const saveLocalOrders = (orders: Order[]) => {
  localStorage.setItem(ORDERS_LOCAL_KEY, JSON.stringify(orders));
};

export const orderService = {
  getOrders: async (): Promise<Order[]> => {
    if (isFirebaseConfigured) {
      try {
        const q = query(collection(db, 'orders'), orderBy('date', 'desc'));
        const querySnapshot = await getDocs(q);
        const fbOrders: Order[] = [];
        querySnapshot.forEach((docSnap) => {
          fbOrders.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        if (fbOrders.length > 0) {
          saveLocalOrders(fbOrders);
          return fbOrders;
        }
      } catch (error) {
        console.error('Firestore getOrders failed, using local cache:', error);
      }
    }
    return getLocalOrders();
  },

  createOrder: async (
    buyer: User, 
    cartItems: { product: Product; quantity: number }[], 
    deliveryAddress: string
  ): Promise<Order> => {
    const orderId = `ord-${Math.floor(Math.random() * 900) + 100}`;
    const totalInvoice = cartItems.reduce((sum, item) => sum + (item.product.price * item.quantity), 0) * 1.082;
    
    const newOrder: Order = {
      id: orderId,
      buyerId: buyer.id,
      buyerName: buyer.name,
      items: cartItems.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        sellerId: item.product.sellerId
      })),
      total: totalInvoice,
      date: new Date().toISOString().split('T')[0],
      status: 'Processing', // Note: UI uses "Processing", prompt mentions "Placed" as initial, we can make "Processing" map to Placed in timeline
      deliveryAddress,
      estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      trackingNumber: `TRK-${Math.floor(Math.random() * 9000000) + 1000000}-X`,
      timeline: [
        { 
          status: 'Placed', 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          description: 'Corporate purchase order placed successfully. Routing to vendors for allocation.' 
        }
      ]
    };

    // 1. Update Inventory for each product (Deduct Stock)
    for (const item of cartItems) {
      await inventoryService.updateStock(item.product.id, -item.quantity);
    }

    if (isFirebaseConfigured) {
      try {
        // Save to orders collection
        await setDoc(doc(db, 'orders', orderId), newOrder);
        
        // Also save detailed records in orderItems collection as requested
        for (const item of newOrder.items) {
          const itemId = `${orderId}_${item.productId}`;
          await setDoc(doc(db, 'orderItems', itemId), {
            id: itemId,
            orderId,
            productId: item.productId,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            sellerId: item.sellerId,
            buyerId: buyer.id,
            date: newOrder.date
          });
        }
      } catch (error) {
        console.error('Firestore save order failed:', error);
      }
    }

    // Save locally
    const local = getLocalOrders();
    local.unshift(newOrder);
    saveLocalOrders(local);

    // Notifications
    await notificationService.createNotification(`📦 New Order Placed: Order #${orderId} has been created for $${totalInvoice.toFixed(2)}.`);
    
    // Audit Log
    await auditService.createLog(buyer, 'Buyer/Cart', `Committed Order ID ${orderId} total ${totalInvoice.toFixed(2)} USD`, 'Success');

    return newOrder;
  },

  updateOrderStatus: async (
    orderId: string, 
    status: Order['status'] | 'Placed' | 'Accepted' | 'Packed' | 'Dispatched' | 'Picked Up' | 'In Transit' | 'Delivered' | 'Cancelled', 
    currentUser: User,
    timelineNote?: string,
    extraFields: Partial<Order> = {}
  ): Promise<void> => {
    // Standard mapping: map custom status to UI statuses ('Processing' | 'Warehoused' | 'In Transit' | 'Delivered') if needed,
    // but the UI only uses these 4. Let's make sure we update the status but support full custom timeline statuses.
    let uiStatus: Order['status'] = 'Processing';
    if (status === 'Accepted' || status === 'Packed') {
      uiStatus = 'Warehoused';
    } else if (status === 'Dispatched' || status === 'Picked Up' || status === 'In Transit') {
      uiStatus = 'In Transit';
    } else if (status === 'Delivered') {
      uiStatus = 'Delivered';
    } else if (status === 'Cancelled') {
      uiStatus = 'Processing'; // or handle Cancelled state
    } else {
      uiStatus = status as Order['status'];
    }

    const newTimelineEntry: OrderTimeline = {
      status,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      description: timelineNote || `Order status updated to ${status} by ${currentUser.name}.`
    };

    if (isFirebaseConfigured) {
      try {
        const orderRef = doc(db, 'orders', orderId);
        const orderSnap = await doc(db, 'orders', orderId);
        const orderDoc = await getDoc(orderRef);
        if (orderDoc.exists()) {
          const currentOrder = orderDoc.data() as Order;
          const updatedTimeline = [...(currentOrder.timeline || []), newTimelineEntry];
          const updateObj = {
            ...extraFields,
            status: uiStatus,
            timeline: updatedTimeline
          };
          await updateDoc(orderRef, updateObj);
        }
      } catch (error) {
        console.error('Firestore updateOrderStatus failed:', error);
      }
    }

    // Local state updating
    const local = getLocalOrders();
    const idx = local.findIndex(o => o.id === orderId);
    if (idx !== -1) {
      const updatedTimeline = [...(local[idx].timeline || []), newTimelineEntry];
      local[idx] = {
        ...local[idx],
        ...extraFields,
        status: uiStatus,
        timeline: updatedTimeline
      };
      saveLocalOrders(local);
    }

    // Trigger specific notifications
    if (status === 'Accepted') {
      await notificationService.createNotification(`✅ Order Accepted: Order #${orderId} has been approved by vendor.`);
    } else if (status === 'Delivered') {
      await notificationService.createNotification(`🎉 Delivery Completed: Order #${orderId} was delivered successfully.`);
    } else if (status === 'Cancelled') {
      // Revert product stocks if order cancelled
      const order = local.find(o => o.id === orderId);
      if (order) {
        for (const item of order.items) {
          await inventoryService.updateStock(item.productId, item.quantity);
        }
      }
      await notificationService.createNotification(`❌ Order Cancelled: Order #${orderId} has been cancelled.`);
    }

    // Audit Log
    await auditService.createLog(currentUser, 'System/Orders', `Updated order #${orderId} status to ${status}`, 'Success');
  },

  subscribeToOrders: (onUpdate: (orders: Order[]) => void) => {
    if (isFirebaseConfigured) {
      const q = query(collection(db, 'orders'), orderBy('date', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const fbOrders: Order[] = [];
        snapshot.forEach((docSnap) => {
          fbOrders.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        if (fbOrders.length > 0) {
          saveLocalOrders(fbOrders);
          onUpdate(fbOrders);
        }
      }, (error) => {
        console.error('onSnapshot orders error:', error);
        onUpdate(getLocalOrders());
      });
    } else {
      onUpdate(getLocalOrders());
      return () => {};
    }
  }
};
