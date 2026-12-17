import { useEffect, useState } from 'react';
import type { InvoiceData, InvoiceParty } from './types';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoicePreview } from './components/InvoicePreview';
import { A4Frame } from './components/A4Frame';
import { InvoiceHistory } from './components/InvoiceHistory';
import { WelcomePage } from './components/WelcomePage';
import { ProductManager } from './components/ProductManager';
import { AuthModal } from './components/AuthModal';
import {
  Printer,
  FolderOpen,
  FileText,
  Save,
  Home,
  Building2,
  Check,
  Menu,
  X,
  Eye,
  PenLine,
  Package,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Cloud,
} from 'lucide-react';
import { useInvoiceStore } from './utils/useInvoiceStore';
import { useProductStore } from './utils/useProductStore';
import { useSupabaseAuth } from './utils/useSupabaseAuth';
import { useBusinessProfilesStore } from './utils/useBusinessProfilesStore';
import { calculateTotalAmount } from './utils/calculations';
import {
  BUSINESS_PROFILES,
  type BusinessProfile,
  type BusinessProfileInfo,
} from './utils/businessProfiles';
import { isSupabaseConfigured } from './lib/supabase';

const makeInitialData = (
  profile: BusinessProfile,
  profiles: Record<BusinessProfile, BusinessProfileInfo> = BUSINESS_PROFILES
): InvoiceData => {
  const { name, address, gstin, phone } = profiles[profile];
  return {
    sender: { name, address, gstin, phone },
    receiver: { name: '', address: '', gstin: 'URP' },
    details: {
      invoiceNo: '',
      date: new Date().toISOString().split('T')[0],
      time: '',
      paymentTerms: 'Credit',
      signatory: 'Authorised Signatory',
      poNumber: '',
      poDate: '',
      despatchedThrough: '',
      lrNumber: '',
      lrDate: '',
      freight: '',
      dcNumber: '',
      dcDate: '',
      vehicleNumber: '',
    },
    items: [],
  };
};

interface ToastState {
  type: 'success' | 'error';
  title: string;
  items?: string[];
}

interface SidebarContentProps {
  activeProfile: BusinessProfile;
  profiles: Record<BusinessProfile, BusinessProfileInfo>;
  currentView: 'welcome' | 'create';
  taxType: 'local' | 'igst';
  savedCount: number;
  productsCount: number;
  userEmail: string | null;
  onGoHome: () => void;
  onSelectBusiness: (profile: BusinessProfile) => void;
  onCreateLocal: () => void;
  onCreateIGST: () => void;
  onOpenHistory: () => void;
  onOpenCatalog: () => void;
  onOpenAuth: () => void;
  onCloseMobile: () => void;
}

const SidebarContent = ({
  activeProfile,
  profiles,
  currentView,
  taxType,
  savedCount,
  productsCount,
  userEmail,
  onGoHome,
  onSelectBusiness,
  onCreateLocal,
  onCreateIGST,
  onOpenHistory,
  onOpenCatalog,
  onOpenAuth,
  onCloseMobile,
}: SidebarContentProps) => {
  const currentBiz = profiles[activeProfile];

  return (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[#ece8f7]">
        <button
          onClick={onGoHome}
          className="flex items-center gap-3 text-left bg-transparent border-0 p-0 cursor-pointer"
        >
          <img
            src="/app-logo.jpg"
            alt="ASM Invoice"
            className="w-9 h-9 rounded-xl object-cover border border-[#ddd6fe] shadow-xs"
          />
          <div>
            <div className="font-display font-extrabold text-[15px] tracking-tight text-purple-grad leading-tight">
              ASM INVOICE
            </div>
            <div className="text-[11px] font-medium text-[#766f94]">GST Billing Suite</div>
          </div>
        </button>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg border border-[#e5e0f4] text-[#6d28d9] hover:bg-[#f5f3ff] cursor-pointer"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Business Switcher */}
      <div className="px-4 py-4">
        <div className="section-label px-1 mb-2.5">Business Profile</div>
        <div className="space-y-2">
          {(['interiors', 'traders'] as BusinessProfile[]).map((key) => {
            const biz = profiles[key];
            const isActive = activeProfile === key;
            return (
              <button
                key={key}
                onClick={() => onSelectBusiness(key)}
                className={`w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#f5f3ff] border-[#c4b5fd] shadow-xs'
                    : 'bg-white border-[#ece8f7] hover:border-[#ddd6fe] hover:bg-[#faf9fe]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    isActive ? 'bg-[#6d28d9] text-white' : 'bg-[#f3effe] text-[#7c3aed]'
                  }`}
                >
                  <Building2 size={15} />
                </div>
                <div className="flex-1 min-w-0">
                  <div
                    className={`text-[12.5px] font-semibold truncate ${
                      isActive ? 'text-[#4c1d95]' : 'text-[#16132b]'
                    }`}
                  >
                    {biz.name}
                  </div>
                  <div className="text-[11px] text-[#766f94] truncate">{biz.location}</div>
                </div>
                {isActive && (
                  <span className="w-5 h-5 rounded-full bg-[#6d28d9] text-white flex items-center justify-center shrink-0">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <hr className="divider mx-4" />

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        <button
          onClick={onGoHome}
          className={`nav-item ${currentView === 'welcome' ? 'active' : ''}`}
        >
          <Home size={16} />
          <span>Dashboard</span>
        </button>

        <div className="section-label px-3 pt-4 pb-1.5">Create Bill</div>
        <button
          onClick={onCreateLocal}
          className={`nav-item ${
            currentView === 'create' && taxType === 'local' ? 'active' : ''
          }`}
        >
          <FileText size={16} />
          <span className="flex-1">Local Invoice</span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#f3effe] text-[#6d28d9]">
            CGST+SGST
          </span>
        </button>

        <button
          onClick={onCreateIGST}
          className={`nav-item ${
            currentView === 'create' && taxType === 'igst' ? 'active' : ''
          }`}
        >
          <FileText size={16} />
          <span className="flex-1">IGST Invoice</span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#f3effe] text-[#6d28d9]">
            Inter-State
          </span>
        </button>

        <div className="section-label px-3 pt-4 pb-1.5">Records &amp; Catalog</div>
        <button onClick={onOpenHistory} className="nav-item">
          <FolderOpen size={16} />
          <span className="flex-1">Saved Bills</span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#f3effe] text-[#6d28d9]">
            {savedCount}
          </span>
        </button>

        <button onClick={onOpenCatalog} className="nav-item">
          <Package size={16} />
          <span className="flex-1">Product Catalog</span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#f3effe] text-[#6d28d9]">
            {productsCount}
          </span>
        </button>
      </nav>

      {/* Cloud Sync & Active GSTIN Footer */}
      <div className="p-4 border-t border-[#ece8f7] bg-[#faf9fe] space-y-3">
        {isSupabaseConfigured && (
          <button
            onClick={onOpenAuth}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl border text-left cursor-pointer transition-all ${
              userEmail
                ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
                : 'bg-white border-[#ddd6fe] text-[#5b21b6] hover:bg-[#f5f3ff]'
            }`}
          >
            <Cloud size={15} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="text-[11.5px] font-bold leading-tight">
                {userEmail ? 'Supabase Synced' : 'Enable Cloud Sync'}
              </div>
              <div className="text-[10px] opacity-80 truncate">
                {userEmail ?? 'Sign in to sync across devices'}
              </div>
            </div>
          </button>
        )}

        <div>
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-[#766f94]">
            Active GSTIN
          </div>
          <div className="text-[12.5px] font-bold text-[#4c1d95] mt-0.5 font-mono tracking-wide">
            {currentBiz.gstin}
          </div>
          <div className="text-[11px] text-[#766f94] mt-0.5 truncate">{currentBiz.subtitle}</div>
        </div>
      </div>
    </div>
  );
};

function App() {
  const { user, signIn, signUp, signOut } = useSupabaseAuth();
  const { profiles, updateProfile } = useBusinessProfilesStore(user);
  const { savedInvoices, saveInvoice, deleteInvoice } = useInvoiceStore(user);
  const { products } = useProductStore(user);

  const [activeProfile, setActiveProfile] = useState<BusinessProfile>('interiors');
  const [data, setData] = useState<InvoiceData>(() => makeInitialData('interiors', profiles));
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [taxType, setTaxType] = useState<'local' | 'igst'>('local');
  const [currentView, setCurrentView] = useState<'welcome' | 'create'>('welcome');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [toast, setToast] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!toast || toast.type !== 'success') return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleSelectBusiness = (profile: BusinessProfile) => {
    setActiveProfile(profile);
    setData((prev) => {
      const { name, address, gstin, phone } = profiles[profile];
      if (currentView === 'create') {
        return { ...prev, sender: { name, address, gstin, phone } };
      }
      return makeInitialData(profile, profiles);
    });
    setMobileSidebarOpen(false);
  };

  const handleCreateLocal = () => {
    setTaxType('local');
    setCurrentView('create');
    setMobileSidebarOpen(false);
    setMobileTab('form');
    setToast(null);
  };

  const handleCreateIGST = () => {
    setTaxType('igst');
    setCurrentView('create');
    setMobileSidebarOpen(false);
    setMobileTab('form');
    setToast(null);
  };

  const handleGoHome = () => {
    setCurrentView('welcome');
    setMobileSidebarOpen(false);
    setToast(null);
  };

  const handleResetDraft = () => {
    setData(makeInitialData(activeProfile, profiles));
    setToast({ type: 'success', title: 'Started a fresh invoice draft.' });
  };

  const handlePrint = () => {
    const missingFields: string[] = [];
    if (!data.details.invoiceNo.trim()) missingFields.push('Bill No');
    if (!data.details.date) missingFields.push('Date');
    if (!data.details.vehicleNumber?.trim()) missingFields.push('Vehicle No');
    if (!data.receiver.name.trim()) missingFields.push('Customer Name (To)');

    if (missingFields.length > 0) {
      setToast({
        type: 'error',
        title: 'Fill mandatory fields before printing:',
        items: missingFields,
      });
      setMobileTab('form');
      return;
    }

    setToast(null);
    window.print();
  };

  const handleSave = async () => {
    const { error } = await saveInvoice(data, taxType, activeProfile);
    if (error) {
      setToast({ type: 'error', title: `Could not save to Supabase: ${error}` });
      return;
    }
    setToast({
      type: 'success',
      title: user
        ? `Invoice ${data.details.invoiceNo ? `#${data.details.invoiceNo} ` : ''}saved to Supabase.`
        : `Invoice ${
            data.details.invoiceNo ? `#${data.details.invoiceNo} ` : ''
          }saved locally. Sign in via Cloud Sync to sync to Supabase.`,
    });
  };

  const handleSaveSenderDefaults = async (sender: InvoiceParty) => {
    const { error } = await updateProfile(activeProfile, {
      name: sender.name.trim() || profiles[activeProfile].name,
      address: sender.address,
      gstin: sender.gstin.trim(),
      phone: sender.phone?.trim() ?? '',
    });
    if (error) {
      setToast({ type: 'error', title: `Failed to save default profile: ${error}` });
      return;
    }
    setToast({
      type: 'success',
      title: `Saved default contact & profile for ${profiles[activeProfile].name}.`,
    });
  };

  const handleLoadInvoice = (loaded: InvoiceData) => {
    setData(loaded);
    if (loaded.taxType === 'local' || loaded.taxType === 'igst') {
      setTaxType(loaded.taxType);
    }
    const matchesTraders = loaded.sender.gstin === profiles.traders.gstin;
    setActiveProfile(matchesTraders ? 'traders' : 'interiors');
    setCurrentView('create');
    setMobileTab('form');
    setToast({ type: 'success', title: 'Loaded saved invoice into editor.' });
  };

  const netAmount = Math.round(calculateTotalAmount(data.items));
  const currentBiz = profiles[activeProfile];

  const sidebarProps: SidebarContentProps = {
    activeProfile,
    profiles,
    currentView,
    taxType,
    savedCount: savedInvoices.length,
    productsCount: products.length,
    userEmail: user?.email ?? null,
    onGoHome: handleGoHome,
    onSelectBusiness: handleSelectBusiness,
    onCreateLocal: handleCreateLocal,
    onCreateIGST: handleCreateIGST,
    onOpenHistory: () => {
      setIsHistoryOpen(true);
      setMobileSidebarOpen(false);
    },
    onOpenCatalog: () => {
      setIsCatalogOpen(true);
      setMobileSidebarOpen(false);
    },
    onOpenAuth: () => {
      setIsAuthOpen(true);
      setMobileSidebarOpen(false);
    },
    onCloseMobile: () => setMobileSidebarOpen(false),
  };

  return (
    <div className="flex min-h-screen bg-[#f6f5fb] text-[#16132b] print:bg-white print:text-black print:block">
      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden print:hidden">
          <div
            className="absolute inset-0 bg-[#16132b]/35 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative h-full w-72 bg-white border-r border-[#e5e0f4] shadow-2xl z-10">
            <SidebarContent {...sidebarProps} />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="w-64 hidden lg:flex flex-col shrink-0 bg-white border-r border-[#e5e0f4] print:hidden sticky top-0 h-screen">
        <SidebarContent {...sidebarProps} />
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen print:h-auto print:overflow-visible">
        {/* Global Toast / Validation Notification */}
        {toast && (
          <div
            className={`fixed right-4 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-auto print:hidden animate-fade-in-up ${
              currentView === 'welcome' ? 'bottom-20 lg:bottom-5' : 'bottom-5'
            }`}
          >
            <div
              role="status"
              className={`rounded-xl border p-3.5 shadow-xl flex items-start gap-3 ${
                toast.type === 'error'
                  ? 'bg-white border-red-200 text-red-900'
                  : 'bg-white border-[#ddd6fe] text-[#16132b]'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle size={18} className="text-red-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 size={18} className="text-[#059669] shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold leading-snug">{toast.title}</p>
                {toast.items && toast.items.length > 0 && (
                  <ul className="mt-1.5 text-[12px] text-red-700 list-disc list-inside space-y-0.5">
                    {toast.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
              <button
                onClick={() => setToast(null)}
                className="text-[#766f94] hover:text-[#16132b] p-0.5 cursor-pointer bg-transparent border-0"
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {currentView === 'welcome' ? (
          <>
            {/* Mobile Header on Welcome */}
            <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-[#e5e0f4] print:hidden sticky top-0 z-30">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="p-2 rounded-lg border border-[#e5e0f4] bg-[#faf9fe] text-[#6d28d9] cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu size={19} />
              </button>
              <div className="font-display font-extrabold text-[16px] text-purple-grad">
                ASM INVOICE
              </div>
              <button
                onClick={() => (isSupabaseConfigured ? setIsAuthOpen(true) : setIsHistoryOpen(true))}
                className={`p-2 rounded-lg border cursor-pointer ${
                  user
                    ? 'border-[#a7f3d0] bg-[#ecfdf5] text-[#059669]'
                    : 'border-[#e5e0f4] bg-[#faf9fe] text-[#6d28d9]'
                }`}
                aria-label={isSupabaseConfigured ? 'Cloud Sync' : 'Open saved bills'}
              >
                {isSupabaseConfigured ? <Cloud size={18} /> : <FolderOpen size={18} />}
              </button>
            </header>

            <WelcomePage
              onCreateLocal={handleCreateLocal}
              onCreateIGST={handleCreateIGST}
              onViewHistory={() => setIsHistoryOpen(true)}
              onOpenCatalog={() => setIsCatalogOpen(true)}
              onSelectBusiness={handleSelectBusiness}
              onLoadInvoice={handleLoadInvoice}
              activeProfile={activeProfile}
              profiles={profiles}
              savedInvoices={savedInvoices}
              productsCount={products.length}
            />
          </>
        ) : (
          <>
            {/* Workspace Top Bar */}
            <header className="sticky top-0 z-30 shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 lg:px-6 h-14 bg-white/95 backdrop-blur-md border-b border-[#e5e0f4] print:hidden">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  onClick={() => setMobileSidebarOpen(true)}
                  className="lg:hidden p-2 rounded-lg border border-[#e5e0f4] bg-[#faf9fe] text-[#6d28d9] cursor-pointer shrink-0"
                  aria-label="Open menu"
                >
                  <Menu size={18} />
                </button>

                {/* Active Business Pill */}
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#f5f3ff] border border-[#ddd6fe] text-[#5b21b6] text-xs font-semibold shrink-0">
                  <Building2 size={13} />
                  <span className="hidden sm:inline">{currentBiz.name}</span>
                  <span className="sm:hidden">{currentBiz.shortName}</span>
                </div>

                {/* Tax Type Segmented Control */}
                <div className="hidden md:flex items-center p-0.5 rounded-lg bg-[#f3effe] border border-[#e5e0f4]">
                  <button
                    onClick={() => setTaxType('local')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer border-0 ${
                      taxType === 'local'
                        ? 'bg-white text-[#5b21b6] shadow-xs'
                        : 'bg-transparent text-[#766f94] hover:text-[#4c1d95]'
                    }`}
                  >
                    Local (CGST+SGST)
                  </button>
                  <button
                    onClick={() => setTaxType('igst')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer border-0 ${
                      taxType === 'igst'
                        ? 'bg-white text-[#5b21b6] shadow-xs'
                        : 'bg-transparent text-[#766f94] hover:text-[#4c1d95]'
                    }`}
                  >
                    IGST
                  </button>
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#faf9fe] border border-[#e5e0f4] text-xs">
                  <span className="text-[#766f94] font-medium">Net Amount</span>
                  <span className="font-bold text-[#5b21b6] tabular-nums">
                    ₹{netAmount.toLocaleString('en-IN')}
                  </span>
                </div>

                {isSupabaseConfigured && (
                  <button
                    onClick={() => setIsAuthOpen(true)}
                    className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                      user
                        ? 'bg-[#ecfdf5] border-[#a7f3d0] text-[#065f46]'
                        : 'bg-white border-[#e5e0f4] text-[#6d28d9] hover:bg-[#f5f3ff]'
                    }`}
                    title={user ? `Synced as ${user.email}` : 'Sign in to Supabase Cloud Sync'}
                  >
                    <Cloud size={13} />
                    <span className="hidden md:inline">{user ? 'Synced' : 'Cloud Sync'}</span>
                  </button>
                )}

                <button
                  onClick={handleResetDraft}
                  className="btn-secondary !px-2.5 sm:!px-3 !py-1.5 !text-xs"
                  title="Clear draft"
                >
                  <RotateCcw size={14} />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                <button
                  onClick={() => void handleSave()}
                  className="btn-success !px-2.5 sm:!px-3.5 !py-1.5 !text-xs"
                >
                  <Save size={14} />
                  <span className="hidden sm:inline">Save Bill</span>
                  <span className="sm:hidden">Save</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="btn-primary !px-3 sm:!px-4 !py-1.5 !text-xs"
                >
                  <Printer size={14} />
                  <span className="hidden sm:inline">Print / PDF</span>
                  <span className="sm:hidden">Print</span>
                </button>
              </div>
            </header>

            {/* Mobile Form/Preview Tab Switcher + Quick Tax Switch */}
            <div className="lg:hidden flex items-center justify-between px-3 py-2 bg-white border-b border-[#e5e0f4] print:hidden gap-2">
              <div className="flex flex-1 p-0.5 rounded-xl bg-[#f3effe] border border-[#e5e0f4]">
                <button
                  onClick={() => setMobileTab('form')}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border-0 transition-all ${
                    mobileTab === 'form'
                      ? 'bg-white text-[#5b21b6] shadow-xs'
                      : 'bg-transparent text-[#766f94]'
                  }`}
                >
                  <PenLine size={14} />
                  Fill Details
                </button>
                <button
                  onClick={() => setMobileTab('preview')}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border-0 transition-all ${
                    mobileTab === 'preview'
                      ? 'bg-white text-[#5b21b6] shadow-xs'
                      : 'bg-transparent text-[#766f94]'
                  }`}
                >
                  <Eye size={14} />
                  Preview (₹{netAmount.toLocaleString('en-IN')})
                </button>
              </div>

              <button
                onClick={() => setTaxType((t) => (t === 'local' ? 'igst' : 'local'))}
                className="px-2.5 py-1.5 rounded-lg bg-[#f5f3ff] border border-[#ddd6fe] text-[11px] font-bold text-[#5b21b6] shrink-0 cursor-pointer"
                title="Switch GST mode"
              >
                {taxType === 'local' ? 'LOCAL' : 'IGST'}
              </button>
            </div>

            {/* Editor & A4 Live Preview Area */}
            <div className="flex-1 overflow-auto print:p-0 print:overflow-visible print:h-auto">
              {/* Desktop Split View */}
              <div className="hidden lg:grid lg:grid-cols-12 gap-5 p-5 max-w-[1680px] mx-auto print:hidden">
                <div className="lg:col-span-6 xl:col-span-6 pb-8">
                  <InvoiceForm
                    data={data}
                    onChange={setData}
                    taxType={taxType}
                    user={user}
                    onSaveSenderDefaults={handleSaveSenderDefaults}
                  />
                </div>

                <div className="lg:col-span-6 xl:col-span-6">
                  <div className="sticky top-[76px]">
                    <div className="flex items-center justify-between mb-2.5 px-1">
                      <span className="section-label">Live A4 Invoice Preview</span>
                      <span className="text-[11px] font-medium text-[#766f94]">
                        210 × 297 mm · Original Copy
                      </span>
                    </div>
                    <div className="bg-white text-black rounded-md border border-[#e5e0f4] shadow-[0_12px_40px_-12px_rgba(109,40,217,0.18)] overflow-hidden">
                      <A4Frame>
                        <InvoicePreview data={data} label="(ORIGINAL)" taxType={taxType} />
                      </A4Frame>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Tabbed View */}
              <div className="lg:hidden p-3 pb-8 print:hidden">
                {mobileTab === 'form' ? (
                  <>
                    <InvoiceForm
                      data={data}
                      onChange={setData}
                      taxType={taxType}
                      user={user}
                      onSaveSenderDefaults={handleSaveSenderDefaults}
                    />
                    <button
                      onClick={() => setMobileTab('preview')}
                      className="w-full mt-4 btn-primary !py-3.5 !text-sm !rounded-xl"
                    >
                      <Eye size={17} />
                      Preview Invoice · ₹{netAmount.toLocaleString('en-IN')}
                    </button>
                  </>
                ) : (
                  <div>
                    <div className="bg-white text-black rounded-md border border-[#e5e0f4] shadow-md overflow-hidden">
                      <A4Frame>
                        <InvoicePreview data={data} label="(ORIGINAL)" taxType={taxType} />
                      </A4Frame>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 mt-3">
                      <button
                        onClick={() => setMobileTab('form')}
                        className="btn-secondary !py-3 !rounded-xl"
                      >
                        <PenLine size={15} />
                        Back to Edit
                      </button>
                      <button onClick={handlePrint} className="btn-primary !py-3 !rounded-xl">
                        <Printer size={15} />
                        Print / PDF
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Print Sheets — Original + Copy */}
              <div className="hidden print:block">
                <InvoicePreview data={data} label="(ORIGINAL)" taxType={taxType} />
                <InvoicePreview data={data} label="(COPY)" taxType={taxType} />
              </div>
            </div>
          </>
        )}
      </main>

      {/* Mobile Bottom Nav on Dashboard */}
      {currentView === 'welcome' && (
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e5e0f4] print:hidden">
          <div className="grid grid-cols-5">
            {[
              { icon: Home, label: 'Home', action: handleGoHome },
              { icon: FileText, label: 'Local', action: handleCreateLocal },
              { icon: FileText, label: 'IGST', action: handleCreateIGST },
              { icon: FolderOpen, label: 'Bills', action: () => setIsHistoryOpen(true) },
              { icon: Package, label: 'Catalog', action: () => setIsCatalogOpen(true) },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={idx}
                  onClick={item.action}
                  className="flex flex-col items-center justify-center gap-1 py-2.5 text-[10.5px] font-semibold text-[#5b21b6] hover:bg-[#f5f3ff] bg-transparent border-0 cursor-pointer"
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Drawers & Modals */}
      <InvoiceHistory
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onLoad={handleLoadInvoice}
        savedInvoices={savedInvoices}
        onDelete={async (id) => {
          const { error } = await deleteInvoice(id);
          if (error) {
            setToast({ type: 'error', title: `Could not delete bill: ${error}` });
          }
        }}
      />

      <ProductManager
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        user={user}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onSignIn={signIn}
        onSignUp={signUp}
        onSignOut={signOut}
      />
    </div>
  );
}

export default App;
