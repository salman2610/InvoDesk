'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Play,
  X,
  Store,
  ShoppingCart,
  Package,
  FileText,
  BarChart3,
  WifiOff,
  CheckCircle2,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { MagneticWrap } from './MagneticWrap';

interface HeroAndStoryProps {
  activeHeroModule: 'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null;
  setActiveHeroModule: (m: 'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null) => void;
}

const ORBITAL_NODES: Array<{
  id: 'Billing' | 'Inventory' | 'Sales' | 'Analytics';
  label: string;
  metric: string;
  detail: string;
  top: string;
  left: string;
  targetHref: string;
}> = [
  {
    id: 'Billing',
    label: 'Billing',
    metric: '3-Sec Counter Bill',
    detail: 'CGST/SGST & IGST slabs (0–28%) + ESC/POS slip',
    top: '22%',
    left: '8%',
    targetHref: '#pos-showcase'
  },
  {
    id: 'Inventory',
    label: 'Inventory',
    metric: 'Atomic Stock Locks',
    detail: 'Barcode SKUs, HSN codes & low-stock thresholds',
    top: '11%',
    left: '64%',
    targetHref: '#inventory-showcase'
  },
  {
    id: 'Sales',
    label: 'Sales',
    metric: 'Cash • UPI • Card • Khata',
    detail: 'Dynamic NPCI QR & running customer credit ledger',
    top: '44%',
    left: '68%',
    targetHref: '#live-demo'
  },
  {
    id: 'Analytics',
    label: 'Analytics',
    metric: 'Live GSTR-1 & Revenue',
    detail: 'Daily velocity, receivables & branch valuation',
    top: '76%',
    left: '56%',
    targetHref: '#analytics-showcase'
  }
];

const BUSINESS_SEGMENTS = [
  { name: 'Retail Stores', tag: 'Barcode & Counter POS' },
  { name: 'Supermarkets', tag: 'High-Throughput Multi-Terminal' },
  { name: 'Grocery Businesses', tag: 'Weight/Pack Units & Khata' },
  { name: 'Pharmacies', tag: 'Multi-Slab GST & Fast Search' },
  { name: 'Fashion & Textile Stores', tag: 'SKU Variants & Returns Audit' },
  { name: 'Multi-Branch Businesses', tag: 'Central PostgreSQL Sync' }
];

const FRICTION_FRAGMENTS = [
  { id: 'f1', title: 'Slow checkout', code: 'ERR_QUEUE_LAG', x: -310, y: -150, rot: -7 },
  { id: 'f2', title: 'Manual billing', code: 'HAND_CALC_TAX', x: 295, y: -165, rot: 6 },
  { id: 'f3', title: 'Disconnected inventory', code: 'DESYNC_STOCK', x: -360, y: 15, rot: -4 },
  { id: 'f4', title: 'Unclear stock movement', code: 'UNTRACKED_DELTA', x: 345, y: 20, rot: 5 },
  { id: 'f5', title: 'Complicated invoicing', code: 'HSN_MISMATCH', x: -275, y: 165, rot: 4 },
  { id: 'f6', title: 'Disconnected branches', code: 'ISOLATED_SILOS', x: 265, y: 175, rot: -6 },
  { id: 'f7', title: 'Incomplete business visibility', code: 'BLIND_LEDGER', x: 0, y: -215, rot: 3 }
];

export const HeroAndStorySections: React.FC<HeroAndStoryProps> = ({
  activeHeroModule,
  setActiveHeroModule
}) => {
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [overviewStep, setOverviewStep] = useState(0);
  const heroRef = useRef<HTMLElement>(null);
  const problemSectionRef = useRef<HTMLElement>(null);
  const [convergence, setConvergence] = useState(0);
  const [spreadScale, setSpreadScale] = useState(1);

  // Scroll-driven convergence calculation for Section 06 ("Too many tools" -> "One workspace")
  useEffect(() => {
    const updateConvergence = () => {
      const vw = window.innerWidth;
      setSpreadScale(vw < 860 ? 0.56 : vw < 1120 ? 0.76 : 1);

      const el = problemSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewH = window.innerHeight;
      // Progress from 0 when section enters center-top to 1 as user scrolls through
      const totalTravel = Math.max(1, el.offsetHeight - viewH * 0.55);
      const raw = (-rect.top + viewH * 0.25) / totalTravel;
      setConvergence(Math.max(0, Math.min(1, raw)));
    };

    window.addEventListener('scroll', updateConvergence, { passive: true });
    window.addEventListener('resize', updateConvergence);
    updateConvergence();
    return () => {
      window.removeEventListener('scroll', updateConvergence);
      window.removeEventListener('resize', updateConvergence);
    };
  }, []);

  // Auto-advance overview interactive walkthrough when modal is open
  useEffect(() => {
    if (!overviewOpen) return;
    const t = setInterval(() => {
      setOverviewStep(prev => (prev + 1) % 4);
    }, 4500);
    return () => clearInterval(t);
  }, [overviewOpen]);

  const activeNodeInfo = ORBITAL_NODES.find(n => n.id === activeHeroModule);

  return (
    <>
      {/* =====================================================================
          04. HERO — RUN YOUR BUSINESS WITH CLARITY.
          ===================================================================== */}
      <section
        id="hero"
        ref={heroRef}
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          paddingTop: 'clamp(108px, 13vh, 148px)',
          paddingBottom: 'clamp(64px, 9vh, 108px)',
          zIndex: 3
        }}
      >
        {/* Rich Studio Emerald Atmosphere & Diagonal Light Cone (matching reference) */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'hidden'
          }}
        >
          {/* Top-right diagonal emerald aurora sweep */}
          <div
            style={{
              position: 'absolute',
              top: '-18%',
              right: '2%',
              width: 'min(960px, 95vw)',
              height: 'min(920px, 95vw)',
              background:
                'radial-gradient(ellipse 62% 52% at 62% 44%, rgba(57, 245, 0, 0.22) 0%, rgba(0, 92, 52, 0.28) 38%, rgba(0, 42, 24, 0.12) 62%, transparent 78%)',
              filter: 'blur(54px)'
            }}
          />
          {/* Subtle architectural micro-grid & emerald ambient glow on the left */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(115, 255, 117, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(115, 255, 117, 0.04) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
              maskImage: 'radial-gradient(ellipse 52% 68% at 22% 52%, black 25%, transparent 78%)',
              WebkitMaskImage: 'radial-gradient(ellipse 52% 68% at 22% 52%, black 25%, transparent 78%)'
            }}
          />
          {/* Subtle emerald mist behind "clarity." */}
          <div
            style={{
              position: 'absolute',
              top: '28%',
              left: '4%',
              width: 560,
              height: 460,
              background:
                'radial-gradient(circle, rgba(57, 245, 0, 0.14) 0%, rgba(0, 72, 40, 0.22) 44%, transparent 76%)',
              filter: 'blur(65px)'
            }}
          />
          {/* Diagonal volumetric light beam behind the invoice ribbon */}
          <div
            style={{
              position: 'absolute',
              top: '-15%',
              right: '14%',
              width: 340,
              height: '135%',
              background:
                'linear-gradient(180deg, rgba(115, 255, 117, 0.16) 0%, rgba(57, 245, 0, 0.12) 48%, rgba(0, 61, 35, 0.04) 100%)',
              transform: 'rotate(34deg)',
              filter: 'blur(48px)'
            }}
          />
        </div>

        <div className="id-container">
          <div
            className="id-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.02fr) minmax(0, 0.98fr)',
              alignItems: 'center',
              gap: 'clamp(32px, 4vw, 56px)'
            }}
          >
            {/* Left Column: Editorial Headline & Primary Conversion Controls */}
            <div style={{ position: 'relative', zIndex: 4 }}>
              <div
                className="hero-stagger"
                style={{
                  display: 'inline-block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  fontWeight: 500,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                  color: '#BCC5BE',
                  paddingBottom: 10,
                  borderBottom: '1.5px solid #39F500',
                  marginBottom: 26
                }}
              >
                BUSINESS OPERATIONS PLATFORM
              </div>

              <h1 className="id-headline-hero" style={{ marginBottom: 28 }}>
                <span className="id-mask-line">
                  <span className="id-mask-inner hero-line">
                    <span className="hero-word" style={{ display: 'inline-block', marginRight: '0.22em' }}>
                      Run
                    </span>
                    <span className="hero-word" style={{ display: 'inline-block' }}>
                      your
                    </span>
                  </span>
                </span>
                <span className="id-mask-line">
                  <span className="id-mask-inner hero-line">
                    <span className="hero-word" style={{ display: 'inline-block', marginRight: '0.22em' }}>
                      business
                    </span>
                    <span className="hero-word" style={{ display: 'inline-block' }}>
                      with
                    </span>
                  </span>
                </span>
                <span className="id-mask-line" style={{ paddingTop: 4 }}>
                  <span
                    className="id-mask-inner id-serif-accent hero-clarity"
                    style={{ fontSize: '1.08em', paddingRight: 10 }}
                  >
                    {'clarity.'.split('').map((ch, idx) => (
                      <span
                        key={idx}
                        className="hero-char"
                        style={{ display: 'inline-block' }}
                      >
                        {ch}
                      </span>
                    ))}
                  </span>
                </span>
              </h1>

              <p
                className="id-body-lead hero-stagger"
                style={{
                  maxWidth: 470,
                  marginBottom: 38,
                  color: '#A5AEA7'
                }}
              >
                Billing, inventory, sales and operations — all in one connected workspace.
              </p>

              {/* Hero CTAs matching the Reference Image */}
              <div
                className="hero-stagger"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 18
                }}
              >
                <MagneticWrap strength={0.22}>
                  <a href="#commercial-access" className="id-btn-primary">
                    <span>Start Free Trial</span>
                    <ArrowUpRight size={17} strokeWidth={2.3} />
                  </a>
                </MagneticWrap>

                <button
                  type="button"
                  onClick={() => {
                    setOverviewStep(0);
                    setOverviewOpen(true);
                  }}
                  className="id-btn-ghost-play"
                >
                  <span className="id-play-orb">
                    <Play size={14} fill="currentColor" style={{ marginLeft: 2 }} />
                  </span>
                  <span>Watch Overview</span>
                </button>
              </div>

              {/* Left-Anchored Verified Capability Strip (Exact Reference Styling) */}
              <div
                className="hero-stagger"
                style={{
                  marginTop: 52,
                  maxWidth: 540,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  paddingTop: 22,
                  borderTop: '1.5px solid rgba(57, 245, 0, 0.55)'
                }}
              >
                {[
                  { val: '3-SEC', label: 'COUNTER CHECKOUT' },
                  { val: 'SQLITE WAL', label: 'OFFLINE BILLING' },
                  { val: 'GSTR-1', label: 'MULTI-SLAB GST' }
                ].map((item, idx) => (
                  <div
                    key={item.val}
                    style={{
                      paddingLeft: idx === 0 ? 0 : 20,
                      paddingRight: idx === 2 ? 0 : 16,
                      borderRight: idx < 2 ? '1px solid rgba(180, 255, 190, 0.16)' : 'none'
                    }}
                  >
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: '1.42rem',
                        color: '#F5F6F2',
                        letterSpacing: '0.02em',
                        lineHeight: 1.1
                      }}
                    >
                      {item.val}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.66rem',
                        color: '#BCC5BE',
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        marginTop: 6
                      }}
                    >
                      {item.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Clean Orbital Light Ring framing the unobstructed 3D Thermal Invoice */}
            <div
              className="id-hide-mobile"
              style={{
                position: 'relative',
                minHeight: 'clamp(390px, 56vh, 580px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none'
              }}
            >
              {/* Subtle Orbital Light Ring */}
              <svg
                viewBox="0 0 600 560"
                style={{
                  width: '100%',
                  height: '100%',
                  maxWidth: 590,
                  overflow: 'visible',
                  pointerEvents: 'none'
                }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="heroOrbitStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#73FF75" stopOpacity="0.45" />
                    <stop offset="50%" stopColor="#39F500" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#B8FFD0" stopOpacity="0.04" />
                  </linearGradient>
                </defs>

                <ellipse
                  cx="315"
                  cy="275"
                  rx="235"
                  ry="188"
                  transform="rotate(-14 315 275)"
                  fill="none"
                  stroke="url(#heroOrbitStroke)"
                  strokeWidth="1.15"
                  strokeDasharray="5 7"
                />

                <path
                  d="M 102 185 C 195 62, 425 58, 516 196 C 578 292, 515 426, 365 458"
                  fill="none"
                  stroke="url(#heroOrbitStroke)"
                  strokeWidth="1.35"
                  className="hero-orbit-path"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          05. TRUST AND BUSINESS POSITIONING
          Headline: "Built for the way businesses actually work."
          ===================================================================== */}
      <section
        id="positioning"
        style={{
          position: 'relative',
          zIndex: 3,
          padding: '56px 0 88px',
          borderTop: '1px solid rgba(180, 255, 190, 0.1)',
          borderBottom: '1px solid rgba(180, 255, 190, 0.1)',
          background: 'linear-gradient(180deg, rgba(7, 19, 13, 0.65) 0%, rgba(3, 11, 7, 0.85) 100%)'
        }}
      >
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
              <div className="id-eyebrow" style={{ marginBottom: 14 }}>
                RETAIL &amp; MULTI-BRANCH POSITIONING
              </div>
              <h2 className="id-headline-lg">
                Built for the way businesses{' '}
                <span className="id-serif-accent">actually work.</span>
              </h2>
            </div>

            <p
              style={{
                maxWidth: 430,
                fontSize: '0.94rem',
                lineHeight: 1.6,
                color: '#A5AEA7'
              }}
            >
              Purpose-engineered for Indian retail counters where checkout speed, multi-slab GST compliance,
              neighborhood Khata credit, and offline resilience determine daily operations.
            </p>
          </div>
        </div>

        {/* Editorial Horizontal Business-Category Strip */}
        <div
          style={{
            overflow: 'hidden',
            borderTop: '1px solid rgba(180, 255, 190, 0.1)',
            borderBottom: '1px solid rgba(180, 255, 190, 0.1)',
            padding: '20px 0',
            background: 'rgba(3, 11, 7, 0.55)'
          }}
        >
          <div className="id-category-marquee">
            {[...BUSINESS_SEGMENTS, ...BUSINESS_SEGMENTS].map((seg, i) => (
              <div
                key={`${seg.name}-${i}`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '0 38px',
                  borderRight: '1px solid rgba(180, 255, 190, 0.12)',
                  whiteSpace: 'nowrap'
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.65rem',
                    color: '#F3F3EF',
                    letterSpacing: '-0.01em'
                  }}
                >
                  {seg.name}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    color: '#73FF75',
                    background: 'rgba(0, 61, 35, 0.45)',
                    border: '1px solid rgba(180, 255, 190, 0.16)',
                    padding: '4px 10px',
                    borderRadius: 9999,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em'
                  }}
                >
                  {seg.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Verified Engineering Trust Signals Strip (Zero Fake Logos) */}
        <div className="id-container" style={{ marginTop: 30 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16
            }}
          >
            {[
              {
                label: 'LOCAL PERSISTENCE',
                val: 'SQLite WAL (0600)',
                sub: 'Up to 5,000 offline bills queued per terminal'
              },
              {
                label: 'CONCURRENCY VERIFIED',
                val: '15 POS Terminals / Branch',
                sub: 'PostgreSQL SELECT FOR UPDATE row locks'
              },
              {
                label: 'INDIAN TAX ENGINE',
                val: '0% • 5% • 12% • 18% • 28%',
                sub: 'CGST/SGST, IGST, HSN & GSTR-1 export'
              },
              {
                label: 'COUNTER HARDWARE',
                val: 'ESC/POS 80mm & 58mm',
                sub: 'USB HID <40ms barcode burst & drawer kick'
              }
            ].map(signal => (
              <div
                key={signal.label}
                style={{
                  padding: '16px 18px',
                  borderRadius: 14,
                  background: 'rgba(7, 19, 13, 0.55)',
                  border: '1px solid rgba(180, 255, 190, 0.1)'
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.66rem',
                    color: '#73FF75',
                    letterSpacing: '0.1em',
                    marginBottom: 6
                  }}
                >
                  {signal.label}
                </div>
                <div style={{ fontSize: '0.98rem', fontWeight: 600, color: '#F3F3EF', marginBottom: 4 }}>
                  {signal.val}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#A5AEA7', lineHeight: 1.45 }}>{signal.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          06. COMPACT PROBLEM -> CONNECTED WORKSPACE TRANSITION
          ===================================================================== */}
      <section
        id="problem-story"
        ref={problemSectionRef}
        style={{
          position: 'relative',
          zIndex: 3,
          padding: 'clamp(52px, 6vw, 80px) 0'
        }}
      >
        <div className="id-container">
          <div
            className="id-glass-card"
            style={{
              padding: 'clamp(28px, 4vw, 44px)',
              borderRadius: 24,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: 32,
              alignItems: 'center'
            }}
          >
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 14 }}>
                ONE CONNECTED WORKSPACE
              </div>
              <h2 className="id-headline-lg" style={{ marginBottom: 14 }}>
                Too many tools.
                <br />
                One <span className="id-serif-accent">solution.</span>
              </h2>
              <p className="id-body-lead" style={{ fontSize: '0.94rem' }}>
                Replace disconnected billing registers, stock sheets, paper Khatas, and manual tax
                filings with one unified ledger.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {FRICTION_FRAGMENTS.map(frag => (
                <div
                  key={frag.id}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 12,
                    background: 'rgba(0, 61, 35, 0.42)',
                    border: '1px solid rgba(115, 255, 117, 0.24)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.82rem',
                    color: '#F5F6F2'
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#39F500'
                    }}
                  />
                  <span>{frag.title}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          INTERACTIVE PRODUCT OVERVIEW MODAL ("Watch Overview" Secondary CTA)
          ===================================================================== */}
      {overviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="InvoDesk Product Overview"
          onClick={() => setOverviewOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(2, 8, 5, 0.86)',
            backdropFilter: 'blur(20px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="id-glass-card"
            style={{
              maxWidth: 780,
              width: '100%',
              padding: 'clamp(24px, 4vw, 40px)',
              border: '1px solid rgba(115, 255, 117, 0.35)'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 24
              }}
            >
              <div className="id-eyebrow">INVODESK ARCHITECTURE OVERVIEW</div>
              <button
                type="button"
                onClick={() => setOverviewOpen(false)}
                aria-label="Close Overview"
                style={{
                  background: 'rgba(180, 255, 190, 0.08)',
                  border: '1px solid rgba(180, 255, 190, 0.2)',
                  color: '#F3F3EF',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={16} />
              </button>
            </div>

            <h3 className="id-headline-lg" style={{ marginBottom: 18 }}>
              How one invoice connects your <span className="id-serif-accent">entire store.</span>
            </h3>

            {/* 4 Interactive Architecture Stages */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 10,
                marginBottom: 24
              }}
            >
              {[
                {
                  title: '01. Scan & Bill',
                  icon: ShoppingCart,
                  desc: 'USB barcode decode (<40ms) adds items, computes CGST/SGST or IGST, and generates dynamic NPCI UPI QR.'
                },
                {
                  title: '02. Deduct Stock',
                  icon: Package,
                  desc: 'Local SQLite & PostgreSQL row-level locks atomically decrement branch stock and trigger low-stock alerts.'
                },
                {
                  title: '03. Offline WAL',
                  icon: WifiOff,
                  desc: 'If internet drops, provisional bills persist locally in SQLite WAL and sync idempotently on reconnect.'
                },
                {
                  title: '04. GSTR-1 & Khata',
                  icon: BarChart3,
                  desc: 'Every settled or Khata credit invoice updates executive KPIs, HSN summaries, and immutable audit logs.'
                }
              ].map((step, i) => {
                const Icon = step.icon;
                const active = overviewStep === i;
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => setOverviewStep(i)}
                    style={{
                      textAlign: 'left',
                      padding: '14px',
                      borderRadius: 14,
                      background: active ? 'rgba(57, 245, 0, 0.12)' : 'rgba(3, 11, 7, 0.6)',
                      border: active
                        ? '1px solid #73FF75'
                        : '1px solid rgba(180, 255, 190, 0.14)',
                      color: '#F3F3EF',
                      cursor: 'pointer',
                      transition: 'all 0.22s ease'
                    }}
                  >
                    <Icon size={18} color={active ? '#39F500' : '#A5AEA7'} style={{ marginBottom: 8 }} />
                    <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>{step.title}</div>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                padding: '22px 24px',
                borderRadius: 16,
                background: 'rgba(3, 11, 7, 0.78)',
                border: '1px solid rgba(180, 255, 190, 0.16)',
                marginBottom: 24
              }}
            >
              <div className="id-mono-tag" style={{ marginBottom: 8 }}>
                STAGE 0{overviewStep + 1} // VERIFIED PRODUCT WORKFLOW
              </div>
              <p style={{ fontSize: '1rem', lineHeight: 1.65, color: '#F3F3EF' }}>
                {
                  [
                    'At the checkout counter, cashiers scan 1D/2D barcodes or search products instantly. InvoDesk calculates 0%, 5%, 12%, 18%, or 28% GST (intra-state CGST+SGST or inter-state IGST), settles via Cash, UPI, Card, or Khata credit, and prints an 80mm or 58mm ESC/POS thermal receipt.',
                    'Each completed invoice atomically decrements branch stock using PostgreSQL SELECT ... FOR UPDATE row locks—preventing overselling even with up to 15 concurrent terminals operating in the same store.',
                    'Built on native SQLite in Write-Ahead Logging (WAL) mode with 0600 permissions. Counter checkouts continue uninterrupted offline (up to 5,000 queued mutations) and push idempotently via clientTransactionId when broadband returns.',
                    'Owners monitor today’s sales, monthly revenue, pending Khata receivables, inventory valuation, and exportable HSN-wise GSTR-1 tax summaries from one unified workspace.'
                  ][overviewStep]
                }
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 14 }}>
              <Link
                href="/pos"
                className="id-btn-secondary"
                onClick={() => setOverviewOpen(false)}
              >
                <Store size={16} color="#73FF75" />
                <span>Open Full Web POS</span>
              </Link>
              <a
                href="#live-demo"
                onClick={() => setOverviewOpen(false)}
                className="id-btn-primary"
              >
                <span>Try Interactive Checkout Below</span>
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
