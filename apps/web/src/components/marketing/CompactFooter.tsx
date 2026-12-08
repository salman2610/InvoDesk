'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';

const FooterLogoParticles = dynamic(
  () => import('./FooterLogoParticles').then(m => m.FooterLogoParticles),
  { ssr: false }
);

export const CompactFooter: React.FC<{ theme: 'dark' | 'light' }> = ({ theme }) => {
  return (
    <footer
      id="site-footer"
      style={{
        position: 'relative',
        zIndex: 3,
        borderTop: '1px solid var(--id-border-subtle)',
        background: theme === 'light' ? 'rgba(246, 248, 246, 0.92)' : 'rgba(3, 11, 7, 0.92)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        padding: '48px 0 80px'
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
            gap: 32,
            paddingBottom: 32,
            borderBottom: '1px solid var(--id-border-subtle)'
          }}
        >
          <div style={{ maxWidth: 340 }}>
            <BrandLogo
              variant={theme === 'light' ? 'horizontal' : 'dark'}
              height={34}
              width={150}
              isDark={theme === 'dark'}
            />
            <p style={{ fontSize: '0.82rem', color: 'var(--id-text-secondary)', lineHeight: 1.6, marginTop: 12 }}>
              Unified GST billing, offline-first SQLite retail POS, multi-branch stock locking, and
              customer Khata management.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 44 }}>
            <div>
              <div className="id-mono-tag" style={{ marginBottom: 10 }}>
                WORKSPACE
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.83rem' }}>
                <a href="#story-beats" style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}>
                  3D Print &amp; Sync Flow
                </a>
                <a href="#command-deck" style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}>
                  Live POS &amp; Free Pass
                </a>
                <Link href="/pos" style={{ color: 'var(--id-emerald-highlight)', textDecoration: 'none', fontWeight: 600 }}>
                  Open Web POS Counter →
                </Link>
              </div>
            </div>

            <div>
              <div className="id-mono-tag" style={{ marginBottom: 10 }}>
                DESKTOP BUILDS
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.83rem' }}>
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
                  Linux Debian (.deb • 86 MB)
                </a>
                <a
                  href="/downloads/invodesk-pos.AppImage"
                  download="InvoDeskPOS-1.0.0-x86_64.AppImage"
                  style={{ color: 'var(--id-text-secondary)', textDecoration: 'none' }}
                >
                  Linux AppImage (120 MB)
                </a>
              </div>
            </div>

            <div>
              <div className="id-mono-tag" style={{ marginBottom: 10 }}>
                LICENSING
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: '0.83rem', color: 'var(--id-text-secondary)' }}>
                <a href="tel:+919962726106" style={{ color: 'var(--id-text-primary)', textDecoration: 'none', fontWeight: 600 }}>
                  +91 9962726106 (Salmanul Faris)
                </a>
                <a href="mailto:salmanulfariss642@gmail.com" style={{ color: 'var(--id-emerald-highlight)', textDecoration: 'none' }}>
                  salmanulfariss642@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: 22,
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 12,
            fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem',
            letterSpacing: '0.08em',
            color: 'var(--id-text-secondary)'
          }}
        >
          <span>© {new Date().getFullYear()} INVODESK INC. ALL RIGHTS RESERVED.</span>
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
  );
};
