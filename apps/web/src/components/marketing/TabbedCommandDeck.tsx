'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  ArrowUpRight,
  Barcode,
  Banknote,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Monitor,
  Plus,
  Minus,
  Printer,
  QrCode,
  Search,
  Store,
  Terminal,
  Trash2,
  Wifi,
  AlertCircle
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

export type DeckTab = 'pos' | 'downloads' | 'trial' | 'faq';

interface TabbedCommandDeckProps {
  activeTab: DeckTab;
  setActiveTab: (t: DeckTab) => void;
  theme: 'dark' | 'light';
}

interface PosItem {
  id: string;
  sku: string;
  name: string;
  hsn: string;
  price: number;
  gst: number;
  qty: number;
}

const PRESETS: Omit<PosItem, 'qty'>[] = [
  { id: 'p1', sku: '8901030456123', name: 'Logitech M220 Silent Mouse', hsn: '84716060', price: 840, gst: 18 },
  { id: 'p2', sku: '890103045612', name: 'Daawat Basmati Rice (5kg)', hsn: '10063020', price: 450, gst: 5 },
  { id: 'p3', sku: '890126201005', name: 'Amul Salted Butter (500g)', hsn: '04051000', price: 280, gst: 12 },
  { id: 'p4', sku: '890105885230', name: 'Tata Salt 1kg Vacuum Pack', hsn: '25010010', price: 28, gst: 0 },
  { id: 'p5', sku: '890224410055', name: 'Dolo 650 Tablets (Strip 15)', hsn: '30049099', price: 32, gst: 12 },
  { id: 'p6', sku: '890435200118', name: 'boAt Earbuds TWS Wireless', hsn: '85183000', price: 1299, gst: 18 }
];

const STATES = [
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '07', name: 'Delhi NCR' },
  { code: '24', name: 'Gujarat' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '36', name: 'Telangana' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '19', name: 'West Bengal' }
];

const FAQS = [
  {
    q: 'What is included in the 7-day free trial?',
    a: 'Full access to Web POS, multi-slab GST (0–28% CGST/SGST/IGST), dynamic UPI QR, Khata credit, inventory locking, and GSTR-1 exports — zero card required.'
  },
  {
    q: 'Will InvoDesk keep billing if internet disconnects?',
    a: 'Yes. The desktop engine commits every sale locally to SQLite WAL with a 5,000-invoice outbox queue and syncs idempotently when connectivity returns.'
  },
  {
    q: 'Can I use standard 80mm thermal printers & USB barcode scanners?',
    a: 'Yes. Any USB HID keyboard-wedge barcode scanner and 80mm ESC/POS USB/TCP thermal printer works out of the box.'
  },
  {
    q: 'Which operating systems are supported?',
    a: 'Windows 10/11 (64-bit .exe, 100 MB), Linux Debian/Ubuntu (.deb, 86 MB), and Linux Universal (AppImage, 120 MB), plus any modern browser via /pos.'
  }
];

export const TabbedCommandDeck: React.FC<TabbedCommandDeckProps> = ({
  activeTab,
  setActiveTab,
  theme
}) => {
  // POS state
  const [searchQuery, setSearchQuery] = useState('');
  const [isInterState, setIsInterState] = useState(false);
  const [payMode, setPayMode] = useState<'CASH' | 'UPI' | 'CARD' | 'KHATA'>('UPI');
  const [upiQr, setUpiQr] = useState('');
  const [printing, setPrinting] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [cart, setCart] = useState<PosItem[]>([
    { ...PRESETS[1], qty: 1 },
    { ...PRESETS[2], qty: 2 },
    { ...PRESETS[0], qty: 1 }
  ]);

  // OS detection
  const [detectedOs, setDetectedOs] = useState<'win' | 'linux'>('linux');
  useEffect(() => {
    if (typeof navigator !== 'undefined' && /Win/i.test(navigator.userAgent)) {
      setDetectedOs('win');
    }
  }, []);

  // Trial form state
  const [form, setForm] = useState({
    businessName: '',
    ownerName: '',
    email: '',
    phone: '',
    businessCategory: 'Supermarket & Grocery',
    gstin: '',
    stateCode: '27',
    password: ''
  });
  const [formStatus, setFormStatus] = useState<'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errMsg, setErrMsg] = useState('');
  const [successData, setSuccessData] = useState<{
    token: string;
    tenantId: string;
    businessName: string;
    terminalCode: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const totals = useMemo(() => {
    let sub = 0;
    let tax = 0;
    for (const it of cart) {
      const s = it.price * it.qty;
      sub += s;
      tax += (s * it.gst) / 100;
    }
    const grand = Math.round(sub + tax);
    return {
      sub,
      tax: Number(tax.toFixed(2)),
      cgst: Number((tax / 2).toFixed(2)),
      sgst: Number((tax / 2).toFixed(2)),
      grand
    };
  }, [cart]);

  useEffect(() => {
    const uri = `upi://pay?pa=apexsupermart@upi&pn=Apex%20Supermart&am=${Math.max(0, totals.grand).toFixed(2)}&cu=INR&tn=INV-0379`;
    QRCode.toDataURL(uri, { width: 96, margin: 1, color: { dark: '#030B07', light: '#F3F3EF' } })
      .then(setUpiQr)
      .catch(() => {});
  }, [totals.grand]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PRESETS;
    return PRESETS.filter(p => p.name.toLowerCase().includes(q) || p.sku.includes(q));
  }, [searchQuery]);

  const addProduct = (p: Omit<PosItem, 'qty'>) => {
    setCart(prev => {
      const ex = prev.find(i => i.sku === p.sku);
      if (ex) return prev.map(i => (i.sku === p.sku ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { ...p, id: `${p.id}_${Date.now()}`, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(prev =>
      prev
        .map(i => (i.id === id ? (i.qty + delta > 0 ? { ...i, qty: i.qty + delta } : null) : i))
        .filter(Boolean) as PosItem[]
    );
  };

  const submitTrial = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('SUBMITTING');
    setErrMsg('');
    try {
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: form.businessName.trim(),
          ownerName: form.ownerName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          businessCategory: form.businessCategory,
          gstin: form.gstin.trim().toUpperCase(),
          stateCode: form.stateCode,
          password: form.password
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not activate free week.');
      setSuccessData({
        token: data.token,
        tenantId: data.tenant.id,
        businessName: data.tenant.name,
        terminalCode: data.terminal?.terminalCode || 'TRM-01'
      });
      if (typeof window !== 'undefined') {
        localStorage.setItem('invodesk_auth_token', data.token);
        localStorage.setItem('invodesk_tenant_id', data.tenant.id);
      }
      setFormStatus('SUCCESS');
    } catch (err: unknown) {
      setErrMsg(err instanceof Error ? err.message : 'Activation error');
      setFormStatus('ERROR');
    }
  };

  return (
    <section
      id="command-deck"
      style={{
        position: 'relative',
        zIndex: 3,
        padding: 'clamp(64px, 9vh, 110px) 0'
      }}
    >
      <div className="id-container">
        {/* Section Header + Segmented Tab Controls */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 24,
            marginBottom: 28
          }}
        >
          <div>
            <div className="id-eyebrow" style={{ marginBottom: 12 }}>
              INTERACTIVE PRODUCT STUDIO
            </div>
            <h2 className="id-headline-lg">
              Test, download, or <span className="id-serif-accent">launch.</span>
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="InvoDesk Studio Tabs"
            style={{
              display: 'inline-flex',
              flexWrap: 'wrap',
              gap: 6,
              padding: 6,
              borderRadius: 999,
              background: 'var(--id-bg-surface)',
              border: '1px solid var(--id-border)'
            }}
          >
            {(
              [
                { id: 'pos', label: '01 Live POS' },
                { id: 'downloads', label: '02 Desktop Builds' },
                { id: 'trial', label: '03 7-Day Free Pass' },
                { id: 'faq', label: '04 FAQ' }
              ] as const
            ).map(t => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: 999,
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: active ? 700 : 500,
                    background: active ? 'var(--id-green-primary)' : 'transparent',
                    color: active ? '#030B07' : 'var(--id-text-secondary)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unified Studio Glass Frame */}
        <div className="id-glass-card" style={{ overflow: 'hidden' }}>
          {/* TAB 01: LIVE INTERACTIVE POS */}
          {activeTab === 'pos' && (
            <div id="live-demo">
              <div
                style={{
                  padding: '14px 22px',
                  background: 'var(--id-bg-surface-deep)',
                  borderBottom: '1px solid var(--id-border-subtle)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 14
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <BrandLogo variant="mark" height={24} width={24} isDark={theme === 'dark'} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--id-text-primary)' }}>
                    Terminal PUN-01
                  </span>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: 'rgba(57, 245, 0, 0.12)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.65rem',
                      color: 'var(--id-emerald-highlight)'
                    }}
                  >
                    <Wifi size={11} />
                    WAL ACTIVE
                  </span>
                </div>

                <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
                  <Search
                    size={14}
                    color="var(--id-text-secondary)"
                    style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search SKU or product..."
                    aria-label="Search POS products"
                    style={{
                      width: '100%',
                      padding: '7px 12px 7px 34px',
                      borderRadius: 999,
                      background: 'var(--id-bg-surface)',
                      border: '1px solid var(--id-border)',
                      color: 'var(--id-text-primary)',
                      fontSize: '0.8rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setIsInterState(!isInterState)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 999,
                      background: 'var(--id-bg-surface)',
                      border: '1px solid var(--id-border-strong)',
                      color: 'var(--id-emerald-highlight)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      cursor: 'pointer'
                    }}
                  >
                    {isInterState ? 'INTER-STATE: IGST' : 'INTRA-STATE: CGST+SGST'}
                  </button>
                  <Link href="/pos" className="id-btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
                    <Store size={13} color="var(--id-green-primary)" />
                    <span>Full POS</span>
                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </div>

              <div className="id-pos-grid" style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr' }}>
                {/* Left Catalogue */}
                <div
                  style={{
                    padding: 22,
                    borderRight: '1px solid var(--id-border-subtle)',
                    background: 'var(--id-bg-surface-deep)'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 14,
                      fontSize: '0.76rem',
                      color: 'var(--id-text-secondary)'
                    }}
                  >
                    <Barcode size={16} color="var(--id-green-primary)" />
                    <span>Click any SKU tile to simulate a USB barcode wedge scan</span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))',
                      gap: 10
                    }}
                  >
                    {filtered.map(prod => {
                      const inCart = cart.find(i => i.sku === prod.sku);
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => addProduct(prod)}
                          style={{
                            textAlign: 'left',
                            padding: 12,
                            borderRadius: 12,
                            background: 'var(--id-bg-surface)',
                            border: inCart ? '1px solid var(--id-border-strong)' : '1px solid var(--id-border-subtle)',
                            color: 'var(--id-text-primary)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            gap: 8
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--id-text-secondary)' }}>
                              GST {prod.gst}%
                            </span>
                            {inCart && (
                              <span
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.62rem',
                                  fontWeight: 700,
                                  padding: '1px 6px',
                                  borderRadius: 999,
                                  background: 'var(--id-green-primary)',
                                  color: '#030B07'
                                }}
                              >
                                ×{inCart.qty}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.3 }}>{prod.name}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--id-emerald-highlight)' }}>
                              ₹{prod.price}
                            </span>
                            <span style={{ fontSize: '0.68rem', color: 'var(--id-text-secondary)' }}>+ Scan</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Right Cart & Settlement */}
                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <span className="id-mono-tag" style={{ fontSize: '0.68rem' }}>
                        ACTIVE CART ({cart.reduce((a, b) => a + b.qty, 0)} ITEMS)
                      </span>
                      <button
                        type="button"
                        onClick={() => setCart([])}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--id-text-secondary)',
                          fontSize: '0.72rem',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4
                        }}
                      >
                        <Trash2 size={12} /> Clear
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 185, overflowY: 'auto' }}>
                      {cart.map(it => (
                        <div
                          key={it.id}
                          style={{
                            padding: '8px 10px',
                            borderRadius: 10,
                            background: 'var(--id-bg-surface)',
                            border: '1px solid var(--id-border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--id-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {it.name}
                            </div>
                            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--id-text-secondary)' }}>
                              ₹{it.price} • GST {it.gst}%
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <button
                              type="button"
                              onClick={() => updateQty(it.id, -1)}
                              aria-label="Decrease"
                              style={{ width: 22, height: 22, borderRadius: 6, border: '1px solid var(--id-border)', background: 'transparent', color: 'var(--id-text-primary)', cursor: 'pointer' }}
                            >
                              -
                            </button>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.76rem', minWidth: 14, textAlign: 'center' }}>
                              {it.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(it.id, 1)}
                              aria-label="Increase"
                              style={{ width: 22, height: 22, borderRadius: 6, border: '1px solid var(--id-border)', background: 'transparent', color: 'var(--id-text-primary)', cursor: 'pointer' }}
                            >
                              +
                            </button>
                            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.8rem', minWidth: 52, textAlign: 'right', color: 'var(--id-emerald-highlight)' }}>
                              ₹{it.price * it.qty}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--id-border-subtle)', paddingTop: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 4 }}>
                      <span>Subtotal</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>₹{totals.sub.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 10 }}>
                      <span>{isInterState ? 'IGST' : 'CGST + SGST'}</span>
                      <span style={{ fontFamily: 'var(--font-mono)' }}>+₹{totals.tax}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                      <span style={{ fontWeight: 600 }}>Grand Total</span>
                      <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '2.1rem', color: 'var(--id-green-primary)' }}>
                        ₹{totals.grand.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 12 }}>
                      {(
                        [
                          { id: 'CASH', icon: Banknote },
                          { id: 'UPI', icon: QrCode },
                          { id: 'CARD', icon: CreditCard },
                          { id: 'KHATA', icon: BookOpen }
                        ] as const
                      ).map(m => {
                        const Icon = m.icon;
                        const active = payMode === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setPayMode(m.id)}
                            style={{
                              padding: '7px 4px',
                              borderRadius: 9,
                              background: active ? 'var(--id-green-primary)' : 'var(--id-bg-surface)',
                              color: active ? '#030B07' : 'var(--id-text-primary)',
                              border: '1px solid var(--id-border)',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.68rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 3
                            }}
                          >
                            <Icon size={13} />
                            <span>{m.id}</span>
                          </button>
                        );
                      })}
                    </div>

                    {payMode === 'UPI' && upiQr && cart.length > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: 8,
                          borderRadius: 10,
                          background: 'var(--id-bg-surface)',
                          border: '1px solid var(--id-border-subtle)',
                          marginBottom: 12
                        }}
                      >
                        <img src={upiQr} alt="NPCI UPI QR" width={46} height={46} style={{ borderRadius: 6 }} />
                        <div style={{ fontSize: '0.72rem' }}>
                          <div style={{ fontWeight: 600, color: 'var(--id-text-primary)' }}>Dynamic NPCI UPI QR</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', color: 'var(--id-text-secondary)' }}>
                            Ready to scan • ₹{totals.grand}
                          </div>
                        </div>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={cart.length === 0}
                      onClick={() => {
                        setPrinting(true);
                        setReceiptOpen(true);
                        setTimeout(() => setPrinting(false), 900);
                      }}
                      className="id-btn-primary"
                      style={{ width: '100%', padding: '12px 16px' }}
                    >
                      <Printer size={16} />
                      <span>{printing ? 'Spooling 80mm ESC/POS...' : `Settle & Print ₹${totals.grand.toLocaleString('en-IN')}`}</span>
                    </button>

                    {receiptOpen && cart.length > 0 && (
                      <div
                        style={{
                          marginTop: 12,
                          padding: '12px 14px',
                          borderRadius: 10,
                          background: '#F7F5EE',
                          color: '#111813',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.68rem',
                          border: '1px dashed rgba(17, 24, 19, 0.25)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 6 }}>
                          <span>80MM ESC/POS · INV-0379</span>
                          <button
                            type="button"
                            onClick={() => setReceiptOpen(false)}
                            style={{ background: 'none', border: 'none', color: '#111813', cursor: 'pointer', fontWeight: 700 }}
                          >
                            ✕
                          </button>
                        </div>
                        {cart.map(it => (
                          <div key={it.id} style={{ display: 'flex', justifyContent: 'space-between', lineHeight: 1.5 }}>
                            <span>{it.qty}× {it.name.slice(0, 20)}</span>
                            <span>₹{it.price * it.qty}</span>
                          </div>
                        ))}
                        <div style={{ borderTop: '1px dashed #111813', marginTop: 6, paddingTop: 6, display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                          <span>PAID ({payMode})</span>
                          <span>₹{totals.grand.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 02: NATIVE DESKTOP DOWNLOADS */}
          {activeTab === 'downloads' && (
            <div id="desktop-downloads" style={{ padding: 'clamp(24px, 4vw, 38px)' }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: 20
                }}
              >
                {[
                  {
                    os: 'Windows 10 / 11',
                    sub: '64-bit Executable (.exe) • 100 MB',
                    desc: 'Standalone counter client with isolated %APPDATA% SQLite storage & USB HID barcode listener.',
                    href: '/downloads/invodesk-setup.exe',
                    file: 'InvoDeskPOS-1.0.0-win-x64.exe',
                    rec: detectedOs === 'win',
                    Icon: Monitor
                  },
                  {
                    os: 'Linux Debian / Ubuntu',
                    sub: 'Debian Package (.deb) • 86 MB',
                    desc: 'Native package for Ubuntu 20.04+ & Debian 11+ with desktop launcher & /dev/usb/lp0 printer access.',
                    href: '/downloads/invodesk-pos.deb',
                    file: 'InvoDeskPOS-1.0.0-linux-amd64.deb',
                    rec: detectedOs === 'linux',
                    Icon: Terminal
                  },
                  {
                    os: 'Linux Universal',
                    sub: 'Portable AppImage • 120 MB',
                    desc: 'Zero-installation portable binary for Fedora, Arch, RHEL & any 64-bit Linux counter system.',
                    href: '/downloads/invodesk-pos.AppImage',
                    file: 'InvoDeskPOS-1.0.0-x86_64.AppImage',
                    rec: false,
                    Icon: Download
                  }
                ].map(b => {
                  const Icon = b.Icon;
                  return (
                    <div
                      key={b.os}
                      style={{
                        padding: 24,
                        borderRadius: 14,
                        background: 'var(--id-bg-surface)',
                        border: b.rec ? '1px solid var(--id-border-strong)' : '1px solid var(--id-border-subtle)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 18
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                          <Icon size={20} color="var(--id-green-primary)" />
                          {b.rec && (
                            <span
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.62rem',
                                fontWeight: 700,
                                padding: '3px 9px',
                                borderRadius: 999,
                                background: 'var(--id-green-primary)',
                                color: '#030B07'
                              }}
                            >
                              RECOMMENDED
                            </span>
                          )}
                        </div>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.3rem', marginBottom: 4 }}>
                          {b.os}
                        </h3>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: 'var(--id-emerald-highlight)', marginBottom: 10 }}>
                          {b.sub}
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--id-text-secondary)', lineHeight: 1.55 }}>{b.desc}</p>
                      </div>
                      <a
                        href={b.href}
                        download={b.file}
                        className={b.rec ? 'id-btn-primary' : 'id-btn-secondary'}
                        style={{ width: '100%', padding: '12px 16px' }}
                      >
                        <Download size={15} />
                        <span>Download {b.os.split(' ')[0]}</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 03: 7-DAY FREE WEEK PASS */}
          {activeTab === 'trial' && (
            <div id="commercial-access" style={{ padding: 'clamp(24px, 4vw, 38px)' }}>
              {formStatus === 'SUCCESS' && successData ? (
                <div style={{ textAlign: 'center', padding: '18px 0' }}>
                  <CheckCircle2 size={36} color="var(--id-green-primary)" style={{ marginBottom: 12 }} />
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.65rem', marginBottom: 8 }}>
                    {successData.businessName} is live.
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--id-text-secondary)', marginBottom: 20 }}>
                    Terminal <strong style={{ color: 'var(--id-text-primary)' }}>{successData.terminalCode}</strong> provisioned with 7-day trial access.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
                    <button
                      type="button"
                      className="id-btn-secondary"
                      onClick={() => {
                        navigator.clipboard.writeText(successData.token);
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }}
                    >
                      {copied ? <Check size={14} color="var(--id-green-primary)" /> : <Copy size={14} />}
                      <span>{copied ? 'JWT Copied' : 'Copy Session JWT'}</span>
                    </button>
                    <Link href="/pos" className="id-btn-primary">
                      <span>Open Web POS</span>
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitTrial} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                  <input
                    className="id-input"
                    required
                    placeholder="Business Name *"
                    value={form.businessName}
                    onChange={e => setForm({ ...form, businessName: e.target.value })}
                  />
                  <input
                    className="id-input"
                    required
                    placeholder="Owner Name *"
                    value={form.ownerName}
                    onChange={e => setForm({ ...form, ownerName: e.target.value })}
                  />
                  <input
                    className="id-input"
                    required
                    type="email"
                    placeholder="Work Email *"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                  <input
                    className="id-input"
                    required
                    placeholder="Phone (+91...) *"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                  />
                  <select
                    className="id-select"
                    value={form.stateCode}
                    onChange={e => setForm({ ...form, stateCode: e.target.value })}
                  >
                    {STATES.map(s => (
                      <option key={s.code} value={s.code}>
                        {s.code} — {s.name}
                      </option>
                    ))}
                  </select>
                  <input
                    className="id-input"
                    placeholder="GSTIN (Optional)"
                    maxLength={15}
                    value={form.gstin}
                    onChange={e => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
                  />
                  <input
                    className="id-input"
                    required
                    type="password"
                    minLength={6}
                    placeholder="Admin Password (min 6 chars) *"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                  />
                  <button type="submit" disabled={formStatus === 'SUBMITTING'} className="id-btn-primary">
                    <span>{formStatus === 'SUBMITTING' ? 'Provisioning...' : 'Activate 7-Day Free Pass'}</span>
                    <ArrowUpRight size={15} />
                  </button>
                  {formStatus === 'ERROR' && (
                    <div style={{ gridColumn: '1 / -1', color: '#FF7B7B', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <AlertCircle size={14} /> {errMsg}
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {/* TAB 04: COMPACT FAQ */}
          {activeTab === 'faq' && (
            <div id="faq" style={{ padding: 'clamp(20px, 3.5vw, 34px)' }}>
              {FAQS.map((f, idx) => {
                const open = openFaq === idx;
                return (
                  <div
                    key={f.q}
                    style={{
                      borderBottom: idx < FAQS.length - 1 ? '1px solid var(--id-border-subtle)' : 'none',
                      padding: '14px 0'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      style={{
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 16,
                        cursor: 'pointer',
                        color: 'var(--id-text-primary)',
                        fontFamily: 'var(--font-serif)',
                        fontWeight: 700,
                        fontSize: '1.08rem'
                      }}
                    >
                      <span>{f.q}</span>
                      {open ? <Minus size={16} color="var(--id-green-primary)" /> : <Plus size={16} />}
                    </button>
                    {open && (
                      <p style={{ marginTop: 8, fontSize: '0.86rem', color: 'var(--id-text-secondary)', lineHeight: 1.6, maxWidth: 740 }}>
                        {f.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
