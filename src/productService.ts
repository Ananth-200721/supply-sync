import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc,
  query,
  where
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import { Product, User } from './types';
import { INITIAL_PRODUCTS } from './data';
import { auditService } from './auditService';

const PRODUCTS_LOCAL_KEY = 'supplysync_local_products';

const getLocalProducts = (): Product[] => {
  const data = localStorage.getItem(PRODUCTS_LOCAL_KEY);
  if (!data) {
    localStorage.setItem(PRODUCTS_LOCAL_KEY, JSON.stringify(INITIAL_PRODUCTS));
    return INITIAL_PRODUCTS;
  }
  return JSON.parse(data);
};

const saveLocalProducts = (products: Product[]) => {
  localStorage.setItem(PRODUCTS_LOCAL_KEY, JSON.stringify(products));
};

export const productService = {
  getProducts: async (): Promise<Product[]> => {
    if (isFirebaseConfigured) {
      try {
        const querySnapshot = await getDocs(collection(db, 'products'));
        const fbProducts: Product[] = [];
        querySnapshot.forEach((docSnap) => {
          fbProducts.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });
        if (fbProducts.length > 0) {
          // Sync to localStorage as warm cache
          saveLocalProducts(fbProducts);
          return fbProducts;
        }
      } catch (error) {
        console.error('Firestore getProducts failed, using local fallback:', error);
      }
    }
    return getLocalProducts();
  },

  createProduct: async (
    productData: Omit<Product, 'id' | 'rating' | 'salesCount'>, 
    currentUser: User
  ): Promise<Product> => {
    const id = `prod-${Date.now()}`;
    const newProduct: Product = {
      ...productData,
      id,
      rating: 4.8,
      salesCount: 0
    };

    if (isFirebaseConfigured) {
      try {
        await setDoc(doc(db, 'products', id), newProduct);
      } catch (error) {
        console.error('Firestore createProduct failed:', error);
      }
    }

    // Always update local cache
    const local = getLocalProducts();
    local.unshift(newProduct);
    saveLocalProducts(local);

    // Audit Log
    await auditService.createLog(
      currentUser, 
      'Seller/Products', 
      `Added Product: ${newProduct.name} (SKU: ${id})`, 
      'Success'
    );

    return newProduct;
  },

  updateProduct: async (
    id: string, 
    updates: Partial<Product>, 
    currentUser: User
  ): Promise<void> => {
    if (isFirebaseConfigured) {
      try {
        await updateDoc(doc(db, 'products', id), updates);
      } catch (error) {
        console.error('Firestore updateProduct failed:', error);
      }
    }

    // Update local cache
    const local = getLocalProducts();
    const index = local.findIndex(p => p.id === id);
    if (index !== -1) {
      local[index] = { ...local[index], ...updates };
      saveLocalProducts(local);
    }

    // Audit Log
    await auditService.createLog(
      currentUser, 
      'Seller/Products', 
      `Updated Product: ${id}`, 
      'Success'
    );
  },

  deleteProduct: async (id: string, currentUser: User): Promise<void> => {
    if (isFirebaseConfigured) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (error) {
        console.error('Firestore deleteProduct failed:', error);
      }
    }

    // Update local cache
    const local = getLocalProducts().filter(p => p.id !== id);
    saveLocalProducts(local);

    // Audit Log
    await auditService.createLog(
      currentUser, 
      'Seller/Products', 
      `Deleted Product SKU: ${id}`, 
      'Success'
    );
  },

  uploadImage: async (file: File): Promise<string> => {
    if (isFirebaseConfigured) {
      try {
        const fileRef = ref(storage, `products/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(fileRef, file);
        return await getDownloadURL(snapshot.ref);
      } catch (error) {
        console.error('Firebase Storage upload failed:', error);
      }
    }
    // Fallback: create dynamic object URL or use a nice industrial placeholder
    return URL.createObjectURL(file);
  }
};
