'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface InvoSceneBgProps {
  theme: 'dark' | 'light';
}

declare global {
  interface Window {
    InvoScene?: {
      setProgress: (v: number) => void;
      useScroll: () => void;
      readonly progress: number;
    };
  }
}

const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <g transform="translate(237, 50) scale(0.54)">
    <defs>
      <linearGradient id="swooshStd" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#166B50" />
        <stop offset="35%" stop-color="#199E6E" />
        <stop offset="100%" stop-color="#22C55E" />
      </linearGradient>
    </defs>
    <path d="M 330 160 C 270 160, 220 210, 220 270 L 220 730 C 220 790, 270 840, 330 840 L 640 840 C 700 840, 750 790, 750 730 L 750 360 L 550 160 Z"
          fill="#FFFFFF" stroke="#166B50" stroke-width="56" stroke-linejoin="round" />
    <path d="M 550 160 L 750 360 L 590 360 C 568 360, 550 342, 550 320 Z" fill="#22C55E" />
    <rect x="310" y="300" width="160" height="32" rx="16" fill="#172B25" />
    <rect x="310" y="380" width="240" height="32" rx="16" fill="#172B25" />
    <rect x="310" y="460" width="200" height="32" rx="16" fill="#172B25" />
    <rect x="470" y="650" width="56" height="130" rx="14" fill="#166B50" />
    <rect x="546" y="570" width="56" height="210" rx="14" fill="#166B50" />
    <rect x="622" y="490" width="56" height="290" rx="14" fill="#166B50" />
    <path d="M 140 700 C 100 850, 260 950, 460 910 C 660 870, 820 700, 840 510 C 844 470, 800 470, 790 510 C 750 680, 580 820, 390 830 C 260 836, 170 770, 190 690 C 196 660, 150 660, 140 700 Z" fill="url(#swooshStd)" />
  </g>
</svg>`;

export const InvoSceneBg: React.FC<InvoSceneBgProps> = ({ theme }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const applyThemeRef = useRef<((t: 'dark' | 'light') => void) | null>(null);
  const themeRef = useRef<'dark' | 'light'>(theme);
  themeRef.current = theme;

  useEffect(() => {
    applyThemeRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sm = (x: number) => x * x * (3 - 2 * x);
    const cl = (x: number) => Math.min(1, Math.max(0, x));
    const rr = (a: number, b: number) => a + (b - a) * Math.random();
    const TAUc = Math.PI * 2;

    const W = 2.6;
    const CHT = 1408;
    const LTOT = (CHT / 512) * W;
    const SEG = 140;
    const DS = LTOT / SEG;
    const IT = Math.round((320 / 358) * SEG);
    const LB = IT * DS;
    const NX = 14;
    const cols = NX + 1;
    const rows = SEG + 2;
    const TP = 0.024;
    const H = TP / 2;
    const CURL = 0.05;
    const CURLF = 0.04;
    const STUB = 0.35;
    const PY0 = 0.06;
    const SZ = 0.63;
    const SY = PY0 + 1.95;
    const PHI0 = (78 * Math.PI) / 180;
    const YF0 = 0.8;
    const ZF = 1.9;
    const KW = 1.1;
    const OM = 1.5;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const PR = Math.min(window.devicePixelRatio || 1, 1.25);
    renderer.setPixelRatio(PR);
    renderer.setClearColor(0x05060a, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x05060a, 15, 40);
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const billG = new THREE.Group();
    scene.add(billG);

    // Studio environment softboxes (brightened for crisp dark-mode gunmetal reflections)
    (() => {
      const es = new THREE.Scene();
      es.background = new THREE.Color(0x161b26);
      const panel = (w: number, h: number, c: number, x: number, y: number, z: number) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(w, h),
          new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        es.add(m);
      };
      panel(10, 6, 0xffffff, 0, 9, 4);
      panel(4, 7, 0xffe8c2, -9, 4, 4);
      panel(4, 7, 0x9cb4ff, 9, 4, -3);
      panel(12, 3, 0xdce4ff, 0, 3, -10);
      panel(8, 3, 0x7a859e, 0, 2.5, 10);
      const pm = new THREE.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(es, 0.03).texture;
      pm.dispose();
    })();

    const hemiLight = new THREE.HemisphereLight(0x9aa6c8, 0x15110d, 0.07);
    scene.add(hemiLight);
    function spot(c: number, i: number, x: number, y: number, z: number, shadow: boolean) {
      const s = new THREE.SpotLight(c, i, 0, 0.6, 0.75, 1);
      s.position.set(x, y, z);
      s.target.position.set(0, 1, 1);
      scene.add(s, s.target);
      if (shadow) {
        s.castShadow = true;
        s.shadow.mapSize.set(1024, 1024);
        s.shadow.bias = -0.0004;
        s.shadow.normalBias = 0.03;
        s.shadow.camera.near = 2;
        s.shadow.camera.far = 40;
      }
      return s;
    }
    const keyL = spot(0xfff1dc, 2.8, -5, 10, 8, true);
    const rimL = spot(0x7fa2ff, 2.8, 6, 6, -7, false);
    const frontFillL = spot(0xdce8ff, 2.1, 2.5, 4.5, 11, false);
    const cRimA = new THREE.Color(0x7fa2ff);
    const cRimB = new THREE.Color(0x34d399);
    const cKeyA = new THREE.Color(0xfff1dc);
    const cKeyB = new THREE.Color(0xf4f1e6);
    const kick = new THREE.PointLight(0xffcb85, 1.35, 18);
    kick.position.set(3.5, 2.0, 4.8);
    scene.add(kick);
    void frontFillL;
    const slotLight = new THREE.PointLight(0xffc27a, 0.55, 8);
    slotLight.position.set(0, PY0 + 2.3, SZ + 0.2);
    scene.add(slotLight);

    // Table surface (dark studio & bright alabaster studio textures)
    const makeTableTex = (stops: [number, string][]) => {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const x = c.getContext('2d')!;
      const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
      stops.forEach(([pos, col]) => g.addColorStop(pos, col));
      x.fillStyle = g;
      x.fillRect(0, 0, 512, 512);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const darkTableTex = makeTableTex([
      [0, '#1c1e26'],
      [0.32, '#0c0d11'],
      [0.7, '#050608'],
      [1, '#020203']
    ]);
    const lightTableTex = makeTableTex([
      [0, '#ffffff'],
      [0.38, '#f3f7f4'],
      [0.75, '#e8efe9'],
      [1, '#e1eae4']
    ]);
    const tableMat = new THREE.MeshStandardMaterial({
      map: darkTableTex,
      roughness: 0.72,
      metalness: 0.15,
      envMapIntensity: 0.3
    });
    (() => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), tableMat);
      m.rotation.x = -Math.PI / 2;
      m.receiveShadow = true;
      scene.add(m);
    })();

    // Thermal printer assembly
    const printer = new THREE.Group();
    printer.position.y = PY0;
    scene.add(printer);

    function rrShape(w: number, h: number, r: number) {
      const s = new THREE.Shape();
      const x = -w / 2;
      const y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    function rbox(w: number, h: number, d: number, r: number, b: number, mat: THREE.Material) {
      const g = new THREE.ExtrudeGeometry(rrShape(w - 2 * b, h - 2 * b, Math.max(0.01, r - b)), {
        depth: d - 2 * b,
        bevelEnabled: true,
        bevelThickness: b,
        bevelSize: b,
        bevelSegments: 5,
        curveSegments: 14
      });
      g.translate(0, 0, -(d - 2 * b) / 2);
      return new THREE.Mesh(g, mat);
    }

    function put<T extends THREE.Object3D>(m: T, x: number, y: number, z: number, cast = true): T {
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      printer.add(m);
      return m;
    }

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x242933, roughness: 0.42, metalness: 0.35, envMapIntensity: 1.3 });
    const lidMat = new THREE.MeshStandardMaterial({ color: 0x313845, roughness: 0.24, metalness: 0.45, envMapIntensity: 1.55 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x030304, roughness: 0.8, metalness: 0.1 });
    const silver = new THREE.MeshStandardMaterial({ color: 0x9ea3ae, roughness: 0.25, metalness: 1, envMapIntensity: 0.9 });
    const goldM = new THREE.MeshStandardMaterial({ color: 0xb89a5c, roughness: 0.3, metalness: 1, envMapIntensity: 0.9 });

    put(rbox(3.4, 1.45, 2.5, 0.22, 0.07, bodyMat), 0, 0.725, 0);
    put(rbox(3.3, 0.5, 1.72, 0.14, 0.05, lidMat), 0, 1.7, -0.36);
    put(rbox(3.3, 0.5, 0.46, 0.12, 0.05, lidMat), 0, 1.7, 0.99);
    put(new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.02, 0.3), new THREE.MeshBasicMaterial({ color: 0x000000 })), 0, 1.78, SZ, false);

    const slotGlow = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.012, 0.05),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffb766).multiplyScalar(2.2), transparent: true, opacity: 0 })
    );
    slotGlow.position.set(0, 1.93, SZ);
    printer.add(slotGlow);

    (() => {
      const n = 70;
      const x0 = -1.45;
      const w = 2.9 / n;
      const s = new THREE.Shape();
      s.moveTo(x0, 0);
      for (let i = 0; i < n; i++) {
        s.lineTo(x0 + i * w + w * 0.5, 0.045);
        s.lineTo(x0 + (i + 1) * w, 0);
      }
      s.lineTo(x0 + 2.9, -0.03);
      s.lineTo(x0, -0.03);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false });
      g.translate(0, 0, -0.025);
      put(new THREE.Mesh(g, silver), 0, 1.95, 0.785);
    })();

    put(new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.016, 0.012), goldM), 0, 0.32, 1.256);
    [-1, 1].forEach(s => {
      for (let k = 0; k < 6; k++) {
        put(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.05, 1.15), darkMat), s * 1.702, 0.42 + k * 0.14, -0.2, false);
      }
    });
    [[-1.35, -0.95], [1.35, -0.95], [-1.35, 0.95], [1.35, 0.95]].forEach(p => {
      put(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.06, 24), darkMat), p[0], -0.03, p[1]);
    });
    const btn = put(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 32), lidMat), 1.25, 0.62, 1.262);
    btn.rotation.x = Math.PI / 2;
    put(new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.012, 12, 48), goldM), 1.25, 0.62, 1.262, false);

    // Printer badge
    (() => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 96;
      const x = c.getContext('2d')!;
      x.font = '800 54px Inter,Arial,sans-serif';
      x.textBaseline = 'middle';
      const w1 = x.measureText('Invo').width;
      x.fillStyle = '#e8e4d8';
      x.fillText('Invo', 10, 50);
      x.fillStyle = '#4ee0a8';
      x.fillText('Desk', 10 + w1, 50);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1.3, 0.244),
        new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.92 })
      );
      m.position.set(-0.95, 0.78, 1.258);
      printer.add(m);
    })();

    const gt = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d')!;
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.25, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    })();

    function led(color: number, x: number) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), new THREE.MeshBasicMaterial({ color }));
      d.position.set(x, 0.95, 1.258);
      printer.add(d);
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: gt,
          color: new THREE.Color(color).multiplyScalar(2.2),
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      s.scale.set(0.24, 0.24, 1);
      s.position.set(x, 0.95, 1.27);
      printer.add(s);
      return s;
    }
    const ledG = led(0x34d399, 1.05);
    const ledA = led(0xffb347, 1.28);

    // Table rings
    const addRing = (r: number, o: number) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r, r + 0.025, 160),
        new THREE.MeshBasicMaterial({ color: 0xd9b878, transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.004;
      scene.add(m);
    };
    addRing(4.4, 0.28);
    addRing(6.6, 0.12);

    const lightBar = put(
      new THREE.Mesh(
        new THREE.BoxGeometry(2.4, 0.014, 0.01),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6ee7ff).multiplyScalar(2.6), transparent: true, opacity: 0.25 })
      ),
      0,
      1.58,
      1.222,
      false
    );

    // Product box with barcode
    const boxT = (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const x = c.getContext('2d')!;
      x.fillStyle = '#b48a5c';
      x.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 500; i++) {
        x.fillStyle = 'rgba(60,35,10,' + Math.random() * 0.12 + ')';
        x.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 10, 1);
      }
      x.fillStyle = '#f3efe4';
      x.fillRect(30, 62, 196, 132);
      x.fillStyle = '#1b1815';
      x.textAlign = 'center';
      x.font = '800 17px Inter,Arial,sans-serif';
      x.fillText('INVODESK SKU', 128, 88);
      for (let px = 50, k = 0; px < 206; k++) {
        const w = 1 + ((k * 5 + 2) % 3);
        if (k % 2 === 0) x.fillRect(px, 100, w, 58);
        px += w + 1;
      }
      x.font = '600 11px monospace';
      x.fillText('4 902 100 428 715', 128, 178);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const prodBox = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.75, 0.75),
      new THREE.MeshStandardMaterial({ map: boxT, roughness: 0.85, envMapIntensity: 0.4 })
    );
    prodBox.position.set(-2.75, 0.375, 2.45);
    prodBox.rotation.y = 0.4;
    prodBox.castShadow = prodBox.receiveShadow = true;
    scene.add(prodBox);

    // Handheld barcode scanner
    const scanner = new THREE.Group();
    scanner.position.set(-1.45, 0, 3.35);
    scanner.rotation.y = -2.2;
    scene.add(scanner);
    const sMat = new THREE.MeshStandardMaterial({ color: 0x14161b, roughness: 0.3, metalness: 0.4, envMapIntensity: 0.8 });
    const sPut = <T extends THREE.Object3D>(m: T, x: number, y: number, z: number): T => {
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scanner.add(m);
      return m;
    };
    sPut(rbox(0.5, 0.34, 0.62, 0.1, 0.04, sMat), 0, 0.46, 0);
    const sHandle = sPut(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.5, 24), sMat), 0, 0.2, -0.2);
    sHandle.rotation.x = 0.3;
    const sWin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.012), new THREE.MeshBasicMaterial({ color: 0xff2a2a }));
    sWin.position.set(0, 0.48, 0.318);
    scanner.add(sWin);
    const laser = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.014, 0.78),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xff3030).multiplyScalar(2.6),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    laser.position.set(0, 0.48, 0.71);
    scanner.add(laser);
    const laserDot = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: gt, color: 0xff3030, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    laserDot.scale.set(0.5, 0.5, 1);
    laserDot.position.set(0, 0.48, 1.1);
    scanner.add(laserDot);
    const scanLight = new THREE.PointLight(0xff3030, 0, 4);
    scanLight.position.set(-2.5, 0.8, 2.8);
    scene.add(scanLight);

    // Smartphone receiving the bill
    function makePhoneTex() {
      const c = document.createElement('canvas');
      c.width = 300;
      c.height = 620;
      const x = c.getContext('2d')!;
      const g = x.createLinearGradient(0, 0, 0, 620);
      g.addColorStop(0, '#0d1512');
      g.addColorStop(1, '#05070a');
      x.fillStyle = g;
      x.fillRect(0, 0, 300, 620);
      const R = (a: number, b: number, w: number, h: number, r: number, f: string) => {
        x.fillStyle = f;
        x.beginPath();
        x.moveTo(a + r, b);
        x.arcTo(a + w, b, a + w, b + h, r);
        x.arcTo(a + w, b + h, a, b + h, r);
        x.arcTo(a, b + h, a, b, r);
        x.arcTo(a, b, a + w, b, r);
        x.fill();
      };
      x.fillStyle = '#e8e4d8';
      x.font = '600 15px Inter,Arial,sans-serif';
      x.textAlign = 'left';
      x.fillText('10:42', 24, 34);
      R(24, 64, 26, 26, 7, '#34d399');
      x.fillStyle = '#f3eee3';
      x.font = '800 20px Inter,Arial,sans-serif';
      x.fillText('InvoDesk', 58, 84);
      R(20, 118, 260, 320, 22, 'rgba(255,255,255,.06)');
      x.fillStyle = '#34d399';
      x.beginPath();
      x.arc(150, 178, 28, 0, TAUc);
      x.fill();
      x.strokeStyle = '#04130c';
      x.lineWidth = 5;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(137, 179);
      x.lineTo(146, 189);
      x.lineTo(164, 167);
      x.stroke();
      x.textAlign = 'center';
      x.fillStyle = '#f3eee3';
      x.font = '500 20px Inter,Arial,sans-serif';
      x.fillText('Invoice sent', 150, 242);
      x.fillStyle = '#9a968a';
      x.font = '400 13px Inter,Arial,sans-serif';
      x.fillText('INV-0042 · via WhatsApp', 150, 264);
      x.fillStyle = '#f3eee3';
      x.font = '500 42px Georgia,serif';
      x.fillText('₹ 9,789.28', 150, 330);
      R(92, 348, 116, 30, 15, 'rgba(52,211,153,.18)');
      x.fillStyle = '#34d399';
      x.font = '600 13px Inter,Arial,sans-serif';
      x.fillText('PAID · UPI', 150, 368);
      x.fillStyle = '#9a968a';
      x.font = '400 12px Inter,Arial,sans-serif';
      x.fillText('Filed to your books automatically', 150, 410);
      ['WhatsApp', 'Email', 'SMS'].forEach((t, i) => {
        R(24 + i * 86, 468, 78, 34, 17, 'rgba(255,255,255,.08)');
        x.fillStyle = '#e8e4d8';
        x.font = '500 12px Inter,Arial,sans-serif';
        x.fillText(t, 24 + i * 86 + 39, 490);
      });
      R(24, 540, 252, 46, 23, '#d9b878');
      x.fillStyle = '#06130e';
      x.font = '700 14px Inter,Arial,sans-serif';
      x.fillText('View invoice', 150, 568);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    }
    const phone = new THREE.Group();
    phone.rotation.order = 'YXZ';
    scene.add(phone);
    const pBody = rbox(0.95, 1.9, 0.08, 0.14, 0.03, sMat);
    pBody.castShadow = true;
    phone.add(pBody);
    const pScreenMat = new THREE.MeshBasicMaterial({ map: makePhoneTex(), color: 0x111111 });
    const pScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.8), pScreenMat);
    pScreen.position.z = 0.043;
    phone.add(pScreen);
    const phoneLight = new THREE.PointLight(0x7ff0c0, 0, 6);
    scene.add(phoneLight);

    // Dust & scraps
    const DN = 420;
    const dp = new Float32Array(DN * 3);
    for (let i = 0; i < DN; i++) {
      dp[i * 3] = rr(-7, 7);
      dp[i * 3 + 1] = rr(0, 8);
      dp[i * 3 + 2] = rr(-4, 7);
    }
    const dgeo = new THREE.BufferGeometry();
    dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dust = new THREE.Points(
      dgeo,
      new THREE.PointsMaterial({
        size: 0.06,
        map: gt,
        color: 0xffe3b0,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    dust.frustumCulled = false;
    scene.add(dust);

    const SN = 70;
    const scP = new Float32Array(SN * 3);
    const scV = new Float32Array(SN * 3);
    const scGeo = new THREE.BufferGeometry();
    scGeo.setAttribute('position', new THREE.BufferAttribute(scP, 3));
    const scraps = new THREE.Points(
      scGeo,
      new THREE.PointsMaterial({ size: 0.075, color: 0xf1ecdf, transparent: true, opacity: 0.95, depthWrite: false })
    );
    scraps.frustumCulled = false;
    scraps.visible = false;
    scene.add(scraps);
    let scrapOn = false;

    const beamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0x7ff0c0).multiplyScalar(3),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.05), beamMat);
    beam.visible = false;
    beam.frustumCulled = false;
    billG.add(beam);
    const bm = new THREE.Matrix4();
    const bvx = new THREE.Vector3();
    const bvy = new THREE.Vector3();
    const bvz = new THREE.Vector3();

    const shockMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xd9b878).multiplyScalar(2.5),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const shock = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 128), shockMat);
    shock.rotation.x = -Math.PI / 2;
    shock.position.set(0, 0.01, 0.6);
    shock.visible = false;
    scene.add(shock);
    let shockT = -1;

    const STN = 170;
    const stP = new Float32Array(STN * 3);
    const stPh = new Float32Array(STN);
    for (let i = 0; i < STN; i++) stPh[i] = Math.random();
    const stGeo = new THREE.BufferGeometry();
    stGeo.setAttribute('position', new THREE.BufferAttribute(stP, 3));
    const streamMat = new THREE.PointsMaterial({
      size: 0.11,
      map: gt,
      color: new THREE.Color(0x7ff0c0).multiplyScalar(2.2),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const stream = new THREE.Points(stGeo, streamMat);
    stream.frustumCulled = false;
    stream.visible = false;
    scene.add(stream);

    const bokeh: THREE.Sprite[] = [];
    for (let i = 0; i < 16; i++) {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: gt,
          color: [0xd9b878, 0x34d399, 0x6f8cff][i % 3],
          transparent: true,
          opacity: rr(0.05, 0.12),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false
        })
      );
      sp.position.set(rr(-12, 12), rr(1, 10), rr(-16, -8));
      const sc = rr(1.5, 4);
      sp.scale.set(sc, sc, 1);
      sp.userData = { s: rr(0.05, 0.15), ph: rr(0, 6.28), y0: sp.position.y };
      scene.add(sp);
      bokeh.push(sp);
    }

    // Receipt textures
    const MONO = 'ui-monospace,Menlo,Consolas,"Courier New",monospace';
    const FAM = 'Inter,-apple-system,"Segoe UI",Roboto,sans-serif';
    function paperBase(x: CanvasRenderingContext2D, w: number, h: number) {
      x.fillStyle = '#f5f1e6';
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < (w * h) / 190; i++) {
        x.fillStyle = 'rgba(120,105,80,' + Math.random() * 0.05 + ')';
        x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1);
      }
    }
    function makeFront() {
      const CW = 512;
      const CH = CHT;
      const c = document.createElement('canvas');
      c.width = CW;
      c.height = CH;
      const x = c.getContext('2d')!;
      paperBase(x, CW, CH);
      x.fillStyle = 'rgba(0,0,0,.018)';
      for (let y = 0; y < CH; y += 4) x.fillRect(0, y, CW, 1);
      const oy = 190;
      x.fillStyle = '#1f1c19';
      x.textBaseline = 'middle';
      const T = (t: string, px: number, py: number, sz: number, al: CanvasTextAlign, ls?: string) => {
        x.font = '700 ' + sz + 'px ' + MONO;
        x.textAlign = al;
        try {
          (x as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = ls || '0px';
        } catch {}
        x.fillText(t, px, oy + py);
      };
      const D = (py: number) => {
        for (let px = 30; px < 482; px += 18) x.fillRect(px, oy + py, 10, 3);
      };
      T('InvoDesk', 256, 90, 70, 'center', '4px');
      T('TAX INVOICE', 256, 150, 24, 'center', '10px');
      T('GST BILLING & OPERATIONS', 256, 190, 16, 'center', '3px');
      D(222);
      T('BILL NO.', 32, 262, 26, 'left');
      T('INV-0042', 480, 262, 26, 'right');
      T('DATE', 32, 302, 26, 'left');
      T('08 DEC 2026', 480, 302, 26, 'right');
      D(334);
      T('ITEM', 32, 366, 20, 'left', '4px');
      T('AMOUNT', 480, 366, 20, 'right', '4px');
      [
        ['Scanner Pro', '4,999.00'],
        ['Thermal Roll', '1,499.00'],
        ['POS License', '999.00'],
        ['Cloud Sync', '799.00']
      ].forEach((r, k) => {
        T(r[0], 32, 412 + k * 46, 26, 'left');
        T(r[1], 480, 412 + k * 46, 26, 'right');
      });
      D(582);
      T('SUBTOTAL', 32, 626, 26, 'left');
      T('8,296.00', 480, 626, 26, 'right');
      T('GST 18%', 32, 672, 26, 'left');
      T('1,493.28', 480, 672, 26, 'right');
      x.fillRect(30, oy + 706, 452, 4);
      x.fillRect(30, oy + 716, 452, 2);
      T('TOTAL', 32, 764, 38, 'left');
      T('9,789.28', 480, 764, 38, 'right');
      D(816);
      T('PAID · UPI', 32, 860, 26, 'left');
      T('REF 88210473', 480, 860, 20, 'right');
      D(896);
      for (let px = 34, k = 0; px < 310; k++) {
        const w = 2 + ((k * 7 + 3) % 4);
        if (k % 2 === 0) x.fillRect(px, oy + 930, w, 124);
        px += w + 2 + (k % 3 === 0 ? 2 : 0);
      }
      ((ox: number, oy2: number, cs: number) => {
        const fin = (a: number, b: number) => {
          x.fillRect(ox + a * cs, oy2 + b * cs, 7 * cs, 7 * cs);
          x.clearRect(ox + (a + 1) * cs, oy2 + (b + 1) * cs, 5 * cs, 5 * cs);
          x.fillRect(ox + (a + 2) * cs, oy2 + (b + 2) * cs, 3 * cs, 3 * cs);
        };
        x.fillStyle = '#f5f1e6';
        x.fillRect(ox - 4, oy2 - 4, 21 * cs + 8, 21 * cs + 8);
        x.fillStyle = '#1f1c19';
        fin(0, 0);
        fin(14, 0);
        fin(0, 14);
        for (let a = 0; a < 21; a++) {
          for (let b = 0; b < 21; b++) {
            if ((a < 8 && b < 8) || (a > 12 && b < 8) || (a < 8 && b > 12)) continue;
            if ((a * 7 + b * 13 + a * b) % 5 < 2) x.fillRect(ox + a * cs, oy2 + b * cs, cs, cs);
          }
        }
      })(352, oy + 928, 6);
      T('4 902 100 428 715', 172, 1088, 22, 'center', '4px');
      T('THANK  YOU', 256, 1148, 34, 'center', '12px');
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    }

    function buildBack(img: HTMLImageElement) {
      const CW = 512;
      const CH = Math.round((LB / W) * 512);
      const c = document.createElement('canvas');
      c.width = CW;
      c.height = CH;
      const x = c.getContext('2d')!;
      paperBase(x, CW, CH);
      x.fillStyle = 'rgba(217,184,120,.9)';
      x.fillRect(80, 250, 352, 2);
      x.fillRect(80, CH - 250, 352, 2);
      x.drawImage(img, -4, CH / 2 - 285, 520, 520);
      x.font = '800 88px ' + FAM;
      x.textBaseline = 'alphabetic';
      x.textAlign = 'left';
      const w1 = x.measureText('Invo').width;
      const w2 = x.measureText('Desk').width;
      const x0 = 256 - (w1 + w2) / 2;
      const ty = CH / 2 + 205;
      x.fillStyle = '#172B25';
      x.fillText('Invo', x0, ty);
      x.fillStyle = '#166B50';
      x.fillText('Desk', x0 + w1, ty);
      x.font = '700 15px ' + FAM;
      x.textAlign = 'center';
      x.fillStyle = '#172B25';
      x.fillText('GST BILLING & BUSINESS OPERATIONS', 256, ty + 50);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return t;
    }

    const rowA = (r: number) => (r <= IT ? r * DS : (r - 1) * DS);
    function grid(front: boolean) {
      const g = new THREE.BufferGeometry();
      const n = rows * cols;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const uv = new Float32Array(n * 2);
      const idx: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let j = 0; j < cols; j++) {
          const k = r * cols + j;
          const a = rowA(r);
          uv[k * 2] = front ? j / NX : 1 - j / NX;
          uv[k * 2 + 1] = front ? a / LTOT : Math.min(1, a / LB);
        }
      }
      for (let r = 0; r < rows - 1; r++) {
        if (r === IT) continue;
        for (let j = 0; j < NX; j++) {
          const a = r * cols + j;
          const b = a + 1;
          const c = a + cols;
          const d = c + 1;
          if (front) idx.push(a, b, c, b, d, c);
          else idx.push(a, c, b, b, c, d);
        }
      }
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setIndex(idx);
      return g;
    }
    function edge() {
      const g = new THREE.BufferGeometry();
      const n = rows * 2;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const idx: number[] = [];
      for (let r = 0; r < rows - 1; r++) {
        if (r === IT) continue;
        idx.push(2 * r + 1, 2 * r, 2 * r + 3, 2 * r, 2 * r + 2, 2 * r + 3);
      }
      g.setIndex(idx);
      return g;
    }

    const frontTex = makeFront();
    const gF = grid(true);
    const gB = grid(false);
    const gL = edge();
    const gR = edge();
    const mF = new THREE.Mesh(
      gF,
      new THREE.MeshStandardMaterial({
        map: frontTex,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: frontTex,
        emissiveIntensity: 0.28,
        roughness: 0.72,
        metalness: 0,
        envMapIntensity: 0.65
      })
    );
    const backMat = new THREE.MeshStandardMaterial({
      color: 0xf5f1e6,
      emissive: new THREE.Color(0xf5f1e6),
      emissiveIntensity: 0.2,
      roughness: 0.78,
      envMapIntensity: 0.6
    });
    const mB = new THREE.Mesh(gB, backMat);
    const edgeMat = new THREE.MeshStandardMaterial({ color: 0xf0eadb, roughness: 0.85, side: THREE.DoubleSide });
    const mL = new THREE.Mesh(gL, edgeMat);
    const mR = new THREE.Mesh(gR, edgeMat);
    [mF, mB, mL, mR].forEach(m => {
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      billG.add(m);
    });

    (() => {
      const img = new Image();
      const fonts = Promise.race([
        document.fonts?.load('800 88px Inter') ?? Promise.resolve(),
        new Promise(r => setTimeout(r, 2500))
      ]).catch(() => {});
      img.onload = () =>
        fonts.then(() => {
          const bt = buildBack(img);
          backMat.map = bt;
          backMat.emissiveMap = bt;
          backMat.emissive.set(0xffffff);
          backMat.emissiveIntensity = 0.24;
          backMat.color.set(0xffffff);
          backMat.needsUpdate = true;
        });
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MARK_SVG);
    })();

    // Poses
    const KP = Math.ceil((LTOT + 0.6) / 0.02);
    const PZ = new Float32Array(KP + 1);
    const PYa = new Float32Array(KP + 1);
    const PPh = new Float32Array(KP + 1);
    (() => {
      let z = SZ;
      let y = SY;
      for (let k = 0; k <= KP; k++) {
        const s = k * 0.02;
        const g = sm(cl(s / 3.2));
        let ph = PHI0 + ((-100 * Math.PI) / 180 - PHI0) * g;
        if (y < 0.6) ph *= sm(cl(y / 0.6));
        PZ[k] = z;
        PYa[k] = y;
        PPh[k] = ph;
        z += Math.cos(ph) * 0.02;
        y = Math.max(y + Math.sin(ph) * 0.02, H + 0.003);
      }
    })();

    const FD = new Float64Array(12);
    const FF = new Float64Array(12);
    const FB = new Float64Array(12);

    function drape(s: number, o: Float64Array) {
      let z: number;
      let y: number;
      let ph: number;
      if (s < 0) {
        z = SZ + Math.cos(PHI0) * s;
        y = SY + Math.sin(PHI0) * s;
        ph = PHI0;
      } else {
        const f = Math.min(KP - 1, s / 0.02);
        const k = Math.floor(f);
        const t = f - k;
        z = PZ[k] + (PZ[k + 1] - PZ[k]) * t;
        y = PYa[k] + (PYa[k + 1] - PYa[k]) * t;
        ph = PPh[k] + (PPh[k + 1] - PPh[k]) * t;
      }
      const c = Math.cos(ph);
      const sn = Math.sin(ph);
      o[0] = 0;
      o[1] = y;
      o[2] = z;
      o[3] = 0;
      o[4] = -sn;
      o[5] = -c;
      o[6] = 0;
      o[7] = c;
      o[8] = -sn;
      o[9] = 1;
      o[10] = 0;
      o[11] = 0;
    }

    let fx = 0;
    let fy = 0;
    let fz = 0;
    function floatPos(a: number, time: number, wave: number) {
      const s = a / LB;
      const env = 1 - 0.5 * s;
      fx = wave * 0.9 * env * Math.sin(KW * a - OM * time);
      fy = YF0 + a;
      fz = ZF + wave * 0.3 * env * Math.sin(KW * 0.8 * a - OM * time + 1.3);
    }

    function floating(a: number, time: number, wave: number, psi: number, o: Float64Array) {
      const e = 0.004;
      floatPos(a + e, time, wave);
      const x1 = fx;
      const y1 = fy;
      const z1 = fz;
      floatPos(a - e, time, wave);
      const x0 = fx;
      const y0 = fy;
      const z0 = fz;
      floatPos(a, time, wave);
      let tx = x1 - x0;
      let ty = y1 - y0;
      let tz = z1 - z0;
      const l = Math.hypot(tx, ty, tz) || 1;
      tx /= l;
      ty /= l;
      tz /= l;
      const xl = Math.hypot(ty, tx) || 1;
      const Xx = ty / xl;
      const Xy = -tx / xl;
      const Xz = 0;
      const Nx = Xy * tz - Xz * ty;
      const Ny = Xz * tx - Xx * tz;
      const Nz = Xx * ty - Xy * tx;
      const cs = Math.cos(psi);
      const sn = Math.sin(psi);
      o[0] = fx;
      o[1] = fy;
      o[2] = fz;
      o[3] = tx;
      o[4] = ty;
      o[5] = tz;
      o[6] = Nx * cs + Xx * sn;
      o[7] = Ny * cs + Xy * sn;
      o[8] = Nz * cs + Xz * sn;
      o[9] = Xx * cs - Nx * sn;
      o[10] = Xy * cs - Ny * sn;
      o[11] = Xz * cs - Nz * sn;
    }

    function norm3(o: Float64Array, i: number) {
      const l = Math.hypot(o[i], o[i + 1], o[i + 2]) || 1;
      o[i] /= l;
      o[i + 1] /= l;
      o[i + 2] /= l;
    }

    const ZJ = new Float32Array(cols);
    for (let j = 0; j < cols; j++) {
      const h = Math.sin(j * 12.9898 + 1.3) * 43758.5453;
      ZJ[j] = (j % 2 ? 1 : 0.3) * (0.04 + 0.1 * (h - Math.floor(h)));
    }

    const RF = new Float32Array(rows * 12);
    function update(p: number, time: number) {
      const printP = cl((p - 0.08) / 0.42);
      const burst = printP > 0 && printP < 1 ? Math.sin(time * 22) * 0.012 + Math.sin(time * 9) * 0.01 : 0;
      const U = LB * sm(printP) + burst * (printP > 0 && printP < 1 ? 1 : 0);
      const tearP = cl((p - 0.5) / 0.04);
      const liftP = cl((p - 0.52) / 0.2);
      const flipP = cl((p - 0.74) / 0.16);
      const wave =
        0.04 +
        sm(liftP) * (1 - sm(cl((p - 0.7) / 0.1))) * 0.4 +
        (flipP > 0 && flipP < 1 ? 0.08 * Math.sin(Math.PI * flipP) : 0);
      const Ur = Math.min(U, LB) + STUB * sm(tearP);

      const pF = gF.attributes.position.array as Float32Array;
      const nF = gF.attributes.normal.array as Float32Array;
      const pB = gB.attributes.position.array as Float32Array;
      const nB = gB.attributes.normal.array as Float32Array;
      const pL = gL.attributes.position.array as Float32Array;
      const nL = gL.attributes.normal.array as Float32Array;
      const pR = gR.attributes.position.array as Float32Array;
      const nR = gR.attributes.normal.array as Float32Array;
      const shudder = liftP > 0 && liftP < 0.25 ? Math.sin(time * 70) * 0.012 * Math.sin(liftP * 4 * Math.PI) : 0;

      for (let r = 0; r < rows; r++) {
        const a = rowA(r);
        const bill = r <= IT;
        let cuAmp: number;
        let F: Float64Array = FD;
        if (bill) {
          const s = U - a;
          drape(s, FD);
          cuAmp = CURL * cl(s / 1.5);
          if (liftP > 0) {
            const sv = a / LB;
            const ea = sm(cl(liftP * 1.7 - (1 - sv) * 0.7));
            const psi = Math.PI * sm(cl(flipP * 1.5 - (1 - sv) * 0.5));
            floating(a, time, wave, psi, FF);
            if (ea > 0) {
              for (let q = 0; q < 12; q++) FB[q] = FD[q] + (FF[q] - FD[q]) * ea;
              norm3(FB, 3);
              norm3(FB, 6);
              norm3(FB, 9);
              F = FB;
              cuAmp += (CURLF - cuAmp) * ea;
              F[0] += shudder;
            }
          }
        } else {
          const s = Ur - a;
          drape(s, FD);
          cuAmp = CURL * cl(s / 1.5);
        }
        const o12 = r * 12;
        for (let q = 0; q < 12; q++) RF[o12 + q] = F[q];
        const Cx = F[0], Cy = F[1], Cz = F[2];
        const Tx = F[3], Ty = F[4], Tz = F[5];
        const Nx = F[6], Ny = F[7], Nz = F[8];
        const Xx = F[9], Xy = F[10], Xz = F[11];

        for (let j = 0; j < cols; j++) {
          const xj = (j / NX - 0.5) * W;
          const u = xj / (W / 2);
          const cu = cuAmp * u * u;
          const sj = bill ? Math.min(0, LB - ZJ[j] - a) : -ZJ[j] * Math.max(0, 1 - (a - LB) / DS);
          const bx = Cx + Tx * sj + Xx * xj;
          const by = Cy + Ty * sj + Xy * xj;
          const bz = Cz + Tz * sj + Xz * xj;
          const k = (r * cols + j) * 3;
          pF[k] = bx + Nx * (H + cu);
          pF[k + 1] = by + Ny * (H + cu);
          pF[k + 2] = bz + Nz * (H + cu);
          pB[k] = bx - Nx * (H - cu);
          pB[k + 1] = by - Ny * (H - cu);
          pB[k + 2] = bz - Nz * (H - cu);
          nF[k] = Nx;
          nF[k + 1] = Ny;
          nF[k + 2] = Nz;
          nB[k] = -Nx;
          nB[k + 1] = -Ny;
          nB[k + 2] = -Nz;
        }
        const k2 = r * 6;
        for (let side = 0; side < 2; side++) {
          const j = side ? NX : 0;
          const xj = side ? W / 2 : -W / 2;
          const sj = bill ? Math.min(0, LB - ZJ[j] - a) : -ZJ[j] * Math.max(0, 1 - (a - LB) / DS);
          const bx = Cx + Tx * sj + Xx * xj;
          const by = Cy + Ty * sj + Xy * xj;
          const bz = Cz + Tz * sj + Xz * xj;
          const E = side ? pR : pL;
          const En = side ? nR : nL;
          const sg = side ? 1 : -1;
          E[k2] = bx + Nx * (H + cuAmp);
          E[k2 + 1] = by + Ny * (H + cuAmp);
          E[k2 + 2] = bz + Nz * (H + cuAmp);
          E[k2 + 3] = bx - Nx * (H - cuAmp);
          E[k2 + 4] = by - Ny * (H - cuAmp);
          E[k2 + 5] = bz - Nz * (H - cuAmp);
          for (let q = 0; q < 2; q++) {
            En[k2 + q * 3] = sg * Xx;
            En[k2 + q * 3 + 1] = sg * Xy;
            En[k2 + q * 3 + 2] = sg * Xz;
          }
        }
      }
      gF.attributes.position.needsUpdate = true;
      gF.attributes.normal.needsUpdate = true;
      gB.attributes.position.needsUpdate = true;
      gB.attributes.normal.needsUpdate = true;
      gL.attributes.position.needsUpdate = true;
      gL.attributes.normal.needsUpdate = true;
      gR.attributes.position.needsUpdate = true;
      gR.attributes.normal.needsUpdate = true;
      return { printP, tearP, liftP, flipP, printing: printP > 0 && printP < 1 };
    }

    const sP0 = new THREE.Vector3();
    const sP2 = new THREE.Vector3();
    const sP1 = new THREE.Vector3();
    function animateExtras(p: number, time: number, st: ReturnType<typeof update>) {
      const bo = sm(cl((p - 0.655) / 0.03)) * (1 - sm(cl((p - 0.735) / 0.012)));
      beam.visible = bo > 0.01;
      if (beam.visible) {
        const ir = Math.min(IT, Math.round((LB * cl((p - 0.665) / 0.07)) / DS));
        const o = ir * 12;
        bvx.set(RF[o + 9], RF[o + 10], RF[o + 11]);
        bvy.set(RF[o + 3], RF[o + 4], RF[o + 5]);
        bvz.set(RF[o + 6], RF[o + 7], RF[o + 8]);
        bm.makeBasis(bvx, bvy, bvz);
        beam.quaternion.setFromRotationMatrix(bm);
        beam.position.set(RF[o] + RF[o + 6] * (H + 0.02), RF[o + 1] + RF[o + 7] * (H + 0.02), RF[o + 2] + RF[o + 8] * (H + 0.02));
        beamMat.opacity = bo * 0.95;
      }

      if (st.tearP > 0.02 && shockT < 0) shockT = time;
      else if (st.tearP <= 0.02) shockT = -1;
      if (shockT >= 0) {
        const u = cl((time - shockT) / 1.6);
        shock.visible = u < 1;
        shock.scale.setScalar(1 + u * 8);
        shockMat.opacity = (1 - u) * (1 - u) * 0.9;
      } else {
        shock.visible = false;
      }

      const so = sm(cl((p - 0.58) / 0.04)) * (1 - sm(cl((p - 0.74) / 0.04)));
      streamMat.opacity = so;
      stream.visible = so > 0.01;
      if (stream.visible) {
        sP0.set(0, SY + 0.3, SZ + 0.2);
        sP2.set(phone.position.x, phone.position.y + 0.2, phone.position.z);
        sP1.copy(sP0).add(sP2).multiplyScalar(0.5);
        sP1.y += 3.4;
        sP1.z += 1;
        for (let i = 0; i < STN; i++) {
          const t = (stPh[i] + time * 0.28) % 1;
          const u = 1 - t;
          const k = i * 3;
          const j = Math.sin(time * 3 + i * 7) * 0.07;
          stP[k] = u * u * sP0.x + 2 * u * t * sP1.x + t * t * sP2.x + j;
          stP[k + 1] = u * u * sP0.y + 2 * u * t * sP1.y + t * t * sP2.y + j;
          stP[k + 2] = u * u * sP0.z + 2 * u * t * sP1.z + t * t * sP2.z + j;
        }
        stGeo.attributes.position.needsUpdate = true;
      }

      bokeh.forEach(s => {
        const d = s.userData as { s: number; ph: number; y0: number };
        s.position.y = d.y0 + Math.sin(time * d.s + d.ph) * 0.6;
      });
    }

    function animateProps(p: number, time: number, dt: number, st: ReturnType<typeof update>) {
      if (st.tearP > 0.02 && !scrapOn) {
        scrapOn = true;
        scraps.visible = true;
        for (let i = 0; i < SN; i++) {
          const k = i * 3;
          scP[k] = rr(-1.3, 1.3);
          scP[k + 1] = SY + 0.04;
          scP[k + 2] = 0.8;
          scV[k] = rr(-0.9, 0.9);
          scV[k + 1] = rr(1, 2.6);
          scV[k + 2] = rr(0.4, 1.6);
        }
      } else if (st.tearP <= 0.02 && scrapOn) {
        scrapOn = false;
        scraps.visible = false;
      }
      if (scrapOn) {
        for (let i = 0; i < SN; i++) {
          const k = i * 3;
          if (scP[k + 1] > 0.012 || scV[k + 1] > 0) {
            scV[k + 1] -= 5 * dt;
            scP[k] += scV[k] * dt;
            scP[k + 1] += scV[k + 1] * dt;
            scP[k + 2] += scV[k + 2] * dt;
            if (scP[k + 1] <= 0.012) {
              scP[k + 1] = 0.012;
              scV[k] = 0;
              scV[k + 1] = 0;
              scV[k + 2] = 0;
            }
          }
        }
        scGeo.attributes.position.needsUpdate = true;
      }

      const sc = p > 0.03 && p < 0.078;
      const lo = sc ? 0.55 + 0.45 * Math.sin(time * 38) : 0;
      (laser.material as THREE.MeshBasicMaterial).opacity = lo * 0.9;
      (laserDot.material as THREE.SpriteMaterial).opacity = lo;
      scanLight.intensity = lo * 0.9;
      (sWin.material as THREE.MeshBasicMaterial).color.setRGB(2.2, 0.3 + 0.5 * lo, 0.3);

      const up = sm(cl((p - 0.56) / 0.14));
      const gone = sm(cl((p - 0.8) / 0.08));
      phone.position.set(3.15 - 1.35 * up, 0.06 + 2.15 * up + Math.sin(time * 1.4) * 0.05 * up, 2.5 + 0.9 * up);
      phone.rotation.set(-Math.PI / 2 + (Math.PI / 2 - 0.14) * up, -0.35 + 0.09 * up, 0);
      phone.scale.setScalar(Math.max(0.001, 1 - gone * 0.95));
      pScreenMat.color.setScalar(0.08 + 1.7 * sm(cl((p - 0.54) / 0.08)));
      phoneLight.position.set(phone.position.x, phone.position.y, phone.position.z + 0.7);
      phoneLight.intensity = 1.2 * up * (1 - gone);

      (lightBar.material as THREE.MeshBasicMaterial).opacity = st.printing
        ? 0.5 + 0.4 * Math.sin(time * 8)
        : 0.22 + 0.08 * Math.sin(time * 2);

      for (let i = 0; i < DN; i++) {
        const k = i * 3;
        dp[k + 1] += dt * (0.08 + (0.05 * ((i * 37) % 10)) / 10);
        dp[k] += Math.sin(time * 0.3 + i) * dt * 0.06;
        if (dp[k + 1] > 8) dp[k + 1] = 0;
      }
      dgeo.attributes.position.needsUpdate = true;
    }

    // Camera path
    const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const KT = [0, 0.05, 0.1, 0.28, 0.5, 0.56, 0.72, 0.88, 1];
    const KPOS = [
      V3(4.6, 3.3, 7.4),
      V3(0.8, 2.9, 9.4),
      V3(-3.9, 2.7, 6.0),
      V3(3.2, 5.0, 9.8),
      V3(0, 6.0, 12.4),
      V3(-2.5, 3.0, 6.9),
      V3(0, 4.7, 13.5),
      V3(0.3, 4.3, 12.2),
      V3(0.3, 4.3, 12.2)
    ];
    const KTGT = [
      V3(0, 1.15, 0.3),
      V3(-1.2, 0.8, 2.7),
      V3(0, 1.55, 0.5),
      V3(0, 0.9, 1.8),
      V3(0, 1.0, 2.0),
      V3(0, 1.95, 0.9),
      V3(0, 3.9, 1.6),
      V3(0, 3.95, 1.6),
      V3(0, 3.95, 1.6)
    ];
    const cP = new THREE.CatmullRomCurve3(KPOS, false, 'catmullrom', 0.5);
    const cT = new THREE.CatmullRomCurve3(KTGT, false, 'catmullrom', 0.5);
    const pos = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    function camAt(q: number) {
      let i = 0;
      while (i < KT.length - 2 && q > KT[i + 1]) i++;
      const u = (i + cl((q - KT[i]) / (KT[i + 1] - KT[i]))) / (KT.length - 1);
      cP.getPoint(u, pos);
      cT.getPoint(u, tgt);
    }

    let fit = 1;
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const a = w / Math.max(1, h);
      renderer.setSize(w, h, false);
      camera.aspect = a;
      fit = a < 1 ? 1 + (1 - a) * 0.95 : 1;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);
    resize();

    let target = 0;
    let prog = 0;
    let mx = 0;
    let my = 0;
    let manual: number | null = null;
    let introT = 2.8;

    const readScroll = () => {
      if (manual !== null) {
        target = cl(manual);
        return;
      }
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target = cl(window.scrollY / maxScroll);
    };
    window.addEventListener('scroll', readScroll, { passive: true });
    readScroll();

    const onPointerMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    window.InvoScene = {
      setProgress(v: number) {
        manual = v;
        target = cl(v);
      },
      useScroll() {
        manual = null;
        readScroll();
      },
      get progress() {
        return prog;
      }
    };

    const applyTheme = (nextTheme: 'dark' | 'light') => {
      if (nextTheme === 'light') {
        renderer.setClearColor(0xf2f6f3, 1);
        scene.fog = new THREE.Fog(0xf2f6f3, 18, 42);
        tableMat.map = lightTableTex;
        tableMat.roughness = 0.88;
        tableMat.metalness = 0.04;
        tableMat.needsUpdate = true;
        hemiLight.color.setHex(0xffffff);
        hemiLight.groundColor.setHex(0xdce6df);
        hemiLight.intensity = 1.25;
        keyL.intensity = 1.85;
        renderer.toneMappingExposure = 1.12;
      } else {
        renderer.setClearColor(0x05060a, 1);
        scene.fog = new THREE.Fog(0x05060a, 15, 40);
        tableMat.map = darkTableTex;
        tableMat.roughness = 0.72;
        tableMat.metalness = 0.15;
        tableMat.needsUpdate = true;
        hemiLight.color.setHex(0xd4e2f4);
        hemiLight.groundColor.setHex(0x28241e);
        hemiLight.intensity = 0.78;
        keyL.intensity = 2.8;
        renderer.toneMappingExposure = 1.65;
      }
    };
    applyThemeRef.current = applyTheme;
    applyTheme(themeRef.current);

    const clock = new THREE.Clock();
    let rafId = 0;
    let lastEmit = -1;

    const frame = () => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      prog += (target - prog) * Math.min(1, dt * 4.5);
      const Q = prog;
      const st = update(Q, time);

      if (Math.abs(Q - lastEmit) > 0.005) {
        lastEmit = Q;
        window.dispatchEvent(new CustomEvent('invoscene:progress', { detail: { progress: Q } }));
      }

      (ledG.material as THREE.SpriteMaterial).opacity = 0.85 + 0.15 * Math.sin(time * 2);
      (ledA.material as THREE.SpriteMaterial).opacity = st.printing ? 0.5 + 0.5 * Math.sin(time * 14) : 0.12;
      (slotGlow.material as THREE.MeshBasicMaterial).opacity = st.printing
        ? 0.55 + 0.35 * Math.sin(time * 18)
        : st.tearP > 0 && st.tearP < 1
          ? 0.9
          : 0.1;
      slotLight.intensity = st.printing
        ? 0.9 + 0.3 * Math.sin(time * 20)
        : st.tearP > 0 && st.tearP < 1
          ? 3
          : 0.15;
      printer.position.y =
        PY0 +
        (st.printing ? Math.sin(time * 60) * 0.003 : 0) +
        (st.tearP > 0 && st.tearP < 1 ? Math.sin(time * 90) * 0.01 : 0);

      animateProps(Q, time, dt, st);
      animateExtras(Q, time, st);

      const mg = sm(cl((Q - 0.74) / 0.2));
      rimL.color.copy(cRimA).lerp(cRimB, mg);
      keyL.color.copy(cKeyA).lerp(cKeyB, mg);

      camAt(Q);
      introT = Math.min(2.8, introT + dt);
      const ip = sm(cl(introT / 2.8));
      pos.sub(tgt).multiplyScalar(fit * (1 + 0.85 * (1 - ip))).add(tgt);
      pos.y += 1.4 * (1 - ip);
      pos.x += mx * 0.6;
      pos.y += my * 0.3;
      camera.position.copy(pos);
      camera.lookAt(tgt);
      camera.updateMatrixWorld();

      if (glowRef.current) {
        glowRef.current.style.opacity = (sm(st.flipP) * 0.95).toFixed(3);
      }

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('pointermove', onPointerMove);
      delete window.InvoScene;
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-invo-scene=""
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background: '#05060a'
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          display: 'block',
          width: '100%',
          height: '100%'
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: theme === 'light' ? 0 : 1,
          transition: 'opacity 0.4s ease',
          background: 'radial-gradient(110% 95% at 50% 48%, transparent 55%, rgba(0, 0, 0, 0.7))'
        }}
      />
      <div
        ref={glowRef}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(34% 40% at 50% 46%, rgba(52, 211, 153, 0.22), rgba(34, 197, 94, 0.05) 50%, transparent 72%)',
          opacity: 0,
          mixBlendMode: 'screen'
        }}
      />
      {/* Soft left-column readability scrim */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          transition: 'background 0.4s ease',
          background:
            theme === 'light'
              ? 'linear-gradient(90deg, rgba(246, 248, 246, 0.9) 0%, rgba(246, 248, 246, 0.72) 38%, rgba(246, 248, 246, 0.14) 62%, transparent 100%)'
              : 'linear-gradient(90deg, rgba(5, 6, 10, 0.45) 0%, rgba(5, 6, 10, 0.12) 42%, transparent 72%)'
        }}
      />
    </div>
  );
};
