import { useState, useEffect } from 'react';
import type { InvoiceData } from '../types';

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

export const useInvoiceStore = () => {
  const [savedInvoices, setSavedInvoices] = useState<SavedInvoice[]>(() => readStoredInvoices());

  useEffect(() => {
    const sync = () => setSavedInvoices(readStoredInvoices());
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const saveToStorage = (invoices: SavedInvoice[]) => {
    setSavedInvoices(invoices);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
    window.dispatchEvent(new Event(SYNC_EVENT));
  };

  const saveInvoice = (data: InvoiceData, taxType: 'local' | 'igst' = 'local') => {
    const totalAmount = data.items.reduce((sum, item) => {
      const amount = item.qty * item.rate;
      const tax = amount * (item.taxRate / 100);
      return sum + amount + tax;
    }, 0);

    const newInvoice: SavedInvoice = {
      id: crypto.randomUUID(),
      name: data.receiver.name || 'Unknown',
      date: data.details.date || new Date().toISOString().split('T')[0],
      amount: Math.round(totalAmount),
      savedAt: Date.now(),
      data: { ...data, taxType },
    };

    const updated = [newInvoice, ...savedInvoices];
    saveToStorage(updated);
  };

  const deleteInvoice = (id: string) => {
    const updated = savedInvoices.filter((inv) => inv.id !== id);
    saveToStorage(updated);
  };

  return {
    savedInvoices,
    saveInvoice,
    deleteInvoice,
  };
};
