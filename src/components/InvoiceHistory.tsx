import React, { useEffect, useMemo, useState } from 'react';
import type { SavedInvoice } from '../utils/useInvoiceStore';
import { X, FileText, Trash2, RotateCcw, Search } from 'lucide-react';
import type { InvoiceData } from '../types';

interface InvoiceHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (data: InvoiceData) => void;
  savedInvoices: SavedInvoice[];
  onDelete: (id: string) => void;
}

export const InvoiceHistory: React.FC<InvoiceHistoryProps> = ({
  isOpen,
  onClose,
  onLoad,
  savedInvoices,
  onDelete,
}) => {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleClose = () => {
    setQuery('');
    setConfirmDeleteId(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return savedInvoices;
    return savedInvoices.filter(
      (inv) =>
        inv.name.toLowerCase().includes(q) ||
        inv.date.toLowerCase().includes(q) ||
        (inv.data.details.invoiceNo || '').toLowerCase().includes(q) ||
        (inv.data.sender.name || '').toLowerCase().includes(q)
    );
  }, [savedInvoices, query]);

  if (!isOpen) return null;

  const handleLoad = (invoice: SavedInvoice) => {
    onLoad(invoice.data);
    handleClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Bills"
      className="fixed inset-0 z-50 flex items-center justify-end print:hidden"
    >
      <div
        className="absolute inset-0 bg-[#16132b]/35 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-md h-full flex flex-col bg-white border-l border-[#e5e0f4] shadow-2xl z-10">
        {/* Header */}
        <div className="p-5 border-b border-[#ece8f7] bg-white">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#6d28d9] text-white flex items-center justify-center shrink-0">
                <FileText size={17} />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#16132b] leading-tight">
                  Saved Bills
                </h2>
                <p className="text-xs text-[#766f94]">
                  {savedInvoices.length} saved invoice{savedInvoices.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="p-2 rounded-lg border border-[#e5e0f4] bg-white text-[#4c4668] hover:bg-[#f5f3ff] hover:text-[#5b21b6] cursor-pointer transition-colors"
              aria-label="Close saved bills"
            >
              <X size={18} />
            </button>
          </div>

          {savedInvoices.length > 0 && (
            <div className="relative mt-4">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#766f94] pointer-events-none"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customer, bill no, or date..."
                className="input-field !pl-9"
              />
            </div>
          )}
        </div>

        {/* List */}
        <div className="flex-1 overflow-auto p-4 space-y-3 bg-[#f6f5fb]">
          {savedInvoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center px-6">
              <div className="w-14 h-14 rounded-2xl bg-[#ede9fe] text-[#6d28d9] flex items-center justify-center mb-3">
                <FileText size={26} />
              </div>
              <p className="text-sm font-semibold text-[#16132b]">No saved bills yet</p>
              <p className="text-xs text-[#766f94] mt-1">
                Create an invoice and click Save Bill to store a copy locally.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-sm text-[#766f94]">
              No bills match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((invoice) => {
              const isConfirming = confirmDeleteId === invoice.id;
              return (
                <div
                  key={invoice.id}
                  className="bg-white border border-[#e5e0f4] hover:border-[#c4b5fd] rounded-xl p-4 transition-all shadow-2xs"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#16132b] truncate">
                        {invoice.name}
                      </div>
                      <div className="text-[11.5px] text-[#766f94] mt-0.5 flex flex-wrap gap-x-2">
                        {invoice.data.details.invoiceNo && (
                          <span className="font-semibold text-[#5b21b6]">
                            #{invoice.data.details.invoiceNo}
                          </span>
                        )}
                        <span>{invoice.data.sender.name}</span>
                      </div>
                      <div className="text-[11px] text-[#9b95b3] mt-1">
                        Saved {new Date(invoice.savedAt).toLocaleString()}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-bold text-[#5b21b6] tabular-nums">
                        ₹{invoice.amount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] text-[#766f94] mt-0.5">{invoice.date}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3.5 pt-3 border-t border-[#f1edf9]">
                    <button
                      onClick={() => handleLoad(invoice)}
                      className="btn-soft flex-1 !py-2"
                    >
                      <RotateCcw size={13} />
                      Load into Editor
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            onDelete(invoice.id);
                            setConfirmDeleteId(null);
                          }}
                          className="btn-danger !py-2 !px-2.5 !text-xs"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="btn-secondary !py-2 !px-2.5 !text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(invoice.id)}
                        className="btn-danger !py-2 !px-2.5"
                        aria-label="Delete invoice"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
