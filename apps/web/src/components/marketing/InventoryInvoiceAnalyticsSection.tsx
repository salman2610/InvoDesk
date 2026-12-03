'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Package,
  ArrowUpRight,
  Plus,
  Minus,
  CheckCircle2,
  FileCheck,
  TrendingUp,
  AlertCircle,
  Layers
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { SpotlightCard } from './MagneticWrap';

interface RealInventoryProduct {
  id: string;
  sku: string;
  barcode: string;
  name: string;
  category: string;
  brand: string;
  unit: string;
  hsnCode: string;
  gstRate: number;
  sellingPrice: number;
  mrp: number;
  stock: number;
  minStock: number;
  branches: { pune: number; mumbai: number; bengaluru: number };
}

// Actual product catalog mirrored from apps/web/src/app/pos/page.tsx
const INITIAL_INVENTORY: RealInventoryProduct[] = [
  {
    id: 'prod_1',
    sku: 'ELEC-LOG-M220',
    barcode: '8901030456123',
    name: 'Logitech M220 Silent Wireless Mouse',
    category: 'Computer Accessories',
    brand: 'Logitech',
    unit: 'PCS',
    hsnCode: '84716060',
    gstRate: 18,
    sellingPrice: 840,
    mrp: 995,
    stock: 48,
    minStock: 10,
    branches: { pune: 24, mumbai: 14, bengaluru: 10 }
  },
  {
    id: 'prod_2',
    sku: 'ELEC-SAMS-T7',
    barcode: '8901030789456',
    name: 'Samsung T7 Shield 1TB Portable SSD',
    category: 'Storage & Displays',
    brand: 'Samsung',
    unit: 'PCS',
    hsnCode: '84717020',
    gstRate: 18,
    sellingPrice: 8900,
    mrp: 10999,
    stock: 16,
    minStock: 5,
    branches: { pune: 8, mumbai: 5, bengaluru: 3 }
  },
  {
    id: 'prod_3',
    sku: 'FMCG-TATA-TEA',
    barcode: '8901052002345',
    name: 'Tata Tea Gold Premium Blend 500g',
    category: 'Groceries & Dairy',
    brand: 'Tata Consumer',
    unit: 'PACK',
    hsnCode: '09024020',
    gstRate: 5,
    sellingPrice: 285,
    mrp: 310,
    stock: 120,
    minStock: 25,
    branches: { pune: 62, mumbai: 38, bengaluru: 20 }
  },
  {
    id: 'prod_4',
    sku: 'FMCG-AMUL-GHEE',
    barcode: '8901262010041',
    name: 'Amul Pure Cow Ghee Tin 1 Litre',
    category: 'Groceries & Dairy',
    brand: 'Amul',
    unit: 'LTR',
    hsnCode: '04059020',
    gstRate: 12,
    sellingPrice: 635,
    mrp: 680,
    stock: 8,
    minStock: 15,
    branches: { pune: 4, mumbai: 3, bengaluru: 1 }
  },
  {
    id: 'prod_5',
    sku: 'ELEC-DELL-24MON',
    barcode: '8902055678912',
    name: 'Dell 24" IPS FHD Professional Monitor',
    category: 'Storage & Displays',
    brand: 'Dell',
    unit: 'PCS',
    hsnCode: '85285200',
    gstRate: 18,
    sellingPrice: 13999,
    mrp: 16500,
    stock: 14,
    minStock: 4,
    branches: { pune: 7, mumbai: 4, bengaluru: 3 }
  },
  {
    id: 'prod_6',
    sku: 'POS-ROLL-THERMAL',
    barcode: '8903344112233',
    name: 'Thermal Billing Paper Rolls 79mm (Pack 10)',
    category: 'Billing Supplies',
    brand: 'PosMaster',
    unit: 'BOX',
    hsnCode: '48119090',
    gstRate: 12,
    sellingPrice: 520,
    mrp: 650,
    stock: 4,
    minStock: 12,
    branches: { pune: 2, mumbai: 1, bengaluru: 1 }
  }
];

const CATEGORIES = ['All', 'Computer Accessories', 'Groceries & Dairy', 'Storage & Displays', 'Billing Supplies'];

const ANALYTICS_SERIES = {
  '7D': {
    revenue: 184620,
    invoices: 142,
    receivables: 24500,
    valuation: 612480,
    points: [38, 52, 49, 68, 64, 84, 95],
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  },
  '30D': {
    revenue: 742890,
    invoices: 586,
    receivables: 24500,
    valuation: 612480,
    points: [42, 48, 57, 63, 71, 82, 96],
    labels: ['W1', 'W1.5', 'W2', 'W2.5', 'W3', 'W3.5', 'W4']
  },
  GSTR1: {
    revenue: 2184500,
    invoices: 1640,
    receivables: 24500,
    valuation: 612480,
    points: [50, 58, 66, 72, 79, 88, 98],
    labels: ['Oct', 'Oct-M', 'Nov', 'Nov-M', 'Dec', 'Dec-M', 'QTD']
  }
};

export const InventoryInvoiceAnalyticsSection: React.FC = () => {
  // Section 09: Inventory Interactive State
  const [inventory, setInventory] = useState<RealInventoryProduct[]>(INITIAL_INVENTORY);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedProdId, setSelectedProdId] = useState<string>('prod_1');
  const [lastAdjustmentLog, setLastAdjustmentLog] = useState<string>(
    'SALE (-1 PCS) • ELEC-LOG-M220 • PUN-01'
  );

  // Section 10: Physical Invoice Unfolding Stage State
  const [invoiceBuildStage, setInvoiceBuildStage] = useState<number>(4); // 1..4 stages, default full on load & interactive scrub
  const [docFormat, setDocFormat] = useState<'A4' | 'THERMAL'>('A4');
  const invoiceSectionRef = useRef<HTMLElement>(null);

  // Section 11: Analytics State & Animated Count-Up
  const [analyticsRange, setAnalyticsRange] = useState<'7D' | '30D' | 'GSTR1'>('30D');
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(6);
  const [analyticsVisible, setAnalyticsVisible] = useState(false);
  const [countUpFactor, setCountUpFactor] = useState(0);
  const analyticsRef = useRef<HTMLElement>(null);

  const visibleProducts =
    activeCategory === 'All'
      ? inventory
      : inventory.filter(p => p.category === activeCategory);

  const selectedProduct =
    inventory.find(p => p.id === selectedProdId) || inventory[0];

  const adjustStock = (id: string, delta: number, reason: 'PURCHASE' | 'SALE') => {
    setInventory(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const nextStock = Math.max(0, p.stock + delta);
        const nextPune = Math.max(0, p.branches.pune + delta);
        setLastAdjustmentLog(
          `${reason} (${delta > 0 ? `+${delta}` : delta} ${p.unit}) • ${p.sku} • Stock: ${p.stock} → ${nextStock}`
        );
        return {
          ...p,
          stock: nextStock,
          branches: { ...p.branches, pune: nextPune }
        };
      })
    );
  };

  // Scroll-linked invoice fill effect when scrolling into Section 10
  useEffect(() => {
    const onScroll = () => {
      const el = invoiceSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top < vh * 0.75 && rect.bottom > vh * 0.2) {
        const progress = Math.min(1, Math.max(0.25, (vh * 0.8 - rect.top) / (vh * 0.65)));
        const stage = Math.min(4, Math.max(1, Math.ceil(progress * 4)));
        setInvoiceBuildStage(stage);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Count-up trigger for Section 11 Analytics
  useEffect(() => {
    const el = analyticsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setAnalyticsVisible(true);
        }
      },
      { threshold: 0.22 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!analyticsVisible) return;
    let frame = 0;
    const start = performance.now();
    const duration = 1100;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCountUpFactor(eased);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [analyticsVisible, analyticsRange]);

  const currentAnalytics = ANALYTICS_SERIES[analyticsRange];

  return (
    <>
      {/* =====================================================================
          09. INVENTORY MANAGEMENT — "Know your stock. Stay ahead."
          ===================================================================== */}
      <section id="inventory-showcase" className="id-section">
        <div className="id-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              marginBottom: 38
            }}
          >
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 16 }}>
                INVENTORY &amp; STOCK LEDGER
              </div>
              <h2 className="id-headline-xl">
                Know your stock.
                <br />
                Stay <span className="id-serif-accent">ahead.</span>
              </h2>
            </div>

            <div style={{ maxWidth: 450 }}>
              <p className="id-body-lead" style={{ fontSize: '0.96rem' }}>
                Select any SKU in the catalogue to inspect HSN tax slabs, branch stock distribution,
                and live stock adjustment auditing.
              </p>
            </div>
          </div>

          {/* Category Filter Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              marginBottom: 28
            }}
          >
            {CATEGORIES.map(cat => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 9999,
                    background: active ? '#39F500' : 'rgba(7, 19, 13, 0.75)',
                    color: active ? '#030B07' : '#F3F3EF',
                    border: active
                      ? '1px solid #73FF75'
                      : '1px solid rgba(180, 255, 190, 0.16)',
                    fontSize: '0.82rem',
                    fontWeight: active ? 600 : 450,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Interactive Split Catalogue + Floating Product Inspector */}
          <div
            className="id-grid-2-col"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.25fr 0.85fr',
              gap: 24,
              alignItems: 'start'
            }}
          >
            {/* Floating Product Panels Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: 14
              }}
            >
              {visibleProducts.map(prod => {
                const isLow = prod.stock <= prod.minStock;
                const isSelected = prod.id === selectedProduct.id;
                const fillPct = Math.min(100, Math.round((prod.stock / Math.max(40, prod.minStock * 4)) * 100));

                return (
                  <SpotlightCard
                    key={prod.id}
                    onClick={() => setSelectedProdId(prod.id)}
                    style={{
                      padding: '20px',
                      cursor: 'pointer',
                      borderRadius: 18,
                      borderColor: isSelected
                        ? '#39F500'
                        : 'rgba(180, 255, 190, 0.14)'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 12
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.66rem',
                          color: '#A5AEA7'
                        }}
                      >
                        {prod.sku}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.64rem',
                          padding: '3px 8px',
                          borderRadius: 9999,
                          background: isLow
                            ? 'rgba(184, 255, 208, 0.14)'
                            : 'rgba(57, 245, 0, 0.12)',
                          border: isLow
                            ? '1px solid #B8FFD0'
                            : '1px solid rgba(57, 245, 0, 0.3)',
                          color: isLow ? '#B8FFD0' : '#73FF75'
                        }}
                      >
                        {isLow ? 'LOW STOCK ALERT' : `${prod.stock} ${prod.unit}`}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.96rem', fontWeight: 600, color: '#F3F3EF', marginBottom: 4 }}>
                      {prod.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#A5AEA7', marginBottom: 16 }}>
                      {prod.brand} • HSN {prod.hsnCode} • GST {prod.gstRate}%
                    </div>

                    {/* Animated Stock Bar */}
                    <div style={{ marginBottom: 12 }}>
                      <div
                        style={{
                          height: 5,
                          width: '100%',
                          background: 'rgba(180, 255, 190, 0.1)',
                          borderRadius: 9999,
                          overflow: 'hidden'
                        }}
                      >
                        <div
                          style={{
                            width: `${fillPct}%`,
                            height: '100%',
                            background: isLow
                              ? '#B8FFD0'
                              : 'linear-gradient(90deg, #003D23, #39F500)',
                            transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                          }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '1.08rem', fontWeight: 700, color: '#F3F3EF' }}>
                        ₹{prod.sellingPrice.toLocaleString('en-IN')}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.72rem',
                          color: '#A5AEA7',
                          textDecoration: 'line-through'
                        }}
                      >
                        MRP ₹{prod.mrp.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>

            {/* Live Selected SKU Detail & Stock Movement Panel */}
            <div
              className="id-glass-card"
              style={{
                padding: '28px',
                border: '1px solid rgba(115, 255, 117, 0.32)'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14
                }}
              >
                <span className="id-mono-tag">LIVE SKU INSPECTOR</span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    color: '#A5AEA7'
                  }}
                >
                  BARCODE {selectedProduct.barcode}
                </span>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2rem',
                  lineHeight: 1.08,
                  color: '#F3F3EF',
                  marginBottom: 8
                }}
              >
                {selectedProduct.name}
              </h3>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 10,
                  margin: '20px 0'
                }}
              >
                <div
                  style={{
                    padding: '12px',
                    borderRadius: 12,
                    background: 'rgba(3, 11, 7, 0.7)',
                    border: '1px solid rgba(180, 255, 190, 0.12)'
                  }}
                >
                  <div className="id-mono-tag" style={{ fontSize: '0.62rem', color: '#A5AEA7' }}>
                    CURRENT STOCK
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#39F500', marginTop: 4 }}>
                    {selectedProduct.stock} {selectedProduct.unit}
                  </div>
                </div>
                <div
                  style={{
                    padding: '12px',
                    borderRadius: 12,
                    background: 'rgba(3, 11, 7, 0.7)',
                    border: '1px solid rgba(180, 255, 190, 0.12)'
                  }}
                >
                  <div className="id-mono-tag" style={{ fontSize: '0.62rem', color: '#A5AEA7' }}>
                    MIN ALERT
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#F3F3EF', marginTop: 4 }}>
                    {selectedProduct.minStock} {selectedProduct.unit}
                  </div>
                </div>
                <div
                  style={{
                    padding: '12px',
                    borderRadius: 12,
                    background: 'rgba(3, 11, 7, 0.7)',
                    border: '1px solid rgba(180, 255, 190, 0.12)'
                  }}
                >
                  <div className="id-mono-tag" style={{ fontSize: '0.62rem', color: '#A5AEA7' }}>
                    HSN / GST
                  </div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#B8FFD0', marginTop: 6 }}>
                    {selectedProduct.gstRate}% Slab
                  </div>
                </div>
              </div>

              {/* Multi-Branch Stock Visibility */}
              <div style={{ marginBottom: 20 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    color: '#A5AEA7',
                    letterSpacing: '0.08em',
                    marginBottom: 10
                  }}
                >
                  MULTI-BRANCH STOCK ALLOCATION
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { code: 'PUN-01', name: 'Pune Flagship Store', qty: selectedProduct.branches.pune },
                    { code: 'MUM-02', name: 'Andheri Express Outlet', qty: selectedProduct.branches.mumbai },
                    { code: 'BLR-03', name: 'Bengaluru Wholesale Hub', qty: selectedProduct.branches.bengaluru }
                  ].map(b => (
                    <div
                      key={b.code}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        borderRadius: 10,
                        background: 'rgba(3, 11, 7, 0.55)',
                        border: '1px solid rgba(180, 255, 190, 0.08)',
                        fontSize: '0.82rem'
                      }}
                    >
                      <span style={{ color: '#A5AEA7' }}>
                        <strong style={{ color: '#F3F3EF', fontFamily: 'var(--font-mono)' }}>{b.code}</strong>{' '}
                        • {b.name}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: '#73FF75', fontWeight: 600 }}>
                        {b.qty} {selectedProduct.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Stock Adjustment Controls */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <button
                  type="button"
                  onClick={() => adjustStock(selectedProduct.id, 5, 'PURCHASE')}
                  className="id-btn-secondary"
                  style={{ padding: '10px 12px', fontSize: '0.8rem' }}
                >
                  <Plus size={14} color="#39F500" />
                  <span>Restock (+5)</span>
                </button>
                <button
                  type="button"
                  onClick={() => adjustStock(selectedProduct.id, -1, 'SALE')}
                  className="id-btn-secondary"
                  style={{ padding: '10px 12px', fontSize: '0.8rem' }}
                >
                  <Minus size={14} color="#B8FFD0" />
                  <span>Record Sale (−1)</span>
                </button>
              </div>

              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(0, 61, 35, 0.3)',
                  border: '1px solid rgba(115, 255, 117, 0.2)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.68rem',
                  color: '#B8FFD0'
                }}
              >
                AUDIT // {lastAdjustmentLog}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. INVOICING — "Every transaction. Beautifully documented."
          Cinematic physical invoice document transformation
          ===================================================================== */}
      <section
        id="invoicing-showcase"
        ref={invoiceSectionRef}
        className="id-section"
        style={{
          background: 'linear-gradient(180deg, rgba(7, 19, 13, 0.55) 0%, rgba(3, 11, 7, 0.9) 100%)'
        }}
      >
        <div className="id-container">
          <div
            className="id-grid-2-col"
            style={{
              display: 'grid',
              gridTemplateColumns: '0.88fr 1.12fr',
              gap: 'clamp(36px, 5vw, 68px)',
              alignItems: 'center'
            }}
          >
            {/* Left: Narrative & Interactive Document Transformation Controls */}
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 18 }}>
                GST TAX DOCUMENTATION
              </div>
              <h2 className="id-headline-xl" style={{ marginBottom: 22 }}>
                Every transaction.
                <br />
                Beautifully <span className="id-serif-accent">documented.</span>
              </h2>
              <p className="id-body-lead" style={{ marginBottom: 28 }}>
                Every counter checkout generates a compliant Indian GST Tax Invoice with HSN codes,
                CGST/SGST or IGST tax splits, round-off precision, and instant A4, 80mm thermal, or
                WhatsApp delivery.
              </p>

              {/* Interactive Document Unfold Stage Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 26 }}>
                {[
                  { s: 1, label: '01. Merchant & GSTIN Header', sub: 'State code, PAN & sequence number' },
                  { s: 2, label: '02. B2B / Retail Customer Party', sub: 'Recipient GSTIN & place of supply' },
                  { s: 3, label: '03. HSN Line Items & Discounts', sub: 'Itemized taxable value & slab rates' },
                  { s: 4, label: '04. Tax Split & Settlement Stamp', sub: 'CGST + SGST, Rupee round-off & PAID status' }
                ].map(step => {
                  const reached = invoiceBuildStage >= step.s;
                  return (
                    <button
                      key={step.s}
                      type="button"
                      onClick={() => setInvoiceBuildStage(step.s)}
                      style={{
                        textAlign: 'left',
                        padding: '12px 16px',
                        borderRadius: 14,
                        background: reached ? 'rgba(0, 61, 35, 0.42)' : 'rgba(7, 19, 13, 0.55)',
                        border:
                          invoiceBuildStage === step.s
                            ? '1px solid #39F500'
                            : reached
                            ? '1px solid rgba(115, 255, 117, 0.25)'
                            : '1px solid rgba(180, 255, 190, 0.1)',
                        color: '#F3F3EF',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.22s ease'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{step.label}</div>
                        <div style={{ fontSize: '0.75rem', color: '#A5AEA7' }}>{step.sub}</div>
                      </div>
                      <CheckCircle2
                        size={17}
                        color={reached ? '#39F500' : 'rgba(165, 174, 167, 0.3)'}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Format Switcher: Real A4 Tax Invoice vs 80mm Thermal Slip */}
              <div style={{ display: 'inline-flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setDocFormat('A4')}
                  className={docFormat === 'A4' ? 'id-btn-primary' : 'id-btn-secondary'}
                  style={{ padding: '10px 18px', fontSize: '0.82rem' }}
                >
                  A4 GST Tax Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setDocFormat('THERMAL')}
                  className={docFormat === 'THERMAL' ? 'id-btn-primary' : 'id-btn-secondary'}
                  style={{ padding: '10px 18px', fontSize: '0.82rem' }}
                >
                  80mm Thermal Slip
                </button>
              </div>
            </div>

            {/* Right: Physical Tactile Paper Document Preview (Real InvoDesk Invoice Data) */}
            <div style={{ perspective: '1400px', display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: docFormat === 'A4' ? '100%' : 360,
                  maxWidth: 620,
                  background: 'linear-gradient(180deg, #FAFCFA 0%, #EFF5F1 100%)',
                  color: '#0E1E16',
                  borderRadius: docFormat === 'A4' ? 18 : '6px 6px 16px 16px',
                  padding: docFormat === 'A4' ? 'clamp(22px, 3.5vw, 36px)' : '24px 22px',
                  boxShadow:
                    '0 40px 90px rgba(0, 0, 0, 0.8), 0 0 50px rgba(57, 245, 0, 0.14)',
                  transform: 'rotateY(-5deg) rotateX(3deg)',
                  transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
                  fontFamily: docFormat === 'THERMAL' ? 'var(--font-mono)' : 'var(--font-ui)'
                }}
              >
                {/* Stage 1: Business Header & Invoice Number */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                    paddingBottom: 16,
                    borderBottom: '2px solid #166B50'
                  }}
                >
                  <div>
                    <BrandLogo variant="horizontal" height={32} width={144} />
                    <div style={{ fontSize: '0.86rem', fontWeight: 700, marginTop: 8 }}>
                      Apex Retailers &amp; Supermart Pvt Ltd
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.72rem',
                        color: '#4B5E54'
                      }}
                    >
                      GSTIN: 27AAACA1234A1Z5 • State: 27 (Maharashtra)
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        color: '#166B50',
                        letterSpacing: '0.08em'
                      }}
                    >
                      TAX INVOICE
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        marginTop: 4
                      }}
                    >
                      INV/PUN-01/26-27/0001
                    </div>
                    <div style={{ fontSize: '0.72rem', color: '#64746C', marginTop: 2 }}>
                      Branch: PUN-01 (Pune)
                    </div>
                  </div>
                </div>

                {/* Stage 2: Customer Information */}
                <div
                  style={{
                    opacity: invoiceBuildStage >= 2 ? 1 : 0.22,
                    transform: invoiceBuildStage >= 2 ? 'translateY(0)' : 'translateY(6px)',
                    transition: 'all 0.35s ease',
                    padding: '14px 0',
                    borderBottom: '1px solid rgba(22, 107, 80, 0.16)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    fontSize: '0.78rem'
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.65rem',
                        color: '#64746C',
                        fontWeight: 600
                      }}
                    >
                      BILLED TO CUSTOMER
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', marginTop: 2 }}>
                      Sharma Infotech &amp; Traders
                    </div>
                    <div style={{ color: '#4B5E54', fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>
                      GSTIN: 27BBBPS1234B1Z2 • F.C. Road, Pune
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.65rem',
                        color: '#64746C',
                        fontWeight: 600
                      }}
                    >
                      PLACE OF SUPPLY
                    </div>
                    <div style={{ fontWeight: 600, marginTop: 2 }}>27 — Maharashtra (Intra-State)</div>
                  </div>
                </div>

                {/* Stage 3: Line Items */}
                <div
                  style={{
                    opacity: invoiceBuildStage >= 3 ? 1 : 0.18,
                    transition: 'all 0.35s ease',
                    padding: '14px 0',
                    borderBottom: '1px solid rgba(22, 107, 80, 0.16)'
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1.8fr 0.5fr 0.6fr 0.8fr',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      color: '#4B5E54',
                      paddingBottom: 8,
                      borderBottom: '1px solid rgba(22, 107, 80, 0.12)'
                    }}
                  >
                    <span>DESCRIPTION / HSN</span>
                    <span>QTY</span>
                    <span>GST</span>
                    <span style={{ textAlign: 'right' }}>TOTAL</span>
                  </div>

                  {[
                    {
                      name: 'Logitech M220 Silent Mouse',
                      hsn: '84716060 (5% Disc)',
                      qty: '5 PCS',
                      gst: '18%',
                      total: '₹4,708.20'
                    },
                    {
                      name: 'Samsung T7 Shield 1TB SSD',
                      hsn: '84717020',
                      qty: '1 PCS',
                      gst: '18%',
                      total: '₹10,502.00'
                    }
                  ].map(row => (
                    <div
                      key={row.name}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1.8fr 0.5fr 0.6fr 0.8fr',
                        alignItems: 'center',
                        padding: '10px 0',
                        fontSize: '0.8rem',
                        borderBottom: '1px dashed rgba(22, 107, 80, 0.1)'
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600 }}>{row.name}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.66rem', color: '#64746C' }}>
                          HSN {row.hsn}
                        </div>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>{row.qty}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem' }}>{row.gst}</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          textAlign: 'right'
                        }}
                      >
                        {row.total}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Stage 4: Tax Summary, Grand Total & PAID Status */}
                <div
                  style={{
                    opacity: invoiceBuildStage >= 4 ? 1 : 0.18,
                    transition: 'all 0.35s ease',
                    paddingTop: 14,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: 16
                  }}
                >
                  <div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 12px',
                        borderRadius: 9999,
                        background: 'rgba(22, 107, 80, 0.14)',
                        color: '#0E5A3E',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        fontWeight: 700
                      }}
                    >
                      <FileCheck size={14} />
                      PAID • UPI/9822/283921820
                    </span>
                    <div style={{ fontSize: '0.68rem', color: '#64746C', marginTop: 8 }}>
                      Taxable: ₹12,890.00 • CGST: ₹1,160.10 • SGST: ₹1,160.10 • Round: -₹0.20
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.66rem',
                        color: '#64746C',
                        fontWeight: 700
                      }}
                    >
                      GRAND TOTAL
                    </div>
                    <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0E1E16' }}>
                      ₹15,210.00
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          11. ANALYTICS AND BUSINESS INTELLIGENCE — "Your business, at a glance."
          ===================================================================== */}
      <section id="analytics-showcase" ref={analyticsRef} className="id-section">
        <div className="id-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              marginBottom: 42
            }}
          >
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 16 }}>
                EXECUTIVE BUSINESS INTELLIGENCE
              </div>
              <h2 className="id-headline-xl">
                Your business,
                <br />
                at a <span className="id-serif-accent">glance.</span>
              </h2>
            </div>

            {/* Timeline Indicator Toggle */}
            <div
              style={{
                display: 'inline-flex',
                padding: 4,
                borderRadius: 9999,
                background: 'rgba(7, 19, 13, 0.85)',
                border: '1px solid rgba(180, 255, 190, 0.16)'
              }}
            >
              {(
                [
                  { id: '7D', label: '7-Day Velocity' },
                  { id: '30D', label: '30-Day Revenue' },
                  { id: 'GSTR1', label: 'Quarter & GSTR-1' }
                ] as const
              ).map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAnalyticsRange(tab.id)}
                  style={{
                    padding: '8px 16px',
                    borderRadius: 9999,
                    border: 'none',
                    background: analyticsRange === tab.id ? '#39F500' : 'transparent',
                    color: analyticsRange === tab.id ? '#030B07' : '#A5AEA7',
                    fontSize: '0.8rem',
                    fontWeight: analyticsRange === tab.id ? 600 : 450,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* KPI Strip: Actual DashboardView Metrics */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginBottom: 24
            }}
          >
            {[
              {
                label: 'GROSS BILLED REVENUE',
                value: `₹${Math.round(currentAnalytics.revenue * countUpFactor).toLocaleString('en-IN')}`,
                note: 'Settled across Cash, UPI & Card'
              },
              {
                label: 'INVOICES GENERATED',
                value: `${Math.round(currentAnalytics.invoices * countUpFactor).toLocaleString('en-IN')}`,
                note: 'Zero sequence collisions'
              },
              {
                label: 'KHATA RECEIVABLES',
                value: `₹${Math.round(currentAnalytics.receivables * countUpFactor).toLocaleString('en-IN')}`,
                note: 'Active customer credit balances'
              },
              {
                label: 'STOCK VALUATION',
                value: `₹${Math.round(currentAnalytics.valuation * countUpFactor).toLocaleString('en-IN')}`,
                note: '2 SKUs below minStockAlert'
              }
            ].map(kpi => (
              <div
                key={kpi.label}
                className="id-glass-card"
                style={{ padding: '22px 24px', borderRadius: 20 }}
              >
                <div className="id-mono-tag" style={{ fontSize: '0.66rem', color: '#A5AEA7', marginBottom: 10 }}>
                  {kpi.label}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '2.55rem',
                    lineHeight: 1,
                    color: '#F3F3EF',
                    marginBottom: 8
                  }}
                >
                  {kpi.value}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#73FF75' }}>{kpi.note}</div>
              </div>
            ))}
          </div>

          {/* Interactive Self-Drawing Revenue & Invoice Trend Chart + GSTR-1 Tax Breakdown */}
          <div
            className="id-grid-2-col"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.35fr 0.65fr',
              gap: 20
            }}
          >
            {/* Left: Self-Drawing SVG Curve */}
            <div className="id-glass-card" style={{ padding: '28px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20
                }}
              >
                <div>
                  <div className="id-mono-tag" style={{ marginBottom: 4 }}>
                    SALES &amp; INVOICE TRAJECTORY
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#A5AEA7' }}>
                    Hover any data point to inspect period settlement index
                  </div>
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    color: '#39F500',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem'
                  }}
                >
                  <TrendingUp size={15} /> +14.8% VELOCITY
                </span>
              </div>

              <svg viewBox="0 0 640 230" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
                <defs>
                  <linearGradient id="chartAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#39F500" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#39F500" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Guide Hairlines */}
                {[35, 90, 145, 200].map(gy => (
                  <line
                    key={gy}
                    x1="20"
                    y1={gy}
                    x2="620"
                    y2={gy}
                    stroke="rgba(180, 255, 190, 0.08)"
                    strokeDasharray="4 4"
                  />
                ))}

                {(() => {
                  const pts = currentAnalytics.points.map((val, idx) => {
                    const x = 35 + idx * 95;
                    const y = 200 - val * 1.65 * countUpFactor;
                    return { x, y, val, label: currentAnalytics.labels[idx] };
                  });
                  const lineD = pts
                    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                    .join(' ');
                  const areaD = `${lineD} L ${pts[pts.length - 1].x} 200 L ${pts[0].x} 200 Z`;

                  return (
                    <>
                      <path d={areaD} fill="url(#chartAreaFill)" />
                      <path
                        d={lineD}
                        fill="none"
                        stroke="#39F500"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {pts.map((p, i) => {
                        const isHovered = hoveredPointIdx === i;
                        return (
                          <g
                            key={p.label}
                            onMouseEnter={() => setHoveredPointIdx(i)}
                            style={{ cursor: 'pointer' }}
                          >
                            <circle
                              cx={p.x}
                              cy={p.y}
                              r={isHovered ? 7 : 4.5}
                              fill={isHovered ? '#39F500' : '#030B07'}
                              stroke="#73FF75"
                              strokeWidth="2.2"
                            />
                            <text
                              x={p.x}
                              y={222}
                              textAnchor="middle"
                              fill="#A5AEA7"
                              fontSize="11"
                              fontFamily="IBM Plex Mono, monospace"
                            >
                              {p.label}
                            </text>
                            {isHovered && (
                              <g>
                                <rect
                                  x={p.x - 36}
                                  y={p.y - 36}
                                  width="72"
                                  height="24"
                                  rx="6"
                                  fill="#07130D"
                                  stroke="#39F500"
                                />
                                <text
                                  x={p.x}
                                  y={p.y - 20}
                                  textAnchor="middle"
                                  fill="#F3F3EF"
                                  fontSize="11"
                                  fontFamily="IBM Plex Mono, monospace"
                                >
                                  IDX {p.val}
                                </text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* Right: GSTR-1 HSN Tax Liability Breakdown */}
            <div
              className="id-glass-card"
              style={{
                padding: '28px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div className="id-mono-tag" style={{ marginBottom: 8 }}>
                  GSTR-1 HSN SLAB SUMMARY
                </div>
                <p style={{ fontSize: '0.84rem', color: '#A5AEA7', lineHeight: 1.5, marginBottom: 20 }}>
                  Automatically bucketed by HSN code &amp; Indian GST rate across all settled invoices.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { slab: '18% GST Slab (Electronics)', pct: 68, amt: '₹84,210' },
                    { slab: '12% GST Slab (Dairy & Pharma)', pct: 21, amt: '₹26,480' },
                    { slab: '5% GST Slab (Staples & Tea)', pct: 11, amt: '₹13,920' }
                  ].map(row => (
                    <div key={row.slab}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.8rem',
                          marginBottom: 6
                        }}
                      >
                        <span style={{ color: '#F3F3EF' }}>{row.slab}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: '#73FF75' }}>
                          {row.amt}
                        </span>
                      </div>
                      <div
                        style={{
                          height: 6,
                          borderRadius: 9999,
                          background: 'rgba(180, 255, 190, 0.1)',
                          overflow: 'hidden'
                        }}
                      >
                        <div
                          style={{
                            width: `${row.pct * countUpFactor}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, #003D23, #39F500)'
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  marginTop: 22,
                  paddingTop: 14,
                  borderTop: '1px solid rgba(180, 255, 190, 0.12)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  color: '#B8FFD0'
                }}
              >
                EXPORT READY // B2B + B2C + HSN SUMMARY
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
