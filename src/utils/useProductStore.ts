import { useState, useEffect } from 'react';
import type { Product } from '../types';

const STORAGE_KEY = 'invoice_app_products';
const SYNC_EVENT = 'asm-products-updated';

const readStoredProducts = (): Product[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to parse products', error);
    return [];
  }
};

export const useProductStore = () => {
  const [products, setProducts] = useState<Product[]>(() => readStoredProducts());

  useEffect(() => {
    const sync = () => setProducts(readStoredProducts());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const saveProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProducts));
    window.dispatchEvent(new Event(SYNC_EVENT));
  };

  const addProduct = (product: Omit<Product, 'id'>) => {
    const newProduct = { ...product, id: crypto.randomUUID() };
    saveProducts([...products, newProduct]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    const newProducts = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveProducts(newProducts);
  };

  const deleteProduct = (id: string) => {
    const newProducts = products.filter((p) => p.id !== id);
    saveProducts(newProducts);
  };

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
  };
};
