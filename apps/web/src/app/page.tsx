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
import { WorkspaceAndPosSection } from '@/components/marketing/WorkspaceAndPosSection';
import { InventoryInvoiceAnalyticsSection } from '@/components/marketing/InventoryInvoiceAnalyticsSection';
import { ArchitectureAndDesktopSection } from '@/components/marketing/ArchitectureAndDesktopSection';
import { ConversionFaqFooterSection } from '@/components/marketing/ConversionFaqFooterSection';
import { SectionThreadConnector } from '@/components/marketing/SectionThreadConnector';
import { ParticlePrinterSection } from '@/components/marketing/ParticlePrinterSection';

const InvoiceWebGLStage = dynamic(
  () => import('@/components/marketing/InvoiceWebGLStage').then(mod => mod.InvoiceWebGLStage),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          background:
            'radial-gradient(ellipse 55% 48% at 72% 36%, rgba(57, 245, 0, 0.14) 0%, rgba(0, 61, 35, 0.1) 45%, transparent 72%)'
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
  const [activeHeroModule, setActiveHeroModule] = useState<
    'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null
  >(null);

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
      // 1. Hero Kinetic Typography Choreography (Zero-trap: always visible immediately)
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      heroTl
        .fromTo(
          '.hero-word',
          { y: 18, rotateX: 22 },
          { y: 0, rotateX: 0, duration: 0.7, stagger: 0.07 },
          0
        )
        .fromTo(
          '.hero-char',
          { y: 22, skewX: -10, scale: 0.94 },
          { y: 0, skewX: 0, scale: 1, duration: 0.65, stagger: 0.04, ease: 'back.out(1.4)' },
          0.1
        )
        .fromTo(
          '.hero-stagger',
          { y: 14 },
          { y: 0, duration: 0.6, stagger: 0.06 },
          0.15
        );

      // Scroll-linked kinetic horizontal drift on hero headline
      gsap.to('.hero-line', {
        x: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4
        }
      });
      gsap.to('.hero-clarity', {
        x: 22,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.4
        }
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

      // 3. Section-by-Section Editorial Reveal & Kinetic Italic Typography Choreography
      // (Start at high opacity so fast scrolling never leaves any section dim or invisible)
      const sections = gsap.utils.toArray<HTMLElement>('.id-section');
      sections.forEach(sec => {
        const headlines = sec.querySelectorAll('.id-headline-xl, .id-headline-lg');
        const eyebrows = sec.querySelectorAll('.id-eyebrow');
        const accents = sec.querySelectorAll('.id-serif-accent');

        if (eyebrows.length) {
          gsap.fromTo(
            eyebrows,
            { x: -12, opacity: 0.75 },
            {
              x: 0,
              opacity: 1,
              duration: 0.55,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: sec,
                start: 'top 95%',
                fastScrollEnd: true,
                toggleActions: 'play none none none'
              }
            }
          );
        }

        if (headlines.length) {
          gsap.fromTo(
            headlines,
            { y: 24, opacity: 0.85 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: sec,
                start: 'top 95%',
                fastScrollEnd: true,
                toggleActions: 'play none none none'
              }
            }
          );
        }

        if (accents.length) {
          gsap.fromTo(
            accents,
            { y: 12, skewX: -4, opacity: 0.85 },
            {
              y: 0,
              skewX: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'expo.out',
              scrollTrigger: {
                trigger: sec,
                start: 'top 94%',
                fastScrollEnd: true,
                toggleActions: 'play none none none'
              }
            }
          );
        }
      });

      // 4. Glass Card & Panel Subtle 3D Lift Reveals (Always 100% readable)
      const cards = gsap.utils.toArray<HTMLElement>('.id-glass-card');
      cards.forEach(card => {
        gsap.fromTo(
          card,
          { y: 22, scale: 0.985, opacity: 0.92 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 96%',
              fastScrollEnd: true,
              toggleActions: 'play none none none'
            }
          }
        );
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
      const trackedIds = ['hero', 'workspace', 'offline-first', 'maturity', 'commercial-access'];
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
    <div ref={rootRef} className="invodesk-marketing-root">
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

      {/* Lazy-Loaded Persistent Three.js 3D Unfolding Invoice & Emerald Glass WebGL Stage */}
      <InvoiceWebGLStage activeModule={activeHeroModule} />

      {/* Navigation + Right-Side Editorial Scroll Spy Rail */}
      <MarketingNav activeSection={activeSection} />

      {/* Main Advertising Narrative Flow */}
      <main>
        {/* 04. Hero, 05. Positioning, 06. Disconnected -> Connected Storytelling */}
        <HeroAndStorySections
          activeHeroModule={activeHeroModule}
          setActiveHeroModule={setActiveHeroModule}
        />

        <SectionThreadConnector fromLabel="Invoice Core" toLabel="POS Workspace" code="t1" />

        {/* 07. Complete Workspace, 08 & 17. Prominent Live POS & GST Checkout Experience */}
        <WorkspaceAndPosSection />

        <SectionThreadConnector fromLabel="Thermal Print" toLabel="Particle Engine" code="t1b" />

        {/* Interactive 3D Particle Thermal Printer -> Receipt Feed -> Tear -> InvoDesk Logo Morph */}
        <ParticlePrinterSection />

        <SectionThreadConnector fromLabel="Counter Bill" toLabel="Stock & Tax Ledger" code="t2" />

        {/* 09. Inventory Catalogue, 10. Physical GST Invoice Transformation, 11. Analytics & BI */}
        <InventoryInvoiceAnalyticsSection />

        <SectionThreadConnector fromLabel="Store Intelligence" toLabel="Offline & Branch Sync" code="t3" />

        {/* 12. Multi-Branch Network, 13. Offline-First SQLite, 14. Engineering, 15. Maturity, 16. Desktop */}
        <ArchitectureAndDesktopSection />

        <SectionThreadConnector fromLabel="Native Engine" toLabel="7-Day Commercial Access" code="t4" />

        {/* 18. Commercial 7-Day Free Week Activation, 19. Editorial FAQ, 20. Final Conversion & Footer */}
        <ConversionFaqFooterSection />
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
