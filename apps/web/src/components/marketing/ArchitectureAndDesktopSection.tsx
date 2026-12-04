'use client';

import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  RefreshCw,
  Download,
  Monitor,
  Terminal,
  Layers,
  ShieldCheck,
  Database,
  Printer,
  BookOpen,
  Coins,
  Store,
  CheckCircle2,
  Code2,
  ArrowUpRight
} from 'lucide-react';
import { MagneticWrap, SpotlightCard } from './MagneticWrap';

const BRANCH_NODES = [
  {
    id: 'pune',
    code: 'PUN-01',
    name: 'Apex Flagship Store — Pune',
    role: 'Primary Retail & Supermarket',
    gstin: '27AAACA1234A1Z5 (State 27)',
    sequence: 'INV/PUN-01/26-27/0378',
    terminals: '3 Active Counter Terminals',
    catalog: 'Isolated Branch Stock + Shared Master SKU',
    syncLatency: '18ms PostgreSQL Row-Lock'
  },
  {
    id: 'mumbai',
    code: 'MUM-02',
    name: 'Apex Express — Andheri West',
    role: 'High-Velocity Express Counter',
    gstin: '27AAACA1234A1Z5 (State 27)',
    sequence: 'INV/MUM-02/26-27/0194',
    terminals: '2 Active Counter Terminals',
    catalog: 'Express FMCG & Accessories Subset',
    syncLatency: '22ms Idempotent Outbox'
  },
  {
    id: 'bengaluru',
    code: 'BLR-03',
    name: 'Apex Wholesale Hub — Bengaluru',
    role: 'Inter-State B2B & Wholesale',
    gstin: '29AAACA1234A1Z9 (State 29)',
    sequence: 'INV/BLR-03/26-27/0089',
    terminals: '4 Active Counter Terminals',
    catalog: 'Bulk Carton & B2B IGST Pricing',
    syncLatency: '29ms Cross-State Sync'
  }
];

const OFFLINE_STEPS = [
  { step: 1, title: 'Network drops', state: 'OFFLINE', desc: 'Broadband link disconnects mid-rush.' },
  { step: 2, title: 'Offline WAL engages', state: 'OFFLINE', desc: 'Embedded SQLite WAL takes full authority.' },
  { step: 3, title: 'POS keeps billing', state: 'OFFLINE', desc: 'Cashier scans SKUs & prints 80mm thermal bills.' },
  { step: 4, title: 'Stored in local_outbox', state: 'OFFLINE', desc: 'Provisional IDs queued safely on disk (0600).' },
  { step: 5, title: 'Connectivity returns', state: 'RECONNECTING', desc: 'Health probe detects Fastify API gateway.' },
  { step: 6, title: 'Idempotent push', state: 'SYNCING', desc: 'clientTransactionId drains without duplicates.' },
  { step: 7, title: 'Cloud synchronized', state: 'ONLINE', desc: 'PostgreSQL 16 & all branches unified.' }
];

const ENGINEERING_PILLARS = [
  {
    id: 'sqlite',
    num: '01',
    title: 'Offline-First SQLite WAL',
    icon: Database,
    ownerSummary:
      'Your checkout counter never stops for ISP outages. Every bill saves instantaneously to your counter PC and syncs automatically later.',
    techSpec:
      'Node 24 native node:sqlite in PRAGMA journal_mode = WAL with 0600 file permissions, atomic VACUUM INTO online backups, and up to 5,000 queued mutations per terminal.',
    visualCode: `PRAGMA journal_mode = WAL;\nINSERT INTO local_outbox (id, provisional_id, status)\nVALUES ('tx_98a1', 'PROV/PUN-01/26-27/T1-0042', 'PENDING');`
  },
  {
    id: 'gst',
    num: '02',
    title: 'Multi-Rate GST & GSTR-1',
    icon: Coins,
    ownerSummary:
      'Automatic CGST, SGST, and inter-state IGST across 0%, 5%, 12%, 18%, and 28% slabs — ready for your accountant’s monthly GSTR-1 filing.',
    techSpec:
      'Deterministic @invodesk/gst engine supporting both tax-exclusive and reverse tax-inclusive MRP extraction, HSN-code aggregation, and Indian Rupee nearest-integer roundOff.',
    visualCode: `slab: 18% -> Intra-State: CGST 9% (₹1,160.10) + SGST 9% (₹1,160.10)\nHSN 84716060 • RoundOff: -₹0.20 • GSTR-1 Ready`
  },
  {
    id: 'locks',
    num: '03',
    title: 'Multi-Branch Inventory Locks',
    icon: Store,
    ownerSummary:
      'Run multiple billing counters simultaneously in the same store without two cashiers ever double-selling the last item on the shelf.',
    techSpec:
      'PostgreSQL 16 transactional row-level locking (SELECT ... FOR UPDATE) across Product and InvoiceSequence tables — verified across 15 concurrent POS terminals per branch.',
    visualCode: `BEGIN TRANSACTION;\nSELECT current_stock FROM "Product" WHERE id = $1 FOR UPDATE;\n-- Zero invoice sequence collisions under 15x concurrency`
  },
  {
    id: 'hardware',
    num: '04',
    title: 'Thermal ESC/POS & Barcode',
    icon: Printer,
    ownerSummary:
      'Plug in your USB barcode gun and 80mm or 58mm thermal receipt printer for crisp counter slips and automatic cash drawer opening.',
    techSpec:
      'USB HID keyboard-wedge burst detector (<40ms keystroke window, physically verified) + raw binary ESC/POS encoder (48-col 80mm / 32-col 58mm, TCP 9100 & RJ11 drawer pulse).',
    visualCode: `ESC @  |  GS V 0 (Paper Cut)  |  ESC p 0 25 250 (Drawer Kick)\nHID Wedge Burst: 13 chars in 19ms -> SKU 8901030456123`
  },
  {
    id: 'khata',
    num: '05',
    title: 'Customer Khata Ledger',
    icon: BookOpen,
    ownerSummary:
      'Replace paper credit notebooks with digital customer credit limits, instant running balances, partial settlements, and WhatsApp bill links.',
    techSpec:
      'Atomic Customer.currentBalance updates linked to CREDIT_KHATA invoices and KHATA_SETTLEMENT payment records, plus pre-formatted @invodesk/billing WhatsApp share URLs.',
    visualCode: `Customer: Sharma Infotech • Credit Limit: ₹1,50,000\nCurrent Balance: ₹24,500 • Mode: KHATA_SETTLEMENT`
  },
  {
    id: 'audit',
    num: '06',
    title: 'Audited Returns & Reversals',
    icon: ShieldCheck,
    ownerSummary:
      'Settled bills can never be silently deleted or tampered with at the counter. Every return or refund leaves a permanent, transparent record.',
    techSpec:
      'Settled Payment rows are immutable; corrections execute POST /api/payments/:id/reversal creating negative offsetting entries guarded by append-only PostgreSQL AuditLog triggers.',
    visualCode: `POST /api/payments/pay_882/reversal -> status: REVERSED\nTrigger: audit_log_immutable_guard (NO UPDATE / NO DELETE)`
  }
];

export const ArchitectureAndDesktopSection: React.FC = () => {
  // Section 12: Multi-branch state
  const [selectedBranch, setSelectedBranch] = useState<string>('pune');

  // Section 13: Offline-First interactive theater state
  const [offlineStepIdx, setOfflineStepIdx] = useState<number>(2); // Starts showing offline resilience clearly
  const [autoPlayOffline, setAutoPlayOffline] = useState<boolean>(true);
  const [localOutboxBills, setLocalOutboxBills] = useState<string[]>([
    'PROV/PUN-01/26-27/T1-0041 • ₹1,240',
    'PROV/PUN-01/26-27/T1-0042 • ₹685'
  ]);

  // Section 14: Engineering pillar explorer + deep technical toggle
  const [activePillarId, setActivePillarId] = useState<string>('sqlite');
  const [showTechDepth, setShowTechDepth] = useState<boolean>(true);

  // Section 16: OS detection & interactive selection
  const [detectedOS, setDetectedOS] = useState<'windows' | 'linux'>('windows');
  const [selectedOSCard, setSelectedOSCard] = useState<'windows' | 'deb' | 'appimage'>('windows');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const ua = window.navigator.userAgent.toLowerCase();
      if (ua.includes('linux')) {
        setDetectedOS('linux');
        setSelectedOSCard('deb');
      } else {
        setDetectedOS('windows');
        setSelectedOSCard('windows');
      }
    }
  }, []);

  useEffect(() => {
    if (!autoPlayOffline) return;
    const timer = setInterval(() => {
      setOfflineStepIdx(prev => (prev + 1) % OFFLINE_STEPS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [autoPlayOffline]);

  const currentBranch = BRANCH_NODES.find(b => b.id === selectedBranch) || BRANCH_NODES[0];
  const currentOffline = OFFLINE_STEPS[offlineStepIdx];
  const isOfflineMode = currentOffline.state === 'OFFLINE';
  const isSyncingMode = currentOffline.state === 'SYNCING' || currentOffline.state === 'RECONNECTING';
  const activePillar =
    ENGINEERING_PILLARS.find(p => p.id === activePillarId) || ENGINEERING_PILLARS[0];

  const handleRingOfflineBill = () => {
    setAutoPlayOffline(false);
    setOfflineStepIdx(3);
    const nextNum = 41 + localOutboxBills.length;
    const randomAmt = [340, 890, 1520, 460][localOutboxBills.length % 4];
    setLocalOutboxBills(prev => [
      `PROV/PUN-01/26-27/T1-00${nextNum} • ₹${randomAmt}`,
      ...prev.slice(0, 4)
    ]);
  };

  const handleRestoreAndSync = () => {
    setAutoPlayOffline(false);
    setOfflineStepIdx(5);
    setTimeout(() => {
      setOfflineStepIdx(6);
    }, 950);
  };

  return (
    <>
      {/* =====================================================================
          13. OFFLINE-FIRST TECHNOLOGY — "Business doesn't stop when the internet does."
          ===================================================================== */}
      <section id="offline-first" className="id-section">
        <div className="id-container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 24,
              marginBottom: 40
            }}
          >
            <div style={{ maxWidth: 680 }}>
              <div className="id-eyebrow" style={{ marginBottom: 16 }}>
                OFFLINE-FIRST SQLITE ENGINE
              </div>
              <h2 className="id-headline-xl">
                Business doesn&apos;t stop
                <br />
                when the <span className="id-serif-accent">internet does.</span>
              </h2>
            </div>

            {/* Interactive Controls to Trigger Offline Checkout & Reconnect */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button
                type="button"
                onClick={handleRingOfflineBill}
                className="id-btn-secondary"
                style={{ padding: '11px 18px', fontSize: '0.82rem' }}
              >
                <WifiOff size={15} color="#B8FFD0" />
                <span>Simulate Offline Bill</span>
              </button>
              <button
                type="button"
                onClick={handleRestoreAndSync}
                className="id-btn-primary"
                style={{ padding: '11px 20px', fontSize: '0.82rem' }}
              >
                <RefreshCw size={15} />
                <span>Restore &amp; Sync Outbox</span>
              </button>
            </div>
          </div>

          {/* 7-Step Visual Sequence Timeline */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
              gap: 8,
              marginBottom: 24
            }}
          >
            {OFFLINE_STEPS.map((s, idx) => {
              const active = idx === offlineStepIdx;
              const passed = idx <= offlineStepIdx;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => {
                    setAutoPlayOffline(false);
                    setOfflineStepIdx(idx);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '12px',
                    borderRadius: 14,
                    background: active ? 'rgba(0, 61, 35, 0.65)' : 'rgba(7, 19, 13, 0.65)',
                    border: active
                      ? '1px solid #39F500'
                      : passed
                      ? '1px solid rgba(115, 255, 117, 0.22)'
                      : '1px solid rgba(180, 255, 190, 0.09)',
                    color: 'var(--id-text-primary)',
                    cursor: 'pointer',
                    transition: 'all 0.22s ease'
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.64rem',
                      color: active ? '#39F500' : '#A5AEA7',
                      marginBottom: 4
                    }}
                  >
                    0{s.step} // {s.state}
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{s.title}</div>
                </button>
              );
            })}
          </div>

          {/* SPLIT VISUAL EXPERIENCE — LEFT: CONNECTED CLOUD | RIGHT: OFFLINE COUNTER SQLITE */}
          <div
            className="id-offline-split"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 20
            }}
          >
            {/* LEFT PANEL: Connected Cloud State */}
            <div
              className="id-glass-card"
              style={{
                padding: '30px',
                border: !isOfflineMode
                  ? '1px solid #39F500'
                  : '1px solid rgba(180, 255, 190, 0.12)',
                opacity: isOfflineMode ? 0.68 : 1,
                transition: 'all 0.35s ease'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20
                }}
              >
                <span className="id-mono-tag">LEFT // CENTRAL CLOUD STATE</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 10px',
                    borderRadius: 9999,
                    background: isOfflineMode
                      ? 'rgba(165, 174, 167, 0.12)'
                      : 'rgba(57, 245, 0, 0.16)',
                    color: isOfflineMode ? '#A5AEA7' : '#39F500',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem'
                  }}
                >
                  {isOfflineMode ? <WifiOff size={13} /> : <Wifi size={13} />}
                  {isOfflineMode
                    ? 'LINK UNREACHABLE'
                    : isSyncingMode
                    ? 'DRAINING OUTBOX...'
                    : 'POSTGRESQL 16 SYNCED'}
                </span>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2rem',
                  color: 'var(--id-text-primary)',
                  marginBottom: 10
                }}
              >
                Cloud Multi-Tenant Ledger
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--id-text-secondary)', lineHeight: 1.55, marginBottom: 22 }}>
                {isOfflineMode
                  ? 'Upstream API is temporarily unreachable. Cross-branch dashboard aggregation pauses cleanly while your local counter continues uninterrupted.'
                  : 'Idempotent /api/sync/push verifies clientTransactionId keys so replayed offline bills never duplicate tax numbers or double-deduct stock.'}
              </p>

              <div
                style={{
                  padding: '16px',
                  borderRadius: 14,
                  background: 'var(--id-bg-surface-deep)',
                  border: '1px solid rgba(180, 255, 190, 0.12)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  color: 'var(--id-mint)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--id-text-secondary)' }}>ENDPOINT</span>
                  <span>POST /api/sync/push</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--id-text-secondary)' }}>IDEMPOTENCY GUARD</span>
                  <span style={{ color: 'var(--id-emerald-highlight)' }}>tenantId_clientTransactionId</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--id-text-secondary)' }}>CLOUD QUEUE STATUS</span>
                  <span style={{ color: isOfflineMode ? '#A5AEA7' : '#39F500' }}>
                    {isOfflineMode ? 'AWAITING RECONNECT' : '0 PENDING • ALL VERIFIED'}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Offline Local SQLite Counter State */}
            <div
              className="id-glass-card"
              style={{
                padding: '30px',
                border: isOfflineMode
                  ? '1px solid #39F500'
                  : '1px solid rgba(115, 255, 117, 0.26)',
                boxShadow: isOfflineMode
                  ? '0 24px 60px rgba(0,0,0,0.75), 0 0 40px rgba(57, 245, 0, 0.16)'
                  : undefined,
                transition: 'all 0.35s ease'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20
                }}
              >
                <span className="id-mono-tag">RIGHT // LOCAL COUNTER ENGINE</span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 10px',
                    borderRadius: 9999,
                    background: 'rgba(57, 245, 0, 0.16)',
                    color: '#39F500',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem'
                  }}
                >
                  <CheckCircle2 size={13} />
                  ZERO-DOWNTIME BILLING
                </span>
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2rem',
                  color: 'var(--id-text-primary)',
                  marginBottom: 10
                }}
              >
                Embedded SQLite WAL Store
              </h3>
              <p style={{ fontSize: '0.88rem', color: 'var(--id-text-secondary)', lineHeight: 1.55, marginBottom: 18 }}>
                Cash, static/dynamic UPI QR, and card counter sales continue at full 3-second speed,
                writing provisional invoices to disk (`chmod 0600`) up to 5,000 offline bills.
              </p>

              {/* Local Outbox Queue Feed */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {localOutboxBills.slice(0, 3).map((bill, i) => (
                  <div
                    key={bill + i}
                    style={{
                      padding: '9px 12px',
                      borderRadius: 10,
                      background: 'var(--id-bg-surface-deep)',
                      border: '1px solid rgba(180, 255, 190, 0.14)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.73rem'
                    }}
                  >
                    <span style={{ color: 'var(--id-text-primary)' }}>{bill}</span>
                    <span
                      style={{
                        color: currentOffline.state === 'ONLINE' ? '#39F500' : '#B8FFD0',
                        fontSize: '0.66rem'
                      }}
                    >
                      {currentOffline.state === 'ONLINE'
                        ? 'SYNCED ✓'
                        : isSyncingMode
                        ? 'PUSHING...'
                        : 'QUEUED WAL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          15. SOCIAL PROOF AND PRODUCT MATURITY (Verified Engineering Evidence)
          ===================================================================== */}
      <section id="maturity" style={{ position: 'relative', zIndex: 3, padding: '24px 0 48px' }}>
        <div className="id-container">
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div className="id-eyebrow" style={{ justifyContent: 'center', marginBottom: 10 }}>
              VERIFIED RELEASE ENGINEERING TELEMETRY
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--id-text-secondary)' }}>
              All figures below reflect verified repository test suites, certified desktop builds, and
              hardware validation benchmarks — never synthetic customer claims.
            </p>
          </div>

          <div
            className="id-glass-card"
            style={{
              padding: 'clamp(24px, 3.5vw, 36px)',
              borderRadius: 24,
              background:
                'linear-gradient(90deg, rgba(6, 22, 14, 0.94) 0%, rgba(12, 46, 28, 0.88) 50%, rgba(6, 22, 14, 0.94) 100%)',
              border: '1px solid rgba(115, 255, 117, 0.38)',
              boxShadow:
                '0 28px 70px rgba(0, 0, 0, 0.75), 0 0 55px rgba(57, 245, 0, 0.14), inset 0 1px 0 rgba(184, 255, 208, 0.25)'
            }}
          >
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 24
              }}
            >
              {[
                {
                  metric: '79',
                  label: 'Automated Test Cases',
                  sub: '9 Vitest suites • 56/56 Desktop RC certified'
                },
                {
                  metric: '5,000',
                  label: 'Offline Queue Capacity',
                  sub: 'Local SQLite outbox mutations per terminal'
                },
                {
                  metric: '15×',
                  label: 'Branch Terminal Locks',
                  sub: 'Concurrent POS checkouts verified collision-free'
                },
                {
                  metric: '3 Builds',
                  label: 'Windows & Linux Ready',
                  sub: '.exe (100 MB) • .deb (86 MB) • AppImage (120 MB)'
                }
              ].map(item => (
                <div
                  key={item.label}
                  style={{
                    padding: '8px 14px',
                    borderLeft: '2px solid rgba(57, 245, 0, 0.45)'
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '2.8rem',
                      lineHeight: 0.95,
                      color: 'var(--id-text-primary)',
                      marginBottom: 6
                    }}
                  >
                    {item.metric}
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--id-emerald-highlight)', marginBottom: 3 }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--id-text-secondary)', lineHeight: 1.4 }}>{item.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          16. DESKTOP APPLICATION — "Your business. Your setup."
          Preserves exact real /downloads/* destinations & verified sizes!
          ===================================================================== */}
      <section id="desktop-downloads" className="id-section" style={{ paddingTop: 40 }}>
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
                STANDALONE NATIVE DESKTOP ENGINE
              </div>
              <h2 className="id-headline-xl">
                Your business.
                <br />
                Your <span className="id-serif-accent">setup.</span>
              </h2>
            </div>

            <div style={{ maxWidth: 440 }}>
              <p className="id-body-lead" style={{ fontSize: '0.94rem' }}>
                Self-contained Electron desktop builds bundling local SQLite persistence, raw USB/TCP
                ESC/POS printing, and hardened OS sandboxing.
              </p>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--id-emerald-highlight)'
                }}
              >
                DETECTED ENVIRONMENT: {detectedOS === 'linux' ? 'LINUX x86_64' : 'WINDOWS 10/11 x64'}
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 22
            }}
          >
            {/* 1. Windows 10 / 11 (.exe) */}
            <SpotlightCard
              onClick={() => setSelectedOSCard('windows')}
              style={{
                padding: '30px 26px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24,
                borderColor:
                  selectedOSCard === 'windows'
                    ? '#39F500'
                    : 'rgba(180, 255, 190, 0.16)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: 'rgba(57, 245, 0, 0.12)',
                      border: '1px solid rgba(115, 255, 117, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#39F500'
                    }}
                  >
                    <Monitor size={22} />
                  </div>
                  {detectedOS === 'windows' && (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.64rem',
                        padding: '4px 10px',
                        borderRadius: 9999,
                        background: '#39F500',
                        color: '#030B07',
                        fontWeight: 700
                      }}
                    >
                      RECOMMENDED FOR YOUR OS
                    </span>
                  )}
                </div>

                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', color: 'var(--id-text-primary)' }}>
                  Windows 10 / 11
                </h3>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    color: 'var(--id-emerald-highlight)',
                    marginTop: 4,
                    marginBottom: 14
                  }}
                >
                  64-bit Executable (.exe) • 100 MB Verified
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--id-text-secondary)', lineHeight: 1.55 }}>
                  Standalone Windows x64 counter client with isolated `%APPDATA%` SQLite storage,
                  USB HID barcode listener, and ESC/POS receipt spooling.
                </p>
              </div>

              <div>
                <MagneticWrap strength={0.14} style={{ width: '100%' }}>
                  <a
                    href="/downloads/invodesk-setup.exe"
                    download="InvoDeskPOS-1.0.0-win-x64.exe"
                    className="id-btn-primary"
                    style={{ width: '100%' }}
                  >
                    <Download size={17} />
                    <span>Download Windows (.exe)</span>
                  </a>
                </MagneticWrap>
                <div
                  style={{
                    marginTop: 10,
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    color: 'var(--id-text-secondary)'
                  }}
                >
                  SHA-256: eb05074f...aa2f75 • No .NET Required
                </div>
              </div>
            </SpotlightCard>

            {/* 2. Linux Debian / Ubuntu (.deb) */}
            <SpotlightCard
              onClick={() => setSelectedOSCard('deb')}
              style={{
                padding: '30px 26px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24,
                borderColor:
                  selectedOSCard === 'deb'
                    ? '#39F500'
                    : 'rgba(180, 255, 190, 0.16)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: 'rgba(57, 245, 0, 0.12)',
                      border: '1px solid rgba(115, 255, 117, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--id-emerald-highlight)'
                    }}
                  >
                    <Terminal size={22} />
                  </div>
                  {detectedOS === 'linux' && (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.64rem',
                        padding: '4px 10px',
                        borderRadius: 9999,
                        background: '#39F500',
                        color: '#030B07',
                        fontWeight: 700
                      }}
                    >
                      RECOMMENDED FOR YOUR OS
                    </span>
                  )}
                </div>

                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', color: 'var(--id-text-primary)' }}>
                  Linux Debian / Ubuntu
                </h3>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    color: 'var(--id-emerald-highlight)',
                    marginTop: 4,
                    marginBottom: 14
                  }}
                >
                  Debian Package (.deb) • 86 MB Verified
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--id-text-secondary)', lineHeight: 1.55 }}>
                  Native package for Ubuntu 20.04+, Debian 11+, and Linux Mint with desktop launcher,
                  SUID sandbox setup, and `/dev/usb/lp0` raw printer access.
                </p>
              </div>

              <div>
                <MagneticWrap strength={0.14} style={{ width: '100%' }}>
                  <a
                    href="/downloads/invodesk-pos.deb"
                    download="InvoDeskPOS-1.0.0-linux-amd64.deb"
                    className={detectedOS === 'linux' ? 'id-btn-primary' : 'id-btn-secondary'}
                    style={{ width: '100%' }}
                  >
                    <Download size={17} />
                    <span>Download Linux (.deb)</span>
                  </a>
                </MagneticWrap>
                <div
                  style={{
                    marginTop: 10,
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    color: 'var(--id-text-secondary)'
                  }}
                >
                  Install: sudo dpkg -i InvoDeskPOS-*.deb
                </div>
              </div>
            </SpotlightCard>

            {/* 3. Linux Universal AppImage */}
            <SpotlightCard
              onClick={() => setSelectedOSCard('appimage')}
              style={{
                padding: '30px 26px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24,
                borderColor:
                  selectedOSCard === 'appimage'
                    ? '#39F500'
                    : 'rgba(180, 255, 190, 0.16)'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: 'rgba(57, 245, 0, 0.12)',
                      border: '1px solid rgba(115, 255, 117, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--id-mint)'
                    }}
                  >
                    <Layers size={22} />
                  </div>
                  <span className="id-mono-tag" style={{ fontSize: '0.64rem', color: 'var(--id-text-secondary)' }}>
                    PORTABLE x86_64
                  </span>
                </div>

                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.9rem', color: 'var(--id-text-primary)' }}>
                  Linux Universal
                </h3>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.74rem',
                    color: 'var(--id-emerald-highlight)',
                    marginTop: 4,
                    marginBottom: 14
                  }}
                >
                  Portable AppImage • 120 MB Verified
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--id-text-secondary)', lineHeight: 1.55 }}>
                  Zero-installation portable binary for Fedora, Arch, RHEL, and any 64-bit Linux counter
                  system. Mark executable and run directly.
                </p>
              </div>

              <div>
                <MagneticWrap strength={0.14} style={{ width: '100%' }}>
                  <a
                    href="/downloads/invodesk-pos.AppImage"
                    download="InvoDeskPOS-1.0.0-linux-x86_64.AppImage"
                    className="id-btn-secondary"
                    style={{ width: '100%' }}
                  >
                    <Download size={17} color="#73FF75" />
                    <span>Download AppImage</span>
                  </a>
                </MagneticWrap>
                <div
                  style={{
                    marginTop: 10,
                    textAlign: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    color: 'var(--id-text-secondary)'
                  }}
                >
                  Run: chmod +x invodesk-pos.AppImage
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>
    </>
  );
};
