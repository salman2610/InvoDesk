'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Store } from 'lucide-react';
import './marketing.css';

import { MarketingNav } from '@/components/marketing/MarketingNav';
import { Preloader } from '@/components/marketing/Preloader';
import { HeroAndStorySections } from '@/components/marketing/HeroAndStorySections';
import { PlatformCapabilities } from '@/components/marketing/PlatformCapabilities';
import { WorkflowArchitecture } from '@/components/marketing/WorkflowArchitecture';
import { TabbedCommandDeck, DeckTab } from '@/components/marketing/TabbedCommandDeck';
import { SpecsAndMetricsSection } from '@/components/marketing/SpecsAndMetricsSection';
import { CompactFooter } from '@/components/marketing/CompactFooter';

const InvoSceneBg = dynamic(
  () => import('@/components/marketing/InvoSceneBg').then(mod => mod.InvoSceneBg),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 0,
          background: '#05060a'
        }}
      />
    )
  }
);

export default function InvoDeskAdvertisingExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [showMobileBar, setShowMobileBar] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [preloaded, setPreloaded] = useState<boolean>(false);
  const [deckTab, setDeckTab] = useState<DeckTab>('pos');
  const [activeHeroModule, setActiveHeroModule] = useState<
    'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null
  >(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('invodesk_marketing_theme');
      if (saved === 'light' || saved === 'dark') {
        setTheme(saved);
      }
    } catch { }
  }, []);

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('invodesk_marketing_theme', next);
      localStorage.setItem('invodesk_theme', next);
      document.documentElement.setAttribute('data-theme', next);
    } catch { }
  };

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const accessEl = document.getElementById('commercial-access');
      const inAccessView = accessEl
        ? accessEl.getBoundingClientRect().top < window.innerHeight * 0.75 &&
        accessEl.getBoundingClientRect().bottom > 120
        : false;
      setShowMobileBar(y > 540 && !inAccessView);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!preloaded || typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero Kinetic Typography Entrance (fires right as Preloader lifts)
      const heroTl = gsap.timeline({ delay: 0.36, defaults: { ease: 'expo.out', force3D: true } });

      heroTl
        .fromTo(
          '.hero-word',
          { yPercent: 118, skewY: 3 },
          { yPercent: 0, skewY: 0, duration: 0.85, stagger: 0.08 },
          0
        )
        .fromTo(
          '.hero-char',
          { yPercent: 120, scale: 0.92 },
          { yPercent: 0, scale: 1, duration: 0.88, stagger: 0.035 },
          0.12
        )
        .fromTo(
          '.hero-stagger',
          { y: 20 },
          { y: 0, duration: 0.72, stagger: 0.06 },
          0.2
        );

      // Scroll-driven kinetic split on Hero lines (Line 1 drifts left, Line 2 drifts right)
      const heroLines = gsap.utils.toArray<HTMLElement>('#hero .hero-line');
      if (heroLines[0]) {
        gsap.to(heroLines[0], {
          x: -54,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.35 }
        });
      }
      if (heroLines[1]) {
        gsap.to(heroLines[1], {
          x: 54,
          ease: 'none',
          scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.35 }
        });
      }
      gsap.to('#hero .hero-clarity', {
        letterSpacing: '0.03em',
        ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: 0.35 }
      });

      // 2. Top Viewport Scroll-Linked Emerald Ribbon Progress Hairline
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.2
          }
        });
      }

      // 3. Kinetic Editorial Headline Curtain + Tracking Settle across all sections
      const headlines = gsap.utils.toArray<HTMLElement>('.id-headline-xl, .id-headline-lg');
      headlines.forEach(h => {
        gsap.fromTo(
          h,
          { clipPath: 'inset(0 0 100% 0)', y: 42, x: -20, letterSpacing: '0.015em', opacity: 0.15 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            x: 0,
            letterSpacing: '-0.03em',
            opacity: 1,
            duration: 0.95,
            ease: 'expo.out',
            force3D: true,
            scrollTrigger: {
              trigger: h,
              start: 'top 84%',
              once: true
            }
          }
        );
      });

      // 4. Staggered 3x2 Capabilities Matrix Cascade
      const capCells = gsap.utils.toArray<HTMLElement>('.id-cap-cell');
      if (capCells.length) {
        gsap.fromTo(
          capCells,
          { y: 40, opacity: 0.15 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.09,
            ease: 'power3.out',
            force3D: true,
            scrollTrigger: {
              trigger: '#capabilities',
              start: 'top 76%',
              once: true
            }
          }
        );
      }

      // 5. Opposing Horizontal Reveal on Offline Sync Architecture
      gsap.fromTo(
        '.id-wf-left',
        { x: -42, opacity: 0.2 },
        {
          x: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'expo.out',
          scrollTrigger: { trigger: '#workflow', start: 'top 78%', once: true }
        }
      );
      gsap.fromTo(
        '.id-wf-right',
        { x: 42, opacity: 0.2 },
        {
          x: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'expo.out',
          scrollTrigger: { trigger: '#workflow', start: 'top 78%', once: true }
        }
      );
      gsap.fromTo(
        '.id-wf-row',
        { y: 20, opacity: 0.2 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#workflow', start: 'top 74%', once: true }
        }
      );

      // 6. Command Deck Studio Scale Lift
      gsap.fromTo(
        '#command-deck .id-glass-card',
        { y: 36, scale: 0.97, opacity: 0.25 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.82,
          ease: 'power3.out',
          scrollTrigger: { trigger: '#command-deck', start: 'top 80%', once: true }
        }
      );

      // 7. Engineering Spec Table Row-by-Row Stagger
      const specRows = gsap.utils.toArray<HTMLElement>('.id-spec-row');
      if (specRows.length) {
        gsap.fromTo(
          specRows,
          { x: -28, opacity: 0.18 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: '#architecture', start: 'top 80%', once: true }
          }
        );
      }

      // 4. Right/Top Morphing Navigation Scroll-Spy Triggers
      const trackedIds = ['hero', 'capabilities', 'workflow', 'command-deck', 'architecture'];
      trackedIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id)
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [preloaded]);

  return (
    <div
      ref={rootRef}
      className="invodesk-marketing-root"
      data-marketing-theme={theme}
    >
      {/* Short Kinetic Preloader */}
      <Preloader theme={theme} onDone={() => setPreloaded(true)} />

      {/* Top Scroll-Linked Emerald Thread Indicator */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: 'linear-gradient(90deg, #003D23 0%, #39F500 65%, #B8FFD0 100%)',
          transformOrigin: '0% 50%',
          transform: 'scaleX(0)',
          zIndex: 90,
          pointerEvents: 'none',
          boxShadow: '0 0 12px rgba(57, 245, 0, 0.7)'
        }}
      />

      {/* Subtle Film/Studio Grain */}
      <div className="id-studio-grain" aria-hidden="true" />

      {/* Page-Wide Fixed 3D Thermal Printer -> Receipt -> Tear -> Phone -> InvoDesk Stage */}
      <InvoSceneBg theme={theme} />

      {/* Navigation + Right-Side Editorial Scroll Spy Rail */}
      <MarketingNav
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* 6-Section Architectural Product Experience Over 3D Stage */}
      <main style={{ position: 'relative', zIndex: 3 }}>
        {/* 1. Hero & Retail Segment Marquee */}
        <HeroAndStorySections
          activeHeroModule={activeHeroModule}
          setActiveHeroModule={setActiveHeroModule}
        />

        {/* 2. Full-Width Swiss Hairline Capabilities Matrix */}
        <PlatformCapabilities />

        {/* 3. Offline SQLite WAL & Cloud Sync Live Inspector */}
        <WorkflowArchitecture onOpenDeck={setDeckTab} />

        {/* 4. Unified Interactive Studio (Live POS, Downloads, 7-Day Free Pass, FAQ) */}
        <TabbedCommandDeck
          activeTab={deckTab}
          setActiveTab={setDeckTab}
          theme={theme}
        />

        {/* 5. Engineering & Hardware Verification Spec Table */}
        <SpecsAndMetricsSection />

        {/* 6. Footer with Interactive InvoDesk Particle Logo */}
        <CompactFooter theme={theme} />
      </main>

      {/* Mobile Persistent Quick-Access Conversion Pill Bar */}
      {showMobileBar && (
        <div className="id-mobile-cta-bar">
          <Link
            href="/pos"
            className="id-btn-secondary"
            style={{ padding: '10px 12px', fontSize: '0.78rem' }}
          >
            <Store size={14} color="#73FF75" />
            <span>Live POS</span>
          </Link>
          <a
            href="#commercial-access"
            className="id-btn-primary"
            style={{ padding: '10px 14px', fontSize: '0.78rem' }}
          >
            <span>Start Free Week</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      )}
    </div>
  );
}
