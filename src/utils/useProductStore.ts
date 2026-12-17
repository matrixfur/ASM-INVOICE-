import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { Product } from '../types';
import { supabase } from '../lib/supabase';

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

const isUuid = (val: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);

export const useProductStore = (user?: User | null) => {
  const [products, setProducts] = useState<Product[]>(() => readStoredProducts());

  const saveProductsLocal = useCallback((newProducts: Product[]) => {
    setProducts(newProducts);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newProducts));
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  useEffect(() => {
    if (!user || !supabase) return;
    const client = supabase;
    let cancelled = false;

    const loadProducts = async () => {
      const { data, error } = await client
        .from('products')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (cancelled || error) {
        if (error) console.error('Failed to fetch products from Supabase:', error.message);
        return;
      }

      if (data.length === 0) {
        const local = readStoredProducts();
        if (local.length > 0) {
          const rows = local.map((p) => ({
            ...(isUuid(p.id) ? { id: p.id } : {}),
            user_id: user.id,
            description: p.description,
            hsn_code: p.hsnCode,
            rate: p.rate,
            unit: p.unit,
            tax_rate: p.taxRate,
          }));
          const { data: inserted } = await client.from('products').insert(rows).select('*');
          if (!cancelled && inserted) {
            saveProductsLocal(
              inserted.map((row) => ({
                id: row.id,
                description: row.description,
                hsnCode: row.hsn_code,
                rate: Number(row.rate),
                unit: row.unit,
                taxRate: Number(row.tax_rate),
              }))
            );
            return;
          }
        }
      }

      if (!cancelled) {
        saveProductsLocal(
          data.map((row) => ({
            id: row.id,
            description: row.description,
            hsnCode: row.hsn_code,
            rate: Number(row.rate),
            unit: row.unit,
            taxRate: Number(row.tax_rate),
          }))
        );
      }
    };

    void loadProducts();
    return () => {
      cancelled = true;
    };
  }, [user, saveProductsLocal]);

  useEffect(() => {
    const sync = () => setProducts(readStoredProducts());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const addProduct = async (product: Omit<Product, 'id'>): Promise<{ error: string | null }> => {
    if (supabase && user) {
      const { data: inserted, error } = await supabase
        .from('products')
        .insert({
          user_id: user.id,
          description: product.description,
          hsn_code: product.hsnCode,
          rate: product.rate,
          unit: product.unit,
          tax_rate: product.taxRate,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { error: error?.message ?? 'Failed to add product to Supabase.' };
      }

      saveProductsLocal([
        ...products,
        {
          id: inserted.id,
          description: inserted.description,
          hsnCode: inserted.hsn_code,
          rate: Number(inserted.rate),
          unit: inserted.unit,
          taxRate: Number(inserted.tax_rate),
        },
      ]);
      return { error: null };
    }

    const newProduct = { ...product, id: crypto.randomUUID() };
    saveProductsLocal([...products, newProduct]);
    return { error: null };
  };

  const updateProduct = async (
    id: string,
    updates: Partial<Product>
  ): Promise<{ error: string | null }> => {
    if (supabase && user) {
      const { error } = await supabase
        .from('products')
        .update({
          ...(updates.description !== undefined ? { description: updates.description } : {}),
          ...(updates.hsnCode !== undefined ? { hsn_code: updates.hsnCode } : {}),
          ...(updates.rate !== undefined ? { rate: updates.rate } : {}),
          ...(updates.unit !== undefined ? { unit: updates.unit } : {}),
          ...(updates.taxRate !== undefined ? { tax_rate: updates.taxRate } : {}),
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        return { error: error.message };
      }
    }

    const newProducts = products.map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveProductsLocal(newProducts);
    return { error: null };
  };

  const deleteProduct = async (id: string): Promise<{ error: string | null }> => {
    if (supabase && user) {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        return { error: error.message };
      }
    }

    const newProducts = products.filter((p) => p.id !== id);
    saveProductsLocal(newProducts);
    return { error: null };
  };

  return {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
  };
};
