'use client';

import React, { useState } from 'react';
import { Wifi, WifiOff, RefreshCw, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export const WorkflowArchitecture: React.FC<{ onOpenDeck: (t: 'pos' | 'downloads' | 'trial' | 'faq') => void }> = ({
  onOpenDeck
}) => {
  const [offline, setOffline] = useState(true);
  const [queued, setQueued] = useState(2);

  const toggleMode = () => {
    if (offline) {
      setOffline(false);
      setTimeout(() => setQueued(0), 350);
    } else {
      setOffline(true);
      setQueued(2);
    }
  };

  return (
    <section
      id="workflow"
      style={{
        position: 'relative',
        zIndex: 3,
        padding: 'clamp(72px, 10vh, 120px) 0'
      }}
    >
      <div className="id-container">
        <div
          className="id-grid-2-col"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 0.95fr) minmax(0, 1.05fr)',
            alignItems: 'center',
            gap: 'clamp(36px, 5vw, 72px)'
          }}
        >
          {/* Left Clear Explanation */}
          <div className="id-wf-left">
            <h2 className="id-headline-lg" style={{ marginBottom: 18 }}>
              Internet down? Your billing counter never stops.
            </h2>
            <p style={{ fontSize: '0.96rem', color: 'var(--id-text-secondary)', lineHeight: 1.65, marginBottom: 28 }}>
              Most cloud POS apps freeze when your Wi-Fi disconnects. InvoDesk saves every receipt
              safely on your local counter (up to 5,000 bills) and automatically uploads them to your
              cloud ledger the second your internet comes back.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <button
                type="button"
                onClick={toggleMode}
                className={offline ? 'id-btn-primary' : 'id-btn-secondary'}
                style={{ padding: '12px 22px', fontSize: '0.84rem' }}
              >
                {offline ? <RefreshCw size={15} /> : <WifiOff size={15} />}
                <span>{offline ? 'Reconnect Internet & Sync' : 'Test Offline Mode'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onOpenDeck('downloads');
                  document.getElementById('command-deck')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="id-btn-secondary"
                style={{ padding: '12px 18px', fontSize: '0.84rem' }}
              >
                <span>Download Desktop App</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          {/* Right Clear Store Counter Status Card */}
          <div
            className="id-glass-card id-wf-right"
            style={{
              padding: 'clamp(22px, 3vw, 32px)',
              borderRadius: 12
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: 16,
                marginBottom: 18,
                borderBottom: '1px solid var(--id-border-subtle)'
              }}
            >
              <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--id-text-primary)' }}>
                Counter 01 — Live Status
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  color: offline ? '#FBBF24' : 'var(--id-emerald-highlight)'
                }}
              >
                {offline ? <WifiOff size={12} /> : <Wifi size={12} />}
                {offline ? `OFFLINE · ${queued} BILLS SAVED LOCALLY` : 'ONLINE · ALL BILLS SYNCED'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
              {[
                { id: 'Bill #0041 · Cash', amt: '₹1,240.00', tax: 'GST 18% Included' },
                { id: 'Bill #0042 · UPI QR', amt: '₹9,789.28', tax: 'Receipt Printed & Saved' }
              ].map(row => (
                <div
                  key={row.id}
                  className="id-wf-row"
                  style={{
                    padding: '12px 14px',
                    borderRadius: 8,
                    background: 'var(--id-bg-surface)',
                    border: '1px solid var(--id-border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.84rem', color: 'var(--id-text-primary)' }}>
                      {row.id}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--id-text-secondary)', marginTop: 2 }}>
                      {row.tax}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.84rem', fontWeight: 600, color: 'var(--id-text-primary)' }}>
                      {row.amt}
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.66rem',
                        color: offline ? '#FBBF24' : 'var(--id-emerald-highlight)'
                      }}
                    >
                      {offline ? 'Waiting for Wi-Fi' : 'Synced to Cloud'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 8,
                background: 'var(--id-bg-surface)',
                border: '1px solid var(--id-border-subtle)',
                fontSize: '0.8rem',
                color: 'var(--id-text-secondary)',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <CheckCircle2 size={15} color="var(--id-green-primary)" />
              <span>
                {offline
                  ? 'Counter stays 100% operational. Zero data loss, zero duplicate bills.'
                  : 'All offline invoices merged cleanly into your branch ledger.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
