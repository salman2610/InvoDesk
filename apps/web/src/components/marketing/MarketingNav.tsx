'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X, Sun, Moon } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';

interface MarketingNavProps {
  activeSection: string;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Overview', href: '#hero' },
  { id: 'capabilities', label: 'Platform', href: '#capabilities' },
  { id: 'workflow', label: 'Offline Sync', href: '#workflow' },
  { id: 'command-deck', label: 'Studio', href: '#command-deck' },
  { id: 'architecture', label: 'Specs', href: '#architecture' }
];

export const MarketingNav: React.FC<MarketingNavProps> = ({
  activeSection,
  theme,
  onToggleTheme
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navWrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number; opacity: number }>({
    left: 0,
    width: 0,
    opacity: 0
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const updatePill = () => {
      const el = itemRefs.current[activeSection] || itemRefs.current.hero;
      const wrap = navWrapRef.current;
      if (!el || !wrap) return;
      const wRect = wrap.getBoundingClientRect();
      const eRect = el.getBoundingClientRect();
      setPillStyle({
        left: eRect.left - wRect.left,
        width: eRect.width,
        opacity: 1
      });
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [activeSection, scrolled]);

  return (
    <>
      <header
        style={{
          position: 'fixed',
          top: scrolled ? 14 : 0,
          left: 0,
          right: 0,
          zIndex: 60,
          display: 'flex',
          justifyContent: 'center',
          padding: scrolled ? '0 16px' : '0',
          pointerEvents: 'none',
          transition: 'top 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
      >
        <div
          style={{
            pointerEvents: 'auto',
            width: '100%',
            maxWidth: scrolled ? 860 : '100%',
            padding: scrolled ? '8px 12px 8px 18px' : '20px clamp(24px, 5vw, 84px)',
            borderRadius: scrolled ? 999 : 0,
            background: scrolled
              ? theme === 'light'
                ? 'rgba(255, 255, 255, 0.86)'
                : 'rgba(8, 13, 10, 0.78)'
              : 'transparent',
            backdropFilter: scrolled ? 'blur(18px)' : 'none',
            WebkitBackdropFilter: scrolled ? 'blur(18px)' : 'none',
            border: scrolled ? '1px solid var(--id-border)' : '1px solid transparent',
            boxShadow: scrolled ? '0 20px 48px rgba(0, 0, 0, 0.28)' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            transition: 'all 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          {/* Brand */}
          <a
            href="#hero"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: 'var(--id-text-primary)',
              flexShrink: 0
            }}
            aria-label="InvoDesk Home"
          >
            <BrandLogo variant="mark" height={scrolled ? 28 : 32} width={scrolled ? 28 : 32} isDark={theme === 'dark'} />
            <span
              style={{
                fontFamily: 'var(--font-ui)',
                fontWeight: 700,
                fontSize: scrolled ? '1.05rem' : '1.18rem',
                letterSpacing: '-0.03em',
                transition: 'font-size 0.4s ease'
              }}
            >
              Invo<span style={{ color: 'var(--id-emerald-highlight)' }}>Desk</span>
            </span>
          </a>

          {/* Morphing Center Navigation Pill */}
          <nav
            ref={navWrapRef}
            className="id-hide-tablet"
            aria-label="Primary Navigation"
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: 4,
              borderRadius: 999,
              background: scrolled
                ? 'transparent'
                : theme === 'light'
                  ? 'rgba(255, 255, 255, 0.65)'
                  : 'rgba(255, 255, 255, 0.05)',
              border: scrolled ? 'none' : '1px solid var(--id-border-subtle)'
            }}
          >
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                top: 4,
                bottom: 4,
                left: 0,
                width: pillStyle.width,
                transform: `translateX(${pillStyle.left}px)`,
                opacity: pillStyle.opacity,
                borderRadius: 999,
                background: theme === 'light' ? 'rgba(9, 21, 14, 0.08)' : 'rgba(255, 255, 255, 0.12)',
                transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), width 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                pointerEvents: 'none'
              }}
            />
            {NAV_ITEMS.map(item => {
              const active = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  ref={el => {
                    itemRefs.current[item.id] = el;
                  }}
                  href={item.href}
                  style={{
                    position: 'relative',
                    zIndex: 1,
                    padding: '7px 14px',
                    borderRadius: 999,
                    textDecoration: 'none',
                    fontFamily: 'var(--font-ui)',
                    fontSize: '0.82rem',
                    fontWeight: active ? 600 : 500,
                    color: active ? 'var(--id-text-primary)' : 'var(--id-text-secondary)',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.25s ease'
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              style={{
                width: 34,
                height: 34,
                borderRadius: 999,
                background: 'var(--id-bg-surface)',
                border: '1px solid var(--id-border)',
                color: 'var(--id-text-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <Link
              href="/pos"
              className="id-nav-link id-hide-mobile"
              style={{ fontSize: '0.82rem', padding: '0 6px', textDecoration: 'none' }}
            >
              POS
            </Link>

            <a
              href="#command-deck"
              className="id-btn-primary id-hide-mobile"
              style={{ padding: scrolled ? '8px 16px' : '10px 20px', fontSize: '0.82rem' }}
            >
              <span>Start Free Trial</span>
              <ArrowUpRight size={14} strokeWidth={2.3} />
            </a>

            <button
              type="button"
              className="id-show-mobile"
              aria-label="Toggle Menu"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 999,
                background: 'var(--id-bg-surface)',
                border: '1px solid var(--id-border)',
                color: 'var(--id-text-primary)',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer'
              }}
            >
              {mobileOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 58,
            background: theme === 'light' ? 'rgba(246, 248, 246, 0.96)' : 'rgba(5, 6, 10, 0.96)',
            backdropFilter: 'blur(20px)',
            padding: '96px 24px 36px',
            display: 'flex',
            flexDirection: 'column',
            gap: 18
          }}
        >
          {NAV_ITEMS.map(item => (
            <a
              key={item.id}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={{
                fontFamily: 'var(--font-serif)',
                fontWeight: 700,
                fontSize: '1.8rem',
                color: 'var(--id-text-primary)',
                textDecoration: 'none'
              }}
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/pos"
            onClick={() => setMobileOpen(false)}
            className="id-btn-secondary"
            style={{ marginTop: 12 }}
          >
            Open Live POS
          </Link>
        </div>
      )}
    </>
  );
};
