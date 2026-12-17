import React from 'react';
import type { InvoiceData } from '../types';
import {
    calculateItemAmount,
    calculateSubTotal,
    calculateTotalTax,
    calculateTotalAmount,
} from '../utils/calculations';
import { numberToWords } from '../utils/numberToWords';

interface InvoicePreviewProps {
    data: InvoiceData;
    label?: string;
    taxType?: 'local' | 'igst';
}

interface TaxSlabRow {
    taxRate: number;
    taxableValue: number;
    taxAmount: number;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({
    data,
    label = '(ORIGINAL)',
    taxType = 'local',
}) => {
    const subTotal = calculateSubTotal(data.items);
    const totalTax = calculateTotalTax(data.items);
    const totalAmount = calculateTotalAmount(data.items);
    const roundOff = Math.round(totalAmount) - totalAmount;
    const finalAmount = Math.round(totalAmount);

    const isLocal = taxType === 'local';
    const totalQty = data.items.reduce(
        (sum, item) => sum + item.qty,
        0
    );

    const taxSlabs: TaxSlabRow[] = React.useMemo(() => {
        if (data.items.length === 0) {
            return [{ taxRate: 18, taxableValue: 0, taxAmount: 0 }];
        }
        const map = new Map<number, TaxSlabRow>();
        for (const item of data.items) {
            const amount = calculateItemAmount(item);
            const rate = Number.isFinite(item.taxRate) ? item.taxRate : 0;
            const tax = amount * (rate / 100);
            const existing = map.get(rate);
            if (existing) {
                existing.taxableValue += amount;
                existing.taxAmount += tax;
            } else {
                map.set(rate, {
                    taxRate: rate,
                    taxableValue: amount,
                    taxAmount: tax,
                });
            }
        }
        return Array.from(map.values()).sort((a, b) => a.taxRate - b.taxRate);
    }, [data.items]);

    return (
        <div className="invoice-a4">
            <div className="invoice-a4-inner">
                <div className="invoice-watermark" aria-hidden="true">
                    <img src="/logo.png" alt="" />
                </div>

                <div className="invoice-row invoice-top">
                    <div className="invoice-gstin">
                        GSTIN: {data.sender.gstin}
                    </div>
                    <div className="invoice-top-right">
                        <div className="invoice-copy-label">{label}</div>
                        {data.sender.phone ? (
                            <div className="invoice-phone">
                                {data.sender.phone}
                            </div>
                        ) : null}
                    </div>
                </div>

                <div className="invoice-title-block">
                    <h1 className="invoice-company">
                        {data.sender.name}
                    </h1>
                    <div className="invoice-address">
                        {data.sender.address}
                    </div>
                    {data.sender.subTitle ? (
                        <div className="invoice-subtitle">
                            {data.sender.subTitle}
                        </div>
                    ) : null}
                    <h2 className="invoice-doc-title">INVOICE</h2>
                </div>

                <div className="invoice-row invoice-meta">
                    <div className="invoice-meta-left">
                        Bill No: {data.details.invoiceNo}
                    </div>
                    <div className="invoice-meta-right">
                        Date: {data.details.date}
                        {data.details.time ? ` (${data.details.time})` : ''}
                    </div>
                </div>

                <div className="invoice-row invoice-parties">
                    <div className="invoice-to">
                        <div className="invoice-to-name">
                            To. {data.receiver.name}
                        </div>
                        <div className="invoice-to-address">
                            {data.receiver.address}
                        </div>
                        <div className="invoice-to-gstin">
                            GSTIN : {data.receiver.gstin}
                        </div>
                    </div>

                    <div className="invoice-dispatch">
                        <div>
                            <span>P.O. NO &amp; Date</span>
                            <b>
                                : {data.details.poNumber || ''}
                                {data.details.poDate
                                    ? ` (${data.details.poDate})`
                                    : ''}
                            </b>
                        </div>
                        <div>
                            <span>Despatched Through</span>
                            <b>
                                : {data.details.despatchedThrough || ''}
                            </b>
                        </div>
                        <div>
                            <span>L.R.No &amp; Date</span>
                            <b>
                                : {data.details.lrNumber || ''}
                                {data.details.lrDate
                                    ? ` (${data.details.lrDate})`
                                    : ''}
                            </b>
                        </div>
                        <div>
                            <span>D.C.No &amp; Dt</span>
                            <b>
                                : {data.details.dcNumber || ''}
                                {data.details.dcDate
                                    ? ` (${data.details.dcDate})`
                                    : ''}
                            </b>
                        </div>
                        {data.details.freight ? (
                            <div>
                                <span>Freight</span>
                                <b>: {data.details.freight}</b>
                            </div>
                        ) : null}
                    </div>
                </div>

                <div className="invoice-table">
                    <div className="invoice-table-head">
                        <div className="c-sno">S.No</div>
                        <div className="c-desc">Description</div>
                        <div className="c-hsn">HSN<br />Code</div>
                        <div className="c-qty">Qty</div>
                        <div className="c-rate">Rate</div>
                        <div className="c-amt">Amount</div>
                        <div className="c-tax">Tax<br />%</div>
                        <div className="c-total">Total<br />Amount</div>
                    </div>

                    {data.items.map((item, index) => {
                        const amount = calculateItemAmount(item);
                        const taxAmt = amount * (item.taxRate / 100);
                        const total = amount + taxAmt;

                        return (
                            <div
                                key={item.id}
                                className="invoice-table-row"
                            >
                                <div className="c-sno">{index + 1}</div>
                                <div className="c-desc desc-text">
                                    {item.description}
                                </div>
                                <div className="c-hsn">{item.hsnCode}</div>
                                <div className="c-qty qty-text">
                                    {item.qty} {item.unit}
                                </div>
                                <div className="c-rate">
                                    {item.rate.toFixed(2)}
                                </div>
                                <div className="c-amt">
                                    {amount.toFixed(2)}
                                </div>
                                <div className="c-tax">{item.taxRate}</div>
                                <div className="c-total">
                                    {total.toFixed(2)}
                                </div>
                            </div>
                        );
                    })}

                    <div className="invoice-table-fill">
                        <div className="c-sno" />
                        <div className="c-desc" />
                        <div className="c-hsn" />
                        <div className="c-qty" />
                        <div className="c-rate" />
                        <div className="c-amt" />
                        <div className="c-tax" />
                        <div className="c-total" />
                    </div>
                </div>

                <div className="invoice-footer">
                    <div className="invoice-total-row">
                        <div className="invoice-total-label">Total</div>
                        <div className="c-qty">
                            {totalQty.toFixed(3)}
                        </div>
                        <div className="c-rate" />
                        <div className="c-amt">
                            {subTotal.toFixed(2)}
                        </div>
                        <div className="c-tax" />
                        <div className="c-total">
                            {totalAmount.toFixed(2)}
                        </div>
                    </div>

                    <div className="invoice-tax">
                        <div className="invoice-tax-head">
                            <div className="t-val">Taxable Value</div>

                            {isLocal ? (
                                <>
                                    <div className="t-pct">CGST%</div>
                                    <div className="t-amt">AMT</div>
                                    <div className="t-pct">SGST%</div>
                                    <div className="t-amt">AMT</div>
                                </>
                            ) : (
                                <>
                                    <div className="t-pct-wide">IGST%</div>
                                    <div className="t-amt-wide">Amount</div>
                                </>
                            )}

                            <div className="t-pct">NET%</div>
                            <div className="t-amt">AMT</div>
                        </div>

                        {taxSlabs.map((slab) => {
                            const halfRate = slab.taxRate / 2;
                            const halfTax = slab.taxAmount / 2;
                            return (
                                <div key={slab.taxRate} className="invoice-tax-row">
                                    <div className="t-val">
                                        {slab.taxableValue.toFixed(2)}
                                    </div>

                                    {isLocal ? (
                                        <>
                                            <div className="t-pct">{halfRate.toFixed(2)}</div>
                                            <div className="t-amt">
                                                {halfTax.toFixed(2)}
                                            </div>
                                            <div className="t-pct">{halfRate.toFixed(2)}</div>
                                            <div className="t-amt">
                                                {halfTax.toFixed(2)}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="t-pct-wide">{slab.taxRate.toFixed(2)}</div>
                                            <div className="t-amt-wide">
                                                {slab.taxAmount.toFixed(2)}
                                            </div>
                                        </>
                                    )}

                                    <div className="t-pct">{slab.taxRate.toFixed(2)}</div>
                                    <div className="t-amt">
                                        {slab.taxAmount.toFixed(2)}
                                    </div>
                                </div>
                            );
                        })}

                        {taxSlabs.length > 1 && (
                            <div className="invoice-tax-row" style={{ fontWeight: 700, borderTop: '1px solid #000' }}>
                                <div className="t-val">{subTotal.toFixed(2)}</div>
                                {isLocal ? (
                                    <>
                                        <div className="t-pct">-</div>
                                        <div className="t-amt">{(totalTax / 2).toFixed(2)}</div>
                                        <div className="t-pct">-</div>
                                        <div className="t-amt">{(totalTax / 2).toFixed(2)}</div>
                                    </>
                                ) : (
                                    <>
                                        <div className="t-pct-wide">-</div>
                                        <div className="t-amt-wide">{totalTax.toFixed(2)}</div>
                                    </>
                                )}
                                <div className="t-pct">Total</div>
                                <div className="t-amt">{totalTax.toFixed(2)}</div>
                            </div>
                        )}
                    </div>

                    <div className="invoice-words-net">
                        <div className="invoice-words">
                            <div className="eoe">E. &amp; O.E.</div>
                            <div className="words">
                                Rupees {numberToWords(finalAmount)} Only
                            </div>
                        </div>

                        <div className="invoice-net">
                            <div className="round-off">
                                <span>Rounded Off :</span>
                                <span>{roundOff.toFixed(2)}</span>
                            </div>
                            <div className="net-amount">
                                <span>Net Amount :</span>
                                <span>{finalAmount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="invoice-sign">
                        <div className="invoice-sign-block">
                            <div className="for-name">
                                For {data.sender.name}
                            </div>
                            <div className="sign-line">
                                Authorised Signatory
                            </div>
                        </div>
                    </div>
                </div>

                {/* Vehicle number at the bottom of the invoice */}
                {data.details.vehicleNumber ? (
                    <div className="invoice-vehicle invoice-vehicle-bottom">
                        Vehicle No : {data.details.vehicleNumber}
                    </div>
                ) : null}
            </div>
        </div>
    );
};
