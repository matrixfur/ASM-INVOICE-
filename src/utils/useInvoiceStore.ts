import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { InvoiceData } from '../types';
import { supabase } from '../lib/supabase';
import type { Json } from '../lib/database.types';
import { BUSINESS_PROFILES } from './businessProfiles';

const STORAGE_KEY = 'invoice_app_saved_bills';
const SYNC_EVENT = 'asm-invoices-updated';

export interface SavedInvoice {
  id: string;
  name: string;
  date: string;
  amount: number;
  savedAt: number;
  data: InvoiceData;
}

const readStoredInvoices = (): SavedInvoice[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to parse saved invoices', error);
    return [];
  }
};

const isUuid = (val: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(val);

export const useInvoiceStore = (user?: User | null) => {
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>(() => readStoredInvoices());

  const saveToLocal = useCallback((invoices: SavedInvoice[]) => {
    setSavedInvoices(invoices);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  useEffect(() => {
    if (!user || !supabase) return;
    const client = supabase;
    let cancelled = false;

    const loadInvoices = async () => {
      const { data, error } = await client
        .from('invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (cancelled || error) {
        if (error) console.error('Failed to fetch invoices from Supabase:', error.message);
        return;
      }

      if (data.length === 0) {
        const local = readStoredInvoices();
        if (local.length > 0) {
          const rows = local.map((inv) => {
            const payload = inv.data;
            const profileKey =
              payload.sender?.gstin === BUSINESS_PROFILES.traders.gstin ? 'traders' : 'interiors';
            return {
              ...(isUuid(inv.id) ? { id: inv.id } : {}),
              user_id: user.id,
              business_profile: profileKey,
              tax_type: payload.taxType ?? 'local',
              invoice_no: payload.details?.invoiceNo ?? '',
              invoice_date: inv.date || new Date().toISOString().split('T')[0],
              customer_name: inv.name || 'Unknown',
              customer_gstin: payload.receiver?.gstin ?? '',
              net_amount: inv.amount,
              payload: payload as unknown as NonNullable<Json>,
            };
          });
          const { data: inserted } = await client.from('invoices').insert(rows).select('*');
          if (!cancelled && inserted) {
            const mapped: SavedInvoice[] = inserted.map((row) => ({
              id: row.id,
              name: row.customer_name,
              date: row.invoice_date,
              amount: Number(row.net_amount),
              savedAt: new Date(row.created_at).getTime(),
              data: row.payload as unknown as InvoiceData,
            }));
            saveToLocal(mapped);
            return;
          }
        }
      }

      if (!cancelled) {
        const mapped: SavedInvoice[] = data.map((row) => ({
          id: row.id,
          name: row.customer_name,
          date: row.invoice_date,
          amount: Number(row.net_amount),
          savedAt: new Date(row.created_at).getTime(),
          data: row.payload as unknown as InvoiceData,
        }));
        saveToLocal(mapped);
      }
    };

    void loadInvoices();
    return () => {
      cancelled = true;
    };
  }, [user, saveToLocal]);

  useEffect(() => {
    const sync = () => setSavedInvoices(readStoredInvoices());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const saveInvoice = async (
    data: InvoiceData,
    taxType: 'local' | 'igst' = 'local',
    activeProfile?: 'interiors' | 'traders'
  ): Promise<{ error: string | null }> => {
    const totalAmount = data.items.reduce((sum, item) => {
      const amount = item.qty * item.rate;
      const tax = amount * (item.taxRate / 100);
      return sum + amount + tax;
    }, 0);

    const rounded = Math.round(totalAmount);
    const payload: InvoiceData = { ...data, taxType };
    const dateValue = data.details.date || new Date().toISOString().split('T')[0];
    const customerName = data.receiver.name || 'Unknown';

    if (supabase && user) {
      const businessProfile =
        activeProfile ??
        (data.sender.gstin === BUSINESS_PROFILES.traders.gstin ? 'traders' : 'interiors');

      const { data: inserted, error } = await supabase
        .from('invoices')
        .insert({
          user_id: user.id,
          business_profile: businessProfile,
          tax_type: taxType,
          invoice_no: data.details.invoiceNo || '',
          invoice_date: dateValue,
          customer_name: customerName,
          customer_gstin: data.receiver.gstin || '',
          net_amount: rounded,
          payload: payload as unknown as NonNullable<Json>,
        })
        .select('*')
        .single();

      if (error || !inserted) {
        return { error: error?.message ?? 'Failed to save invoice to Supabase.' };
      }

      const newInvoice: SavedInvoice = {
        id: inserted.id,
        name: inserted.customer_name,
        date: inserted.invoice_date,
        amount: Number(inserted.net_amount),
        savedAt: new Date(inserted.created_at).getTime(),
        data: inserted.payload as unknown as InvoiceData,
      };
      saveToLocal([newInvoice, ...savedInvoices]);
      return { error: null };
    }

    const newInvoice: SavedInvoice = {
      id: crypto.randomUUID(),
      name: customerName,
      date: dateValue,
      amount: rounded,
      savedAt: Date.now(),
      data: payload,
    };

    saveToLocal([newInvoice, ...savedInvoices]);
    return { error: null };
  };

  const deleteInvoice = async (id: string): Promise<{ error: string | null }> => {
    if (supabase && user) {
      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        return { error: error.message };
      }
    }

    const updated = savedInvoices.filter((inv) => inv.id !== id);
    saveToLocal(updated);
    return { error: null };
  };

  return {
    savedInvoices,
    saveInvoice,
    deleteInvoice,
  };
};
