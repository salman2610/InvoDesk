'use client';

import React from 'react';
import { ArrowUpRight, WifiOff, Printer, Smartphone } from 'lucide-react';

interface StoryBeatProps {
  onOpenTab: (tab: 'pos' | 'downloads' | 'trial' | 'faq') => void;
}

export const EditorialStoryBeats: React.FC<StoryBeatProps> = ({ onOpenTab }) => {
  const scrollToDeck = (tab: 'pos' | 'downloads' | 'trial' | 'faq') => {
    onOpenTab(tab);
    document.getElementById('command-deck')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="story-beats"
      aria-label="InvoDesk 3D Product Choreography"
      style={{
        position: 'relative',
        zIndex: 3,
        padding: 'clamp(64px, 10vh, 120px) 0'
      }}
    >
      <div
        className="id-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(140px, 24vh, 240px)'
        }}
      >
        {/* BEAT 01 — LEFT: PRINT & 3-SECOND GST COUNTER */}
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <div
            className="id-glass-card"
            style={{
              maxWidth: 420,
              padding: '28px 30px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span className="id-mono-tag" style={{ fontSize: '0.68rem', color: 'var(--id-emerald-highlight)' }}>
                01 // PRINT ENGINE
              </span>
              <Printer size={18} color="var(--id-green-primary)" />
            </div>

            <h2 className="id-headline-lg" style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.35rem)', marginBottom: 12 }}>
              3-second <span className="id-serif-accent">thermal</span> checkout.
            </h2>

            <p style={{ fontSize: '0.9rem', color: 'var(--id-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
              USB HID barcode scan, automatic CGST/SGST or IGST tax slabs, and instant 80mm ESC/POS
              receipt spooling.
            </p>

            <button
              type="button"
              onClick={() => scrollToDeck('pos')}
              className="id-btn-secondary"
              style={{ padding: '10px 16px', fontSize: '0.8rem' }}
            >
              <span>Try Live POS Counter</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>

        {/* BEAT 02 — RIGHT: TEAR & OFFLINE-FIRST SQLITE WAL */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <div
            className="id-glass-card"
            style={{
              maxWidth: 420,
              padding: '28px 30px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span className="id-mono-tag" style={{ fontSize: '0.68rem', color: 'var(--id-emerald-highlight)' }}>
                02 // OFFLINE SQLITE WAL
              </span>
              <WifiOff size={18} color="var(--id-green-primary)" />
            </div>

            <h2 className="id-headline-lg" style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.35rem)', marginBottom: 12 }}>
              Zero downtime when <span className="id-serif-accent">offline.</span>
            </h2>

            <p style={{ fontSize: '0.9rem', color: 'var(--id-text-secondary)', lineHeight: 1.6, marginBottom: 18 }}>
              Every bill commits locally to SQLite WAL with a 5,000-invoice outbox queue and atomic
              branch stock locks — syncing idempotently on reconnect.
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 12,
                paddingTop: 14,
                borderTop: '1px solid var(--id-border-subtle)',
                marginBottom: 18
              }}
            >
              {[
                { v: '79', target: 79, suffix: '', k: 'TESTS' },
                { v: '5,000', target: 5000, suffix: '', k: 'QUEUE' },
                { v: '15×', target: 15, suffix: '×', k: 'LOCKS' }
              ].map(m => (
                <div key={m.k}>
                  <div
                    className="id-count-up"
                    data-target={m.target}
                    data-suffix={m.suffix}
                    style={{ fontFamily: 'var(--font-serif)', fontWeight: 700, fontSize: '1.35rem', color: 'var(--id-text-primary)' }}
                  >
                    {m.v}
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'var(--id-text-secondary)' }}>
                    {m.k}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToDeck('downloads')}
              className="id-btn-secondary"
              style={{ padding: '10px 16px', fontSize: '0.8rem' }}
            >
              <span>Get Desktop Engine (.exe / .deb)</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>

        {/* BEAT 03 — LEFT: SYNC, UPI QR & WHATSAPP PRESENT */}
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <div
            className="id-glass-card"
            style={{
              maxWidth: 420,
              padding: '28px 30px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span className="id-mono-tag" style={{ fontSize: '0.68rem', color: 'var(--id-emerald-highlight)' }}>
                03 // SYNC &amp; SETTLE
              </span>
              <Smartphone size={18} color="var(--id-green-primary)" />
            </div>

            <h2 className="id-headline-lg" style={{ fontSize: 'clamp(1.75rem, 2.8vw, 2.35rem)', marginBottom: 12 }}>
              UPI QR, Khata &amp; <span className="id-serif-accent">GSTR-1</span> sync.
            </h2>

            <p style={{ fontSize: '0.9rem', color: 'var(--id-text-secondary)', lineHeight: 1.6, marginBottom: 20 }}>
              Generate dynamic NPCI UPI QR codes per bill, track customer Khata balances, and export
              filing-ready GSTR-1 ledgers across every branch.
            </p>

            <button
              type="button"
              onClick={() => scrollToDeck('trial')}
              className="id-btn-primary"
              style={{ padding: '11px 18px', fontSize: '0.82rem' }}
            >
              <span>Claim 7-Day Free Access</span>
              <ArrowUpRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
