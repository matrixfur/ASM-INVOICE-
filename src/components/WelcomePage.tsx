import React from 'react';
import {
  FolderOpen,
  Plus,
  Building2,
  Check,
  ArrowRight,
  Package,
  FileText,
  ReceiptText,
  ShieldCheck,
} from 'lucide-react';
import { type BusinessProfile, type BusinessProfileInfo } from '../utils/businessProfiles';
import type { SavedInvoice } from '../utils/useInvoiceStore';
import type { InvoiceData } from '../types';

interface WelcomePageProps {
  onCreateLocal: () => void;
  onCreateIGST: () => void;
  onViewHistory: () => void;
  onOpenCatalog: () => void;
  onSelectBusiness: (profile: BusinessProfile) => void;
  onLoadInvoice: (data: InvoiceData) => void;
  activeProfile: BusinessProfile;
  profiles: Record<BusinessProfile, BusinessProfileInfo>;
  savedInvoices: SavedInvoice[];
  productsCount: number;
}

export const WelcomePage: React.FC<WelcomePageProps> = ({
  onCreateLocal,
  onCreateIGST,
  onViewHistory,
  onOpenCatalog,
  onSelectBusiness,
  onLoadInvoice,
  activeProfile,
  profiles,
  savedInvoices,
  productsCount,
}) => {
  const activeBiz = profiles[activeProfile];
  const recentInvoices = savedInvoices.slice(0, 3);

  return (
    <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-10 pb-24 lg:pb-10">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Executive Hero Card */}
        <section className="card p-5 sm:p-7 relative overflow-hidden animate-fade-in-down">
          <div
            className="absolute -top-24 -right-24 w-64 h-64 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(124, 58, 237, 0.12) 0%, transparent 70%)',
            }}
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative shrink-0 self-start sm:self-center">
              <img
                src="/app-logo.jpg"
                alt={activeBiz.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#ddd6fe] shadow-md"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#f5f3ff] border border-[#e5e0f4] text-[#6d28d9] text-[11px] font-semibold mb-2">
                <ShieldCheck size={13} />
                <span>Active Billing Entity</span>
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16132b]">
                {activeBiz.name}
              </h1>
              <p className="text-[13.5px] text-[#4c4668] mt-0.5">{activeBiz.subtitle}</p>

              <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-[#4c4668]">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#f5f3ff] border border-[#e5e0f4]">
                  <strong className="font-semibold text-[#766f94]">GSTIN:</strong>
                  <span className="font-mono font-semibold text-[#5b21b6]">{activeBiz.gstin}</span>
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#faf9fe] border border-[#ece8f7]">
                  {activeBiz.location}, Coimbatore
                </span>
                {activeBiz.phone && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#faf9fe] border border-[#ece8f7]">
                    Ph: {activeBiz.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Business Switcher */}
          <div className="mt-6 pt-5 border-t border-[#ece8f7]">
            <div className="section-label mb-2.5">Switch Business Profile</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(['interiors', 'traders'] as BusinessProfile[]).map((key) => {
                const biz = profiles[key];
                const isActive = activeProfile === key;
                return (
                  <button
                    key={key}
                    onClick={() => onSelectBusiness(key)}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#f5f3ff] border-[#a78bfa] shadow-xs'
                        : 'bg-[#faf9fe] border-[#e5e0f4] hover:bg-white hover:border-[#c4b5fd]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                        isActive ? 'bg-[#6d28d9] text-white' : 'bg-white border border-[#e5e0f4] text-[#7c3aed]'
                      }`}
                    >
                      <Building2 size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[13.5px] font-bold text-[#16132b] truncate">
                        {biz.name}
                      </div>
                      <div className="text-[11.5px] text-[#766f94]">
                        {biz.location}
                      </div>
                      <div className="text-[10.5px] font-mono text-[#6d28d9] mt-0.5">
                        {biz.gstin}
                      </div>
                    </div>
                    {isActive && (
                      <span className="w-6 h-6 rounded-full bg-[#6d28d9] text-white flex items-center justify-center shrink-0">
                        <Check size={13} strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Primary Invoice Creation Cards */}
        <section className="animate-fade-in-up">
          <div className="section-label mb-3 px-0.5">Create New GST Invoice</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Local Invoice */}
            <button
              onClick={onCreateLocal}
              className="card card-hover p-5 text-left relative overflow-hidden cursor-pointer group"
            >
              <div className="h-1 absolute top-0 inset-x-0 bg-gradient-to-r from-[#6d28d9] to-[#8b5cf6]" />
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#f5f3ff] border border-[#ddd6fe] text-[#6d28d9] flex items-center justify-center shrink-0 group-hover:bg-[#6d28d9] group-hover:text-white transition-colors">
                  <Plus size={20} />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#f5f3ff] text-[#6d28d9] text-[11px] font-bold tracking-wide">
                  CGST + SGST
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#16132b] mt-4">
                Local Invoice
              </h2>
              <p className="text-[13px] text-[#4c4668] mt-1 leading-relaxed">
                Intra-state Tamil Nadu billing with automatic 50/50 CGST &amp; SGST split.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6d28d9] group-hover:gap-2.5 transition-all">
                <span>Create Local Bill</span>
                <ArrowRight size={15} />
              </div>
            </button>

            {/* IGST Invoice */}
            <button
              onClick={onCreateIGST}
              className="card card-hover p-5 text-left relative overflow-hidden cursor-pointer group"
            >
              <div className="h-1 absolute top-0 inset-x-0 bg-gradient-to-r from-[#4c1d95] to-[#7c3aed]" />
              <div className="flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#f5f3ff] border border-[#ddd6fe] text-[#6d28d9] flex items-center justify-center shrink-0 group-hover:bg-[#6d28d9] group-hover:text-white transition-colors">
                  <ReceiptText size={20} />
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#ede9fe] text-[#5b21b6] text-[11px] font-bold tracking-wide">
                  IGST
                </span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#16132b] mt-4">
                IGST Invoice
              </h2>
              <p className="text-[13px] text-[#4c4668] mt-1 leading-relaxed">
                Inter-state supply billing with consolidated IGST breakdown and clean A4 print.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6d28d9] group-hover:gap-2.5 transition-all">
                <span>Create IGST Bill</span>
                <ArrowRight size={15} />
              </div>
            </button>
          </div>
        </section>

        {/* Quick Workspace Shortcuts */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in-up delay-100">
          <button
            onClick={onViewHistory}
            className="card card-hover p-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#f5f3ff] border border-[#e5e0f4] text-[#6d28d9] flex items-center justify-center shrink-0">
                <FolderOpen size={18} />
              </div>
              <div>
                <div className="text-[13.5px] font-bold text-[#16132b]">Saved Bills</div>
                <div className="text-xs text-[#766f94]">
                  {savedInvoices.length} saved invoice{savedInvoices.length !== 1 ? 's' : ''}
                </div>
              </div>
            </div>
            <ArrowRight size={16} className="text-[#766f94]" />
          </button>

          <button
            onClick={onOpenCatalog}
            className="card card-hover p-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#f5f3ff] border border-[#e5e0f4] text-[#6d28d9] flex items-center justify-center shrink-0">
                <Package size={18} />
              </div>
              <div>
                <div className="text-[13.5px] font-bold text-[#16132b]">Product Catalog</div>
                <div className="text-xs text-[#766f94]">
                  {productsCount} saved item{productsCount !== 1 ? 's' : ''} for quick fill
                </div>
              </div>
            </div>
            <ArrowRight size={16} className="text-[#766f94]" />
          </button>
        </section>

        {/* Recent Invoices */}
        {recentInvoices.length > 0 && (
          <section className="card p-5 animate-fade-in-up delay-200">
            <div className="flex items-center justify-between mb-3.5">
              <div className="section-label">Recent Saved Bills</div>
              <button
                onClick={onViewHistory}
                className="text-xs font-semibold text-[#6d28d9] hover:text-[#5b21b6] bg-transparent border-0 cursor-pointer"
              >
                View all
              </button>
            </div>
            <div className="divide-y divide-[#f1edf9]">
              {recentInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-[#f5f3ff] text-[#6d28d9] flex items-center justify-center shrink-0">
                      <FileText size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-[#16132b] truncate">
                        {inv.name}
                      </div>
                      <div className="text-[11.5px] text-[#766f94]">
                        {inv.data.details.invoiceNo ? `Bill #${inv.data.details.invoiceNo} · ` : ''}
                        {inv.date}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[13.5px] font-bold text-[#5b21b6] tabular-nums">
                      ₹{inv.amount.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => onLoadInvoice(inv.data)}
                      className="btn-soft !py-1.5 !px-3 !text-xs"
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
