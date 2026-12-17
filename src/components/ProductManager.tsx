import React, { useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { useProductStore } from '../utils/useProductStore';
import { X, Plus, Trash2, Edit2, Save, Package, Search, Check } from 'lucide-react';
import type { Product } from '../types';

interface ProductManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (product: Product) => void;
  user?: User | null;
}

export const ProductManager: React.FC<ProductManagerProps> = ({
  isOpen,
  onClose,
  onSelect,
  user,
}) => {
  const { products, addProduct, updateProduct, deleteProduct } = useProductStore(user);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    description: '',
    hsnCode: '',
    rate: 0,
    unit: 'PCS',
    taxRate: 18,
  });

  const handleClose = () => {
    setFormData({ description: '', hsnCode: '', rate: 0, unit: 'PCS', taxRate: 18 });
    setIsAdding(false);
    setEditingId(null);
    setConfirmDeleteId(null);
    setSearch('');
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

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.description.toLowerCase().includes(q) ||
        p.hsnCode.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q)
    );
  }, [products, search]);

  if (!isOpen) return null;

  const resetForm = () => {
    setFormData({ description: '', hsnCode: '', rate: 0, unit: 'PCS', taxRate: 18 });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = {
      ...formData,
      description: formData.description.trim(),
      hsnCode: formData.hsnCode.trim(),
      rate: Math.max(0, formData.rate),
    };
    if (!cleaned.description) return;
    if (editingId) {
      await updateProduct(editingId, cleaned);
    } else {
      await addProduct(cleaned);
    }
    resetForm();
  };

  const handleEdit = (product: Product) => {
    setFormData({
      description: product.description,
      hsnCode: product.hsnCode,
      rate: product.rate,
      unit: product.unit,
      taxRate: product.taxRate,
    });
    setEditingId(product.id);
    setIsAdding(true);
  };

  const handleSelect = (product: Product) => {
    if (onSelect) {
      onSelect(product);
      handleClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Product Catalog"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 print:hidden"
    >
      <div
        className="absolute inset-0 bg-[#16132b]/35 backdrop-blur-xs"
        onClick={handleClose}
      />

      <div className="relative bg-white border border-[#e5e0f4] w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden z-10">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ece8f7] flex justify-between items-center bg-white">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6d28d9] text-white flex items-center justify-center shrink-0">
              <Package size={18} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#16132b] leading-tight">
                {isAdding
                  ? editingId
                    ? 'Edit Product'
                    : 'Add New Product'
                  : 'Product Catalog'}
              </h2>
              <p className="text-xs text-[#766f94]">
                {products.length} item{products.length !== 1 ? 's' : ''} saved for quick billing
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="p-2 rounded-lg border border-[#e5e0f4] bg-white text-[#4c4668] hover:bg-[#f5f3ff] hover:text-[#5b21b6] cursor-pointer transition-colors"
            aria-label="Close product catalog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 sm:p-5 bg-[#f6f5fb]">
          {!isAdding ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                {products.length > 0 && (
                  <div className="relative flex-1">
                    <Search
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#766f94] pointer-events-none"
                    />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search product name or HSN..."
                      className="input-field !pl-9"
                    />
                  </div>
                )}

                <button
                  onClick={() => setIsAdding(true)}
                  className="btn-primary shrink-0"
                >
                  <Plus size={16} />
                  Add New Product
                </button>
              </div>

              <div className="space-y-2.5">
                {products.length === 0 ? (
                  <div className="bg-white border border-dashed border-[#d0c6ee] rounded-xl py-12 px-6 text-center">
                    <div className="w-12 h-12 rounded-2xl bg-[#f5f3ff] text-[#6d28d9] flex items-center justify-center mx-auto mb-3">
                      <Package size={22} />
                    </div>
                    <p className="text-sm font-semibold text-[#16132b]">No products saved yet</p>
                    <p className="text-xs text-[#766f94] mt-1">
                      Save frequently billed products with HSN, rate, and GST% to auto-fill invoices.
                    </p>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  <div className="text-center py-8 text-sm text-[#766f94]">
                    No products match &ldquo;{search}&rdquo;.
                  </div>
                ) : (
                  filteredProducts.map((product) => {
                    const isConfirming = confirmDeleteId === product.id;
                    return (
                      <div
                        key={product.id}
                        className="bg-white hover:border-[#c4b5fd] p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#e5e0f4] transition-all shadow-2xs"
                      >
                        <div
                          className={`flex-1 min-w-0 ${onSelect ? 'cursor-pointer' : ''}`}
                          onClick={() => onSelect && handleSelect(product)}
                        >
                          <div className="font-semibold text-[14px] text-[#16132b] truncate">
                            {product.description}
                          </div>
                          <div className="text-xs text-[#766f94] flex flex-wrap gap-x-3 gap-y-1 mt-1">
                            <span>
                              HSN: <strong className="text-[#4c4668]">{product.hsnCode || '—'}</strong>
                            </span>
                            <span>
                              Rate:{' '}
                              <strong className="text-[#5b21b6]">
                                ₹{product.rate.toLocaleString('en-IN')}
                              </strong>{' '}
                              / {product.unit}
                            </span>
                            <span>
                              GST: <strong className="text-[#4c4668]">{product.taxRate}%</strong>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          {onSelect && (
                            <button
                              onClick={() => handleSelect(product)}
                              className="btn-soft !py-1.5 !px-3 !text-xs"
                            >
                              <Check size={13} />
                              Add to Bill
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(product);
                            }}
                            className="btn-secondary !p-2"
                            aria-label="Edit product"
                          >
                            <Edit2 size={14} />
                          </button>

                          {isConfirming ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteProduct(product.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="btn-danger !py-1.5 !px-2.5 !text-xs"
                              >
                                Delete
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setConfirmDeleteId(null);
                                }}
                                className="btn-secondary !py-1.5 !px-2 !text-xs"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setConfirmDeleteId(product.id);
                              }}
                              className="btn-danger !p-2"
                              aria-label="Delete product"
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
          ) : (
            <form onSubmit={handleSubmit} className="bg-white border border-[#e5e0f4] rounded-xl p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="field-label">Product Description *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., WPC Louvers Panel 8ft"
                    className="input-field"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="field-label">HSN Code</label>
                  <input
                    type="text"
                    placeholder="e.g., 3925"
                    className="input-field"
                    value={formData.hsnCode}
                    onChange={(e) => setFormData({ ...formData, hsnCode: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">Unit Rate (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    className="input-field"
                    value={formData.rate}
                    onChange={(e) =>
                      setFormData({ ...formData, rate: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>

                <div>
                  <label className="field-label">Unit</label>
                  <select
                    className="input-field"
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  >
                    <option value="PCS">PCS</option>
                    <option value="SET">SET</option>
                    <option value="ROLL">ROLL</option>
                    <option value="KG">KG</option>
                    <option value="NOS">NOS</option>
                    <option value="BOX">BOX</option>
                    <option value="MTR">MTR</option>
                    <option value="PKT">PKT</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">GST Rate (%)</label>
                  <select
                    className="input-field"
                    value={formData.taxRate}
                    onChange={(e) =>
                      setFormData({ ...formData, taxRate: parseFloat(e.target.value) })
                    }
                  >
                    <option value="0">0%</option>
                    <option value="5">5%</option>
                    <option value="12">12%</option>
                    <option value="18">18%</option>
                    <option value="28">28%</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#ece8f7]">
                <button type="button" onClick={resetForm} className="btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={15} />
                  {editingId ? 'Update Product' : 'Save Product'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
