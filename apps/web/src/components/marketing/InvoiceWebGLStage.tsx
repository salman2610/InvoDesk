'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export interface InvoiceWebGLStageProps {
  activeModule?: 'Billing' | 'Inventory' | 'Sales' | 'Analytics' | null;
}

/**
 * Generates the exact high-resolution GST Invoice artwork from the reference image:
 * - INVOICE header + ✓ GST VERIFIED green pill
 * - Invoice No., Date, Party Name, GSTIN
 * - Subtotal, CGST (9%), SGST (9%), and mint-green highlighted Total Amount ₹1,64,905.00
 * - HSN/SAC | Description | Qty | Rate | Amount table
 * - QR Code + Scan to verify (IRN / Ack No) + 1D Barcode
 */
function createReferenceInvoiceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1440;
  const ctx = canvas.getContext('2d')!;

  // Tactile warm-white thermal paper gradient
  const bg = ctx.createLinearGradient(0, 0, 1024, 1440);
  bg.addColorStop(0, '#EEF5F0');
  bg.addColorStop(0.14, '#FFFFFF');
  bg.addColorStop(0.85, '#F8FBF9');
  bg.addColorStop(1, '#E6F0EA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1440);

  // Subtle paper fiber grain
  ctx.fillStyle = 'rgba(10, 32, 20, 0.014)';
  for (let i = 0; i < 2200; i++) {
    ctx.fillRect((i * 197) % 1024, (i * 523) % 1440, 2, 2);
  }

  const L = 76;
  const R = 948;

  // 1. Header: INVOICE (italic bold) + ✓ GST VERIFIED green pill
  ctx.fillStyle = '#09150E';
  ctx.font = 'italic 800 66px Inter, -apple-system, sans-serif';
  ctx.fillText('INVOICE', L, 126);

  // Green-bordered pill badge
  ctx.fillStyle = 'rgba(34, 197, 94, 0.08)';
  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(674, 76, 274, 58, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#15803D';
  ctx.font = 'italic 700 24px Inter, sans-serif';
  ctx.fillText('✓  GST VERIFIED', 704, 113);

  // 2. Metadata Rows
  const metaRows = [
    ['Invoice No.', 'INV-26-012384'],
    ['Date', '08 Dec 2026'],
    ['Party Name', 'Sharma Enterprises'],
    ['GSTIN', '27ABCDE1234F1Z5']
  ];
  let y = 205;
  metaRows.forEach(([k, v]) => {
    ctx.fillStyle = '#4B5E53';
    ctx.font = '500 26px Inter, sans-serif';
    ctx.fillText(k, L, y);

    ctx.fillStyle = '#09150E';
    ctx.font = '600 26px Inter, sans-serif';
    ctx.fillText(v, 360, y);
    y += 46;
  });

  // Divider
  ctx.strokeStyle = 'rgba(9, 21, 14, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(L, 400);
  ctx.lineTo(R, 400);
  ctx.stroke();

  // 3. Tax & Subtotal Summary
  const taxRows = [
    ['Subtotal', '₹ 1,39,750.00'],
    ['CGST (9%)', '₹   12,577.50'],
    ['SGST (9%)', '₹   12,577.50']
  ];
  y = 456;
  taxRows.forEach(([k, v]) => {
    ctx.fillStyle = '#26382E';
    ctx.font = '500 28px Inter, sans-serif';
    ctx.fillText(k, L, y);

    ctx.fillStyle = '#09150E';
    ctx.font = '600 28px Inter, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(v, R, y);
    ctx.textAlign = 'left';
    y += 48;
  });

  // Mint-green highlighted Total Amount bar (exact signature from reference)
  ctx.fillStyle = '#D5F7DC';
  ctx.beginPath();
  ctx.roundRect(L - 14, 594, R - L + 28, 72, 12);
  ctx.fill();

  ctx.fillStyle = '#09150E';
  ctx.font = '700 32px Inter, sans-serif';
  ctx.fillText('Total Amount', L, 641);

  ctx.fillStyle = '#15803D';
  ctx.font = '800 36px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('₹ 1,64,905.00', R, 643);
  ctx.textAlign = 'left';

  // 4. Line Items Table
  const thY = 735;
  ctx.fillStyle = '#1F3328';
  ctx.font = '700 23px Inter, sans-serif';
  ctx.fillText('HSN/SAC', L, thY);
  ctx.fillText('Description', 235, thY);
  ctx.fillText('Qty', 555, thY);
  ctx.fillText('Rate', 685, thY);
  ctx.textAlign = 'right';
  ctx.fillText('Amount', R, thY);
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(9, 21, 14, 0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(L, thY + 20);
  ctx.lineTo(R, thY + 20);
  ctx.stroke();

  const items = [
    ['8471', 'Laptop Computer', '2', '₹ 48,000.00', '₹ 96,000.00'],
    ['8528', 'Monitor', '2', '₹ 12,500.00', '₹ 25,000.00'],
    ['8504', 'UPS System', '1', '₹ 18,750.00', '₹ 18,750.00']
  ];
  y = thY + 66;
  items.forEach(row => {
    ctx.fillStyle = '#26382E';
    ctx.font = '500 25px Inter, sans-serif';
    ctx.fillText(row[0], L, y);
    ctx.fillStyle = '#09150E';
    ctx.font = '600 25px Inter, sans-serif';
    ctx.fillText(row[1], 235, y);
    ctx.fillText(row[2], 568, y);
    ctx.fillText(row[3], 650, y);
    ctx.textAlign = 'right';
    ctx.fillText(row[4], R, y);
    ctx.textAlign = 'left';

    ctx.strokeStyle = 'rgba(9, 21, 14, 0.08)';
    ctx.beginPath();
    ctx.moveTo(L, y + 24);
    ctx.lineTo(R, y + 24);
    ctx.stroke();
    y += 58;
  });

  // 5. Bottom QR Code + Scan to verify + IRN/Ack + 1D Barcode
  const botY = 1040;
  const qrSize = 190;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(L - 6, botY - 6, qrSize + 12, qrSize + 12);
  ctx.fillStyle = '#09150E';
  const cells = 17;
  const cell = qrSize / cells;
  const drawFinder = (fx: number, fy: number) => {
    ctx.fillRect(L + fx * cell, botY + fy * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(L + (fx + 1) * cell, botY + (fy + 1) * cell, 3 * cell, 3 * cell);
    ctx.fillStyle = '#09150E';
    ctx.fillRect(L + (fx + 1.7) * cell, botY + (fy + 1.7) * cell, 1.6 * cell, 1.6 * cell);
  };
  drawFinder(0, 0);
  drawFinder(12, 0);
  drawFinder(0, 12);
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inFinder = (r < 6 && c < 6) || (r < 6 && c > 10) || (r > 10 && c < 6);
      if (!inFinder && ((r * 29 + c * 17 + r * c) % 3 === 0 || (r + c) % 5 === 0)) {
        ctx.fillRect(L + c * cell + 1, botY + r * cell + 1, cell - 2, cell - 2);
      }
    }
  }

  ctx.fillStyle = '#09150E';
  ctx.font = '700 26px Inter, sans-serif';
  ctx.fillText('Scan to verify', 298, botY + 46);
  ctx.fillStyle = '#4B5E53';
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText('IRN: 5f9d6c3b2e1f0a8d7c6b5e4e3f2d1c', 298, botY + 88);
  ctx.fillText('Ack No: 726553452415  |  08 Dec 2026', 298, botY + 122);

  // 1D Barcode bottom-right
  let bx = 665;
  ctx.fillStyle = '#09150E';
  for (let i = 0; i < 48; i++) {
    const w = (i * 7) % 3 === 0 ? 6 : i % 2 === 0 ? 3 : 2;
    ctx.fillRect(bx, botY + 146, w, 92);
    bx += w + ((i * 5) % 3 === 0 ? 5 : 3);
    if (bx > R) break;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Luminous InvoDesk Brand Emblem for the 3D Emerald Glass Squircle
 */
function createGlassEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const glow = ctx.createRadialGradient(256, 256, 20, 256, 256, 230);
  glow.addColorStop(0, 'rgba(57, 245, 0, 0.36)');
  glow.addColorStop(0.6, 'rgba(0, 61, 35, 0.14)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);

  ctx.save();
  ctx.translate(76, 54);
  ctx.scale(0.45, 0.45);
  ctx.translate(-110, -120);

  ctx.shadowColor = '#39F500';
  ctx.shadowBlur = 24;
  const docPath = new Path2D(
    'M 330 160 C 270 160, 220 210, 220 270 L 220 730 C 220 790, 270 840, 330 840 L 640 840 C 700 840, 750 790, 750 730 L 750 360 L 550 160 Z'
  );
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fill(docPath);
  ctx.lineWidth = 54;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke(docPath);

  const foldPath = new Path2D('M 550 160 L 750 360 L 590 360 C 568 360, 550 342, 550 320 Z');
  ctx.fillStyle = '#73FF75';
  ctx.fill(foldPath);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(310, 300, 160, 32, 16);
  ctx.roundRect(310, 380, 240, 32, 16);
  ctx.roundRect(310, 460, 200, 32, 16);
  ctx.fill();

  ctx.fillStyle = '#73FF75';
  ctx.beginPath();
  ctx.roundRect(470, 650, 56, 130, 14);
  ctx.roundRect(546, 570, 56, 210, 14);
  ctx.roundRect(622, 490, 56, 290, 14);
  ctx.fill();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Evaluates a realistic upright curved thermal receipt sheet with:
 * - Top cylindrical thermal roll curl (t near 0 curves backward smoothly!)
 * - Crisp gentle S-curve through the middle
 * - Smooth grounded tail at the bottom (t near 1)
 */
function sampleThermalSheetPoint(
  t: number,
  unfold: number,
  time: number,
  scroll: number,
  target: THREE.Vector3
): THREE.Vector3 {
  // Smooth, narrower 80mm thermal paper proportions + subtle paper-roll origin curl
  const height = 4.25 * THREE.MathUtils.lerp(0.55, 1.0, unfold);
  const s = 0.5 - t; // +0.5 at top, -0.5 at bottom

  let x = s * 0.44 - 0.08 * Math.sin(t * Math.PI);
  let y = s * height;
  let z = 0.06 * Math.sin(t * Math.PI * 1.5);

  // Top paper-roll origin curl (smooth cylindrical feed from roll)
  const topFactor = Math.pow(Math.max(0, 1 - t / 0.2), 2);
  y -= topFactor * 0.18;
  z -= topFactor * 0.46;
  x += topFactor * 0.06;

  // Bottom thermal tail curl
  const botFactor = Math.pow(Math.max(0, (t - 0.72) / 0.28), 2);
  z += botFactor * 0.34;
  x -= botFactor * 0.16;

  // Scroll-driven vertical unroll + gentle flutter
  const wave = Math.sin(t * Math.PI * 2.2 - time * 1.05) * 0.028;
  const scrollUnroll = Math.min(1, scroll * 6.0);
  y -= scrollUnroll * 0.32 * (1 - t);
  const scrollBend = Math.sin(t * Math.PI * 2.0 - scroll * Math.PI * 3.5) * 0.11 * scrollUnroll;
  z += wave + scrollBend;

  target.set(x, y, z);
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
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      50
    );
    camera.position.set(0, 0.05, isMobile ? 8.8 : isTablet ? 7.6 : 6.7);

    // Studio Emerald + Paper Lighting
    scene.add(new THREE.AmbientLight('#DCF5E4', 0.72));

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.95);
    keyLight.position.set(2.8, 4.5, 5.5);
    scene.add(keyLight);

    const emeraldRimLight = new THREE.PointLight('#39F500', 4.2, 14, 1.6);
    emeraldRimLight.position.set(-0.9, -0.2, 2.2);
    scene.add(emeraldRimLight);

    const floorGlowLight = new THREE.PointLight('#39F500', 3.4, 10, 1.8);
    floorGlowLight.position.set(0.2, -2.3, 1.4);
    scene.add(floorGlowLight);

    const pointerLight = new THREE.PointLight('#73FF75', 1.6, 8, 1.8);
    pointerLight.position.set(0, 0, 3.2);
    scene.add(pointerLight);

    const rootGroup = new THREE.Group();
    const getBaseXOffset = (w: number) => (w < 960 ? 0.0 : 1.52);
    rootGroup.position.set(getBaseXOffset(container.clientWidth), -0.05, 0);
    scene.add(rootGroup);

    // 1. SOLID 80mm THERMAL PAPER SHEET (Longer, narrower, thinner, curled edges + roll origin)
    const segW = isMobile ? 16 : 24;
    const segL = isMobile ? 64 : 96;
    const sheetWidth = isMobile ? 1.68 : 1.96;
    const sheetGeo = new THREE.PlaneGeometry(sheetWidth, 4.25, segW, segL);
    const invoiceTex = createReferenceInvoiceTexture();
    invoiceTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const sheetMat = new THREE.MeshStandardMaterial({
      map: invoiceTex,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.01,
      emissive: new THREE.Color('#041C10'),
      emissiveIntensity: 0.04,
      transparent: false
    });
    const sheetMesh = new THREE.Mesh(sheetGeo, sheetMat);
    rootGroup.add(sheetMesh);

    // Subtle cylindrical thermal paper-roll origin tucked behind top curl
    const rollGeo = new THREE.CylinderGeometry(0.24, 0.24, sheetWidth * 0.96, 28);
    const rollMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8EFEA'),
      roughness: 0.65,
      metalness: 0.02
    });
    const rollMesh = new THREE.Mesh(rollGeo, rollMat);
    rollMesh.rotation.z = Math.PI / 2 - 0.14;
    rollMesh.position.set(0.18, 1.72, -0.52);
    rootGroup.add(rollMesh);

    // 2. TRANSLUCENT EMERALD GLASS SQUIRCLE EMBLEM (14% smaller, moved forward & left so invoice content stays clear!)
    const glassGroup = new THREE.Group();
    glassGroup.position.set(-1.38, -0.14, 0.72);
    glassGroup.rotation.set(0.06, 0.28, -0.05);
    rootGroup.add(glassGroup);

    const sqSize = isMobile ? 0.9 : 1.06;
    const sqRadius = 0.24;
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
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025
    });
    glassGeo.center();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#072E1A'),
      emissive: new THREE.Color('#147840'),
      emissiveIntensity: 0.55,
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.86,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08
    });
    const glassPanel = new THREE.Mesh(glassGeo, glassMat);
    glassPanel.renderOrder = 1;
    glassGroup.add(glassPanel);

    const borderPoints = shape.getPoints(64).map(p => new THREE.Vector3(p.x, p.y, 0.076));
    const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPoints);
    const borderMat = new THREE.LineLoop(
      borderGeo,
      new THREE.LineBasicMaterial({ color: '#73FF75', transparent: true, opacity: 0.85 })
    );
    borderMat.renderOrder = 2;
    glassGroup.add(borderMat);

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

    // 3. THIN, SOFT EMERALD ORBITAL RINGS (Subtle glow behind paper — never competes with invoice!)
    const ringGeo1 = new THREE.TorusGeometry(1.88, 0.006, 10, 110);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: '#22C55E',
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.set(1.26, 0.32, -0.2);
    ring1.position.set(-0.1, -0.04, -0.72);
    rootGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(1.52, 0.0045, 8, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: '#39F500',
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.set(-1.18, 0.4, 0.15);
    ring2.position.set(-0.14, 0.18, -0.82);
    rootGroup.add(ring2);

    // 4. EMERALD FLOOR REFLECTION POOL GLOW (Matches Reference Image bottom glow!)
    const floorGeo = new THREE.PlaneGeometry(5.6, 1.4);
    const floorMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        void main() {
          float dx = (vUv.x - 0.5) * 2.0;
          float dy = (vUv.y - 0.5) * 2.0;
          float rad = exp(-(dx * dx * 2.4 + dy * dy * 4.5));
          float pulse = 0.85 + 0.15 * sin(uTime * 1.4);
          vec3 col = mix(vec3(0.0, 0.24, 0.14), vec3(0.22, 0.96, 0.0), rad);
          gl_FragColor = vec4(col, rad * 0.48 * pulse);
        }
      `
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2 + 0.18;
    floorMesh.position.set(-0.1, -2.08, 0.1);
    rootGroup.add(floorMesh);

    // Deform thermal paper mesh smoothly
    const posAttr = sheetGeo.attributes.position as THREE.BufferAttribute;
    const pCurr = new THREE.Vector3();
    const pNext = new THREE.Vector3();
    const tangent = new THREE.Vector3();
    const binormal = new THREE.Vector3();
    const upRef = new THREE.Vector3(0, 0, 1);

    const updateSheetVertices = (unfold: number, time: number, scroll: number) => {
      const rows = segL + 1;
      const cols = segW + 1;

      for (let r = 0; r < rows; r++) {
        const t = r / segL;
        sampleThermalSheetPoint(t, unfold, time, scroll, pCurr);
        sampleThermalSheetPoint(Math.min(1, t + 0.005), unfold, time, scroll, pNext);

        tangent.subVectors(pNext, pCurr).normalize();
        const twistAngle = -0.14 + 0.08 * Math.sin(t * Math.PI * 1.5);
        upRef.set(Math.sin(twistAngle) * 0.2, 0, 1).normalize();
        binormal.crossVectors(upRef, tangent).normalize();

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const uNorm = c / segW - 0.5; // -0.5 .. +0.5
          const across = uNorm * sheetWidth;
          // Curled lateral edges like real thin 80mm thermal paper + subtle center arch
          const edgeCurl = Math.pow(Math.abs(uNorm) * 2.0, 2.2) * 0.14;
          const camber = Math.cos(uNorm * Math.PI) * 0.04 - edgeCurl;

          posAttr.setXYZ(
            idx,
            pCurr.x + binormal.x * across,
            pCurr.y + binormal.y * across,
            pCurr.z + binormal.z * across + camber
          );
        }
      }
      posAttr.needsUpdate = true;
      sheetGeo.computeVertexNormals();
    };

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    let scrollProgress = 0;
    let targetScroll = 0;
    let heroExit = 0;
    let targetHeroExit = 0;
    const introStart = performance.now();
    let isDocumentVisible = true;
    let rafId = 0;

    const onPointerMove = (e: MouseEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetHeroExit = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight * 0.92)));
    };

    const onVisibilityChange = () => {
      isDocumentVisible = !document.hidden;
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.position.z = w < 768 ? 8.8 : w < 1100 ? 7.6 : 6.7;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('resize', onResize);
    onScroll();

    updateSheetVertices(prefersReducedMotion ? 1 : 0.4, 0, 0);

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (!isDocumentVisible) return;

      const elapsed = (now - introStart) * 0.001;
      const introProgress = prefersReducedMotion
        ? 1
        : Math.min(1, 1 - Math.pow(1 - Math.min(1, elapsed / 1.8), 3));

      pointer.x += (pointer.targetX - pointer.x) * 0.07;
      pointer.y += (pointer.targetY - pointer.y) * 0.07;
      scrollProgress += (targetScroll - scrollProgress) * 0.08;
      heroExit += (targetHeroExit - heroExit) * 0.12;

      const animTime = prefersReducedMotion ? 0 : elapsed;
      floorMat.uniforms.uTime.value = animTime;

      const isSmallScreen = container.clientWidth < 960;
      const desktopOffset = getBaseXOffset(container.clientWidth);

      // Visible in Hero (heroExit < 0.96) and Final CTA (scrollProgress > 0.86)
      const inHero = heroExit < 0.96;
      const inFinal = scrollProgress > 0.86;
      const stageActive = inHero || inFinal;
      rootGroup.visible = stageActive;

      if (stageActive) {
        const foldProgress = inHero ? Math.min(1, Math.max(0, (heroExit - 0.38) / 0.55)) : 0;
        const exitFade = inHero ? Math.max(0, 1 - Math.max(0, (heroExit - 0.78) / 0.18)) : 1;

        const xPos = inHero
          ? THREE.MathUtils.lerp(desktopOffset, desktopOffset * 0.68, heroExit)
          : desktopOffset * 0.92;
        const heroBaseY = isSmallScreen ? -1.4 : -0.14;
        const yPos = inHero
          ? THREE.MathUtils.lerp(heroBaseY, heroBaseY - 0.35, heroExit)
          : THREE.MathUtils.lerp(-1.4, -0.1, (scrollProgress - 0.86) / 0.14);

        rootGroup.scale.setScalar((isSmallScreen ? 0.74 : 1.0) * (0.25 + 0.75 * exitFade));
        rootGroup.position.x = xPos + pointer.x * 0.18;
        rootGroup.position.y = yPos + pointer.y * 0.12;
        rootGroup.rotation.y = -0.18 + pointer.x * 0.16 - heroExit * 0.38;
        rootGroup.rotation.x = 0.04 - pointer.y * 0.08;

        // Scroll-driven fold: thermal sheet unrolls then folds neatly into the InvoDesk application icon
        sheetMesh.scale.set(1 - foldProgress * 0.82, 1 - foldProgress * 0.82, 1);
        sheetMesh.position.x = -foldProgress * 1.15;
        sheetMesh.visible = foldProgress < 0.92;
        rollMesh.visible = foldProgress < 0.28;

        // Animate rings subtly
        ring1.rotation.z = -0.2 + animTime * 0.14;
        ring2.rotation.z = 0.15 - animTime * 0.11;

        // Glass squircle parallax + grows as paper folds into it
        glassGroup.rotation.x = 0.06 - pointer.y * 0.18 + Math.sin(animTime * 0.8) * 0.03;
        glassGroup.rotation.y = 0.28 + pointer.x * 0.22 + Math.cos(animTime * 0.7) * 0.03;
        glassGroup.position.z = 0.72 + (activeModuleRef.current ? 0.14 : 0) + foldProgress * 0.38;
        glassGroup.scale.setScalar(1.0 + foldProgress * 0.28);

        pointerLight.position.set(pointer.x * 3.2, pointer.y * 2.4, 2.8);
        updateSheetVertices(introProgress, animTime, heroExit);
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

      sheetGeo.dispose();
      sheetMat.dispose();
      rollGeo.dispose();
      rollMat.dispose();
      invoiceTex.dispose();
      glassGeo.dispose();
      glassMat.dispose();
      borderGeo.dispose();
      emblemGeo.dispose();
      emblemMat.dispose();
      emblemTex.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglSupported) {
    return null;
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
