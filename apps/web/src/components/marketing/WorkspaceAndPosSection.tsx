'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  ArrowUpRight,
  Barcode,
  Printer,
  Coins,
  QrCode,
  CreditCard,
  BookOpen,
  Search,
  Store,
  Wifi,
  Plus,
  Minus,
  CheckCircle2,
  FileText,
  Package,
  BarChart3,
  Receipt
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { MagneticWrap } from './MagneticWrap';

interface PosDemoItem {
  id: string;
  name: string;
  category: string;
  price: number;
  qty: number;
  gst: number;
  sku: string;
  hsn: string;
}

const CATALOG_PRESETS: Array<Omit<PosDemoItem, 'qty'>> = [
  {
    id: 'p1',
    name: 'Logitech M220 Silent Mouse',
    category: 'Electronics',
    price: 840,
    gst: 18,
    sku: '8901030456123',
    hsn: '84716060'
  },
  {
    id: 'p2',
    name: 'Daawat Basmati Rice (5kg)',
    category: 'Grocery',
    price: 450,
    gst: 5,
    sku: '890103045612',
    hsn: '10063020'
  },
  {
    id: 'p3',
    name: 'Amul Salted Butter (500g)',
    category: 'Dairy',
    price: 280,
    gst: 12,
    sku: '890126201005',
    hsn: '04051000'
  },
  {
    id: 'p4',
    name: 'Tata Salt 1kg Vacuum Pack',
    category: 'Staples',
    price: 28,
    gst: 0,
    sku: '890105885230',
    hsn: '25010010'
  },
  {
    id: 'p5',
    name: 'Dolo 650 Tablets (Strip 15)',
    category: 'Pharmacy',
    price: 32,
    gst: 12,
    sku: '890224410055',
    hsn: '30049099'
  },
  {
    id: 'p6',
    name: 'boAt Earbuds TWS Wireless',
    category: 'Electronics',
    price: 1299,
    gst: 18,
    sku: '890435200118',
    hsn: '85183000'
  },
  {
    id: 'p7',
    name: 'Keychron K2 Mechanical RGB',
    category: 'Electronics',
    price: 7499,
    gst: 18,
    sku: '8904455223344',
    hsn: '84716040'
  },
  {
    id: 'p8',
    name: 'Thermal Paper 79mm (Pack 10)',
    category: 'Supplies',
    price: 520,
    gst: 12,
    sku: '8903344112233',
    hsn: '48119090'
  }
];

export const WorkspaceAndPosSection: React.FC = () => {
  // Interactive mini-deck state for Section 07 (matches Reference Image's tilted glass POS stack!)
  const [deckQtys, setDeckQtys] = useState<[number, number, number]>([1, 1, 1]);
  const deckItems = [
    { name: 'Wireless Mouse', sub: 'ELEC-LOG-M220', price: 799 },
    { name: 'Keyboard', sub: 'ELEC-KEY-K2', price: 1490 },
    { name: 'USB-C Cable', sub: 'ACC-USB-3M', price: 249 }
  ];
  const deckTotal =
    deckItems[0].price * deckQtys[0] +
    deckItems[1].price * deckQtys[1] +
    deckItems[2].price * deckQtys[2];

  // Full Interactive POS Demo State (Sections 08 & 17 — preserves & elevates original POS demo logic)
  const [demoItems, setDemoItems] = useState<PosDemoItem[]>([
    {
      id: '1',
      name: 'Daawat Basmati Rice (5kg)',
      category: 'Grocery',
      price: 450,
      qty: 1,
      gst: 5,
      sku: '890103045612',
      hsn: '10063020'
    },
    {
      id: '2',
      name: 'Amul Salted Butter (500g)',
      category: 'Dairy',
      price: 280,
      qty: 2,
      gst: 12,
      sku: '890126201005',
      hsn: '04051000'
    },
    {
      id: '3',
      name: 'Logitech M220 Silent Mouse',
      category: 'Electronics',
      price: 840,
      qty: 1,
      gst: 18,
      sku: '8901030456123',
      hsn: '84716060'
    }
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isInterState, setIsInterState] = useState(false);
  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'CASH' | 'UPI' | 'CARD' | 'KHATA'>('UPI');
  const [scanFlashAlert, setScanFlashAlert] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [receiptGenerated, setReceiptGenerated] = useState(false);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');

  const filteredPresets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CATALOG_PRESETS;
    return CATALOG_PRESETS.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const previewTotals = useMemo(() => {
    let subTotal = 0;
    let taxTotal = 0;

    for (const item of demoItems) {
      const itemSub = item.price * item.qty;
      const itemTax = (itemSub * item.gst) / 100;
      subTotal += itemSub;
      taxTotal += itemTax;
    }

    const rawGrand = subTotal + taxTotal;
    const grandTotal = Math.round(rawGrand);
    const roundOff = Number((grandTotal - rawGrand).toFixed(2));

    return {
      subTotal,
      taxTotal: Number(taxTotal.toFixed(2)),
      cgst: Number((taxTotal / 2).toFixed(2)),
      sgst: Number((taxTotal / 2).toFixed(2)),
      igst: Number(taxTotal.toFixed(2)),
      roundOff,
      grandTotal,
      itemCount: demoItems.reduce((acc, it) => acc + it.qty, 0)
    };
  }, [demoItems]);

  const handleScanProduct = (preset: Omit<PosDemoItem, 'qty'>) => {
    setScanFlashAlert(`SCANNED // ${preset.sku} → ${preset.name} (+₹${preset.price})`);
    setTimeout(() => setScanFlashAlert(null), 2200);

    setDemoItems(prev => {
      const existing = prev.find(it => it.sku === preset.sku);
      if (existing) {
        return prev.map(it => (it.sku === preset.sku ? { ...it, qty: it.qty + 1 } : it));
      }
      return [...prev, { ...preset, id: `${preset.id}_${Date.now()}`, qty: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setDemoItems(prev =>
      prev
        .map(item => {
          if (item.id === id) {
            const nextQty = item.qty + delta;
            return nextQty > 0 ? { ...item, qty: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean) as PosDemoItem[]
    );
  };

  const triggerThermalPrint = () => {
    setIsPrinting(true);
    setReceiptGenerated(true);
    setTimeout(() => {
      setIsPrinting(false);
    }, 1100);
  };

  // Generate real NPCI Dynamic UPI QR Code whenever grand total changes
  useEffect(() => {
    const amount = Math.max(0, previewTotals.grandTotal);
    const upiUri = `upi://pay?pa=apexsupermart@upi&pn=Apex%20Supermart&am=${amount.toFixed(2)}&cu=INR&tn=INV-0379`;
    QRCode.toDataURL(upiUri, {
      width: 116,
      margin: 1,
      color: { dark: '#030B07', light: '#F3F3EF' }
    })
      .then(url => setUpiQrDataUrl(url))
      .catch(() => {});
  }, [previewTotals.grandTotal]);

  return (
    <>
      {/* =====================================================================
          07. THE COMPLETE WORKSPACE — "From billing to business growth."
          Faithful to the middle composition of the Reference Image!
          ===================================================================== */}
      <section id="workspace" className="id-section">
        <div className="id-container">
          <div
            className="id-grid-2-col"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.02fr) minmax(0, 0.98fr)',
              alignItems: 'center',
              gap: 'clamp(42px, 5vw, 76px)'
            }}
          >
            {/* LEFT: Layered 3D Perspective Translucent Glass POS Stack (Direct from Reference Image) */}
            <div
              style={{
                position: 'relative',
                minHeight: 440,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                perspective: '1200px'
              }}
            >
              {/* Ambient Bottom Emerald Reflection */}
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  bottom: 10,
                  left: '15%',
                  width: '70%',
                  height: 120,
                  background: 'radial-gradient(ellipse, rgba(57, 245, 0, 0.28) 0%, transparent 72%)',
                  filter: 'blur(34px)',
                  pointerEvents: 'none'
                }}
              />

              {/* Layer 1: Rear Refractive Glass Sheet */}
              <div
                className="id-hide-mobile"
                style={{
                  position: 'absolute',
                  left: '2%',
                  top: '10%',
                  width: 250,
                  height: 320,
                  borderRadius: 24,
                  background: 'linear-gradient(145deg, rgba(16, 56, 36, 0.35), rgba(4, 15, 10, 0.55))',
                  border: '1px solid rgba(180, 255, 190, 0.16)',
                  backdropFilter: 'blur(12px)',
                  transform: 'rotateY(18deg) rotateX(6deg) rotateZ(-6deg) translateZ(-40px)',
                  boxShadow: '0 24px 50px rgba(0, 0, 0, 0.5)'
                }}
              />

              {/* Layer 2: Middle POS Total & Pay Now Glass Panel */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: 'min(265px, 82vw)',
                  minHeight: 330,
                  padding: '24px 22px',
                  borderRadius: 24,
                  background:
                    'linear-gradient(155deg, rgba(12, 46, 29, 0.86) 0%, rgba(4, 16, 10, 0.94) 100%)',
                  border: '1px solid rgba(115, 255, 117, 0.36)',
                  boxShadow:
                    '0 28px 60px rgba(0, 0, 0, 0.72), 0 0 38px rgba(57, 245, 0, 0.16), inset 0 1px 0 rgba(184, 255, 208, 0.25)',
                  backdropFilter: 'blur(20px)',
                  transform: 'rotateY(14deg) rotateX(4deg) rotateZ(-3deg)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  marginRight: 'auto'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <BrandLogo variant="mark" height={24} width={24} isDark={true} />
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--id-text-primary)' }}>POS</span>
                </div>

                <div style={{ margin: '28px 0' }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      color: 'var(--id-emerald-highlight)',
                      letterSpacing: '0.08em',
                      marginBottom: 6
                    }}
                  >
                    NET PAYABLE (GST INCL.)
                  </div>
                  <div
                    style={{
                      fontSize: '2.15rem',
                      fontWeight: 700,
                      letterSpacing: '-0.03em',
                      color: 'var(--id-text-primary)'
                    }}
                  >
                    ₹{deckTotal.toLocaleString('en-IN')}.00
                  </div>
                </div>

                <a
                  href="#pos-showcase"
                  className="id-btn-primary"
                  style={{
                    padding: '11px 20px',
                    fontSize: '0.84rem',
                    width: 'fit-content'
                  }}
                >
                  <span>Pay Now</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>

              {/* Layer 3: Foreground Interactive Cart Line-Items Glass Card */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 3,
                  marginLeft: '-68px',
                  marginTop: '36px',
                  width: 'min(330px, 88vw)',
                  padding: '22px 20px',
                  borderRadius: 24,
                  background:
                    'linear-gradient(145deg, rgba(16, 40, 28, 0.88) 0%, rgba(6, 17, 12, 0.94) 100%)',
                  border: '1px solid rgba(180, 255, 190, 0.24)',
                  backdropFilter: 'blur(24px)',
                  boxShadow: '0 32px 70px rgba(0, 0, 0, 0.78), inset 0 1px 0 rgba(255,255,255,0.14)',
                  transform: 'rotateY(-8deg) rotateX(3deg)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    color: 'var(--id-text-secondary)'
                  }}
                >
                  <span>COUNTER BILL #0378</span>
                  <span style={{ color: 'var(--id-emerald-highlight)' }}>LIVE</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {deckItems.map((it, idx) => (
                    <div
                      key={it.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '10px 12px',
                        borderRadius: 14,
                        background: 'rgba(3, 11, 7, 0.56)',
                        border: '1px solid rgba(180, 255, 190, 0.1)'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--id-text-primary)' }}>
                          {it.name}
                        </div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            color: 'var(--id-text-secondary)'
                          }}
                        >
                          ₹{it.price}.00
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 8,
                          padding: '4px 8px',
                          borderRadius: 9999,
                          background: 'rgba(180, 255, 190, 0.06)',
                          border: '1px solid rgba(180, 255, 190, 0.16)'
                        }}
                      >
                        <button
                          type="button"
                          aria-label={`Decrease ${it.name}`}
                          onClick={() =>
                            setDeckQtys(prev => {
                              const next = [...prev] as [number, number, number];
                              next[idx] = Math.max(1, next[idx] - 1);
                              return next;
                            })
                          }
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--id-text-secondary)',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            padding: '0 3px'
                          }}
                        >
                          −
                        </button>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.76rem',
                            color: 'var(--id-text-primary)',
                            minWidth: 12,
                            textAlign: 'center'
                          }}
                        >
                          {deckQtys[idx]}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase ${it.name}`}
                          onClick={() =>
                            setDeckQtys(prev => {
                              const next = [...prev] as [number, number, number];
                              next[idx] = next[idx] + 1;
                              return next;
                            })
                          }
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--id-emerald-highlight)',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                            padding: '0 3px'
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT: Editorial Headline & Asymmetric 4-Module Composition */}
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 18 }}>
                THE COMPLETE WORKSPACE
              </div>

              <h2 className="id-headline-xl" style={{ marginBottom: 22 }}>
                From billing
                <br />
                to business <span className="id-serif-accent">growth.</span>
              </h2>

              <p className="id-body-lead" style={{ maxWidth: 520, marginBottom: 38 }}>
                An asymmetric operating workspace connected by a single source of truth — every checkout
                flows directly into stock valuation, GST documentation, and executive intelligence.
              </p>

              {/* Asymmetric 4-Capability Architectural Composition (Each visually distinct!) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1.15fr 0.85fr',
                  gap: 16
                }}
                className="id-form-grid"
              >
                {/* Module 1: Wide Highlight Feature with Live Speed Bar */}
                <a
                  href="#pos-showcase"
                  style={{
                    textDecoration: 'none',
                    padding: '22px',
                    borderRadius: 20,
                    background:
                      'linear-gradient(135deg, rgba(0, 61, 35, 0.55) 0%, rgba(7, 19, 13, 0.88) 100%)',
                    border: '1px solid rgba(115, 255, 117, 0.3)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    transition: 'transform 0.25s ease, border-color 0.25s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Receipt size={22} color="#39F500" />
                    <span className="id-mono-tag" style={{ fontSize: '0.64rem' }}>
                      01 // COUNTER
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--id-text-primary)', marginBottom: 4 }}>
                      POS &amp; Billing
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--id-text-secondary)', lineHeight: 1.45 }}>
                      Fast, GST-ready billing with Cash, NPCI UPI QR, Card &amp; Khata credit.
                    </div>
                  </div>
                </a>

                {/* Module 2: Vertical Stock Pulse Treatment */}
                <a
                  href="#inventory-showcase"
                  style={{
                    textDecoration: 'none',
                    padding: '22px',
                    borderRadius: 20,
                    background: 'var(--id-bg-surface)',
                    border: '1px solid rgba(180, 255, 190, 0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Package size={22} color="#73FF75" />
                    <div style={{ display: 'flex', gap: 3 }}>
                      {[100, 72, 38].map(w => (
                        <span
                          key={w}
                          style={{
                            width: 5,
                            height: 14,
                            borderRadius: 2,
                            background: w > 50 ? '#39F500' : 'rgba(184, 255, 208, 0.35)'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--id-text-primary)', marginBottom: 4 }}>
                      Inventory
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--id-text-secondary)', lineHeight: 1.45 }}>
                      Track products, stock and movements.
                    </div>
                  </div>
                </a>

                {/* Module 3: Document Frame Treatment */}
                <a
                  href="#invoicing-showcase"
                  style={{
                    textDecoration: 'none',
                    padding: '22px',
                    borderRadius: 20,
                    background: 'rgba(5, 15, 10, 0.84)',
                    border: '1px dashed rgba(180, 255, 190, 0.24)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <FileText size={22} color="#B8FFD0" />
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.62rem',
                        padding: '2px 7px',
                        borderRadius: 4,
                        background: 'rgba(184, 255, 208, 0.1)',
                        color: 'var(--id-mint)'
                      }}
                    >
                      A4 + 80MM
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--id-text-primary)', marginBottom: 4 }}>
                      Invoicing
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--id-text-secondary)', lineHeight: 1.45 }}>
                      Create and manage GST tax invoices &amp; WhatsApp bills.
                    </div>
                  </div>
                </a>

                {/* Module 4: Sparkline Bar Treatment */}
                <a
                  href="#analytics-showcase"
                  style={{
                    textDecoration: 'none',
                    padding: '22px',
                    borderRadius: 20,
                    background:
                      'linear-gradient(180deg, rgba(7, 19, 13, 0.7) 0%, rgba(0, 61, 35, 0.38) 100%)',
                    border: '1px solid rgba(180, 255, 190, 0.18)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <BarChart3 size={22} color="#39F500" />
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 20 }}>
                      {[7, 12, 10, 16, 20].map((h, i) => (
                        <span
                          key={i}
                          style={{
                            width: 4,
                            height: h,
                            borderRadius: 2,
                            background: i === 4 ? '#39F500' : '#73FF75'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 600, color: 'var(--id-text-primary)', marginBottom: 4 }}>
                      Analytics
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--id-text-secondary)', lineHeight: 1.45 }}>
                      Understand business performance.
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          08 & 17. PRODUCT SHOWCASE: POS & BILLING + PROMINENT LIVE EXPERIENCE
          Headlines: "A faster way to sell." / "Don't just take our word for it. Try InvoDesk."
          ===================================================================== */}
      <section
        id="pos-showcase"
        className="id-section"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 50% 45%, rgba(0, 61, 35, 0.32) 0%, rgba(3, 11, 7, 0) 75%)'
        }}
      >
        <div id="live-demo" style={{ position: 'absolute', top: -80 }} />
        <div className="id-container">
          {/* Split Editorial Header */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 28,
              marginBottom: 44
            }}
          >
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 16 }}>
                POS EXPERIENCE • LIVE INTERACTIVE COUNTER
              </div>
              <h2 className="id-headline-xl">
                A faster way
                <br />
                to <span className="id-serif-accent">sell.</span>
              </h2>
            </div>

            <div style={{ maxWidth: 460 }}>
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.55rem',
                  color: 'var(--id-text-primary)',
                  marginBottom: 8
                }}
              >
                Don&apos;t just take our word for it.{' '}
                <span className="id-serif-mint">Try InvoDesk.</span>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--id-text-secondary)', lineHeight: 1.55, marginBottom: 16 }}>
                Search or scan real SKUs below to test live GST computation, Cash / UPI / Card / Khata
                settlement, and 80mm ESC/POS thermal receipt generation — or open the full Web POS.
              </p>
              <MagneticWrap strength={0.18}>
                <Link href="/pos" className="id-btn-secondary" style={{ padding: '10px 20px', fontSize: '0.84rem' }}>
                  <Store size={15} color="#39F500" />
                  <span>Launch Full Web POS Workspace</span>
                  <ArrowUpRight size={15} />
                </Link>
              </MagneticWrap>
            </div>
          </div>

          {/* Scan Flash Toast */}
          {scanFlashAlert && (
            <div
              style={{
                marginBottom: 16,
                padding: '10px 18px',
                borderRadius: 12,
                background: 'rgba(57, 245, 0, 0.16)',
                border: '1px solid #39F500',
                color: 'var(--id-mint)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                boxShadow: '0 0 24px rgba(57, 245, 0, 0.25)'
              }}
            >
              <Barcode size={16} color="#39F500" />
              <span>{scanFlashAlert}</span>
            </div>
          )}

          {/* Floating Layered POS Terminal Frame (Modeled on Reference Image Bottom Tablet + Full POS Logic) */}
          <div
            className="id-glass-card"
            style={{
              borderRadius: 26,
              overflow: 'hidden',
              border: '1px solid rgba(115, 255, 117, 0.3)',
              boxShadow:
                '0 36px 90px rgba(0, 0, 0, 0.8), 0 0 60px rgba(57, 245, 0, 0.1), inset 0 1px 0 rgba(184, 255, 208, 0.22)'
            }}
          >
            {/* POS Window Chrome Bar */}
            <div
              style={{
                padding: '16px 24px',
                background: 'rgba(3, 11, 7, 0.92)',
                borderBottom: '1px solid rgba(180, 255, 190, 0.14)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <BrandLogo variant="mark" height={26} width={26} isDark={true} />
                <span style={{ fontWeight: 700, fontSize: '0.96rem', color: 'var(--id-text-primary)' }}>
                  Invo<span style={{ color: 'var(--id-emerald-highlight)' }}>Desk</span>{' '}
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: 'var(--id-text-secondary)',
                      fontWeight: 400,
                      marginLeft: 6
                    }}
                  >
                    TERMINAL PUN-01
                  </span>
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '3px 10px',
                    borderRadius: 9999,
                    background: 'rgba(57, 245, 0, 0.12)',
                    border: '1px solid rgba(57, 245, 0, 0.3)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    color: 'var(--id-emerald-highlight)'
                  }}
                >
                  <Wifi size={11} />
                  SQLITE WAL ACTIVE
                </span>
              </div>

              {/* Search Input inside POS Top Bar (Matches Reference Image!) */}
              <div
                style={{
                  position: 'relative',
                  flex: '1 1 240px',
                  maxWidth: 340
                }}
              >
                <Search
                  size={15}
                  color="#A5AEA7"
                  style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search SKU, barcode or product..."
                  aria-label="Search POS products"
                  style={{
                    width: '100%',
                    background: 'var(--id-bg-surface)',
                    border: '1px solid rgba(180, 255, 190, 0.16)',
                    borderRadius: 9999,
                    padding: '8px 14px 8px 36px',
                    color: 'var(--id-text-primary)',
                    fontSize: '0.82rem',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Intra-State vs Inter-State GST Mode Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  onClick={() => setIsInterState(!isInterState)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 9999,
                    background: isInterState ? 'rgba(115, 255, 117, 0.18)' : 'rgba(0, 61, 35, 0.55)',
                    border: '1px solid rgba(115, 255, 117, 0.38)',
                    color: 'var(--id-mint)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {isInterState ? 'INTER-STATE: IGST 100%' : 'INTRA-STATE: CGST + SGST'}
                </button>
              </div>
            </div>

            {/* POS Main Body: Left Catalogue + Scanner, Right Cart + GST + Settlement */}
            <div
              className="id-pos-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: '1.22fr 0.98fr',
                minHeight: 490
              }}
            >
              {/* LEFT PANE: Laser Barcode Scanner Strip + Interactive Product Tiles */}
              <div
                style={{
                  padding: '24px',
                  borderRight: '1px solid rgba(180, 255, 190, 0.12)',
                  background: 'rgba(4, 13, 9, 0.65)'
                }}
              >
                {/* Simulated 1D/2D USB HID Barcode Laser Bar */}
                <div
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    padding: '13px 16px',
                    borderRadius: 14,
                    background: 'rgba(0, 61, 35, 0.28)',
                    border: '1px solid rgba(115, 255, 117, 0.24)',
                    marginBottom: 20,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      height: 2,
                      background: '#39F500',
                      boxShadow: '0 0 12px #39F500',
                      animation: 'idLaserScan 2.4s ease-in-out infinite'
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Barcode size={22} color="#39F500" />
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--id-text-primary)' }}>
                        USB HID Barcode Wedge Simulator
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--id-text-secondary)' }}>
                        Click any product tile below to trigger instant barcode scan into bill
                      </div>
                    </div>
                  </div>
                  <span className="id-mono-tag" style={{ fontSize: '0.66rem' }}>
                    &lt;40MS BURST
                  </span>
                </div>

                {/* Product Catalogue Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                    gap: 12
                  }}
                >
                  {filteredPresets.map(prod => {
                    const inCart = demoItems.find(i => i.sku === prod.sku);
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => handleScanProduct(prod)}
                        style={{
                          textAlign: 'left',
                          padding: '14px',
                          borderRadius: 16,
                          background: inCart
                            ? 'linear-gradient(145deg, rgba(0, 61, 35, 0.55), rgba(7, 19, 13, 0.9))'
                            : 'rgba(7, 19, 13, 0.75)',
                          border: inCart
                            ? '1px solid rgba(115, 255, 117, 0.45)'
                            : '1px solid rgba(180, 255, 190, 0.12)',
                          color: 'var(--id-text-primary)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 10
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.64rem',
                              color: 'var(--id-text-secondary)'
                            }}
                          >
                            GST {prod.gst}%
                          </span>
                          {inCart && (
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.64rem',
                                padding: '2px 7px',
                                borderRadius: 9999,
                                background: '#39F500',
                                color: '#030B07',
                                fontWeight: 700
                              }}
                            >
                              ×{inCart.qty}
                            </span>
                          )}
                        </div>

                        <div>
                          <div style={{ fontSize: '0.86rem', fontWeight: 600, lineHeight: 1.3 }}>
                            {prod.name}
                          </div>
                          <div
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.66rem',
                              color: 'var(--id-text-secondary)',
                              marginTop: 3
                            }}
                          >
                            {prod.sku}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            paddingTop: 6,
                            borderTop: '1px solid rgba(180, 255, 190, 0.08)'
                          }}
                        >
                          <span style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--id-emerald-highlight)' }}>
                            ₹{prod.price.toLocaleString('en-IN')}
                          </span>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              color: 'var(--id-mint)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3
                            }}
                          >
                            <Plus size={13} /> Scan
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RIGHT PANE: Live Cart, Multi-Rate GST Calculation, Payment Mode & Thermal Receipt */}
              <div
                style={{
                  padding: '24px',
                  background: 'var(--id-bg-surface-deep)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 18
                }}
              >
                {/* Cart Header & Line Items */}
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 12
                    }}
                  >
                    <span className="id-mono-tag">ACTIVE CART ({previewTotals.itemCount} ITEMS)</span>
                    {demoItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDemoItems([])}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--id-text-secondary)',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.68rem',
                          cursor: 'pointer'
                        }}
                      >
                        CLEAR
                      </button>
                    )}
                  </div>

                  <div
                    style={{
                      maxHeight: 205,
                      overflowY: 'auto',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                      paddingRight: 4
                    }}
                  >
                    {demoItems.length === 0 ? (
                      <div
                        style={{
                          padding: '28px 16px',
                          textAlign: 'center',
                          borderRadius: 14,
                          border: '1px dashed rgba(180, 255, 190, 0.16)',
                          color: 'var(--id-text-secondary)',
                          fontSize: '0.84rem'
                        }}
                      >
                        Click any product on the left to scan into the bill.
                      </div>
                    ) : (
                      demoItems.map(item => (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 10,
                            padding: '10px 12px',
                            borderRadius: 12,
                            background: 'var(--id-bg-surface)',
                            border: '1px solid rgba(180, 255, 190, 0.1)'
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                color: 'var(--id-text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}
                            >
                              {item.name}
                            </div>
                            <div
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.68rem',
                                color: 'var(--id-text-secondary)'
                              }}
                            >
                              ₹{item.price} • GST {item.gst}% • HSN {item.hsn}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 6,
                                background: 'rgba(180, 255, 190, 0.06)',
                                border: '1px solid rgba(180, 255, 190, 0.14)',
                                borderRadius: 8,
                                padding: '3px 6px'
                              }}
                            >
                              <button
                                type="button"
                                aria-label={`Remove one ${item.name}`}
                                onClick={() => handleUpdateQty(item.id, -1)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--id-text-primary)',
                                  cursor: 'pointer',
                                  display: 'flex'
                                }}
                              >
                                <Minus size={12} />
                              </button>
                              <span
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.78rem',
                                  minWidth: 16,
                                  textAlign: 'center'
                                }}
                              >
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add one ${item.name}`}
                                onClick={() => handleUpdateQty(item.id, 1)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--id-emerald-highlight)',
                                  cursor: 'pointer',
                                  display: 'flex'
                                }}
                              >
                                <Plus size={12} />
                              </button>
                            </div>

                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.86rem',
                                fontWeight: 600,
                                color: 'var(--id-emerald-highlight)',
                                minWidth: 64,
                                textAlign: 'right'
                              }}
                            >
                              ₹{(item.price * item.qty).toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Real-Time GST & Settlement Breakdown */}
                <div
                  style={{
                    paddingTop: 14,
                    borderTop: '1px solid rgba(180, 255, 190, 0.14)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.82rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--id-text-secondary)' }}>
                      <span>Taxable Subtotal</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--id-text-primary)' }}>
                        ₹{previewTotals.subTotal.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {!isInterState ? (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--id-text-secondary)' }}>
                          <span>CGST (Central Share)</span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>
                            +₹{previewTotals.cgst.toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--id-text-secondary)' }}>
                          <span>SGST (State Share)</span>
                          <span style={{ fontFamily: 'var(--font-mono)' }}>
                            +₹{previewTotals.sgst.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--id-mint)' }}>
                        <span>IGST (Integrated 100%)</span>
                        <span style={{ fontFamily: 'var(--font-mono)' }}>
                          +₹{previewTotals.igst.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--id-text-secondary)' }}>
                      <span>Rupee Round-Off</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>
                        {previewTotals.roundOff >= 0
                          ? `+₹${previewTotals.roundOff}`
                          : `-₹${Math.abs(previewTotals.roundOff)}`}
                      </span>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        paddingTop: 8,
                        marginTop: 4,
                        borderTop: '1px solid rgba(180, 255, 190, 0.14)'
                      }}
                    >
                      <span style={{ fontSize: '0.96rem', fontWeight: 600, color: 'var(--id-text-primary)' }}>Grand Total</span>
                      <span
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: '2.3rem',
                          lineHeight: 1,
                          color: '#39F500'
                        }}
                      >
                        ₹{previewTotals.grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* 4 Settlement Methods: Cash, UPI, Card, Khata */}
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.66rem',
                        color: 'var(--id-text-secondary)',
                        letterSpacing: '0.08em',
                        marginBottom: 8
                      }}
                    >
                      PAYMENT MODE
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
                      {(
                        [
                          { id: 'CASH', icon: Coins },
                          { id: 'UPI', icon: QrCode },
                          { id: 'CARD', icon: CreditCard },
                          { id: 'KHATA', icon: BookOpen }
                        ] as const
                      ).map(m => {
                        const Icon = m.icon;
                        const active = selectedPaymentMode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setSelectedPaymentMode(m.id)}
                            style={{
                              padding: '9px 6px',
                              borderRadius: 10,
                              background: active ? '#39F500' : 'rgba(7, 19, 13, 0.9)',
                              color: active ? '#030B07' : '#F3F3EF',
                              border: active
                                ? '1px solid #73FF75'
                                : '1px solid rgba(180, 255, 190, 0.16)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 4,
                              transition: 'all 0.18s ease'
                            }}
                          >
                            <Icon size={14} />
                            <span>{m.id}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Dynamic Mode-Specific Counter Readout (Real NPCI UPI QR or Khata Credit Ledger) */}
                    {selectedPaymentMode === 'UPI' && upiQrDataUrl && demoItems.length > 0 && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: '10px 12px',
                          borderRadius: 12,
                          background: 'rgba(0, 61, 35, 0.34)',
                          border: '1px solid rgba(115, 255, 117, 0.28)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12
                        }}
                      >
                        <img
                          src={upiQrDataUrl}
                          alt="Dynamic NPCI UPI QR Code"
                          width={56}
                          height={56}
                          style={{ borderRadius: 8, flexShrink: 0 }}
                        />
                        <div style={{ fontSize: '0.75rem', lineHeight: 1.4 }}>
                          <div style={{ fontWeight: 600, color: 'var(--id-text-primary)' }}>
                            Dynamic NPCI UPI QR • ₹{previewTotals.grandTotal.toLocaleString('en-IN')}
                          </div>
                          <div style={{ color: 'var(--id-text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.66rem' }}>
                            upi://pay?pa=apexsupermart@upi&amp;am={previewTotals.grandTotal}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedPaymentMode === 'KHATA' && demoItems.length > 0 && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: '10px 12px',
                          borderRadius: 12,
                          background: 'rgba(0, 61, 35, 0.34)',
                          border: '1px solid rgba(184, 255, 208, 0.28)',
                          fontSize: '0.75rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--id-text-primary)' }}>
                            Khata Party: Sharma Infotech
                          </div>
                          <div style={{ color: 'var(--id-text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '0.66rem' }}>
                            Limit: ₹1,50,000 • Prior Due: ₹24,500
                          </div>
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--id-emerald-highlight)', fontWeight: 600 }}>
                          New: ₹{(24500 + previewTotals.grandTotal).toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Print Thermal Receipt Trigger */}
                  <button
                    type="button"
                    onClick={triggerThermalPrint}
                    disabled={demoItems.length === 0 || isPrinting}
                    className="id-btn-primary"
                    style={{
                      width: '100%',
                      padding: '13px 20px',
                      opacity: demoItems.length === 0 ? 0.5 : 1
                    }}
                  >
                    <Printer size={17} />
                    <span>
                      {isPrinting
                        ? 'Formatting 80mm ESC/POS Stream...'
                        : `Complete & Print Thermal Receipt (${selectedPaymentMode})`}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Animated Physical 80mm Thermal Receipt Ejection Drawer */}
            {receiptGenerated && (
              <div
                style={{
                  padding: '28px 24px',
                  background: 'rgba(2, 8, 5, 0.92)',
                  borderTop: '1px dashed rgba(115, 255, 117, 0.35)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 28
                }}
              >
                <div
                  style={{
                    background: '#F7FAF7',
                    color: '#0B1911',
                    width: 330,
                    padding: '20px 22px',
                    borderRadius: '4px 4px 12px 12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85)',
                    animation: 'idReceiptSlide 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                  }}
                >
                  <div
                    style={{
                      textAlign: 'center',
                      borderBottom: '1px dashed #64746C',
                      paddingBottom: 10,
                      marginBottom: 10
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>APEX SUPERMART</div>
                    <div style={{ fontSize: '0.68rem', color: '#4B5E54' }}>
                      GSTIN: 27AAACA1234A1Z5 • PUN-01
                    </div>
                  </div>

                  <div style={{ marginBottom: 8, fontSize: '0.7rem' }}>
                    <div>BILL: INV/PUN-01/26-27/0379</div>
                    <div>
                      MODE: {selectedPaymentMode}{' '}
                      {selectedPaymentMode === 'KHATA' ? '(LEDGER DEBIT)' : '• SETTLED'}
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: '1px dashed #8FA097',
                      borderBottom: '1px dashed #8FA097',
                      padding: '8px 0',
                      marginBottom: 8
                    }}
                  >
                    {demoItems.map(it => (
                      <div
                        key={it.id}
                        style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}
                      >
                        <span>
                          {it.name.slice(0, 18)} ×{it.qty}
                        </span>
                        <span>₹{(it.price * it.qty).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem' }}>
                    <span>{isInterState ? 'IGST:' : 'CGST+SGST:'}</span>
                    <span>₹{previewTotals.taxTotal}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      marginTop: 6
                    }}
                  >
                    <span>NET TOTAL</span>
                    <span>₹{previewTotals.grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div style={{ maxWidth: 320 }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      color: '#39F500',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.74rem',
                      marginBottom: 8
                    }}
                  >
                    <CheckCircle2 size={16} />
                    <span>ESC/POS 48-COL STREAM READY</span>
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--id-text-secondary)', lineHeight: 1.55, marginBottom: 14 }}>
                    In production, this receipt streams directly over USB or TCP 9100 to 80mm/58mm thermal
                    printers while decrementing branch stock and recording an immutable audit entry.
                  </p>
                  <button
                    type="button"
                    onClick={() => setReceiptGenerated(false)}
                    className="id-btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '0.78rem' }}
                  >
                    Dismiss Receipt Preview
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
