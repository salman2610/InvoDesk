'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Store,
  Plus,
  Minus,
  ShieldCheck,
  Clock
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { MagneticWrap } from './MagneticWrap';

const FooterLogoParticles = dynamic(
  () => import('./FooterLogoParticles').then(m => m.FooterLogoParticles),
  { ssr: false }
);

const INDIAN_STATES = [
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '07', name: 'Delhi NCR' },
  { code: '24', name: 'Gujarat' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '36', name: 'Telangana' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '19', name: 'West Bengal' },
  { code: '08', name: 'Rajasthan' },
  { code: '03', name: 'Punjab' },
  { code: '32', name: 'Kerala' },
  { code: '23', name: 'Madhya Pradesh' }
];

const RETAIL_CATEGORIES = [
  'Grocery & Supermarket',
  'Mobile & Consumer Electronics',
  'Pharmacy & Healthcare Supplies',
  'Fashion, Textiles & Garments',
  'Hardware, Sanitary & Paints',
  'General Retail & Stationery',
  'Quick Service Cafe & Bakery'
];

const FAQ_ITEMS = [
  {
    q: 'Do I need a credit card to sign up for the 7-day pass?',
    tag: 'TRIAL ACCESS',
    a: 'No! No credit card or upfront payment is required. You receive an immediate download link for Windows and Linux along with provisioned cloud tenant credentials upon submitting your store details.'
  },
  {
    q: 'How do I avail the permanent main version after the 7-day trial?',
    tag: 'PERMANENT VERSION',
    a: 'If you like InvoDesk during your 7-day access, you can upgrade to the permanent main production version with dedicated multi-branch cloud hosting and priority onboarding support. Contact Salmanul Faris directly via Phone / WhatsApp at +91 9962726106 or email salmanulfariss642@gmail.com.',
    hasContactLinks: true
  },
  {
    q: 'What happens after the 1-week free trial expires?',
    tag: 'TRIAL EXPIRY',
    a: 'Your local billing records and SQLite database remain completely safe on your local computer. Cloud synchronization and multi-branch updates pause cleanly until you activate a Starter, Growth, or Enterprise production plan.'
  },
  {
    q: 'Will InvoDesk continue billing if the internet disconnects?',
    tag: 'OFFLINE BILLING',
    a: 'Yes. The native desktop app embeds a full local SQLite database in Write-Ahead Logging (WAL) mode. Cash, UPI, and Card counter transactions continue to print receipts without lag (up to 5,000 queued offline mutations). When your network connection resumes, the sync engine idempotently pushes offline bills to the cloud.'
  },
  {
    q: 'Can I use standard thermal printers and barcode scanners?',
    tag: 'HARDWARE',
    a: 'InvoDesk natively supports standard 80mm (48-column) and 58mm (32-column) thermal receipt printers (TVS, Epson, Posiflex, NGX) via USB or Network TCP 9100 ESC/POS protocols, RJ11/RJ12 cash drawer kicks, and USB HID handheld barcode scanners.'
  },
  {
    q: 'Which operating systems are supported by InvoDesk?',
    tag: 'PLATFORMS',
    a: 'InvoDesk runs natively on Windows 10 and Windows 11 (64-bit .exe installer), Ubuntu 20.04+ / Debian 11+ / Linux Mint (.deb package), and Fedora / Arch / universal 64-bit Linux distributions (portable AppImage), alongside the browser-accessible Web POS workspace.'
  }
];

export const ConversionFaqFooterSection: React.FC<{ theme?: 'dark' | 'light' }> = ({
  theme = 'dark'
}) => {
  // Exact Onboarding Form State (All 8 fields preserved!)
  const [formData, setFormData] = useState({
    businessName: '',
    tradeName: '',
    category: RETAIL_CATEGORIES[0],
    stateCode: '27',
    ownerName: '',
    email: '',
    phone: '',
    password: ''
  });

  const [formStatus, setFormStatus] = useState<'IDLE' | 'SUBMITTING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{
    token: string;
    tenantId: string;
    businessName: string;
    terminalCode: string;
    trialEndsAt: string;
  } | null>(null);

  const [copiedToken, setCopiedToken] = useState(false);
  const [copiedTerminal, setCopiedTerminal] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [guidedMode, setGuidedMode] = useState<boolean>(true);
  const [wizardStep, setWizardStep] = useState<1 | 2>(1);

  // Live 7-Day Countdown Timer
  const [timeLeft, setTimeLeft] = useState({
    days: 7,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const updateCountdown = () => {
      const target = successData?.trialEndsAt
        ? new Date(successData.trialEndsAt).getTime()
        : Date.now() + 7 * 24 * 60 * 60 * 1000;
      const diff = Math.max(0, target - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60)
      });
    };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [successData]);

  // Readiness progress across required fields
  const completedRequired = [
    formData.businessName.trim(),
    formData.stateCode,
    formData.ownerName.trim(),
    formData.email.trim(),
    formData.phone.trim(),
    formData.password.trim()
  ].filter(Boolean).length;

  const handleTrialSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('SUBMITTING');
    setErrorMessage('');

    try {
      const selectedState =
        INDIAN_STATES.find(s => s.code === formData.stateCode) || INDIAN_STATES[0];

      const payload = {
        businessName: formData.businessName || `${formData.ownerName}'s Retail Store`,
        tradeName: formData.tradeName || formData.businessName || 'InvoDesk Retail Outlet',
        email: formData.email,
        phone: formData.phone || '+91 98220 12345',
        stateCode: selectedState.code,
        stateName: selectedState.name,
        address: {
          street: 'Main Market Road',
          city: selectedState.name,
          state: selectedState.name,
          stateCode: selectedState.code,
          pincode: '411001',
          country: 'India'
        },
        mainBranch: {
          name: `${formData.businessName || 'Flagship'} - Store 1`,
          code: 'STR-01'
        },
        owner: {
          name: formData.ownerName,
          password: formData.password || 'InvoDeskTrial@2026'
        },
        planTier: 'STARTER_TRIAL',
        billingCycle: 'TRIAL'
      };

      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to initialize 7-day trial pass');
      }

      const trialExpiry =
        data.subscription?.trialEndsAt ||
        new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      setSuccessData({
        token: data.token,
        tenantId: data.tenant.id,
        businessName: data.tenant.name,
        terminalCode: data.terminal?.terminalCode || 'TRM-01',
        trialEndsAt: trialExpiry
      });

      if (typeof window !== 'undefined') {
        localStorage.setItem('invodesk_auth_token', data.token);
        localStorage.setItem('invodesk_tenant_id', data.tenant.id);
      }

      setFormStatus('SUCCESS');
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during onboarding.');
      setFormStatus('ERROR');
    }
  };

  const copyToClipboard = (text: string, type: 'token' | 'terminal') => {
    navigator.clipboard.writeText(text);
    if (type === 'token') {
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    } else {
      setCopiedTerminal(true);
      setTimeout(() => setCopiedTerminal(false), 2000);
    }
  };

  return (
    <>
      {/* =====================================================================
          18. COMMERCIAL ACCESS — START YOUR FREE WEEK
          Headline: "Your business. One week to experience the difference."
          ===================================================================== */}
      <section
        id="commercial-access"
        className="id-section"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 50% 35%, rgba(0, 61, 35, 0.38) 0%, rgba(3, 11, 7, 0) 75%)'
        }}
      >
        {/* Anchor alias preserving legacy #trial-signup links */}
        <div id="trial-signup" style={{ position: 'absolute', top: -80 }} />

        <div className="id-container">
          <div
            className="id-grid-2-col"
            style={{
              display: 'grid',
              gridTemplateColumns: '0.82fr 1.18fr',
              gap: 'clamp(36px, 5vw, 64px)',
              alignItems: 'start'
            }}
          >
            {/* Left Editorial Offer Explanation */}
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 18 }}>
                7-DAY COMMERCIAL ACCESS • NO CREDIT CARD
              </div>
              <h2 className="id-headline-xl" style={{ marginBottom: 22 }}>
                Your business.
                <br />
                One week to experience
                <br />
                the <span className="id-serif-accent">difference.</span>
              </h2>
              <p className="id-body-lead" style={{ marginBottom: 28 }}>
                Provision a real multi-tenant store account in seconds — complete with branch terminal
                credentials, GST POS billing, inventory tracking, and native Windows &amp; Linux desktop
                access for seven full days.
              </p>

              {/* Included Entitlements Checklist */}
              <div
                className="id-glass-card"
                style={{
                  padding: '24px',
                  borderRadius: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14
                }}
              >
                <div className="id-mono-tag">INCLUDED IN YOUR 7-DAY FREE WEEK</div>
                {[
                  'No credit card or upfront commitment required',
                  'Dedicated store tenant, branch STR-01 & POS terminal code',
                  'Full multi-rate GST (0–28%), Khata ledger & GSTR-1 summary',
                  'Immediate access to Web POS + Windows .exe & Linux .deb / AppImage',
                  'Local SQLite database stays safe on your PC even after trial ends'
                ].map(point => (
                  <div
                    key={point}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.86rem' }}
                  >
                    <CheckCircle2
                      size={16}
                      color="#39F500"
                      style={{ marginTop: 2, flexShrink: 0 }}
                    />
                    <span style={{ color: 'var(--id-text-primary)', lineHeight: 1.45 }}>{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Premium Activation Experience Card */}
            <div
              className="id-glass-card"
              style={{
                padding: 'clamp(26px, 4vw, 42px)',
                borderRadius: 26,
                border: '1px solid rgba(115, 255, 117, 0.38)',
                boxShadow:
                  '0 36px 90px rgba(0, 0, 0, 0.8), 0 0 55px rgba(57, 245, 0, 0.14), inset 0 1px 0 rgba(184, 255, 208, 0.25)'
              }}
            >
              {formStatus === 'SUCCESS' && successData ? (
                /* --- Provisioned Success Screen --- */
                <div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '5px 14px',
                      borderRadius: 9999,
                      background: 'rgba(57, 245, 0, 0.16)',
                      border: '1px solid #39F500',
                      color: 'var(--id-emerald-highlight)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      marginBottom: 16
                    }}
                  >
                    <CheckCircle2 size={15} />
                    <span>TENANT PROVISIONED • 7-DAY ACCESS ACTIVE</span>
                  </div>

                  <h3
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '2.35rem',
                      lineHeight: 1.05,
                      color: 'var(--id-text-primary)',
                      marginBottom: 8
                    }}
                  >
                    Welcome, <span className="id-serif-accent">{successData.businessName}</span>
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--id-text-secondary)', marginBottom: 24 }}>
                    Your store workspace, branch catalog, and terminal license token are live.
                  </p>

                  {/* Live Expiration Countdown */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 10,
                      padding: '16px',
                      borderRadius: 16,
                      background: 'var(--id-bg-surface-deep)',
                      border: '1px solid rgba(115, 255, 117, 0.25)',
                      textAlign: 'center',
                      marginBottom: 22
                    }}
                  >
                    {[
                      { val: `${timeLeft.days}d`, label: 'Days' },
                      { val: `${String(timeLeft.hours).padStart(2, '0')}h`, label: 'Hours' },
                      { val: `${String(timeLeft.minutes).padStart(2, '0')}m`, label: 'Minutes' },
                      { val: `${String(timeLeft.seconds).padStart(2, '0')}s`, label: 'Seconds' }
                    ].map(unit => (
                      <div key={unit.label}>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '1.55rem',
                            fontWeight: 600,
                            color: '#39F500'
                          }}
                        >
                          {unit.val}
                        </div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.64rem',
                            color: 'var(--id-text-secondary)',
                            textTransform: 'uppercase'
                          }}
                        >
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Provisioned Credentials */}
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: 14,
                      background: 'var(--id-bg-surface-deep)',
                      border: '1px solid rgba(180, 255, 190, 0.14)',
                      marginBottom: 24,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      fontSize: '0.84rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--id-text-secondary)' }}>Assigned Terminal Code</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        <code style={{ fontFamily: 'var(--font-mono)', color: 'var(--id-emerald-highlight)', fontWeight: 600 }}>
                          {successData.terminalCode}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(successData.terminalCode, 'terminal')}
                          aria-label="Copy Terminal Code"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: copiedTerminal ? '#39F500' : '#F3F3EF',
                            cursor: 'pointer'
                          }}
                        >
                          {copiedTerminal ? <Check size={15} /> : <Copy size={15} />}
                        </button>
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                      <span style={{ color: 'var(--id-text-secondary)', flexShrink: 0 }}>Trial License JWT</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                        <code
                          style={{
                            fontFamily: 'var(--font-mono)',
                            color: 'var(--id-mint)',
                            maxWidth: 210,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {successData.token}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(successData.token, 'token')}
                          aria-label="Copy Trial License Token"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: copiedToken ? '#39F500' : '#F3F3EF',
                            cursor: 'pointer'
                          }}
                        >
                          {copiedToken ? <Check size={15} /> : <Copy size={15} />}
                        </button>
                      </span>
                    </div>
                  </div>

                  {/* Direct Launch & Native Download Buttons */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 22 }}>
                    <Link href="/pos" className="id-btn-primary">
                      <Store size={16} />
                      <span>Launch Web POS Instantly</span>
                      <ArrowUpRight size={16} />
                    </Link>

                    <a
                      href="/downloads/invodesk-setup.exe"
                      download="InvoDeskPOS-1.0.0-win-x64.exe"
                      className="id-btn-secondary"
                    >
                      <Download size={15} color="#73FF75" />
                      <span>Windows (.exe)</span>
                    </a>

                    <a
                      href="/downloads/invodesk-pos.deb"
                      download="InvoDeskPOS-1.0.0-linux-amd64.deb"
                      className="id-btn-secondary"
                    >
                      <Download size={15} color="#73FF75" />
                      <span>Linux (.deb)</span>
                    </a>
                  </div>

                  {/* Permanent Main Version Notice */}
                  <div
                    style={{
                      padding: '16px 18px',
                      borderRadius: 14,
                      background: 'rgba(0, 61, 35, 0.3)',
                      border: '1px solid rgba(180, 255, 190, 0.16)',
                      fontSize: '0.8rem',
                      color: 'var(--id-text-secondary)',
                      lineHeight: 1.55
                    }}
                  >
                    <strong style={{ color: 'var(--id-text-primary)' }}>1-Week Usage Permission:</strong> Authorized
                    for 7 days of full commercial usage. To upgrade to the permanent production
                    version, contact{' '}
                    <a
                      href="https://wa.me/919962726106?text=Hi%20Salman,%20I%20have%20tested%20InvoDesk%20POS%20and%20want%20to%20avail%20the%20main%20version"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: 'var(--id-emerald-highlight)', fontWeight: 600 }}
                    >
                      WhatsApp / Call: +91 9962726106
                    </a>{' '}
                    or{' '}
                    <a
                      href="mailto:salmanulfariss642@gmail.com?subject=InvoDesk%20Main%20Version%20Inquiry"
                      style={{ color: 'var(--id-mint)', fontWeight: 600 }}
                    >
                      salmanulfariss642@gmail.com
                    </a>
                    .
                  </div>
                </div>
              ) : (
                /* --- Activation Form (Preserving all 8 fields & validation) --- */
                <form onSubmit={handleTrialSignup}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                      paddingBottom: 18,
                      marginBottom: 22,
                      borderBottom: '1px solid rgba(180, 255, 190, 0.14)'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--id-text-primary)' }}>
                        Activate Your 7-Day Free Week Pass
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginTop: 2 }}>
                        Instant tenant, branch &amp; terminal provisioning
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button
                        type="button"
                        onClick={() => setGuidedMode(!guidedMode)}
                        style={{
                          background: 'rgba(180, 255, 190, 0.08)',
                          border: '1px solid rgba(180, 255, 190, 0.18)',
                          color: 'var(--id-mint)',
                          borderRadius: 9999,
                          padding: '4px 10px',
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.64rem',
                          cursor: 'pointer'
                        }}
                      >
                        {guidedMode ? 'SHOW ALL 8 FIELDS' : '2-STEP GUIDED'}
                      </button>
                      <span className="id-mono-tag" style={{ fontSize: '0.68rem' }}>
                        {completedRequired}/6 READY
                      </span>
                    </div>
                  </div>

                  {/* Interactive 2-Step Indicator Bar when in Guided Mode */}
                  {guidedMode && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 20 }}>
                      {[
                        { s: 1 as const, label: 'Step 01 • Store & GST' },
                        { s: 2 as const, label: 'Step 02 • Owner & Access' }
                      ].map(st => {
                        const active = wizardStep === st.s;
                        return (
                          <button
                            key={st.s}
                            type="button"
                            onClick={() => setWizardStep(st.s)}
                            style={{
                              padding: '9px 12px',
                              borderRadius: 10,
                              background: active ? 'rgba(57, 245, 0, 0.14)' : 'rgba(3, 11, 7, 0.6)',
                              border: active
                                ? '1px solid #39F500'
                                : '1px solid rgba(180, 255, 190, 0.14)',
                              color: active ? '#73FF75' : '#A5AEA7',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              textAlign: 'left'
                            }}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {errorMessage && (
                    <div
                      role="alert"
                      style={{
                        marginBottom: 18,
                        padding: '12px 16px',
                        borderRadius: 12,
                        background: 'rgba(184, 255, 208, 0.08)',
                        border: '1px solid #B8FFD0',
                        color: 'var(--id-text-primary)',
                        fontSize: '0.84rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10
                      }}
                    >
                      <AlertCircle size={17} color="#B8FFD0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Step Group 01: Business & GST Profile */}
                  <div style={{ display: !guidedMode || wizardStep === 1 ? 'block' : 'none' }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.66rem',
                      color: 'var(--id-emerald-highlight)',
                      letterSpacing: '0.1em',
                      marginBottom: 12
                    }}
                  >
                    01 // STORE &amp; GST JURISDICTION
                  </div>

                  <div
                    className="id-form-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 14,
                      marginBottom: 22
                    }}
                  >
                    <div>
                      <label
                        htmlFor="id-businessName"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Business / Legal Company Name *
                      </label>
                      <input
                        id="id-businessName"
                        type="text"
                        required
                        className="id-input"
                        placeholder="e.g. Apex Supermarket Pvt Ltd"
                        value={formData.businessName}
                        onChange={e => setFormData({ ...formData, businessName: e.target.value })}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="id-tradeName"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Store / Trade Name (Printed on Bill)
                      </label>
                      <input
                        id="id-tradeName"
                        type="text"
                        className="id-input"
                        placeholder="e.g. Apex Provisions & Mart"
                        value={formData.tradeName}
                        onChange={e => setFormData({ ...formData, tradeName: e.target.value })}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="id-category"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Retail Vertical
                      </label>
                      <select
                        id="id-category"
                        className="id-select"
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                      >
                        {RETAIL_CATEGORIES.map(cat => (
                          <option key={cat} value={cat} style={{ background: '#07130D', color: 'var(--id-text-primary)' }}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="id-stateCode"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        State / GST Jurisdiction Code *
                      </label>
                      <select
                        id="id-stateCode"
                        className="id-select"
                        value={formData.stateCode}
                        onChange={e => setFormData({ ...formData, stateCode: e.target.value })}
                      >
                        {INDIAN_STATES.map(s => (
                          <option
                            key={s.code}
                            value={s.code}
                            style={{ background: '#07130D', color: 'var(--id-text-primary)' }}
                          >
                            {s.name} ({s.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {guidedMode && wizardStep === 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!formData.businessName.trim()) {
                          setErrorMessage('Please enter your Business / Legal Company Name to continue.');
                          return;
                        }
                        setErrorMessage('');
                        setWizardStep(2);
                      }}
                      className="id-btn-primary"
                      style={{ width: '100%', padding: '15px 24px', fontSize: '0.95rem' }}
                    >
                      <span>Continue to Owner Credentials (Step 2 of 2)</span>
                      <ArrowUpRight size={17} />
                    </button>
                  )}
                  </div>

                  {/* Step Group 02: Owner & Credentials */}
                  <div style={{ display: !guidedMode || wizardStep === 2 ? 'block' : 'none' }}>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.66rem',
                      color: 'var(--id-emerald-highlight)',
                      letterSpacing: '0.1em',
                      marginBottom: 12
                    }}
                  >
                    02 // OWNER &amp; MASTER CREDENTIALS
                  </div>

                  <div
                    className="id-form-grid"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 14,
                      marginBottom: 24
                    }}
                  >
                    <div>
                      <label
                        htmlFor="id-ownerName"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Owner Full Name *
                      </label>
                      <input
                        id="id-ownerName"
                        type="text"
                        required
                        className="id-input"
                        placeholder="e.g. Rajesh Kumar"
                        value={formData.ownerName}
                        onChange={e => setFormData({ ...formData, ownerName: e.target.value })}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="id-email"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Owner Email Address *
                      </label>
                      <input
                        id="id-email"
                        type="email"
                        required
                        className="id-input"
                        placeholder="e.g. owner@apexretail.in"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="id-phone"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Phone Number *
                      </label>
                      <input
                        id="id-phone"
                        type="tel"
                        required
                        className="id-input"
                        placeholder="+91 98220 12345"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="id-password"
                        style={{ display: 'block', fontSize: '0.78rem', color: 'var(--id-text-secondary)', marginBottom: 6 }}
                      >
                        Master Password *
                      </label>
                      <input
                        id="id-password"
                        type="password"
                        required
                        className="id-input"
                        placeholder="••••••••••••"
                        value={formData.password}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={formStatus === 'SUBMITTING'}
                    className="id-btn-primary"
                    style={{
                      width: '100%',
                      padding: '16px 24px',
                      fontSize: '0.98rem',
                      opacity: formStatus === 'SUBMITTING' ? 0.7 : 1
                    }}
                  >
                    <span>
                      {formStatus === 'SUBMITTING'
                        ? 'Provisioning Dedicated 7-Day Tenant...'
                        : 'Activate 7-Day Free Access & Get Download Links'}
                    </span>
                    <ArrowUpRight size={18} />
                  </button>
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      textAlign: 'center',
                      fontSize: '0.76rem',
                      color: 'var(--id-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      flexWrap: 'wrap'
                    }}
                  >
                    <Clock size={13} color="#73FF75" />
                    <span>
                      Grants 7 days of unrestricted commercial POS, inventory &amp; multi-branch access.
                      No credit card required.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          19. FAQ — Sophisticated Editorial Accordion
          ===================================================================== */}
      <section id="faq" className="id-section">
        <div className="id-container" style={{ maxWidth: 960 }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div className="id-eyebrow" style={{ justifyContent: 'center', marginBottom: 16 }}>
              QUESTIONS &amp; CLARITY
            </div>
            <h2 className="id-headline-xl">
              Frequently asked <span className="id-serif-accent">questions.</span>
            </h2>
          </div>

          <div style={{ borderTop: '1px solid rgba(180, 255, 190, 0.16)' }}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={item.q}
                  style={{
                    borderBottom: '1px solid rgba(180, 255, 190, 0.16)',
                    transition: 'background 0.25s ease',
                    background: isOpen ? 'rgba(0, 61, 35, 0.18)' : 'transparent'
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    style={{
                      width: '100%',
                      padding: '24px 16px',
                      background: 'none',
                      border: 'none',
                      color: 'var(--id-text-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 20,
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.66rem',
                          color: 'var(--id-emerald-highlight)',
                          letterSpacing: '0.08em',
                          minWidth: 118
                        }}
                      >
                        0{idx + 1} // {item.tag}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: 'clamp(1.35rem, 2.2vw, 1.75rem)',
                          lineHeight: 1.15,
                          color: 'var(--id-text-primary)'
                        }}
                      >
                        {item.q}
                      </span>
                    </div>

                    <span
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        border: '1px solid rgba(180, 255, 190, 0.24)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        color: isOpen ? '#39F500' : '#A5AEA7'
                      }}
                    >
                      {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                    </span>
                  </button>

                  <div
                    style={{
                      maxHeight: isOpen ? 280 : 0,
                      opacity: isOpen ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'max-height 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease'
                    }}
                  >
                    <div
                      style={{
                        padding: '0 24px 26px',
                        maxWidth: 760,
                        marginLeft: 'auto',
                        fontSize: '0.94rem',
                        lineHeight: 1.65,
                        color: 'var(--id-text-secondary)'
                      }}
                    >
                      <p>{item.a}</p>
                      {item.hasContactLinks && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 14 }}>
                          <a
                            href="tel:+919962726106"
                            className="id-btn-secondary"
                            style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                          >
                            Call / WhatsApp: +91 9962726106
                          </a>
                          <a
                            href="mailto:salmanulfariss642@gmail.com"
                            className="id-btn-secondary"
                            style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                          >
                            salmanulfariss642@gmail.com
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          20. FINAL CONVERSION EXPERIENCE — "Make your business flow better."
          ===================================================================== */}
      <section
        id="final-cta"
        style={{
          position: 'relative',
          zIndex: 3,
          padding: 'clamp(64px, 8vw, 100px) 0',
          overflow: 'hidden'
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(circle at 50% 55%, rgba(57, 245, 0, 0.16) 0%, rgba(0, 61, 35, 0.22) 38%, transparent 72%)',
            pointerEvents: 'none'
          }}
        />

        <div className="id-container" style={{ textAlign: 'center', position: 'relative' }}>
          {/* Visual Conclusion Diagram: Flowing Invoice Ribbon -> Central InvoDesk Emblem -> 4 Connected Modules */}
          <div
            style={{
              position: 'relative',
              maxWidth: 720,
              height: 190,
              margin: '0 auto 32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <svg
              viewBox="0 0 720 190"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                overflow: 'visible',
                pointerEvents: 'none'
              }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="finalRibbonGrad" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#B8FFD0" stopOpacity="0.06" />
                  <stop offset="50%" stopColor="#39F500" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#B8FFD0" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              {/* Flowing Invoice Ribbon Curves */}
              <path
                d="M 20 145 C 180 25, 270 95, 360 95 C 450 95, 540 165, 700 45"
                fill="none"
                stroke="url(#finalRibbonGrad)"
                strokeWidth="2.5"
              />
              <path
                d="M 40 45 C 190 165, 275 95, 360 95 C 445 95, 530 25, 680 145"
                fill="none"
                stroke="url(#finalRibbonGrad)"
                strokeWidth="1.4"
                strokeDasharray="6 6"
              />
            </svg>

            {/* Surrounding Connected Module Badges */}
            {[
              { label: 'POS & Billing', top: '14%', left: '10%' },
              { label: 'Inventory', top: '14%', right: '10%' },
              { label: 'Invoicing', bottom: '12%', left: '14%' },
              { label: 'Analytics', bottom: '12%', right: '14%' }
            ].map(m => (
              <span
                key={m.label}
                className="id-hide-mobile"
                style={{
                  position: 'absolute',
                  top: m.top,
                  bottom: m.bottom,
                  left: m.left,
                  right: m.right,
                  padding: '6px 14px',
                  borderRadius: 9999,
                  background: 'var(--id-bg-surface)',
                  border: '1px solid rgba(115, 255, 117, 0.3)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  color: 'var(--id-mint)'
                }}
              >
                {m.label}
              </span>
            ))}

            {/* Central Refractive Emerald Glass Core with Original InvoDesk Mark */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: 108,
                height: 108,
                borderRadius: 28,
                background:
                  'linear-gradient(145deg, rgba(16, 62, 38, 0.92) 0%, rgba(4, 16, 10, 0.96) 100%)',
                border: '1.5px solid #73FF75',
                boxShadow:
                  '0 24px 60px rgba(0, 0, 0, 0.8), 0 0 50px rgba(57, 245, 0, 0.32), inset 0 1px 0 rgba(255,255,255,0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <BrandLogo variant="mark" height={54} width={54} isDark={true} />
            </div>
          </div>

          <div className="id-eyebrow" style={{ justifyContent: 'center', marginBottom: 18 }}>
            BUSINESS, BEAUTIFULLY CONNECTED
          </div>

          <h2 className="id-headline-hero" style={{ marginBottom: 22 }}>
            Make your business
            <br />
            <span className="id-serif-accent">flow better.</span>
          </h2>

          <p
            className="id-body-lead"
            style={{
              maxWidth: 560,
              margin: '0 auto 38px'
            }}
          >
            Billing, inventory, invoicing and business operations. One connected workspace.
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 16
            }}
          >
            <MagneticWrap strength={0.2}>
              <a href="#commercial-access" className="id-btn-primary" style={{ padding: '16px 32px' }}>
                <span>Start Your 7-Day Free Access</span>
                <ArrowUpRight size={18} />
              </a>
            </MagneticWrap>

            <MagneticWrap strength={0.18}>
              <Link href="/pos" className="id-btn-secondary" style={{ padding: '15px 28px' }}>
                <Store size={16} color="#73FF75" />
                <span>Explore the Live POS</span>
              </Link>
            </MagneticWrap>
          </div>
        </div>
      </section>

      {/* =====================================================================
          EDITORIAL STUDIO FOOTER
          ===================================================================== */}
      <footer
        style={{
          position: 'relative',
          zIndex: 3,
          borderTop: '1px solid var(--id-border-subtle)',
          background: theme === 'light' ? 'rgba(246, 248, 246, 0.92)' : 'rgba(3, 11, 7, 0.92)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
          padding: '52px 0 88px'
        }}
      >
        <div className="id-container">
          <FooterLogoParticles theme={theme} />
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 36,
              paddingBottom: 36,
              borderBottom: '1px solid rgba(180, 255, 190, 0.1)'
            }}
          >
            <div style={{ maxWidth: 360 }}>
              <BrandLogo
                variant={theme === 'light' ? 'horizontal' : 'dark'}
                height={38}
                width={166}
                isDark={theme === 'dark'}
              />
              <p style={{ fontSize: '0.84rem', color: 'var(--id-text-secondary)', lineHeight: 1.6, marginTop: 12 }}>
                Unified GST billing, offline-first SQLite retail POS, multi-branch stock locking, and
                customer Khata management.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 48 }}>
              <div>
                <div className="id-mono-tag" style={{ marginBottom: 12 }}>
                  WORKSPACE
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem' }}>
                  <a href="#pos-showcase" style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}>
                    POS &amp; GST Billing
                  </a>
                  <a href="#inventory-showcase" style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}>
                    Inventory Catalogue
                  </a>
                  <a href="#offline-first" style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}>
                    Offline-First SQLite
                  </a>
                  <Link href="/pos" style={{ color: 'var(--id-emerald-highlight)', textDecoration: 'none', fontWeight: 600 }}>
                    Open Web POS Counter →
                  </Link>
                </div>
              </div>

              <div>
                <div className="id-mono-tag" style={{ marginBottom: 12 }}>
                  NATIVE DOWNLOADS
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem' }}>
                  <a
                    href="/downloads/invodesk-setup.exe"
                    download="InvoDeskPOS-1.0.0-win-x64.exe"
                    style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}
                  >
                    Windows 10/11 (.exe • 100 MB)
                  </a>
                  <a
                    href="/downloads/invodesk-pos.deb"
                    download="InvoDeskPOS-1.0.0-linux-amd64.deb"
                    style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}
                  >
                    Linux Debian/Ubuntu (.deb • 86 MB)
                  </a>
                  <a
                    href="/downloads/invodesk-pos.AppImage"
                    download="InvoDeskPOS-1.0.0-linux-x86_64.AppImage"
                    style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}
                  >
                    Linux Portable (AppImage • 120 MB)
                  </a>
                </div>
              </div>

              <div>
                <div className="id-mono-tag" style={{ marginBottom: 12 }}>
                  COMMERCIAL LICENSING
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem' }}>
                  <a href="tel:+919962726106" style={{ color: 'var(--id-text-primary)', textDecoration: 'none' }}>
                    +91 9962726106 (Salmanul Faris)
                  </a>
                  <a
                    href="mailto:salmanulfariss642@gmail.com"
                    style={{ color: 'var(--id-emerald-highlight)', textDecoration: 'none' }}
                  >
                    salmanulfariss642@gmail.com
                  </a>
                  <a href="#commercial-access" style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}>
                    Claim 7-Day Free Week Pass
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: 24,
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: 14,
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              color: 'var(--id-text-secondary)'
            }}
          >
            <span>© 2026 INVODESK INC. ALL RIGHTS RESERVED.</span>
            <span>
              BUILT BY{' '}
              <a
                href="https://salman2610.github.io"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--id-emerald-highlight)', textDecoration: 'none', fontWeight: 600 }}
              >
                SALMAN
              </a>{' '}
              • SQLITE WAL • POSTGRESQL 16 • INDIAN GST COMPLIANT
            </span>
          </div>
        </div>
      </footer>
    </>
  );
};
