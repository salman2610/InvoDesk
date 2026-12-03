'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface InvoiceWebGLStageProps {
  activeModule?: 'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null;
}

/**
 * Generates a high-resolution, realistic tax invoice texture on an offscreen 2D canvas
 * modeled directly on InvoDesk's real GST Tax Invoice structure & the visual reference.
 */
function createInvoicePaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 2560;
  const ctx = canvas.getContext('2d')!;

  // Subtle tactile warm-ivory paper base
  const grad = ctx.createLinearGradient(0, 0, 1024, 2560);
  grad.addColorStop(0, '#F7FAF7');
  grad.addColorStop(0.45, '#FFFFFF');
  grad.addColorStop(0.8, '#F1F6F2');
  grad.addColorStop(1, '#E7EFE9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 2560);

  // Micro paper grain fibers
  ctx.fillStyle = 'rgba(12, 38, 24, 0.018)';
  for (let i = 0; i < 3200; i++) {
    const x = (i * 173) % 1024;
    const y = (i * 691) % 2560;
    ctx.fillRect(x, y, 2, 2);
  }

  // Soft left/right paper margin hairlines
  ctx.strokeStyle = 'rgba(15, 40, 26, 0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, 916, 2452);

  // Top emerald accent bar
  ctx.fillStyle = '#166B50';
  ctx.fillRect(88, 96, 130, 8);

  // INVOICE Header (Matches Reference Image Typography & Placement)
  ctx.fillStyle = '#0B1911';
  ctx.font = '800 84px Inter, -apple-system, sans-serif';
  ctx.fillText('INVOICE', 88, 200);

  ctx.fillStyle = '#4B5E54';
  ctx.font = '600 34px "IBM Plex Mono", monospace';
  ctx.fillText('#INV-0378  •  PUN-01/26-27', 88, 252);

  // Status Stamp Pill (Top Right)
  ctx.fillStyle = 'rgba(22, 107, 80, 0.12)';
  ctx.beginPath();
  ctx.roundRect(700, 132, 236, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#0F5C3F';
  ctx.font = '700 24px "IBM Plex Mono", monospace';
  ctx.fillText('GST VERIFIED', 730, 168);

  // Seller & Buyer Metadata Block
  ctx.strokeStyle = 'rgba(15, 40, 26, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, 296);
  ctx.lineTo(936, 296);
  ctx.stroke();

  ctx.fillStyle = '#64746C';
  ctx.font = '600 21px "IBM Plex Mono", monospace';
  ctx.fillText('ISSUED BY', 88, 344);
  ctx.fillText('BILLED TO', 540, 344);

  ctx.fillStyle = '#112219';
  ctx.font = '700 30px Inter, sans-serif';
  ctx.fillText('Apex Supermart Pvt Ltd', 88, 386);
  ctx.fillText('Sharma Infotech & Retail', 540, 386);

  ctx.fillStyle = '#52655B';
  ctx.font = '500 23px "IBM Plex Mono", monospace';
  ctx.fillText('GSTIN: 27AAACA1234A1Z5', 88, 422);
  ctx.fillText('GSTIN: 27BBBPS1234B1Z2', 540, 422);
  ctx.fillText('Shivaji Nagar, Pune 411016', 88, 454);
  ctx.fillText('State Code: 27 (Maharashtra)', 540, 454);

  // Crisp QR Code Block (prominently visible on upper fold like the reference image!)
  const qrX = 716;
  const qrY = 505;
  const qrSize = 204;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(qrX - 12, qrY - 12, qrSize + 24, qrSize + 24);
  ctx.strokeStyle = '#112219';
  ctx.lineWidth = 3;
  ctx.strokeRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20);

  const cells = 17;
  const cell = qrSize / cells;
  ctx.fillStyle = '#0A1610';
  const drawFinder = (fx: number, fy: number) => {
    ctx.fillRect(qrX + fx * cell, qrY + fy * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX + (fx + 1) * cell, qrY + (fy + 1) * cell, 3 * cell, 3 * cell);
    ctx.fillStyle = '#0A1610';
    ctx.fillRect(qrX + (fx + 1.7) * cell, qrY + (fy + 1.7) * cell, 1.6 * cell, 1.6 * cell);
  };
  drawFinder(0, 0);
  drawFinder(12, 0);
  drawFinder(0, 12);

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inFinder =
        (r < 6 && c < 6) ||
        (r < 6 && c > 10) ||
        (r > 10 && c < 6);
      if (!inFinder && ((r * 31 + c * 17 + r * c) % 3 === 0 || (r + c) % 5 === 0)) {
        ctx.fillRect(qrX + c * cell + 1, qrY + r * cell + 1, cell - 2, cell - 2);
      }
    }
  }

  // Summary Callout beside QR code
  ctx.fillStyle = '#64746C';
  ctx.font = '600 21px "IBM Plex Mono", monospace';
  ctx.fillText('NPCI DYNAMIC UPI • SETTLED', 88, 542);
  ctx.fillStyle = '#0B1911';
  ctx.font = '800 58px Inter, sans-serif';
  ctx.fillText('₹15,210.00', 88, 612);
  ctx.fillStyle = '#166B50';
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText('CGST 9% + SGST 9% INCLUDED', 88, 654);
  ctx.fillStyle = '#64746C';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText('Terminal: PUN-01 • SQLite WAL Synced', 88, 696);

  // Line Items Table Header
  const tableTop = 776;
  ctx.fillStyle = '#0F241A';
  ctx.fillRect(88, tableTop, 848, 56);
  ctx.fillStyle = '#E8F5EC';
  ctx.font = '600 21px "IBM Plex Mono", monospace';
  ctx.fillText('ITEM / HSN', 112, tableTop + 36);
  ctx.fillText('QTY', 548, tableTop + 36);
  ctx.fillText('GST', 654, tableTop + 36);
  ctx.fillText('AMOUNT', 784, tableTop + 36);

  const items = [
    { name: 'Logitech M220 Silent Mouse', hsn: 'HSN 84716060', qty: '05 PCS', gst: '18%', amt: '₹4,708.20' },
    { name: 'Samsung T7 Shield 1TB SSD', hsn: 'HSN 84717020', qty: '01 PCS', gst: '18%', amt: '₹10,502.00' },
    { name: 'Keychron K2 Wireless RGB', hsn: 'HSN 84716040', qty: '01 PCS', gst: '18%', amt: '₹7,499.00' },
    { name: 'Tata Tea Gold Blend 500g', hsn: 'HSN 09024020', qty: '04 PACK', gst: '05%', amt: '₹1,140.00' },
    { name: 'Amul Pure Cow Ghee 1L', hsn: 'HSN 04059020', qty: '02 LTR', gst: '12%', amt: '₹1,270.00' },
    { name: 'Thermal Paper 79mm (x10)', hsn: 'HSN 48119090', qty: '03 BOX', gst: '12%', amt: '₹1,560.00' }
  ];

  let rowY = tableTop + 108;
  items.forEach((it, idx) => {
    if (idx % 2 === 1) {
      ctx.fillStyle = 'rgba(22, 107, 80, 0.045)';
      ctx.fillRect(88, rowY - 40, 848, 92);
    }
    ctx.fillStyle = '#0E1F16';
    ctx.font = '700 27px Inter, sans-serif';
    ctx.fillText(it.name, 112, rowY);
    ctx.fillStyle = '#6B7E74';
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    ctx.fillText(it.hsn, 112, rowY + 30);

    ctx.fillStyle = '#1E3328';
    ctx.font = '600 24px "IBM Plex Mono", monospace';
    ctx.fillText(it.qty, 540, rowY + 10);
    ctx.fillText(it.gst, 654, rowY + 10);

    ctx.fillStyle = '#0B1911';
    ctx.font = '700 26px "IBM Plex Mono", monospace';
    ctx.fillText(it.amt, 764, rowY + 10);

    ctx.strokeStyle = 'rgba(15, 40, 26, 0.08)';
    ctx.beginPath();
    ctx.moveTo(88, rowY + 50);
    ctx.lineTo(936, rowY + 50);
    ctx.stroke();

    rowY += 102;
  });

  // Tax & Totals Breakdown Section
  const sumTop = rowY + 36;
  ctx.fillStyle = '#52655B';
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText('TAXABLE SUBTOTAL', 440, sumTop);
  ctx.fillText('₹23,812.00', 768, sumTop);

  ctx.fillText('CGST (CENTRAL 9%)', 440, sumTop + 46);
  ctx.fillText('+₹1,433.60', 768, sumTop + 46);

  ctx.fillText('SGST (STATE 9%)', 440, sumTop + 92);
  ctx.fillText('+₹1,433.60', 768, sumTop + 92);

  ctx.fillText('RUPEE ROUND OFF', 440, sumTop + 138);
  ctx.fillText('-₹0.20', 816, sumTop + 138);

  ctx.strokeStyle = '#0F241A';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(440, sumTop + 170);
  ctx.lineTo(936, sumTop + 170);
  ctx.stroke();

  ctx.fillStyle = '#0B1911';
  ctx.font = '800 38px Inter, sans-serif';
  ctx.fillText('GRAND TOTAL', 440, sumTop + 224);
  ctx.fillStyle = '#166B50';
  ctx.fillText('₹26,679.00', 725, sumTop + 224);

  // Lower Ribbon Telemetry & Barcode Strip (seen along lower tail of ribbon)
  const barY = 1860;
  ctx.fillStyle = 'rgba(15, 36, 26, 0.06)';
  ctx.fillRect(88, barY, 848, 220);

  ctx.fillStyle = '#166B50';
  ctx.font = '700 24px "IBM Plex Mono", monospace';
  ctx.fillText('INVODESK CONNECTED LEDGER • GSTR-1 HSN READY', 120, barY + 52);
  ctx.fillStyle = '#4B5E54';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText('SYNC TX: idemp_99482a10f  •  SQLITE WAL -> POSTGRESQL 16', 120, barY + 94);
  ctx.fillText('BRANCH LOCK: SELECT FOR UPDATE VERIFIED  •  AUDIT APPEND-ONLY', 120, barY + 132);

  // 1D Barcode Vector Bars at bottom of invoice
  const bcY = 2160;
  ctx.fillStyle = '#0D1D14';
  let bx = 140;
  for (let i = 0; i < 96; i++) {
    const w = (i * 7) % 3 === 0 ? 6 : (i % 2 === 0 ? 3 : 2);
    ctx.fillRect(bx, bcY, w, 128);
    bx += w + ((i * 5) % 3 === 0 ? 5 : 3);
    if (bx > 880) break;
  }
  ctx.fillStyle = '#52655B';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText('8 901030 456123   •   INVODESK RETAIL ENGINE v3.0', 210, bcY + 168);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates the luminous InvoDesk original brand emblem texture for the 3D Emerald Glass Panel.
 * Preserves the exact shape and proportions of BrandLogo variant="mark".
 */
function createGlassEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 512, 512);

  // Subtle inner squircle radial glow
  const glow = ctx.createRadialGradient(256, 256, 20, 256, 256, 230);
  glow.addColorStop(0, 'rgba(57, 245, 0, 0.34)');
  glow.addColorStop(0.55, 'rgba(0, 61, 35, 0.16)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  // Transform exact BrandLogo mark coordinates (viewBox 110 120 770 830) into centered 512x512
  ctx.save();
  ctx.translate(72, 52);
  ctx.scale(0.46, 0.46);
  ctx.translate(-110, -120);

  // Glowing Invoice Outline
  ctx.shadowColor = '#39F500';
  ctx.shadowBlur = 28;
  const docPath = new Path2D(
    'M 330 160 C 270 160, 220 210, 220 270 L 220 730 C 220 790, 270 840, 330 840 L 640 840 C 700 840, 750 790, 750 730 L 750 360 L 550 160 Z'
  );
  ctx.fillStyle = 'rgba(57, 245, 0, 0.14)';
  ctx.fill(docPath);
  ctx.lineWidth = 58;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#62FF54';
  ctx.stroke(docPath);

  // Folded Corner
  const foldPath = new Path2D('M 550 160 L 750 360 L 590 360 C 568 360, 550 342, 550 320 Z');
  ctx.fillStyle = '#73FF75';
  ctx.fill(foldPath);

  // Invoice Lines
  ctx.fillStyle = '#B8FFD0';
  ctx.beginPath();
  ctx.roundRect(310, 300, 160, 32, 16);
  ctx.roundRect(310, 380, 240, 32, 16);
  ctx.roundRect(310, 460, 200, 32, 16);
  ctx.fill();

  // Rising Growth Bars
  ctx.fillStyle = '#39F500';
  ctx.beginPath();
  ctx.roundRect(470, 650, 56, 130, 14);
  ctx.roundRect(546, 570, 56, 210, 14);
  ctx.roundRect(622, 490, 56, 290, 14);
  ctx.fill();

  // Orbital Swoosh
  const swooshGrad = ctx.createLinearGradient(140, 910, 840, 510);
  swooshGrad.addColorStop(0, '#199E6E');
  swooshGrad.addColorStop(0.5, '#39F500');
  swooshGrad.addColorStop(1, '#B8FFD0');
  const swooshPath = new Path2D(
    'M 140 700 C 100 850, 260 950, 460 910 C 660 870, 820 700, 840 510 C 844 470, 800 470, 790 510 C 750 680, 580 820, 390 830 C 260 836, 170 770, 190 690 C 196 660, 150 660, 140 700 Z'
  );
  ctx.fillStyle = swooshGrad;
  ctx.fill(swooshPath);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Evaluates a sculptural 3D ribbon spline point along t in [0, 1]
 * matching the sweeping S-fold in the supplied visual reference.
 */
function sampleRibbonPoint(
  t: number,
  unfold: number,
  time: number,
  scroll: number,
  target: THREE.Vector3
): THREE.Vector3 {
  // Smoothly unroll from t=0..unfold
  const u = THREE.MathUtils.lerp(0.35, 1.0, unfold);
  const s = (t - 0.5) * 2.0 * u; // [-u, +u]

  // Sweeping S-fold trajectory: crisp, natural thermal receipt curl without self-intersection
  const baseX = -s * 1.78 + 0.44 * Math.sin(t * Math.PI * 2.0 + 0.35);
  const baseY = -s * 2.08 + 0.28 * Math.cos(t * Math.PI * 1.75);

  // Smooth non-self-intersecting paper wave (no overlapping z-folds)
  const heroFold = Math.sin(t * Math.PI * 2.15 - 0.5) * 0.68 * Math.exp(-Math.pow((t - 0.36) * 2.4, 2));
  const secondaryWave = Math.cos(t * Math.PI * 2.6 + time * 0.55) * 0.1;
  const scrollCurl = Math.sin(t * Math.PI * 1.8 - scroll * Math.PI * 3.0) * 0.18 * Math.min(1, scroll * 3.0);

  const baseZ = heroFold + secondaryWave + scrollCurl;

  target.set(baseX, baseY, baseZ);
  return target;
}

export const InvoiceWebGLStage: React.FC<InvoiceWebGLStageProps> = ({ activeModule }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const activeModuleRef = useRef(activeModule);
  activeModuleRef.current = activeModule;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth >= 768 && window.innerWidth < 1100;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.1, isMobile ? 8.6 : isTablet ? 7.6 : 6.8);

    // Studio Emerald + Crisp Paper Lighting Setup
    const ambientLight = new THREE.AmbientLight('#D8F3E0', 0.68);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.05);
    keyLight.position.set(3.2, 4.8, 5.4);
    scene.add(keyLight);

    const emeraldRimLight = new THREE.PointLight('#39F500', 3.6, 12, 1.7);
    emeraldRimLight.position.set(0.5, 0.1, 2.2);
    scene.add(emeraldRimLight);

    const deepBackLight = new THREE.PointLight('#73FF75', 2.4, 14, 1.6);
    deepBackLight.position.set(2.4, 2.5, -1.6);
    scene.add(deepBackLight);

    const pointerLight = new THREE.PointLight('#73FF75', 1.8, 9, 1.8);
    pointerLight.position.set(0, 0, 3.2);
    scene.add(pointerLight);

    // Master Group positioned on right half on desktop, centered on mobile
    const rootGroup = new THREE.Group();
    const getBaseXOffset = (w: number) => (w < 960 ? 0.0 : 1.56);
    rootGroup.position.set(getBaseXOffset(container.clientWidth), -0.05, 0);
    scene.add(rootGroup);

    // -------------------------------------------------------------------------
    // 1. PROCEDURAL 3D INVOICE PAPER RIBBON (Optimized 60fps geometry)
    // -------------------------------------------------------------------------
    const segW = isMobile ? 14 : 20;
    const segL = isMobile ? 60 : 84;
    const ribbonWidth = isMobile ? 1.48 : 1.72;
    const ribbonGeo = new THREE.PlaneGeometry(ribbonWidth, 6.4, segW, segL);
    const invoiceTex = createInvoicePaperTexture();
    invoiceTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const ribbonMat = new THREE.MeshStandardMaterial({
      map: invoiceTex,
      side: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0.02,
      emissive: new THREE.Color('#041A0F'),
      emissiveIntensity: 0.06,
      transparent: false
    });

    const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    rootGroup.add(ribbonMesh);

    // -------------------------------------------------------------------------
    // 2. GOSSAMER EMERALD ENERGY LIGHT-RIBBON (GLSL SHADER)
    // -------------------------------------------------------------------------
    const waveGeo = new THREE.PlaneGeometry(2.6, 7.6, 28, 120);
    const waveShaderMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.85 },
        uColorCore: { value: new THREE.Color('#39F500') },
        uColorEdge: { value: new THREE.Color('#003D23') }
      },
      vertexShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          vUv = uv;
          vec3 pos = position;
          float t = uv.y;
          float s = (t - 0.5) * 2.0;
          pos.x += -s * 2.25 + sin(t * 5.5 + uTime * 0.55) * 0.48;
          pos.y = -s * 3.15 + cos(t * 4.2 + uTime * 0.35) * 0.25;
          pos.z += sin(t * 6.2 - uTime * 0.7) * 0.65 - 0.55;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uIntensity;
        uniform vec3 uColorCore;
        uniform vec3 uColorEdge;
        void main() {
          float centerDist = abs(vUv.x - 0.5) * 2.0;
          float edgeFade = smoothstep(1.0, 0.08, centerDist);
          float endFade = smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
          float fiber = 0.65 + 0.35 * sin(vUv.x * 54.0 + uTime * 1.2);
          float pulse = 0.78 + 0.22 * sin(vUv.y * 12.0 - uTime * 1.8);
          vec3 col = mix(uColorEdge, uColorCore, pow(edgeFade, 1.4));
          float alpha = edgeFade * endFade * fiber * pulse * 0.56 * uIntensity;
          gl_FragColor = vec4(col, alpha);
        }
      `
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveShaderMat);
    rootGroup.add(waveMesh);

    // -------------------------------------------------------------------------
    // 3. TRANSLUCENT EMERALD GLASS PANEL + ORIGINAL INVODESK MARK
    // -------------------------------------------------------------------------
    const glassGroup = new THREE.Group();
    glassGroup.position.set(-0.32, -0.34, 0.96);
    glassGroup.rotation.set(0.22, -0.28, -0.24);
    rootGroup.add(glassGroup);

    // Rounded Squircle Extruded Geometry
    const sqSize = isMobile ? 1.28 : 1.52;
    const sqRadius = 0.28;
    const half = sqSize / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-half + sqRadius, -half);
    shape.lineTo(half - sqRadius, -half);
    shape.quadraticCurveTo(half, -half, half, -half + sqRadius);
    shape.lineTo(half, half - sqRadius);
    shape.quadraticCurveTo(half, half, half - sqRadius, half);
    shape.lineTo(-half + sqRadius, half);
    shape.quadraticCurveTo(-half, half, -half, half - sqRadius);
    shape.lineTo(-half, -half + sqRadius);
    shape.quadraticCurveTo(-half, -half, -half + sqRadius, -half);

    const glassGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelSegments: 5,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025
    });
    glassGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#09331E'),
      emissive: new THREE.Color('#0E6135'),
      emissiveIntensity: 0.45,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    const glassPanel = new THREE.Mesh(glassGeo, glassMat);
    glassPanel.renderOrder = 1;
    glassGroup.add(glassPanel);

    // Luminous Rim Border around Squircle (placed cleanly in front of bevel at z = 0.076)
    const borderPoints = shape.getPoints(64).map(p => new THREE.Vector3(p.x, p.y, 0.076));
    const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPoints);
    const borderMat = new THREE.LineLoop(
      borderGeo,
      new THREE.LineBasicMaterial({
        color: '#73FF75',
        transparent: true,
        opacity: 0.78
      })
    );
    borderMat.renderOrder = 2;
    glassGroup.add(borderMat);

    // Original InvoDesk Emblem Plane mounted on front face of the Glass Squircle
    const emblemTex = createGlassEmblemTexture();
    const emblemGeo = new THREE.PlaneGeometry(sqSize * 0.76, sqSize * 0.76);
    const emblemMat = new THREE.MeshBasicMaterial({
      map: emblemTex,
      transparent: true,
      depthWrite: false,
      toneMapped: false
    });
    const emblemMesh = new THREE.Mesh(emblemGeo, emblemMat);
    emblemMesh.position.set(0, 0, 0.082);
    emblemMesh.renderOrder = 3;
    glassGroup.add(emblemMesh);

    // -------------------------------------------------------------------------
    // 4. ORBITAL CONNECTION ARC IN 3D SPACE
    // -------------------------------------------------------------------------
    const orbitCurve = new THREE.EllipseCurve(0.18, 0.12, 2.28, 1.65, -0.65, Math.PI * 1.42, false, 0.28);
    const orbitPts2D = orbitCurve.getPoints(120);
    const orbitPts3D = orbitPts2D.map((p, idx) => {
      const z = Math.sin((idx / 120) * Math.PI * 2.0) * 0.42;
      return new THREE.Vector3(p.x, p.y, z);
    });
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts3D);
    const orbitMat = new THREE.LineBasicMaterial({
      color: '#39F500',
      transparent: true,
      opacity: 0.34
    });
    const orbitLine = new THREE.Line(orbitGeo, orbitMat);
    rootGroup.add(orbitLine);

    // -------------------------------------------------------------------------
    // 5. ADAPTIVE EMERALD PARTICLE FIELD
    // -------------------------------------------------------------------------
    const particleCount = prefersReducedMotion ? 24 : isMobile ? 42 : isTablet ? 80 : 145;
    const pPositions = new Float32Array(particleCount * 3);
    const pScales = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 11.5;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 8.5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5 - 0.5;
      pScales[i] = 0.4 + Math.random() * 1.2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));

    const particleMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() }
      },
      vertexShader: `
        attribute float aScale;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.y += mod(uTime * 0.14 * aScale, 8.0) - 4.0;
          pos.x += sin(uTime * 0.4 + position.y) * 0.14;
          vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = (14.0 * aScale * uPixelRatio) / max(1.0, -mvPos.z);
          vAlpha = 0.25 + 0.35 * sin(uTime * 1.4 + aScale * 6.0);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          float strength = smoothstep(0.5, 0.05, d);
          gl_FragColor = vec4(0.45, 1.0, 0.46, strength * vAlpha);
        }
      `
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // -------------------------------------------------------------------------
    // DEFORM RIBBON GEOMETRY FUNCTION
    // -------------------------------------------------------------------------
    const posAttr = ribbonGeo.attributes.position as THREE.BufferAttribute;
    const pCurr = new THREE.Vector3();
    const pNext = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const binormal = new THREE.Vector3();
    const upRef = new THREE.Vector3(0, 0, 1);

    const updateRibbonVertices = (unfold: number, time: number, scroll: number) => {
      const rows = segL + 1;
      const cols = segW + 1;

      for (let r = 0; r < rows; r++) {
        const t = r / segL;
        sampleRibbonPoint(t, unfold, time, scroll, pCurr);
        sampleRibbonPoint(Math.min(1, t + 0.005), unfold, time, scroll, pNext);

        tangent.subVectors(pNext, pCurr).normalize();
        // Twist paper naturally while keeping u=0..1 oriented left-to-right (upRef x tangent)
        const twistAngle = 0.34 * Math.sin(t * Math.PI * 2.2 - 0.4) + 0.1 * Math.cos(time * 0.5 + t * 3.0);
        upRef.set(Math.sin(twistAngle) * 0.32, 0, 1).normalize();
        binormal.crossVectors(upRef, tangent).normalize();

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const across = (c / segW - 0.5) * ribbonWidth;
          // Subtle lateral paper camber (convex arch across width like real tensioned paper)
          const camber = Math.cos((c / segW - 0.5) * Math.PI) * 0.07;

          const vx = pCurr.x + binormal.x * across;
          const vy = pCurr.y + binormal.y * across;
          const vz = pCurr.z + binormal.z * across + camber;

          posAttr.setXYZ(idx, vx, vy, vz);
        }
      }
      posAttr.needsUpdate = true;
      ribbonGeo.computeVertexNormals();
    };

    // Interaction & Scroll State
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let scrollProgress = 0;
    let targetScroll = 0;
    let introStart = performance.now();
    let isDocumentVisible = true;
    let rafId = 0;

    const onPointerMove = (e: MouseEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const onVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 8.6 : w < 1100 ? 7.6 : 6.8;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);
    onScroll();

    // Initial geometry build
    updateRibbonVertices(prefersReducedMotion ? 1 : 0.25, 0, 0);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isDocumentVisible) return;

      const elapsed = (now - introStart) * 0.001;
      const introProgress = prefersReducedMotion ? 1 : Math.min(1, 1 - Math.pow(1 - Math.min(1, elapsed / 2.2), 3));

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;
      scrollProgress += (targetScroll - scrollProgress) * 0.07;

      const animTime = prefersReducedMotion ? 0 : elapsed;

      // Update GLSL uniforms
      waveShaderMat.uniforms.uTime.value = animTime;
      particleMat.uniforms.uTime.value = animTime;

      // Highlight intensity boost when hovering orbital module labels
      const isHoveredModule = Boolean(activeModuleRef.current);
      const targetIntensity = isHoveredModule ? 1.35 : 0.85;
      waveShaderMat.uniforms.uIntensity.value +=
        (targetIntensity - waveShaderMat.uniforms.uIntensity.value) * 0.08;
      emeraldRimLight.intensity += ((isHoveredModule ? 5.2 : 3.5) - emeraldRimLight.intensity) * 0.08;

      // Scroll-driven narrative trajectory (100% solid opaque paper — zero alpha-sorting glitches!):
      // Hero (0..0.09): Right-side hero showcase with glass emblem
      // Workspace (0.09..0.22): Sweeps left into the tilted POS glass stack, then exits cleanly downward
      // Dense interactive UI (0.22..0.84): Parks off-stage so interactive POS/Inventory/Forms have 100% contrast & clarity
      // Final CTA (0.84..1.0): Glides back up into view behind "Make your business flow better."
      const isSmallScreen = container.clientWidth < 960;
      const desktopOffset = getBaseXOffset(container.clientWidth);
      const xSweep =
        scrollProgress < 0.18
          ? THREE.MathUtils.lerp(desktopOffset, isSmallScreen ? 0 : -desktopOffset * 0.9, scrollProgress / 0.18)
          : scrollProgress > 0.84
          ? THREE.MathUtils.lerp(desktopOffset * 1.4, desktopOffset * 0.85, (scrollProgress - 0.84) / 0.16)
          : desktopOffset * 2.4;

      const heroBaseY = isSmallScreen ? -1.45 : -0.34;
      const ySweep =
        scrollProgress < 0.18
          ? THREE.MathUtils.lerp(heroBaseY, heroBaseY - 1.6, scrollProgress / 0.18)
          : scrollProgress > 0.84
          ? THREE.MathUtils.lerp(-2.5, -0.25, (scrollProgress - 0.84) / 0.16)
          : -6.5;

      const stageActive = scrollProgress < 0.22 || scrollProgress > 0.83;
      ribbonMesh.visible = stageActive;
      waveMesh.visible = stageActive;

      const baseScale = isSmallScreen ? 0.72 : 1.0;
      rootGroup.scale.setScalar(baseScale);
      rootGroup.position.x = xSweep + pointer.x * 0.2;
      rootGroup.position.y = ySweep + pointer.y * 0.14;
      rootGroup.rotation.y = pointer.x * 0.15 - Math.min(0.45, scrollProgress * 1.8);
      rootGroup.rotation.z = Math.sin(scrollProgress * Math.PI * 2.0) * 0.12;
      rootGroup.rotation.x = -pointer.y * 0.08;

      // Glass squircle & orbit visible in Hero and Final CTA
      const heroGlassVisibility =
        scrollProgress < 0.08
          ? 1.0
          : scrollProgress > 0.86
          ? THREE.MathUtils.smoothstep(scrollProgress, 0.86, 0.98)
          : Math.max(0.0, 1.0 - (scrollProgress - 0.08) / 0.09);

      glassGroup.visible = heroGlassVisibility > 0.02;
      orbitLine.visible = heroGlassVisibility > 0.02;
      glassMat.opacity = 0.82 * heroGlassVisibility;
      emblemMat.opacity = heroGlassVisibility;
      orbitMat.opacity = 0.38 * heroGlassVisibility;
      glassGroup.scale.setScalar(0.88 + 0.12 * heroGlassVisibility);

      // Glass squircle depth response to pointer & module hover
      glassGroup.rotation.x = 0.22 - pointer.y * 0.22 + Math.sin(animTime * 0.8) * 0.03;
      glassGroup.rotation.y = -0.28 + pointer.x * 0.26 + Math.cos(animTime * 0.7) * 0.03;
      glassGroup.position.z = 0.96 + (isHoveredModule ? 0.18 : 0);

      // Pointer-following emerald illumination
      pointerLight.position.set(pointer.x * 3.4, pointer.y * 2.6, 2.8);

      // Unfold ribbon continuously on intro + scroll when visible
      if (stageActive) {
        updateRibbonVertices(introProgress, animTime, scrollProgress);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);

      ribbonGeo.dispose();
      ribbonMat.dispose();
      invoiceTex.dispose();
      waveGeo.dispose();
      waveShaderMat.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      borderGeo.dispose();
      emblemGeo.dispose();
      emblemMat.dispose();
      emblemTex.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglSupported) {
    // Graceful SVG/CSS fallback when WebGL is disabled
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 1,
          background:
            'radial-gradient(ellipse 60% 50% at 72% 36%, rgba(57, 245, 0, 0.16) 0%, rgba(0, 61, 35, 0.12) 45%, transparent 75%)'
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1
      }}
    />
  );
};
