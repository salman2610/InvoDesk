'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface FooterLogoParticlesProps {
  theme?: 'dark' | 'light';
}

export const FooterLogoParticles: React.FC<FooterLogoParticlesProps> = ({ theme = 'dark' }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<'dark' | 'light'>(theme);
  themeRef.current = theme;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const PR = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(PR);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
    camera.position.set(0, 0, 8.6);

    // Sample InvoDesk Logo + Wordmark onto an offscreen canvas
    const CW = 900;
    const CH = 320;
    const off = document.createElement('canvas');
    off.width = CW;
    off.height = CH;
    const ctx = off.getContext('2d')!;
    ctx.clearRect(0, 0, CW, CH);

    // Draw InvoDesk SVG Mark on the left (centered around x=190, y=160)
    ctx.save();
    ctx.translate(72, 34);
    ctx.scale(0.245, 0.245);

    // Document outline
    ctx.beginPath();
    ctx.moveTo(330, 160);
    ctx.bezierCurveTo(270, 160, 220, 210, 220, 270);
    ctx.lineTo(220, 730);
    ctx.bezierCurveTo(220, 790, 270, 840, 330, 840);
    ctx.lineTo(640, 840);
    ctx.bezierCurveTo(700, 840, 750, 790, 750, 730);
    ctx.lineTo(750, 360);
    ctx.lineTo(550, 160);
    ctx.closePath();
    ctx.fillStyle = '#E8FFF0';
    ctx.fill();
    ctx.lineWidth = 56;
    ctx.strokeStyle = '#199E6E';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Dog-ear fold
    ctx.beginPath();
    ctx.moveTo(550, 160);
    ctx.lineTo(750, 360);
    ctx.lineTo(590, 360);
    ctx.bezierCurveTo(568, 360, 550, 342, 550, 320);
    ctx.closePath();
    ctx.fillStyle = '#39F500';
    ctx.fill();

    // Document lines
    ctx.fillStyle = '#0D3B2B';
    const rr = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    };
    rr(310, 300, 160, 32, 16);
    rr(310, 380, 240, 32, 16);
    rr(310, 460, 200, 32, 16);

    // Rising Bar Chart Pillars
    ctx.fillStyle = '#16A34A';
    rr(470, 650, 56, 130, 14);
    rr(546, 570, 56, 210, 14);
    rr(622, 490, 56, 290, 14);

    // Orbit Swoosh
    ctx.beginPath();
    ctx.moveTo(140, 700);
    ctx.bezierCurveTo(100, 850, 260, 950, 460, 910);
    ctx.bezierCurveTo(660, 870, 820, 700, 840, 510);
    ctx.bezierCurveTo(844, 470, 800, 470, 790, 510);
    ctx.bezierCurveTo(750, 680, 580, 820, 390, 830);
    ctx.bezierCurveTo(260, 836, 170, 770, 190, 690);
    ctx.bezierCurveTo(196, 660, 150, 660, 140, 700);
    ctx.closePath();
    ctx.fillStyle = '#34D399';
    ctx.fill();
    ctx.restore();

    // Draw "InvoDesk" Wordmark on the right
    ctx.font = '800 124px Inter, Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const w1 = ctx.measureText('Invo').width;
    ctx.fillStyle = '#F5F6F2';
    ctx.fillText('Invo', 318, 152);
    ctx.fillStyle = '#39F500';
    ctx.fillText('Desk', 318 + w1, 152);

    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#73FF75';
    ctx.fillText('GST BILLING  •  OFFLINE SQLITE POS  •  OPERATIONS', 322, 232);

    // Sample pixels into particle targets
    const img = ctx.getImageData(0, 0, CW, CH).data;
    const pts: Array<{ x: number; y: number; r: number; g: number; b: number }> = [];
    const step = 2;
    for (let y = 0; y < CH; y += step) {
      for (let x = 0; x < CW; x += step) {
        const idx = (y * CW + x) * 4;
        if (img[idx + 3] > 95) {
          pts.push({
            x: (x / CW - 0.5) * 9.2,
            y: -(y / CH - 0.5) * 3.25,
            r: img[idx] / 255,
            g: img[idx + 1] / 255,
            b: img[idx + 2] / 255
          });
        }
      }
    }

    const count = pts.length;
    const posArr = new Float32Array(count * 3);
    const baseArr = new Float32Array(count * 3);
    const colArr = new Float32Array(count * 3);
    const lightColArr = new Float32Array(count * 3);
    const darkColArr = new Float32Array(count * 3);
    const phaseArr = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const p = pts[i];
      const k = i * 3;
      const z = (Math.random() - 0.5) * 0.14;
      baseArr[k] = p.x;
      baseArr[k + 1] = p.y;
      baseArr[k + 2] = z;
      posArr[k] = p.x;
      posArr[k + 1] = p.y;
      posArr[k + 2] = z;

      darkColArr[k] = p.r;
      darkColArr[k + 1] = p.g;
      darkColArr[k + 2] = p.b;

      // In Light Mode, map bright white/mint pixels to deep forest/emerald ink for crisp contrast
      const lum = p.r * 0.3 + p.g * 0.59 + p.b * 0.11;
      if (lum > 0.78) {
        lightColArr[k] = 0.02;
        lightColArr[k + 1] = 0.07;
        lightColArr[k + 2] = 0.04;
      } else {
        lightColArr[k] = p.r * 0.15;
        lightColArr[k + 1] = Math.min(0.48, p.g * 0.58);
        lightColArr[k + 2] = p.b * 0.35;
      }

      const activeCols = themeRef.current === 'light' ? lightColArr : darkColArr;
      colArr[k] = activeCols[k];
      colArr[k + 1] = activeCols[k + 1];
      colArr[k + 2] = activeCols[k + 2];
      phaseArr[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));

    const dotTex = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 32;
      const gctx = c.getContext('2d')!;
      const grad = gctx.createRadialGradient(16, 16, 0, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.45, 'rgba(255,255,255,0.85)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 32, 32);
      return new THREE.CanvasTexture(c);
    })();

    const mat = new THREE.PointsMaterial({
      size: 0.056,
      map: dotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false
    });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    const resize = () => {
      const w = wrap.clientWidth || 900;
      const h = wrap.clientHeight || 220;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener('resize', resize);

    let mx = 99;
    let my = 99;
    let hover = false;
    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / rect.width - 0.5) * 9.2;
      my = -((e.clientY - rect.top) / rect.height - 0.5) * 3.25;
      hover = true;
    };
    const onLeave = () => {
      hover = false;
    };
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);

    let inView = true;
    const io = new IntersectionObserver(
      entries => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    io.observe(wrap);

    let lastTheme = themeRef.current;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inView) return;

      const curTheme = themeRef.current;
      if (curTheme !== lastTheme) {
        lastTheme = curTheme;
        const src = curTheme === 'light' ? lightColArr : darkColArr;
        colArr.set(src);
        geo.attributes.color.needsUpdate = true;
      }

      const t = clock.getElapsedTime();
      points.rotation.y = Math.sin(t * 0.45) * 0.055;
      points.rotation.x = Math.cos(t * 0.35) * 0.02;

      for (let i = 0; i < count; i++) {
        const k = i * 3;
        const bx = baseArr[k];
        const by = baseArr[k + 1];
        const bz = baseArr[k + 2];
        const ph = phaseArr[i];

        let tx = bx + Math.sin(t * 1.4 + ph) * 0.012;
        let ty = by + Math.cos(t * 1.2 + ph) * 0.012;
        let tz = bz + Math.sin(t * 1.8 + bx * 0.9) * 0.025;

        if (hover) {
          const dx = tx - mx;
          const dy = ty - my;
          const dist = Math.hypot(dx, dy);
          if (dist < 1.15 && dist > 0.001) {
            const push = (1 - dist / 1.15) * 0.55;
            tx += (dx / dist) * push;
            ty += (dy / dist) * push;
            tz += push * 0.9;
          }
        }

        posArr[k] += (tx - posArr[k]) * 0.14;
        posArr[k + 1] += (ty - posArr[k + 1]) * 0.14;
        posArr[k + 2] += (tz - posArr[k + 2]) * 0.14;
      }
      geo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      geo.dispose();
      mat.dispose();
      dotTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(150px, 20vw, 220px)',
        marginBottom: 28,
        borderRadius: 20,
        overflow: 'hidden',
        border: '1px solid var(--id-border-subtle)',
        background:
          theme === 'light'
            ? 'radial-gradient(ellipse at center, rgba(16, 185, 129, 0.07) 0%, rgba(255, 255, 255, 0.65) 75%)'
            : 'radial-gradient(ellipse at center, rgba(57, 245, 0, 0.06) 0%, rgba(3, 11, 7, 0.55) 75%)',
        cursor: 'crosshair'
      }}
      aria-label="Interactive InvoDesk Particle Logo"
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block'
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: 16,
          bottom: 12,
          fontFamily: 'var(--font-mono)',
          fontSize: '0.62rem',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          color: 'var(--id-text-secondary)',
          pointerEvents: 'none',
          opacity: 0.72
        }}
      >
        MOVE CURSOR TO DISPERSE PARTICLES
      </div>
    </div>
  );
};
