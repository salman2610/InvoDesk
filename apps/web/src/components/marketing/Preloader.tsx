'use client';

import React, { useEffect, useState } from 'react';
import { BrandLogo } from '@/components/BrandLogo';

interface PreloaderProps {
  theme: 'dark' | 'light';
  onDone: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ theme, onDone }) => {
  const [pct, setPct] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 820;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setPct(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setExiting(true);
        onDone();
        setTimeout(() => setGone(true), 680);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  if (gone) return null;

  const isLight = theme === 'light';

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 120,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(28px, 5vw, 64px)',
        background: isLight ? '#F6F8F6' : '#05060A',
        color: isLight ? '#09150E' : '#F5F6F2',
        transform: exiting ? 'translateY(-100%)' : 'translateY(0%)',
        transition: 'transform 0.68s cubic-bezier(0.76, 0, 0.24, 1)',
        pointerEvents: exiting ? 'none' : 'all'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <BrandLogo variant="mark" height={32} width={32} isDark={!isLight} />
        <span style={{ fontFamily: 'var(--font-ui)', fontWeight: 700, fontSize: '1.15rem', letterSpacing: '-0.03em' }}>
          Invo<span style={{ color: 'var(--id-emerald-highlight)' }}>Desk</span>
        </span>
      </div>

      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            marginBottom: 14
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 'clamp(1.1rem, 2vw, 1.5rem)',
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: isLight ? '#3E5247' : '#BCC5BE'
            }}
          >
            Preparing workspace
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'clamp(2.2rem, 4.5vw, 3.8rem)',
              fontWeight: 500,
              letterSpacing: '-0.04em',
              lineHeight: 1
            }}
          >
            {String(pct).padStart(2, '0')}%
          </span>
        </div>

        <div
          style={{
            width: '100%',
            height: 2,
            background: isLight ? 'rgba(9, 21, 14, 0.1)' : 'rgba(255, 255, 255, 0.1)',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              width: '100%',
              height: '100%',
              background: 'var(--id-green-primary)',
              transformOrigin: 'left center',
              transform: `scaleX(${pct / 100})`,
              transition: 'transform 0.08s linear'
            }}
          />
        </div>
      </div>
    </div>
  );
};
