'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const STAGES = [
  { id: 0, label: '01. Assemble Printer' },
  { id: 1, label: '02. Print Receipt' },
  { id: 2, label: '03. Tear & Separate' },
  { id: 3, label: '04. Morph to InvoDesk' }
];

export const ParticlePrinterSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const [activeStage, setActiveStage] = useState<number>(1);
  const manualStageRef = useRef<number | null>(null);
  const stageRef = useRef<number>(1);

  const selectStage = (s: number) => {
    manualStageRef.current = s;
    stageRef.current = s;
    setActiveStage(s);
  };

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const glow = glowRef.current;
    if (!section || !canvas || !glow) return;

    const mobile = Math.min(window.innerWidth, window.innerHeight) < 600;
    const N = mobile ? 20000 : 48000;
    const R = Math.random;
    const TAU = Math.PI * 2;
    const rr = (a: number, b: number) => a + (b - a) * R();

    const BASE = [-2.1, 2.1, -3.1, -2, -1.35, 1.35];
    const UP = [-1.95, 1.95, -2, -1.5, -1.2, 1.2];
    const SLOTY = -1.5;
    const RW = 2.7;
    const CW = 360;
    const CH = 804;
    const SC = 1.2;
    const RL = (RW * CH) / CW;

    // 1. Receipt artwork (300x650 design space scaled x1.2)
    const rC = document.createElement('canvas');
    rC.width = CW;
    rC.height = CH;
    const X = rC.getContext('2d')!;
    X.setTransform(SC, 0, 0, SC, 0, 0);
    X.fillStyle = '#fff';
    X.textBaseline = 'middle';
    const MONO = 'ui-monospace,Menlo,Consolas,"Courier New",monospace';
    const SANS = 'Inter,"Helvetica Neue",Helvetica,Arial,sans-serif';

    const T = (
      t: string,
      x: number,
      y: number,
      sz: number,
      al: CanvasTextAlign,
      ls?: string,
      fam?: string,
      wt?: number
    ) => {
      X.font = `${wt || 700} ${sz}px ${fam || MONO}`;
      X.textAlign = al;
      try {
        (X as any).letterSpacing = ls || '0px';
      } catch {}
      X.fillText(t, x, y);
    };
    const DS = (y: number) => {
      for (let x = 14; x < 286; x += 7) X.fillRect(x, y, 4, 1.6);
    };
    const pill = (x: number, y: number, w: number, h: number, r: number) => {
      X.beginPath();
      X.moveTo(x + r, y);
      X.arcTo(x + w, y, x + w, y + h, r);
      X.arcTo(x + w, y + h, x, y + h, r);
      X.arcTo(x, y + h, x, y, r);
      X.arcTo(x, y, x + w, y, r);
      X.closePath();
      X.fill();
    };
    const box = (x: number, y: number, w: number, h: number, t: number) => {
      X.fillRect(x, y, w, t);
      X.fillRect(x, y + h - t, w, t);
      X.fillRect(x, y, t, h);
      X.fillRect(x + w - t, y, t, h);
    };

    // Brand mark + wordmark on thermal slip
    (function () {
      X.font = `800 28px ${SANS}`;
      try {
        (X as any).letterSpacing = '-1px';
      } catch {}
      const tw = X.measureText('InvoDesk').width;
      const iw = 26;
      const gap = 9;
      const x0 = Math.round((300 - (iw + gap + tw)) / 2);
      const y0 = 14;
      X.lineWidth = 2.6;
      X.lineJoin = 'round';
      X.strokeStyle = '#fff';
      X.beginPath();
      X.moveTo(x0 + 5, y0);
      X.lineTo(x0 + 15, y0);
      X.lineTo(x0 + 24, y0 + 9);
      X.lineTo(x0 + 24, y0 + 27);
      X.arcTo(x0 + 24, y0 + 32, x0 + 19, y0 + 32, 4);
      X.lineTo(x0 + 5, y0 + 32);
      X.arcTo(x0, y0 + 32, x0, y0 + 27, 4);
      X.lineTo(x0, y0 + 5);
      X.arcTo(x0, y0, x0 + 5, y0, 4);
      X.closePath();
      X.stroke();
      X.fillRect(x0 + 5, y0 + 10, 8, 2.4);
      X.fillRect(x0 + 5, y0 + 16, 12, 2.4);
      X.fillRect(x0 + 5, y0 + 22, 8, 2.4);
      X.fillRect(x0 + 14, y0 + 22, 3.4, 6);
      X.fillRect(x0 + 18.4, y0 + 18, 3.4, 10);
      X.font = `800 28px ${SANS}`;
      X.textAlign = 'left';
      X.fillText('InvoDesk', x0 + iw + gap, y0 + 17);
    })();

    T('GST BILLING & BUSINESS OPERATIONS', 150, 60, 8, 'center', '1.1px');
    T('MAIN BAZAAR ROAD, KOZHIKODE, KERALA', 150, 74, 8, 'center', '.6px', MONO, 500);
    T('GSTIN 32AAAAA0000A1Z5', 150, 87, 8.6, 'center', '.8px');
    pill(88, 98, 124, 21, 10.5);
    X.globalCompositeOperation = 'destination-out';
    T('TAX INVOICE', 150, 108.8, 11, 'center', '3px');
    X.globalCompositeOperation = 'source-over';
    DS(131);
    [
      ['BILL NO', 'INV-0042', 'DATE', '04 DEC 2026'],
      ['TIME', '10:42 AM', 'CASHIER', '02'],
      ['CUSTOMER', 'WALK-IN', 'PAYMENT', 'UPI']
    ].forEach((r, k) => {
      const y = 147 + k * 17;
      T(r[0], 16, y, 8, 'left', '.8px', MONO, 600);
      T(r[1], 72, y, 10.6, 'left');
      T(r[2], 156, y, 8, 'left', '.8px', MONO, 600);
      T(r[3], 284, y, 10.6, 'right');
    });
    DS(192);
    T('ITEM', 16, 206, 8, 'left', '1.6px');
    T('QTY', 152, 206, 8, 'right', '1.6px');
    T('RATE', 222, 206, 8, 'right', '1.6px');
    T('AMOUNT', 284, 206, 8, 'right', '1.6px');
    X.fillRect(14, 215, 272, 1.8);
    [
      ['USB-C Cable 1m', '2', '349.00', '698.00'],
      ['Wireless Mouse', '1', '799.00', '799.00'],
      ['Power Bank 10K', '1', '1,499.00', '1,499.00'],
      ['BT Speaker Mini', '1', '1,999.00', '1,999.00'],
      ['Phone Case', '3', '399.00', '1,197.00'],
      ['LED Desk Lamp', '1', '1,299.00', '1,299.00']
    ].forEach((r, k) => {
      const y = 231 + k * 21;
      T(r[0], 16, y, 10.4, 'left');
      T(r[1], 152, y, 10.4, 'right');
      T(r[2], 222, y, 10.4, 'right');
      T(r[3], 284, y, 10.4, 'right');
    });
    DS(354);
    T('ITEMS 6', 16, 369, 8.4, 'left', '1.2px', MONO, 600);
    T('TOTAL QTY 9', 284, 369, 8.4, 'right', '1.2px', MONO, 600);
    T('SUBTOTAL', 16, 390, 11, 'left');
    T('7,491.00', 284, 390, 11, 'right');
    T('CGST 9%', 16, 407, 11, 'left');
    T('674.19', 284, 407, 11, 'right');
    T('SGST 9%', 16, 424, 11, 'left');
    T('674.19', 284, 424, 11, 'right');
    X.fillRect(14, 436, 272, 1.8);
    box(14, 444, 272, 36, 2.2);
    T('TOTAL', 24, 462, 17, 'left', '3px');
    T('8,839.38', 276, 462, 21, 'right');
    DS(494);
    T('PAID · UPI', 16, 509, 11, 'left');
    T('REF 88210473', 284, 509, 9, 'right');
    DS(523);
    for (let x = 18, k = 0; x < 205; k++) {
      const w = 1 + ((k * 7 + 3) % 3);
      if (k % 2 === 0) X.fillRect(x, 538, w, 46);
      x += w + 1 + (k % 3 === 0 ? 1 : 0);
    }
    T('4 902 100 428 715', 111, 596, 9, 'center', '2px');
    (function (ox: number, oy: number, c: number) {
      const fin = (a: number, b: number) => {
        X.fillRect(ox + a * c, oy + b * c, 7 * c, 7 * c);
        X.clearRect(ox + (a + 1) * c, oy + (b + 1) * c, 5 * c, 5 * c);
        X.fillRect(ox + (a + 2) * c, oy + (b + 2) * c, 3 * c, 3 * c);
      };
      fin(0, 0);
      fin(14, 0);
      fin(0, 14);
      for (let a = 0; a < 21; a++)
        for (let b = 0; b < 21; b++) {
          if ((a < 8 && b < 8) || (a > 12 && b < 8) || (a < 8 && b > 12)) continue;
          if ((a * 7 + b * 13 + a * b) % 5 < 2) X.fillRect(ox + a * c, oy + b * c, c, c);
        }
    })(226, 534, 3);
    T('SCAN TO PAY', 257, 604, 6.8, 'center', '1px');
    DS(616);
    T('THANK YOU · VISIT AGAIN', 150, 632, 12, 'center', '2.4px');
    T('POWERED BY INVODESK', 150, 650, 7.2, 'center', '1.6px');

    const rD = X.getImageData(0, 0, CW, CH).data;
    const rpx: Array<[number, number]> = [];
    for (let y = 0; y < CH; y++)
      for (let x = 0; x < CW; x++) if (rD[(y * CW + x) * 4 + 3] > 128) rpx.push([x, y]);

    function boxPt(b: number[]) {
      const dx = b[1] - b[0],
        dy = b[3] - b[2],
        dz = b[5] - b[4];
      const a = [dy * dz, dy * dz, dx * dz, dx * dz, dx * dy, dx * dy];
      const s = a.reduce((p, c) => p + c, 0);
      let r = R() * s,
        f = 0;
      while (f < 5 && r > a[f]) {
        r -= a[f];
        f++;
      }
      const p = [rr(b[0], b[1]), rr(b[2], b[3]), rr(b[4], b[5])];
      if (f === 0) p[0] = b[0];
      else if (f === 1) p[0] = b[1];
      else if (f === 2) p[1] = b[2];
      else if (f === 3) p[1] = b[3];
      else if (f === 4) p[2] = b[4];
      else p[2] = b[5];
      return { p, f };
    }
    function edgePt(b: number[]) {
      const ax = Math.floor(R() * 3),
        p = [0, 0, 0];
      for (let k = 0; k < 3; k++) p[k] = k === ax ? rr(b[k * 2], b[k * 2 + 1]) : R() < 0.5 ? b[k * 2] : b[k * 2 + 1];
      return p;
    }

    const FS = [0.78, 0.78, 0.5, 1, 0.6, 0.92];
    const RC0 = 0.41;
    const ET = N * (1 - RC0) * 0.58;
    const EP = Math.max(1, Math.floor(N * (1 - RC0) * 0.35));
    const PSP = Math.sqrt(((RW - 0.05) * (RL - 0.1)) / EP);
    const PCOLS = Math.max(1, Math.round((RW - 0.05) / PSP));
    const PROWS = Math.max(1, Math.ceil(EP / PCOLS));
    const PDU = (RW - 0.05) / PCOLS;
    const PDV = (RL - 0.1) / PROWS;
    const PSZ = 1.5 * Math.max(PDU, PDV);

    function detail() {
      const m = R();
      if (m < 0.2) {
        const row = Math.floor(R() * 3),
          s = Math.floor(R() * 14);
        return { p: [-1.4 + s * 0.2 + rr(0, 0.12), -2.35 - row * 0.2, 1.39], c: [0.2, 0.21, 0.22], s: 0.014 };
      }
      if (m < 0.34) {
        let x: number, y: number;
        if (R() < 0.5) {
          x = rr(-1, 0.4);
          y = R() < 0.5 ? -1.9 : -1.6;
        } else {
          x = R() < 0.5 ? -1 : 0.4;
          y = rr(-1.9, -1.6);
        }
        return { p: [x, y, 1.24], c: [0.5, 0.52, 0.53], s: 0.013 };
      }
      if (m < 0.46) {
        return {
          p: [-0.9 + Math.floor(R() * 7) * 0.18 + rr(0, 0.1), -1.75 + (R() < 0.5 ? 0.06 : -0.06), 1.24],
          c: [0.42, 0.44, 0.45],
          s: 0.013
        };
      }
      if (m < 0.58) {
        const a = R() * TAU,
          r = 0.06 * Math.sqrt(R()),
          g = R() < 0.5;
        return {
          p: [(g ? 1.35 : 1.6) + Math.cos(a) * r, -1.75 + Math.sin(a) * r, 1.24],
          c: g ? [0.1, 0.85, 0.35] : [0.9, 0.16, 0.12],
          s: 0.02
        };
      }
      if (m < 0.7) {
        const a = R() * TAU,
          ring = R() < 0.75,
          r = ring ? 0.13 : 0.04 * Math.sqrt(R());
        return { p: [-1.5 + Math.cos(a) * r, -1.75 + Math.sin(a) * r, 1.24], c: [0.12, 0.12, 0.13], s: 0.016 };
      }
      if (m < 0.82) {
        return { p: [rr(-1.6, 1.6), -1.5, [-0.6, -0.75, -0.9][Math.floor(R() * 3)]], c: [0.42, 0.44, 0.45], s: 0.014 };
      }
      if (m < 0.92) {
        const a = R() * TAU,
          cx = R() < 0.5 ? -1.75 : 1.75,
          cz = R() < 0.5 ? -1.05 : 1.05;
        return {
          p: [cx + Math.cos(a) * 0.18, rr(-3.2, -3.1), cz + Math.sin(a) * 0.18],
          c: [0.07, 0.07, 0.07],
          s: 0.03
        };
      }
      return { p: [R() < 0.5 ? -2.1 : 2.1, -2.55, rr(-1.2, 1.2)], c: [0.5, 0.5, 0.5], s: 0.014 };
    }

    let tc = 0,
      pc = 0;
    function gen(): { p: number[]; c: number[]; s: number; v?: number } {
      const k = R();
      if (k < 0.2) {
        const isB = R() < 0.62,
          b = isB ? BASE : UP,
          o = boxPt(b),
          p = o.p;
        if (!isB && o.f === 3 && Math.abs(p[0]) < 1.45 && Math.abs(p[2] - 0.1) < 0.17) p[2] = -0.85;
        const g = FS[o.f] * (isB ? 0.9 : 0.8) * (0.93 + 0.14 * R());
        return { p, c: [g, g, g * 0.99], s: 0.034 };
      }
      if (k < 0.29) {
        const up = R() < 0.5;
        return { p: edgePt(up ? UP : BASE), c: up ? [0.38, 0.39, 0.4] : [0.46, 0.47, 0.47], s: 0.016 };
      }
      if (k < 0.31) return { p: [rr(-1.45, 1.45), SLOTY + 0.004, 0.1 + (R() < 0.5 ? 0.17 : -0.17)], c: [0.05, 0.05, 0.05], s: 0.018 };
      if (k < 0.39) return detail();
      if (k < 0.41) {
        const a = R() * TAU,
          r = 3.9 * Math.sqrt(R()),
          f = 1 - r / 3.9;
        return { p: [Math.cos(a) * r, -3.22, Math.sin(a) * r * 0.85], c: [0.02 + 0.05 * f, 0.05 + 0.22 * f, 0.03 + 0.13 * f], s: 0.05 };
      }
      const m = R();
      let u: number, v: number, c: number[], s: number;
      const z = 0.1;
      let zPos = z;
      if (m < 0.58) {
        const q = rpx[Math.floor(((tc++ + R()) * rpx.length) / ET) % rpx.length];
        u = ((q[0] + R()) / CW - 0.5) * RW;
        v = ((q[1] + R()) / CH) * RL;
        const g = 0.04 + 0.05 * R();
        c = [g, g, g + 0.005];
        s = 0.0125;
        zPos = 0.13;
      } else if (m < 0.93) {
        const n = pc++ % (PCOLS * PROWS),
          cx_ = n % PCOLS,
          cy_ = Math.floor(n / PCOLS);
        u = -RW / 2 + 0.025 + (cx_ + R()) * PDU;
        v = 0.05 + (cy_ + R()) * PDV;
        const ed = (2 * Math.abs(u)) / RW,
          sh2 = 1 - 0.09 * ed * ed;
        c = [0.965 * sh2, 0.96 * sh2, 0.935 * sh2];
        s = PSZ;
      } else {
        u = (R() < 0.5 ? -1 : 1) * (RW / 2 - 0.012);
        v = rr(0.05, RL - 0.1);
        c = [0.86, 0.85, 0.82];
        s = 0.02;
      }
      v = Math.min(v, RL - 0.06 * Math.abs(Math.sin(u * 18)));
      return { p: [u, SLOTY + RL - v, zPos], c, s, v };
    }

    const P = new Float32Array(N * 3),
      C = new Float32Array(N * 3),
      V = new Float32Array(N).fill(-1),
      SZ0 = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const o = gen();
      P.set(o.p, i * 3);
      C.set(o.c, i * 3);
      SZ0[i] = o.s;
      if (o.v !== undefined) V[i] = o.v;
    }

    // 2. InvoDesk Logo Morph Target
    const LP = new Float32Array(P),
      LC = new Float32Array(C);
    (function () {
      const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><g transform="translate(237, 50) scale(0.54)"><defs><linearGradient id="swooshStd" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#166B50" /><stop offset="35%" stop-color="#199E6E" /><stop offset="100%" stop-color="#22C55E" /></linearGradient></defs><path d="M 330 160 C 270 160, 220 210, 220 270 L 220 730 C 220 790, 270 840, 330 840 L 640 840 C 700 840, 750 790, 750 730 L 750 360 L 550 160 Z" fill="#FFFFFF" stroke="#166B50" stroke-width="56" stroke-linejoin="round" /><path d="M 550 160 L 750 360 L 590 360 C 568 360, 550 342, 550 320 Z" fill="#22C55E" /><rect x="310" y="300" width="160" height="32" rx="16" fill="#172B25" /><rect x="310" y="380" width="240" height="32" rx="16" fill="#172B25" /><rect x="310" y="460" width="200" height="32" rx="16" fill="#172B25" /><rect x="470" y="650" width="56" height="130" rx="14" fill="#166B50" /><rect x="546" y="570" width="56" height="210" rx="14" fill="#166B50" /><rect x="622" y="490" width="56" height="290" rx="14" fill="#166B50" /><path d="M 140 700 C 100 850, 260 950, 460 910 C 660 870, 820 700, 840 510 C 844 470, 800 470, 790 510 C 750 680, 580 820, 390 830 C 260 836, 170 770, 190 690 C 196 660, 150 660, 140 700 Z" fill="url(#swooshStd)" /></g></svg>`;
      const SZ = 512,
        U = 6.8 / SZ,
        fam = 'Inter,-apple-system,"Segoe UI",Roboto,sans-serif';
      const img = new Image();
      const mkc = () => {
        const c = document.createElement('canvas');
        c.width = c.height = SZ;
        return c;
      };
      const lift = (v: number) => Math.min(1, Math.pow(v, 0.85) * 1.08);
      const grab = (cv: HTMLCanvasElement) => {
        const d = cv.getContext('2d')!.getImageData(0, 0, SZ, SZ).data,
          L: number[][] = [];
        for (let y = 0; y < SZ; y++)
          for (let x = 0; x < SZ; x++) {
            const k = (y * SZ + x) * 4;
            if (d[k + 3] >= 110) L.push([x, y, lift(d[k] / 255), lift(d[k + 1] / 255), lift(d[k + 2] / 255)]);
          }
        return L;
      };
      img.onload = () => {
        const cm = mkc();
        cm.getContext('2d')!.drawImage(img, 0, 0, SZ, SZ);
        const ct = mkc(),
          t = ct.getContext('2d')!;
        t.scale(0.5, 0.5);
        t.font = '800 155px ' + fam;
        const w1 = t.measureText('Invo').width,
          w2 = t.measureText('Desk').width,
          x0 = 512 - (w1 + w2) / 2;
        t.textAlign = 'left';
        t.fillStyle = '#EAF6EF';
        t.fillText('Invo', x0, 730);
        t.fillStyle = '#39F500';
        t.fillText('Desk', x0 + w1, 730);
        const cs = mkc(),
          u = cs.getContext('2d')!;
        u.scale(0.5, 0.5);
        u.font = '700 23px ' + fam;
        u.textAlign = 'center';
        u.fillStyle = '#EAF6EF';
        u.fillText('GST BILLING & BUSINESS OPERATIONS', 512, 805);
        const Lm = grab(cm),
          Lt = grab(ct),
          Ls = grab(cs);
        if (!Lm.length || !Lt.length || !Ls.length) return;
        const nM = Math.floor(N * 0.56),
          nT = Math.floor(N * 0.28),
          nS = N - nM - nT;
        for (let i = 0; i < N; i++) {
          const q =
            i < nM
              ? Lm[Math.floor(((i + R()) * Lm.length) / nM) % Lm.length]
              : i < nM + nT
              ? Lt[Math.floor(((i - nM + R()) * Lt.length) / nT) % Lt.length]
              : Ls[Math.floor(((i - nM - nT + R()) * Ls.length) / nS) % Ls.length];
          const j = i * 3;
          LP[j] = (q[0] + R() - SZ / 2) * U;
          LP[j + 1] = (SZ / 2 - q[1] - R()) * U - 0.3;
          LP[j + 2] = rr(-0.02, 0.02);
          LC[j] = q[2];
          LC[j + 1] = q[3];
          LC[j + 2] = q[4];
        }
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(MARK);
    })();

    // 3. Scoped Three.js Scene
    const LSZ = 0.0153,
      PYOFF = 2.1,
      PL = 2.5,
      BR = 2.5;
    let sf = 1;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x030b07, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);

    const cur = new Float32Array(N * 3),
      curC = new Float32Array(N * 3),
      curS = new Float32Array(N),
      S = new Float32Array(N * 3),
      sw = new Float32Array(N * 3),
      delay = new Float32Array(N),
      vel = new Float32Array(N * 3),
      off = new Float32Array(N * 3);

    for (let i = 0; i < N; i++) {
      const a = R() * TAU,
        b = Math.acos(rr(-1, 1)),
        r = rr(4, 9),
        j = i * 3;
      S[j] = Math.sin(b) * Math.cos(a) * r;
      S[j + 1] = Math.cos(b) * r;
      S[j + 2] = Math.sin(b) * Math.sin(a) * r;
      const a2 = R() * TAU,
        b2 = Math.acos(rr(-1, 1)),
        m = rr(0.5, 2);
      sw[j] = Math.sin(b2) * Math.cos(a2) * m;
      sw[j + 1] = Math.sin(b2) * Math.sin(a2) * m;
      sw[j + 2] = Math.cos(b2) * m;
      delay[i] = R() * 0.45;
    }
    cur.set(S);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(cur, 3));
    geo.setAttribute('aCol', new THREE.BufferAttribute(curC, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(curS, 1));

    const uScale = { value: 900 },
      uHard = { value: 1 };
    const mat = new THREE.ShaderMaterial({
      uniforms: { uScale, uHard },
      vertexShader:
        'attribute vec3 aCol;attribute float aSize;uniform float uScale;varying vec3 vC;void main(){if(aSize<0.0001){gl_Position=vec4(2.0,2.0,2.0,1.0);gl_PointSize=0.0;vC=aCol;return;}vC=aCol;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=max(aSize*uScale/-mv.z,1.0);gl_Position=projectionMatrix*mv;}',
      fragmentShader:
        'precision mediump float;uniform float uHard;varying vec3 vC;void main(){float d=length(gl_PointCoord-0.5)*2.0;if(uHard>0.5){if(d>1.0)discard;gl_FragColor=vec4(vC,1.0);}else{float a=1.0-smoothstep(0.55,1.0,d);if(a<0.01)discard;gl_FragColor=vec4(vC,a);}}',
      transparent: false,
      depthWrite: true,
      depthTest: true
    });

    const group = new THREE.Group();
    const pointsMesh = new THREE.Points(geo, mat);
    group.add(pointsMesh);

    const FSH = [0.78, 0.78, 1, 0.5, 0.92, 0.6];
    const pMats: THREE.MeshBasicMaterial[] = [];
    const pMeshes: THREE.Mesh[] = [];
    const boxGeos: THREE.BufferGeometry[] = [];
    function mkBox(b: number[], col: number, inset: number) {
      const mats = FSH.map(s => {
        const m = new THREE.MeshBasicMaterial({
          color: new THREE.Color(col * s, col * s, col * s * 0.99),
          transparent: true,
          opacity: 0
        });
        pMats.push(m);
        return m;
      });
      const g = new THREE.BoxGeometry(b[1] - b[0] - 2 * inset, b[3] - b[2] - 2 * inset, b[5] - b[4] - 2 * inset);
      boxGeos.push(g);
      const me = new THREE.Mesh(g, mats);
      me.position.set((b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2);
      pMeshes.push(me);
      me.userData.b = me.position.clone();
      group.add(me);
    }
    mkBox(BASE, 0.9, 0.02);
    mkBox(UP, 0.8, 0.02);
    const slotGeo = new THREE.PlaneGeometry(2.9, 0.34);
    boxGeos.push(slotGeo);
    const slotMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.04, 0.04, 0.04), transparent: true, opacity: 0 });
    pMats.push(slotMat);
    const slotMesh = new THREE.Mesh(slotGeo, slotMat);
    slotMesh.rotation.x = -Math.PI / 2;
    slotMesh.position.set(0, SLOTY + 0.01, 0.1);
    pMeshes.push(slotMesh);
    slotMesh.userData.b = slotMesh.position.clone();
    group.add(slotMesh);
    scene.add(group);

    let zP = 11.2,
      zL = 11.2;
    const resize = () => {
      const w = Math.max(1, canvas.clientWidth);
      const h = Math.max(1, canvas.clientHeight);
      const a = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = a;
      sf = Math.min(1, Math.max(0, (a - 0.75) / 0.5));
      zP = Math.max(11.2, 5.8 / (0.828 * a), (2.3 + PL * sf) / (0.414 * a));
      zL = Math.max(11.2, 7.4 / (0.828 * a));
      camera.position.set(0, 0.1, zP);
      camera.lookAt(0, 0.1, 0);
      camera.updateProjectionMatrix();
      uScale.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y / (2 * Math.tan(Math.PI / 8));
    };
    window.addEventListener('resize', resize);
    resize();

    const scrollTargetRef = { p: 0 };
    // Drive A1 (feed), A2 (tear), A3 (morph) directly from scroll progress through 300vh pinned zone
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      scrollTargetRef.p = progress;
      if (manualStageRef.current !== null && Math.abs(rect.top) > 160) {
        manualStageRef.current = null;
      }
      if (manualStageRef.current !== null) return;
      const next = progress < 0.14 ? 0 : progress < 0.45 ? 1 : progress < 0.72 ? 2 : 3;
      if (next !== stageRef.current) {
        stageRef.current = next;
        setActiveStage(next);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let mx = 0,
      my = 0,
      hover = false,
      drag = false,
      lx = 0,
      dragOff = 0,
      lastMove = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      my = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      hover = true;
      lastMove = performance.now();
      if (drag && e.pointerType === 'mouse') {
        dragOff += (e.clientX - lx) * 0.008;
        lx = e.clientX;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        drag = true;
        lx = e.clientX;
      }
    };
    const onPointerUp = () => {
      drag = false;
    };
    const onPointerLeave = () => {
      hover = false;
    };
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);

    let isVisible = false;
    const io = new IntersectionObserver(
      entries => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    io.observe(section);

    let A1 = 0,
      A2 = 0,
      A3 = 0,
      introT = 0,
      energy = 0,
      torn = false,
      isSolid = false;

    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const sm = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
    const clock = new THREE.Clock(),
      inv = new THREE.Matrix4(),
      o = new THREE.Vector3(),
      d = new THREE.Vector3(),
      RAD = 0.8;
    const R_FEED = 1 / 4.2,
      R_TEAR = 1 / 2.0,
      R_MORPH = 1 / 4.2;

    let rafId = 0;
    const frame = () => {
      rafId = requestAnimationFrame(frame);
      if (!isVisible) return;

      const dt = Math.min(clock.getDelta(), 0.05);
      const time = clock.elapsedTime;
      introT = Math.min(1, introT + dt / 1.6);

      let t1 = 0, t2 = 0, t3 = 0;
      if (manualStageRef.current !== null) {
        const st = manualStageRef.current;
        t3 = st >= 3 && A2 > 0.95 ? 1 : 0;
        t2 = st >= 2 && A1 > 0.95 ? 1 : A3 > 0.02 ? 1 : 0;
        t1 = st >= 1 && introT >= 1 ? 1 : A2 > 0.02 ? 1 : 0;
        const mv = (a: number, t: number, r: number) => a + Math.max(-r * dt, Math.min(r * dt, t - a));
        A1 = mv(A1, t1, R_FEED);
        A2 = mv(A2, t2, R_TEAR);
        A3 = mv(A3, t3, R_MORPH);
      } else {
        // Direct 1:1 scroll-scrubbing so animation completes right as you finish scrolling the pinned theater!
        const p = scrollTargetRef.p;
        const targetA1 = Math.min(1, Math.max(0, (p - 0.06) / 0.36));
        const targetA2 = Math.min(1, Math.max(0, (p - 0.44) / 0.24));
        const targetA3 = Math.min(1, Math.max(0, (p - 0.70) / 0.25));
        const lerpRate = Math.min(1, dt * 8);
        A1 += (targetA1 - A1) * lerpRate;
        A2 += (targetA2 - A2) * lerpRate;
        A3 += (targetA3 - A3) * lerpRate;
        t1 = targetA1;
      }

      const Fp = RL * sm(A1),
        tearE = sm(A2),
        morphE = ease(A3);
      const feeding = introT >= 1 && A2 < 0.01 && Math.abs(t1 - A1) > 0.001;
      const shake = feeding ? Math.sin(time * 80) : 0;
      energy += ((feeding ? 1 : 0) - energy) * Math.min(1, dt * 3);
      const amp = 0.7 + 0.6 * energy + 0.9 * tearE;
      const CY = SLOTY + RL / 2,
        th = 0.07 * tearE,
        ca = Math.cos(th),
        sa = Math.sin(th);

      if (A2 > 0.02 && !torn) {
        torn = true;
        for (let i = 0; i < N; i++) {
          if (V[i] > RL - 0.22) {
            const j = i * 3;
            vel[j] += rr(-0.04, 0.04);
            vel[j + 1] += rr(-0.02, 0.05);
            vel[j + 2] += rr(0, 0.06);
          }
        }
      } else if (A2 < 0.02) torn = false;

      const solid = A3 > 0.5;
      if (solid !== isSolid) {
        isSolid = solid;
        uHard.value = solid ? 0 : 1;
        mat.transparent = solid;
        mat.depthWrite = !solid;
        mat.needsUpdate = true;
      }

      glow.style.opacity = (morphE * 0.9).toFixed(3);
      camera.position.z = zP + (zL - zP) * morphE;
      group.position.y = PYOFF * (1 - sm(A1));

      const PLs = PL * sf * tearE,
        PUp = PYOFF * sf * tearE;
      const po = ease(Math.min(1, Math.max(0, (introT - 0.2) / 0.6))) * (1 - Math.min(1, A3 * 3));
      for (let q = 0; q < pMats.length; q++) pMats[q].opacity = po;
      for (let q = 0; q < pMeshes.length; q++) {
        const me = pMeshes[q],
          b = me.userData.b;
        me.visible = po > 0.01;
        me.position.set(b.x - PLs, b.y + PUp, b.z);
      }

      if (!drag) dragOff *= Math.max(0, 1 - dt * 2.5);
      const mk = 1 - morphE;
      const ty = (0.3 + Math.sin(time * 0.4) * 0.05 + mx * 0.16 + dragOff) * mk + mx * 0.05 * morphE;
      const tx = (0.1 - my * 0.05) * mk - my * 0.03 * morphE;
      const k = Math.min(1, dt * 3);
      group.rotation.y += (ty - group.rotation.y) * k;
      group.rotation.x += (tx - group.rotation.x) * k;
      group.updateMatrixWorld();
      inv.copy(group.matrixWorld).invert();
      o.copy(camera.position).applyMatrix4(inv);
      d.set(mx, my, 0.5).unproject(camera).sub(camera.position).normalize().transformDirection(inv);

      const active = hover && introT >= 1 && performance.now() - lastMove < 4000;
      const ox = o.x,
        oy = o.y,
        oz = o.z,
        dx = d.x,
        dy = d.y,
        dz = d.z;

      for (let i = 0; i < N; i++) {
        const j = i * 3,
          l = Math.min(1, Math.max(0, (introT - delay[i]) / 0.55)),
          e = ease(l),
          s = Math.sin(Math.PI * e);
        let tx_ = P[j],
          ty_ = P[j + 1],
          tz_ = P[j + 2],
          f = 1,
          shd = 1;
        const v = V[i];
        if (v >= 0) {
          if (v > Fp) {
            ty_ = SLOTY;
            f = 0;
          } else {
            const h = Fp - v,
              hn = h / RL,
              u = P[j];
            ty_ = SLOTY + h;
            f = Math.min(1, h / 0.15);
            const wz =
              (Math.sin(h * 1.6 - time * 2) * 0.05 +
                Math.sin(h * 3.1 - time * 1.3 + 1.2) * 0.018 +
                Math.sin(u * 3 + h * 0.9 - time * 1.4) * 0.03) *
              hn *
              amp;
            tz_ += 0.016 * h * h + wz;
            shd = 0.95 + wz * 1.2;
            tx_ +=
              (Math.sin(h * 1.1 - time * 1.5 + 0.6) * 0.07 + Math.sin(u * 2.5 + h * 1.2 + time * 1.7) * 0.02) *
              hn *
              amp;
            if (feeding) tx_ += shake * 0.0025;
            if (tearE > 0) {
              const dy_ = ty_ - CY,
                nx = tx_ * ca - dy_ * sa,
                ny = CY + tx_ * sa + dy_ * ca;
              tx_ = nx + (0.3 + BR * sf) * tearE;
              ty_ = ny + (0.5 - 1.7 * sf) * tearE + Math.sin(time * 1.1) * 0.03 * tearE;
              tz_ += 0.35 * tearE;
            }
          }
        } else {
          if (feeding) tx_ += shake * 0.004;
          tx_ -= PLs;
          ty_ += PUp;
        }

        let bx = S[j] + (tx_ - S[j]) * e + sw[j] * s,
          by = S[j + 1] + (ty_ - S[j + 1]) * e + sw[j + 1] * s,
          bz = S[j + 2] + (tz_ - S[j + 2]) * e + sw[j + 2] * s;
        const cs = f * (0.15 + 0.85 * e);
        let r = C[j] * cs * shd,
          g = C[j + 1] * cs * shd,
          bl = C[j + 2] * cs * shd;
        let sz = v >= 0 && v > Fp ? 0 : SZ0[i] * (0.35 + 0.65 * e) * (f < 1 ? 0.3 + 0.7 * f : 1);

        if (A3 > 0) {
          const m = Math.min(1, Math.max(0, (A3 - delay[i]) / 0.55)),
            em = ease(m),
            sn = Math.sin(Math.PI * m) * 0.8;
          bx += (LP[j] - bx) * em + sw[j] * sn;
          by += (LP[j + 1] - by) * em + sw[j + 1] * sn;
          bz += (LP[j + 2] - bz) * em + sw[j + 2] * sn;
          r += (LC[j] - r) * em;
          g += (LC[j + 1] - g) * em;
          bl += (LC[j + 2] - bl) * em;
          sz += (LSZ - sz) * em;
        }

        const px = bx + off[j],
          py = by + off[j + 1],
          pz = bz + off[j + 2];
        if (active) {
          const vx = px - ox,
            vy = py - oy,
            vz = pz - oz,
            t = vx * dx + vy * dy + vz * dz;
          const qx = px - (ox + dx * t),
            qy = py - (oy + dy * t),
            qz = pz - (oz + dz * t),
            d2 = qx * qx + qy * qy + qz * qz;
          if (d2 < RAD * RAD) {
            const dist = Math.sqrt(d2) + 1e-4,
              kk = 1 - dist / RAD,
              ff = kk * kk * 0.025;
            vel[j] += (qx / dist) * ff;
            vel[j + 1] += (qy / dist) * ff;
            vel[j + 2] += (qz / dist) * ff;
            vel[j] += ((dy * qz - dz * qy) / dist) * ff * 0.2;
            vel[j + 1] += ((dz * qx - dx * qz) / dist) * ff * 0.2;
            vel[j + 2] += ((dx * qy - dy * qx) / dist) * ff * 0.2;
          }
        }
        vel[j] = (vel[j] - off[j] * 0.05) * 0.9;
        vel[j + 1] = (vel[j + 1] - off[j + 1] * 0.05) * 0.9;
        vel[j + 2] = (vel[j + 2] - off[j + 2] * 0.05) * 0.9;
        off[j] += vel[j];
        off[j + 1] += vel[j + 1];
        off[j + 2] += vel[j + 2];
        cur[j] = bx + off[j];
        cur[j + 1] = by + off[j + 1];
        cur[j + 2] = bz + off[j + 2];
        curC[j] = r;
        curC[j + 1] = g;
        curC[j + 2] = bl;
        curS[i] = sz;
      }

      geo.attributes.position.needsUpdate = true;
      geo.attributes.aCol.needsUpdate = true;
      geo.attributes.aSize.needsUpdate = true;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      geo.dispose();
      mat.dispose();
      boxGeos.forEach(g => g.dispose());
      pMats.forEach(m => m.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <section
      id="particle-printer"
      ref={sectionRef}
      style={{
        position: 'relative',
        height: '300vh',
        zIndex: 3
      }}
    >
      {/* Pinned Full-Viewport Scroll-Triggered Stage */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          width: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'clamp(76px, 9vh, 104px) 0 28px',
          background:
            'radial-gradient(62% 58% at 50% 50%, rgba(12, 46, 28, 0.34) 0%, rgba(3, 11, 7, 0.98) 76%)'
        }}
      >
        <div
          ref={glowRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(44% 42% at 50% 48%, rgba(57, 245, 0, 0.26), rgba(16, 185, 129, 0.09) 45%, transparent 72%)',
            opacity: 0,
            mixBlendMode: 'screen',
            pointerEvents: 'none'
          }}
        />

        {/* Top Header + Interactive Stage Selector */}
        <div className="id-container" style={{ position: 'relative', zIndex: 4, pointerEvents: 'none' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 18
            }}
          >
            <div>
              <div className="id-eyebrow" style={{ marginBottom: 10 }}>
                SCROLL-TRIGGERED 3D PARTICLE ENGINE • 48,000 PARTICLES
              </div>
              <h2 className="id-headline-lg">
                From thermal ink to{' '}
                <span className="id-serif-accent">living brand.</span>
              </h2>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, pointerEvents: 'auto' }}>
              {STAGES.map(st => {
                const active = activeStage === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => selectStage(st.id)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 9999,
                      background: active ? '#39F500' : 'rgba(7, 19, 13, 0.88)',
                      color: active ? '#030B07' : '#F5F6F2',
                      border: active
                        ? '1px solid #73FF75'
                        : '1px solid rgba(180, 255, 190, 0.2)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full-Screen Particle Canvas */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: 'grab',
            zIndex: 2
          }}
        />

        {/* Bottom HUD Prompt */}
        <div className="id-container" style={{ position: 'relative', zIndex: 4, pointerEvents: 'none' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 12
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                color: '#BCC5BE',
                background: 'rgba(3, 11, 7, 0.78)',
                padding: '6px 12px',
                borderRadius: 9999,
                border: '1px solid rgba(180, 255, 190, 0.16)'
              }}
            >
              SCROLL TO ADVANCE STAGES • MOVE POINTER TO DISPERSE • DRAG TO ROTATE
            </span>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                color: '#73FF75',
                background: 'rgba(3, 11, 7, 0.78)',
                padding: '6px 12px',
                borderRadius: 9999,
                border: '1px solid rgba(115, 255, 117, 0.25)'
              }}
            >
              STAGE 0{activeStage + 1} / 04
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
