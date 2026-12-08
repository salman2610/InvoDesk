'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Store } from 'lucide-react';
import './marketing.css';

import { MarketingNav } from '@/components/marketing/MarketingNav';
import { HeroAndStorySections } from '@/components/marketing/HeroAndStorySections';
import { EditorialStoryBeats } from '@/components/marketing/EditorialStoryBeats';
import { TabbedCommandDeck, DeckTab } from '@/components/marketing/TabbedCommandDeck';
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

const SCENE_STAGES = [
  { label: '01 Scan', at: 0.04, start: 0, end: 0.1 },
  { label: '02 Print', at: 0.28, start: 0.1, end: 0.5 },
  { label: '03 Tear', at: 0.52, start: 0.5, end: 0.57 },
  { label: '04 Sync', at: 0.65, start: 0.57, end: 0.75 },
  { label: '05 Present', at: 0.88, start: 0.75, end: 1.01 }
];

export default function InvoDeskAdvertisingExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [showMobileBar, setShowMobileBar] = useState<boolean>(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [sceneProgress, setSceneProgress] = useState<number>(0);
  const [deckTab, setDeckTab] = useState<DeckTab>('pos');
  const [activeHeroModule, setActiveHeroModule] = useState<
    'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null
  >(null);

  useEffect(() => {
    const onSceneProgress = (e: Event) => {
      const detail = (e as CustomEvent<{ progress: number }>).detail;
      if (detail && typeof detail.progress === 'number') {
        setSceneProgress(detail.progress);
      }
    };
    window.addEventListener('invoscene:progress', onSceneProgress);
    return () => window.removeEventListener('invoscene:progress', onSceneProgress);
  }, []);

  const jumpToSceneRatio = (ratio: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: Math.round(maxScroll * ratio), behavior: 'smooth' });
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('invodesk_marketing_theme');
      if (saved === 'light' || saved === 'dark') {
        setTheme(saved);
      }
    } catch {}
  }, []);

  const handleToggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('invodesk_marketing_theme', next);
      localStorage.setItem('invodesk_theme', next);
      document.documentElement.setAttribute('data-theme', next);
    } catch {}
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
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero Masked Editorial Curtain Entrance (Restrained expo.out, zero bounce)
      const heroTl = gsap.timeline({ defaults: { ease: 'expo.out', force3D: true } });

      heroTl
        .fromTo(
          '.hero-word',
          { yPercent: 105 },
          { yPercent: 0, duration: 0.88, stagger: 0.07 },
          0
        )
        .fromTo(
          '.hero-char',
          { yPercent: 112 },
          { yPercent: 0, duration: 0.92, stagger: 0.032 },
          0.08
        )
        .fromTo(
          '.hero-stagger',
          { y: 16 },
          { y: 0, duration: 0.72, stagger: 0.06 },
          0.14
        );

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

      // 3. Precision Editorial Headline Curtain Reveals (across Story Beats & Command Deck)
      const headlines = gsap.utils.toArray<HTMLElement>('.id-headline-xl, .id-headline-lg');
      headlines.forEach(h => {
        gsap.fromTo(
          h,
          { clipPath: 'inset(0 0 100% 0)', y: 18 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            duration: 0.85,
            ease: 'expo.out',
            force3D: true,
            scrollTrigger: {
              trigger: h,
              start: 'top 92%',
              once: true
            }
          }
        );
      });

      // 4. Precision Monospace Hardware Tag Decode (subtle 320ms glyph settle)
      const GLYPHS = '0123456789ABCDEF/';
      const monoTags = gsap.utils.toArray<HTMLElement>('#story-beats .id-mono-tag, #command-deck .id-eyebrow');
      monoTags.forEach(tag => {
        const finalTxt = tag.textContent || '';
        if (!finalTxt.trim()) return;
        ScrollTrigger.create({
          trigger: tag,
          start: 'top 94%',
          once: true,
          onEnter: () => {
            const state = { p: 0 };
            gsap.to(state, {
              p: 1,
              duration: 0.42,
              ease: 'power2.out',
              onUpdate: () => {
                const locked = Math.floor(state.p * finalTxt.length);
                let out = '';
                for (let i = 0; i < finalTxt.length; i++) {
                  const ch = finalTxt[i];
                  if (i < locked || ch === ' ' || ch === '/') out += ch;
                  else out += GLYPHS[(i + Math.floor(state.p * 24)) % GLYPHS.length];
                }
                tag.textContent = out;
              },
              onComplete: () => {
                tag.textContent = finalTxt;
              }
            });
          }
        });
      });

      // 5. Precision Numeric Counter Roll-up (79, 5,000, 15x)
      const counters = gsap.utils.toArray<HTMLElement>('.id-count-up');
      counters.forEach(el => {
        const targetVal = Number(el.dataset.target || '0');
        const suffix = el.dataset.suffix || '';
        if (!targetVal) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 94%',
          once: true,
          onEnter: () => {
            const obj = { val: 0 };
            gsap.to(obj, {
              val: targetVal,
              duration: 0.9,
              ease: 'power2.out',
              onUpdate: () => {
                el.textContent = Math.round(obj.val).toLocaleString('en-IN') + suffix;
              }
            });
          }
        });
      });

      // 4. Staggered Glass Card Batch Cascade (GPU-only, 100% readable)
      ScrollTrigger.batch('.id-glass-card', {
        start: 'top 95%',
        once: true,
        onEnter: batch => {
          gsap.fromTo(
            batch,
            { y: 22 },
            {
              y: 0,
              duration: 0.55,
              stagger: 0.06,
              ease: 'power3.out',
              force3D: true,
              overwrite: 'auto'
            }
          );
        }
      });

      // 5. Signature Thread Connectors — Scroll-Scrubbed SVG Drawing
      const threadPaths = gsap.utils.toArray<SVGPathElement>('.id-scrub-thread-path');
      threadPaths.forEach(path => {
        gsap.fromTo(
          path,
          { strokeDasharray: 160, strokeDashoffset: 160 },
          {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: path,
              start: 'top 88%',
              end: 'bottom 58%',
              scrub: 0.4
            }
          }
        );
      });

      // 5. Right Editorial Rail Scroll-Spy Triggers
      const trackedIds = ['hero', 'story-beats', 'command-deck', 'site-footer'];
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
  }, []);

  return (
    <div
      ref={rootRef}
      className="invodesk-marketing-root"
      data-marketing-theme={theme}
    >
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

      {/* Main Tight 4-Beat Awwwards Flow Floating Over the 3D Stage */}
      <main style={{ position: 'relative', zIndex: 3 }}>
        {/* Beat 1: Hero & Compact Retail Segment Strip */}
        <HeroAndStorySections
          activeHeroModule={activeHeroModule}
          setActiveHeroModule={setActiveHeroModule}
        />

        {/* Beat 2: Alternating Floating Story Callouts Over Open 3D Stage */}
        <EditorialStoryBeats onOpenTab={setDeckTab} />

        {/* Beat 3: Unified Tabbed Studio (Live POS, Desktop Downloads, 7-Day Free Pass, FAQ) */}
        <TabbedCommandDeck
          activeTab={deckTab}
          setActiveTab={setDeckTab}
          theme={theme}
        />

        {/* Beat 4: Compact Footer with Interactive InvoDesk Logo Particle Animation */}
        <CompactFooter theme={theme} />
      </main>

      {/* Desktop Bottom-Left 3D Choreography Stage HUD */}
      <div
        className="id-desktop-only"
        aria-label="3D Scene Story Stages"
        style={{
          position: 'fixed',
          left: 24,
          bottom: 22,
          zIndex: 55,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          padding: '6px 8px',
          borderRadius: 999,
          background: theme === 'light' ? 'rgba(255, 255, 255, 0.84)' : 'rgba(6, 12, 9, 0.72)',
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          border: '1px solid var(--id-border)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)'
        }}
      >
        {SCENE_STAGES.map(stage => {
          const isActive = sceneProgress >= stage.start && sceneProgress < stage.end;
          return (
            <button
              key={stage.label}
              type="button"
              onClick={() => jumpToSceneRatio(stage.at)}
              style={{
                background: isActive ? 'var(--id-green-primary)' : 'transparent',
                color: isActive ? '#030B07' : 'var(--id-text-secondary)',
                border: 'none',
                borderRadius: 999,
                padding: '5px 10px',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.64rem',
                fontWeight: isActive ? 700 : 500,
                letterSpacing: '0.06em',
                cursor: 'pointer',
                transition: 'all 0.22s ease'
              }}
            >
              {stage.label}
            </button>
          );
        })}
      </div>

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
