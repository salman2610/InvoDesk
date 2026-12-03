'use client';

import React from 'react';

interface SectionThreadProps {
  fromLabel: string;
  toLabel: string;
  code: string;
}

/**
 * Signature visual connector linking one operational capability to the next
 * along the continuous InvoDesk invoice thread.
 */
export const SectionThreadConnector: React.FC<SectionThreadProps> = ({
  fromLabel,
  toLabel,
  code
}) => {
  return (
    <div
      className="id-thread-connector"
      aria-hidden="true"
      style={{
        position: 'relative',
        zIndex: 3,
        maxWidth: 1180,
        margin: '-28px auto -28px',
        padding: '0 24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pointerEvents: 'none'
      }}
    >
      <svg
        viewBox="0 0 240 96"
        style={{ width: 220, height: 84, overflow: 'visible' }}
      >
        <defs>
          <linearGradient id={`threadGrad-${code}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#73FF75" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#39F500" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#B8FFD0" stopOpacity="0.18" />
          </linearGradient>
        </defs>
        <path
          d="M 120 0 C 120 32, 86 42, 120 62 C 154 82, 120 86, 120 96"
          fill="none"
          stroke={`url(#threadGrad-${code})`}
          strokeWidth="1.6"
          className="id-scrub-thread-path"
        />
        <circle cx="120" cy="48" r="3.5" fill="#39F500" />
      </svg>

      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '4px 12px',
          borderRadius: 9999,
          background: 'rgba(3, 11, 7, 0.85)',
          border: '1px solid rgba(180, 255, 190, 0.14)',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.62rem',
          letterSpacing: '0.1em',
          color: '#A5AEA7',
          textTransform: 'uppercase'
        }}
      >
        <span>{fromLabel}</span>
        <span style={{ color: '#39F500' }}>→</span>
        <span style={{ color: '#73FF75' }}>{toLabel}</span>
      </div>
    </div>
  );
};
