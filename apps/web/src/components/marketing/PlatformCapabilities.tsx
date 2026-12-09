'use client';

import React from 'react';

const CAPABILITIES = [
  {
    idx: '01',
    title: '3-Second Counter Billing',
    tag: 'POS & BARCODE',
    desc: 'Scan barcodes with any USB scanner, adjust quantities with keyboard shortcuts, and print 80mm thermal receipts instantly.'
  },
  {
    idx: '02',
    title: 'Works Even Without Internet',
    tag: 'OFFLINE-FIRST',
    desc: 'Never turn away a customer when Wi-Fi drops. Every bill saves safely on your computer and syncs automatically when reconnected.'
  },
  {
    idx: '03',
    title: 'Real-Time Stock Control',
    tag: 'INVENTORY',
    desc: 'Stock updates across every counter the moment an item is sold, with low-stock alerts before you run out.'
  },
  {
    idx: '04',
    title: 'Instant UPI QR & Khata Ledger',
    tag: 'PAYMENTS',
    desc: 'Generate amount-locked UPI QR codes on screen, accept cash or cards, and track customer credit (Khata) balances.'
  },
  {
    idx: '05',
    title: 'Automatic GST & GSTR-1 Reports',
    tag: 'TAX COMPLIANCE',
    desc: 'CGST, SGST, and IGST slabs (0%–28%) are calculated per item with HSN codes and one-click GSTR-1 export.'
  },
  {
    idx: '06',
    title: 'Multi-Branch Control',
    tag: 'ALL STORES',
    desc: 'Monitor daily revenue, staff activity, and stock valuation across all your branches from one unified dashboard.'
  }
];

export const PlatformCapabilities: React.FC = () => {
  return (
    <section
      id="capabilities"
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
            gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1.35fr)',
            alignItems: 'start',
            gap: 'clamp(36px, 5vw, 72px)'
          }}
        >
          {/* Left Sticky Summary */}
          <div>
            <h2 className="id-headline-lg" style={{ marginBottom: 16 }}>
              Everything your store needs, in one place.
            </h2>
            <p style={{ fontSize: '0.96rem', color: 'var(--id-text-secondary)', lineHeight: 1.65, maxWidth: 420 }}>
              Built for retail stores, supermarkets, pharmacies, and multi-branch businesses that need
              fast counter billing without messy spreadsheets.
            </p>
          </div>

          {/* Right Clean 2-Column Editorial List */}
          <div
            className="id-cap-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              borderTop: '1px solid var(--id-border)',
              background: 'var(--id-bg-surface)',
              borderRadius: 12,
              overflow: 'hidden'
            }}
          >
            {CAPABILITIES.map(cap => (
              <div
                key={cap.idx}
                className="id-cap-cell"
                style={{
                  padding: 'clamp(22px, 2.5vw, 30px)',
                  borderBottom: '1px solid var(--id-border-subtle)',
                  borderRight: '1px solid var(--id-border-subtle)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    letterSpacing: '0.08em',
                    color: 'var(--id-emerald-highlight)'
                  }}
                >
                  {cap.idx} · {cap.tag}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontWeight: 500,
                    fontSize: '1.16rem',
                    letterSpacing: '-0.02em',
                    color: 'var(--id-text-primary)'
                  }}
                >
                  {cap.title}
                </h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--id-text-secondary)', lineHeight: 1.58 }}>
                  {cap.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
