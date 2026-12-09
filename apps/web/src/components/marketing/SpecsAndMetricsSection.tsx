'use client';

import React from 'react';

const SPECS = [
  { label: 'Thermal Printers', value: 'Any 80mm ESC/POS', detail: 'Plug-and-play USB or network receipt printing' },
  { label: 'Barcode Scanners', value: 'Any USB Scanner', detail: 'Instant scan-to-cart under 40ms with zero drivers' },
  { label: 'Offline Storage', value: 'Up to 5,000 Bills', detail: 'Saved safely on your device until Wi-Fi returns' },
  { label: 'Multi-Counter Speed', value: '15+ Counters', detail: 'Concurrent checkout with real-time stock locking' },
  { label: 'Desktop Platforms', value: 'Windows & Linux', detail: 'Native .exe (100 MB), .deb (86 MB), AppImage (120 MB)' },
  { label: 'Reliability', value: '79 Automated Tests', detail: 'Verified across billing, GST, inventory & offline sync' }
];

export const SpecsAndMetricsSection: React.FC = () => {
  return (
    <section
      id="architecture"
      style={{
        position: 'relative',
        zIndex: 3,
        padding: 'clamp(72px, 10vh, 120px) 0'
      }}
    >
      <div className="id-container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 20,
            marginBottom: 36
          }}
        >
          <h2 className="id-headline-lg" style={{ maxWidth: 620 }}>
            Hardware ready &amp; battle-tested.
          </h2>
          <p style={{ maxWidth: 420, fontSize: '0.92rem', color: 'var(--id-text-secondary)', lineHeight: 1.6 }}>
            Works with the thermal printers and barcode scanners you already own — no proprietary
            hardware lock-in.
          </p>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--id-border)',
            background: 'var(--id-bg-surface)'
          }}
        >
          {SPECS.map(row => (
            <div
              key={row.label}
              style={{
                display: 'grid',
                gridTemplateColumns: 'minmax(180px, 1fr) minmax(160px, 0.85fr) minmax(240px, 1.5fr)',
                alignItems: 'center',
                gap: '12px 24px',
                padding: '20px clamp(18px, 2.5vw, 28px)',
                borderBottom: '1px solid var(--id-border-subtle)'
              }}
              className="id-spec-row"
            >
              <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--id-text-secondary)' }}>
                {row.label}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: 'var(--id-emerald-highlight)'
                }}
              >
                {row.value}
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--id-text-primary)', lineHeight: 1.5 }}>
                {row.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
