import React, { useState } from 'react';
import type { InvoiceData, InvoiceItem, InvoiceParty, InvoiceDetails, Product } from '../types';
import {
  Plus,
  Trash2,
  Package,
  Building2,
  User,
  FileSpreadsheet,
  Truck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ProductManager } from './ProductManager';
import { useProductStore } from '../utils/useProductStore';
import {
  calculateItemAmount,
  calculateSubTotal,
  calculateTotalTax,
  calculateTotalAmount,
} from '../utils/calculations';

interface InvoiceFormProps {
  data: InvoiceData;
  onChange: (data: InvoiceData) => void;
  taxType: 'local' | 'igst';
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({ data, onChange, taxType }) => {
  const [isProductManagerOpen, setIsProductManagerOpen] = useState(false);
  const [showSenderEditor, setShowSenderEditor] = useState(false);
  const { products } = useProductStore();

  const handleSenderChange = (field: keyof InvoiceParty | string, value: string) => {
    onChange({ ...data, sender: { ...data.sender, [field]: value } });
  };

  const handleReceiverChange = (field: keyof InvoiceParty, value: string) => {
    onChange({ ...data, receiver: { ...data.receiver, [field]: value } });
  };

  const handleDetailChange = (field: keyof InvoiceDetails, value: string) => {
    onChange({ ...data, details: { ...data.details, [field]: value } });
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], [field]: value };
    onChange({ ...data, items: newItems });
  };

  const handleProductSelect = (index: number, productName: string) => {
    const product = products.find((p) => p.description === productName);
    const newItems = [...data.items];
    newItems[index] = { ...newItems[index], description: productName };

    if (product) {
      newItems[index] = {
        ...newItems[index],
        hsnCode: product.hsnCode,
        rate: product.rate,
        unit: product.unit,
        taxRate: product.taxRate,
      };
    }
    onChange({ ...data, items: newItems });
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: '',
      hsnCode: '',
      qty: 1,
      unit: 'PCS',
      rate: 0,
      taxRate: 18,
    };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const removeItem = (index: number) => {
    const newItems = data.items.filter((_, i) => i !== index);
    onChange({ ...data, items: newItems });
  };

  const handleProductSelectFromManager = (product: Product) => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: product.description,
      hsnCode: product.hsnCode,
      qty: 1,
      unit: product.unit,
      rate: product.rate,
      taxRate: product.taxRate,
    };
    onChange({ ...data, items: [...data.items, newItem] });
  };

  const subTotal = calculateSubTotal(data.items);
  const totalTax = calculateTotalTax(data.items);
  const grandTotal = calculateTotalAmount(data.items);
  const roundedTotal = Math.round(grandTotal);
  const roundOff = roundedTotal - grandTotal;

  return (
    <div className="space-y-4">
      <ProductManager
        isOpen={isProductManagerOpen}
        onClose={() => setIsProductManagerOpen(false)}
        onSelect={handleProductSelectFromManager}
      />

      {/* 1. Party Details */}
      <section className="card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ece8f7]">
          <div className="flex items-center gap-2">
            <User size={16} className="text-[#6d28d9]" />
            <h3 className="section-label">Customer &amp; Supplier Details</h3>
          </div>
          <button
            type="button"
            onClick={() => setShowSenderEditor((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#6d28d9] hover:text-[#5b21b6] bg-[#f5f3ff] px-2.5 py-1 rounded-lg border border-[#e5e0f4] cursor-pointer"
          >
            <Building2 size={12} />
            <span>{showSenderEditor ? 'Hide Supplier' : 'Edit Supplier'}</span>
            {showSenderEditor ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>
        </div>

        {/* Supplier Summary or Editable Panel */}
        {!showSenderEditor ? (
          <div className="card-subtle px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#766f94]">
                Billed From
              </div>
              <div className="text-[13px] font-bold text-[#16132b] truncate">
                {data.sender.name}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-[#766f94]">GSTIN</div>
              <div className="text-xs font-mono font-semibold text-[#5b21b6]">
                {data.sender.gstin}
              </div>
            </div>
          </div>
        ) : (
          <div className="card-subtle p-3.5 space-y-3">
            <div className="section-label">From (Supplier)</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="field-label">Supplier Name</label>
                <input
                  className="input-field"
                  placeholder="Business Name"
                  value={data.sender.name}
                  onChange={(e) => handleSenderChange('name', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Supplier GSTIN</label>
                <input
                  className="input-field font-mono"
                  placeholder="GSTIN"
                  value={data.sender.gstin}
                  onChange={(e) => handleSenderChange('gstin', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Address</label>
                <textarea
                  className="input-field h-20 resize-none"
                  placeholder="Address"
                  value={data.sender.address}
                  onChange={(e) => handleSenderChange('address', e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Phone Numbers</label>
                <input
                  className="input-field"
                  placeholder="Phone"
                  value={data.sender.phone || ''}
                  onChange={(e) => handleSenderChange('phone', e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Receiver (To Customer) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="field-label">
              Customer Name <span className="text-red-500">*</span>
            </label>
            <input
              className="input-field"
              placeholder="Enter customer / company name"
              value={data.receiver.name}
              onChange={(e) => handleReceiverChange('name', e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Customer GSTIN</label>
            <input
              className="input-field font-mono uppercase"
              placeholder="e.g., 33AAAAA0000A1Z5"
              value={data.receiver.gstin}
              onChange={(e) => handleReceiverChange('gstin', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="field-label">Customer Address</label>
            <textarea
              className="input-field h-20 resize-none"
              placeholder="Street, city, state, PIN code"
              value={data.receiver.address}
              onChange={(e) => handleReceiverChange('address', e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* 2. Invoice & Dispatch Details */}
      <section className="card p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-[#ece8f7]">
          <FileSpreadsheet size={16} className="text-[#6d28d9]" />
          <h3 className="section-label">Bill &amp; Dispatch Details</h3>
        </div>

        {/* Core Bill Metadata */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="field-label">
              Bill No <span className="text-red-500">*</span>
            </label>
            <input
              className="input-field font-semibold"
              placeholder="e.g., 001"
              value={data.details.invoiceNo}
              onChange={(e) => handleDetailChange('invoiceNo', e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className="input-field"
              value={data.details.date}
              onChange={(e) => handleDetailChange('date', e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">
              Vehicle No <span className="text-red-500">*</span>
            </label>
            <input
              className="input-field uppercase"
              placeholder="TN 00 AA 0000"
              value={data.details.vehicleNumber || ''}
              onChange={(e) => handleDetailChange('vehicleNumber', e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Time</label>
            <input
              type="time"
              className="input-field"
              value={data.details.time || ''}
              onChange={(e) => handleDetailChange('time', e.target.value)}
            />
          </div>
        </div>

        {/* Dispatch / Order Reference Grid */}
        <div className="pt-3 border-t border-[#f1edf9]">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#766f94] mb-3">
            <Truck size={13} className="text-[#7c3aed]" />
            <span>Transport &amp; Order References (Optional)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="field-label">P.O. Number</label>
              <input
                className="input-field"
                placeholder="PO-001"
                value={data.details.poNumber || ''}
                onChange={(e) => handleDetailChange('poNumber', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">P.O. Date</label>
              <input
                type="date"
                className="input-field"
                value={data.details.poDate || ''}
                onChange={(e) => handleDetailChange('poDate', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Despatched Through</label>
              <input
                className="input-field"
                placeholder="Carrier / Tempo"
                value={data.details.despatchedThrough || ''}
                onChange={(e) => handleDetailChange('despatchedThrough', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">Freight</label>
              <input
                className="input-field"
                placeholder="Paid / To Pay"
                value={data.details.freight || ''}
                onChange={(e) => handleDetailChange('freight', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">L.R. Number</label>
              <input
                className="input-field"
                placeholder="LR-001"
                value={data.details.lrNumber || ''}
                onChange={(e) => handleDetailChange('lrNumber', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">L.R. Date</label>
              <input
                type="date"
                className="input-field"
                value={data.details.lrDate || ''}
                onChange={(e) => handleDetailChange('lrDate', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">D.C. Number</label>
              <input
                className="input-field"
                placeholder="DC-001"
                value={data.details.dcNumber || ''}
                onChange={(e) => handleDetailChange('dcNumber', e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">D.C. Date</label>
              <input
                type="date"
                className="input-field"
                value={data.details.dcDate || ''}
                onChange={(e) => handleDetailChange('dcDate', e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Line Items & Summary */}
      <section className="card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ece8f7]">
          <div className="flex items-center gap-2">
            <Package size={16} className="text-[#6d28d9]" />
            <h3 className="section-label">Line Items</h3>
            <span className="px-2 py-0.5 rounded-full bg-[#f5f3ff] text-[#6d28d9] text-[11px] font-bold">
              {data.items.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsProductManagerOpen(true)}
              className="btn-soft !py-1.5 !px-3 !text-xs"
            >
              <Package size={13} />
              Pick from Catalog
            </button>
            <button
              type="button"
              onClick={addItem}
              className="btn-primary !py-1.5 !px-3 !text-xs"
            >
              <Plus size={14} />
              Add Item
            </button>
          </div>
        </div>

        {data.items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#d0c6ee] bg-[#faf9fe] py-8 px-4 text-center">
            <p className="text-sm font-semibold text-[#16132b]">No line items added yet</p>
            <p className="text-xs text-[#766f94] mt-1">
              Add items manually or select saved products from your catalog.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
              <button type="button" onClick={addItem} className="btn-primary !text-xs">
                <Plus size={14} />
                Add First Item
              </button>
              <button
                type="button"
                onClick={() => setIsProductManagerOpen(true)}
                className="btn-secondary !text-xs"
              >
                <Package size={14} />
                Browse Catalog
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden md:block overflow-x-auto rounded-xl border border-[#e5e0f4]">
              <table className="w-full text-sm text-left border-collapse">
                <thead className="bg-[#f5f3ff] text-[11px] font-bold uppercase tracking-wider text-[#5b21b6] border-b border-[#e5e0f4]">
                  <tr>
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-2 w-24">HSN</th>
                    <th className="py-2.5 px-2 w-20 text-right">Qty</th>
                    <th className="py-2.5 px-2 w-20">Unit</th>
                    <th className="py-2.5 px-2 w-24 text-right">Rate</th>
                    <th className="py-2.5 px-2 w-20 text-center">Tax%</th>
                    <th className="py-2.5 px-3 w-28 text-right">Total</th>
                    <th className="py-2.5 px-2 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f1edf9]">
                  {data.items.map((item, index) => {
                    const amount = calculateItemAmount(item);
                    const lineTotal = amount + amount * (item.taxRate / 100);
                    return (
                      <tr key={item.id} className="hover:bg-[#faf9fe]/70 transition-colors">
                        <td className="p-1.5">
                          <input
                            list={`products-list-${index}`}
                            className="input-cell"
                            value={item.description}
                            onChange={(e) => handleProductSelect(index, e.target.value)}
                            placeholder="Type or select item..."
                          />
                          <datalist id={`products-list-${index}`}>
                            {products.map((p) => (
                              <option key={p.id} value={p.description} />
                            ))}
                          </datalist>
                        </td>
                        <td className="p-1.5">
                          <input
                            className="input-cell text-center"
                            placeholder="HSN"
                            value={item.hsnCode}
                            onChange={(e) => handleItemChange(index, 'hsnCode', e.target.value)}
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            className="input-cell text-right tabular-nums"
                            value={item.qty}
                            onChange={(e) =>
                              handleItemChange(index, 'qty', parseFloat(e.target.value) || 0)
                            }
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            className="input-cell text-center uppercase"
                            placeholder="PCS"
                            value={item.unit}
                            onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            className="input-cell text-right tabular-nums"
                            value={item.rate}
                            onChange={(e) =>
                              handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)
                            }
                          />
                        </td>
                        <td className="p-1.5">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            className="input-cell text-center tabular-nums"
                            value={item.taxRate}
                            onChange={(e) =>
                              handleItemChange(index, 'taxRate', parseFloat(e.target.value) || 0)
                            }
                          />
                        </td>
                        <td className="px-3 py-2 text-right font-semibold text-[#16132b] tabular-nums text-[13px]">
                          ₹{lineTotal.toFixed(2)}
                        </td>
                        <td className="p-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 cursor-pointer bg-transparent border-0 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Item Cards */}
            <div className="md:hidden space-y-3">
              {data.items.map((item, index) => {
                const amount = calculateItemAmount(item);
                const lineTotal = amount + amount * (item.taxRate / 100);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#e5e0f4] bg-[#faf9fe] p-3.5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#6d28d9]">
                        Item #{index + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#5b21b6] tabular-nums">
                          ₹{lineTotal.toFixed(2)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-1 rounded-md text-red-600 hover:bg-red-50 bg-transparent border-0 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="field-label">Description</label>
                      <input
                        list={`products-list-mob-${index}`}
                        className="input-field"
                        placeholder="Type or select item..."
                        value={item.description}
                        onChange={(e) => handleProductSelect(index, e.target.value)}
                      />
                      <datalist id={`products-list-mob-${index}`}>
                        {products.map((p) => (
                          <option key={p.id} value={p.description} />
                        ))}
                      </datalist>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="field-label">Qty</label>
                        <input
                          type="number"
                          step="any"
                          min="0"
                          className="input-field text-right"
                          value={item.qty}
                          onChange={(e) =>
                            handleItemChange(index, 'qty', parseFloat(e.target.value) || 0)
                          }
                        />
                      </div>
                      <div>
                        <label className="field-label">Unit</label>
                        <input
                          className="input-field uppercase"
                          placeholder="PCS"
                          value={item.unit}
                          onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="field-label">Rate (₹)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          className="input-field text-right"
                          value={item.rate}
                          onChange={(e) =>
                            handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)
                          }
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="field-label">HSN Code</label>
                        <input
                          className="input-field"
                          placeholder="HSN"
                          value={item.hsnCode}
                          onChange={(e) => handleItemChange(index, 'hsnCode', e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="field-label">GST %</label>
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          className="input-field text-right"
                          value={item.taxRate}
                          onChange={(e) =>
                            handleItemChange(index, 'taxRate', parseFloat(e.target.value) || 0)
                          }
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Live Tax & Total Summary */}
        <div className="rounded-xl bg-[#f5f3ff] border border-[#e5e0f4] p-3.5 sm:p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <div className="text-[#766f94] font-medium">Taxable Value</div>
              <div className="text-sm font-bold text-[#16132b] tabular-nums mt-0.5">
                ₹{subTotal.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[#766f94] font-medium">
                {taxType === 'local' ? 'CGST + SGST' : 'IGST'}
              </div>
              <div className="text-sm font-bold text-[#16132b] tabular-nums mt-0.5">
                ₹{totalTax.toFixed(2)}
              </div>
            </div>
            <div>
              <div className="text-[#766f94] font-medium">Round Off</div>
              <div className="text-sm font-bold text-[#16132b] tabular-nums mt-0.5">
                {roundOff >= 0 ? '+' : ''}
                {roundOff.toFixed(2)}
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-[#6d28d9] font-semibold">Net Payable</div>
              <div className="font-display text-lg font-extrabold text-[#4c1d95] tabular-nums leading-tight mt-0.5">
                ₹{roundedTotal.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
