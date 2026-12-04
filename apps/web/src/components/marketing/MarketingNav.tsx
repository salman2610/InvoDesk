'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronDown, Menu, X, Sun, Moon } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { MagneticWrap } from './MagneticWrap';

interface MarketingNavProps {
  activeSection: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const NAV_DROPDOWNS = {
  product: [
    { label: '3D Particle Thermal Engine', desc: 'Scroll-triggered print → tear → morph', href: '#particle-printer' },
    { label: 'Complete Workspace', desc: 'Connected billing, stock & ledger', href: '#workspace' },
    { label: 'POS & GST Billing', desc: 'Interactive 3-second checkout counter', href: '#pos-showcase' }
  ],
  solutions: [
    { label: 'Retail Segments', desc: 'Supermarkets, pharmacies, fashion & grocery', href: '#positioning' },
    { label: 'Offline-First SQLite', desc: 'Zero-downtime local counter billing', href: '#offline-first' },
    { label: 'Native Desktop Apps', desc: 'Windows 10/11 & Linux standalone builds', href: '#desktop-downloads' }
  ],
  resources: [
    { label: 'Live POS Experience', desc: 'Test barcode scan & thermal receipt', href: '#live-demo' },
    { label: 'Verified Metrics', desc: 'Automated test & hardware matrix', href: '#maturity' },
    { label: 'Questions & Answers', desc: 'Trial permissions & hardware FAQ', href: '#faq' }
  ]
};

const RAIL_ITEMS = [
  { id: 'hero', num: '01', label: 'Home' },
  { id: 'workspace', num: '02', label: 'Product' },
  { id: 'offline-first', num: '03', label: 'Solutions' },
  { id: 'maturity', num: '04', label: 'Architecture' },
  { id: 'commercial-access', num: '05', label: 'Pricing' }
];

export const MarketingNav: React.FC<MarketingNavProps> = ({
  activeSection,
  theme,
  onToggleTheme
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<'product' | 'solutions' | 'resources' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        onMouseLeave={() => setOpenMenu(null)}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          padding: scrolled ? '12px 0' : '20px 0',
          background: scrolled ? 'var(--id-bg-nav)' : 'transparent',
          backdropFilter: scrolled ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
          borderBottom: scrolled ? '1px solid var(--id-border-subtle)' : '1px solid transparent',
          transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <div
          className="id-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24
          }}
        >
          {/* Original InvoDesk Brand Lockup */}
          <a
            href="#hero"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 11,
              textDecoration: 'none',
              color: '#F3F3EF'
            }}
            aria-label="InvoDesk Home"
          >
            <BrandLogo variant="mark" height={34} width={34} isDark={theme === 'dark'} />
            <span
              style={{
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                fontSize: '1.22rem',
                letterSpacing: '-0.03em',
                color: 'var(--id-text-primary)'
              }}
            >
              Invo<span style={{ color: 'var(--id-emerald-highlight)' }}>Desk</span>
            </span>
          </a>

          {/* Center Navigation — Exact Items from Prompt & Reference */}
          <nav
            className="id-hide-tablet"
            aria-label="Primary Navigation"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 32,
              position: 'relative'
            }}
          >
            {(
              [
                { key: 'product', label: 'Product' },
                { key: 'solutions', label: 'Solutions' },
                { key: 'resources', label: 'Resources' }
              ] as const
            ).map(item => (
              <div
                key={item.key}
                style={{ position: 'relative' }}
                onMouseEnter={() => setOpenMenu(item.key)}
              >
                <button
                  type="button"
                  className="id-nav-link"
                  aria-expanded={openMenu === item.key}
                  onClick={() => setOpenMenu(openMenu === item.key ? null : item.key)}
                >
                  <span>{item.label}</span>
                  <ChevronDown
                    size={13}
                    style={{
                      opacity: 0.7,
                      transform: openMenu === item.key ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s ease'
                    }}
                  />
                </button>

                {openMenu === item.key && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: '-20px',
                      paddingTop: 14,
                      minWidth: 290,
                      zIndex: 80
                    }}
                  >
                    <div
                      className="id-glass-card"
                      style={{
                        padding: 10,
                        borderRadius: 16,
                        background: 'rgba(5, 16, 11, 0.96)',
                        border: '1px solid rgba(180, 255, 190, 0.18)'
                      }}
                    >
                      {NAV_DROPDOWNS[item.key].map(sub => (
                        <a
                          key={sub.href + sub.label}
                          href={sub.href}
                          onClick={() => setOpenMenu(null)}
                          style={{
                            display: 'block',
                            padding: '10px 12px',
                            borderRadius: 10,
                            textDecoration: 'none',
                            transition: 'background 0.18s ease'
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.background = 'rgba(57, 245, 0, 0.08)';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.background = 'transparent';
                          }}
                        >
                          <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#F3F3EF' }}>
                            {sub.label}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: '#A5AEA7', marginTop: 2 }}>
                            {sub.desc}
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}

            <a href="#commercial-access" className="id-nav-link">
              Pricing
            </a>
          </nav>

          {/* Right Theme Toggle, Auth & Primary CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              style={{
                width: 38,
                height: 38,
                borderRadius: 9999,
                background: 'var(--id-bg-surface)',
                border: '1px solid var(--id-border)',
                color: 'var(--id-text-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.25s ease'
              }}
            >
              {theme === 'dark' ? <Sun size={15} color="#73FF75" /> : <Moon size={15} color="#15803D" />}
            </button>

            <Link
              href="/pos"
              className="id-nav-link id-hide-mobile"
              style={{ fontWeight: 500, color: 'var(--id-text-primary)' }}
            >
              Sign in
            </Link>

            <MagneticWrap strength={0.2}>
              <a
                href="#commercial-access"
                className="id-btn-primary id-nav-cta"
                style={{
                  padding: '10px 20px',
                  fontSize: '0.84rem',
                  width: 'auto',
                  whiteSpace: 'nowrap'
                }}
              >
                <span>Start Free Trial</span>
                <ArrowUpRight size={15} strokeWidth={2.4} />
              </a>
            </MagneticWrap>

            <button
              type="button"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                display: 'none',
                background: 'rgba(180, 255, 190, 0.08)',
                border: '1px solid rgba(180, 255, 190, 0.2)',
                color: '#F3F3EF',
                width: 40,
                height: 40,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
              className="id-mobile-menu-trigger"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <style>{`
          @media (max-width: 960px) {
            .id-mobile-menu-trigger {
              display: inline-flex !important;
            }
          }
        `}</style>
      </header>

      {/* Mobile Full-Height Editorial Navigation Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 58,
            background: 'rgba(3, 11, 7, 0.97)',
            backdropFilter: 'blur(24px)',
            padding: '96px 24px 36px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflowY: 'auto'
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            {[
              { label: 'Product Workspace', href: '#workspace' },
              { label: 'Interactive POS Showcase', href: '#pos-showcase' },
              { label: 'Inventory & Stock', href: '#inventory-showcase' },
              { label: 'Offline-First SQLite', href: '#offline-first' },
              { label: 'Desktop Downloads', href: '#desktop-downloads' },
              { label: 'Pricing & 7-Day Free Week', href: '#commercial-access' },
              { label: 'FAQ', href: '#faq' }
            ].map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '2rem',
                  color: '#F3F3EF',
                  textDecoration: 'none',
                  borderBottom: '1px solid rgba(180, 255, 190, 0.1)',
                  paddingBottom: 12
                }}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            <Link
              href="/pos"
              onClick={() => setMobileOpen(false)}
              className="id-btn-secondary"
              style={{ width: '100%' }}
            >
              Sign in to Web POS
            </Link>
            <a
              href="#commercial-access"
              onClick={() => setMobileOpen(false)}
              className="id-btn-primary"
              style={{ width: '100%' }}
            >
              <span>Start Free Trial</span>
              <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      )}

      {/* Editorial Right Scroll Rail (Clean Reference Style with Green Active Underline) */}
      <aside className="id-scroll-rail" aria-label="Section Progress">
        {RAIL_ITEMS.map(item => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`id-rail-item ${isActive ? 'is-active' : ''}`}
              style={{
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 3
              }}
            >
              <span
                className="id-rail-num"
                style={{
                  color: isActive ? '#39F500' : 'rgba(188, 197, 190, 0.45)',
                  fontWeight: isActive ? 600 : 400
                }}
              >
                {item.num}
              </span>
              <span style={{ fontSize: '0.78rem' }}>{item.label}</span>
              {isActive && (
                <span
                  style={{
                    width: 24,
                    height: 2,
                    background: '#39F500',
                    boxShadow: '0 0 8px rgba(57, 245, 0, 0.8)',
                    marginTop: 2
                  }}
                />
              )}
            </a>
          );
        })}
      </aside>
    </>
  );
};
