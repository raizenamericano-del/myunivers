'use client';

import { useEffect, useRef } from 'react';
import { useSettings } from '@/lib/settings';

/**
 * Kembang api kanvas 2D — bentuk ledakan: hati, bintang, cincin.
 * Fisikanya pakai delta waktu (bukan per-frame), jadi tetap enak dilihat
 * walau HP-nya cuma dapat 15–30 fps.
 */

type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  hue: string;
  size: number;
  drag: number;
};

type Shell = { x: number; y: number; vy: number; targetY: number; shape: number; hue: string };

const HEART: [number, number][] = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 46; i++) {
    const t = (i / 46) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    pts.push([x / 16, y / 16]);
  }
  return pts;
})();

const STAR: [number, number][] = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 1 : 0.42;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
})();

const RING: [number, number][] = Array.from({ length: 40 }, (_, i) => {
  const a = (i / 40) * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)] as [number, number];
});

const PALETTE = ['#ff9ed0', '#ffd6a8', '#c9a7ff', '#a8e6ff', '#ffe6a8', '#ffb3d9'];

export function Fireworks({ active, intensity = 1 }: { active: boolean; intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { play, quality } = useSettings();
  const shells = useRef<Shell[]>([]);
  const parts = useRef<P[]>([]);
  const raf = useRef(0);
  const playRef = useRef(play);
  playRef.current = play;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 390;
    let h = 844;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const launch = (x?: number, y?: number) => {
      if (shells.current.length > 6) return;
      const hue = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      shells.current.push({
        x: x ?? w * (0.16 + Math.random() * 0.68),
        y: h + 8,
        vy: -(h * 0.95 + Math.random() * h * 0.35),
        targetY: y ?? h * (0.14 + Math.random() * 0.3),
        shape: Math.floor(Math.random() * 3),
        hue
      });
      playRef.current('whoosh');
    };

    const explode = (sx: number, sy: number, shape: number, hue: string) => {
      playRef.current('boom');
      const pts = shape === 0 ? HEART : shape === 1 ? STAR : RING;
      const spread = (150 + Math.random() * 95) * (quality.reduced ? 0.78 : 1);
      pts.forEach(([px, py]) => {
        const jitter = 0.9 + Math.random() * 0.2;
        parts.current.push({
          x: sx,
          y: sy,
          vx: px * spread * jitter,
          vy: py * spread * jitter,
          life: 1,
          max: 1,
          hue: Math.random() > 0.82 ? '#ffffff' : hue,
          size: 1.7 + Math.random() * 1.7,
          drag: 0.72
        });
      });
      for (let i = 0; i < 22; i += 1) {
        const a = Math.random() * Math.PI * 2;
        const sp = spread * (0.5 + Math.random());
        parts.current.push({
          x: sx,
          y: sy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.8,
          max: 0.8,
          hue,
          size: 1.2 + Math.random() * 1.2,
          drag: 0.4
        });
      }
      if (parts.current.length > 2200) parts.current.splice(0, parts.current.length - 2200);
    };

    let last = performance.now();
    let lastLaunch = 0;
    const loop = (now: number) => {
      raf.current = requestAnimationFrame(loop);
      const dt = Math.min(0.09, Math.max(0.001, (now - last) / 1000));
      last = now;
      ctx.clearRect(0, 0, w, h);

      if (active && now - lastLaunch > 2100 / Math.max(0.2, intensity)) {
        lastLaunch = now;
        // kalau frame-nya lambat, jangan menumpuk banyak shell sekaligus
        if (shells.current.length < 3) launch();
      }

      shells.current = shells.current.filter((s) => {
        s.vy += h * 0.85 * dt;
        s.y += s.vy * dt;
        ctx.beginPath();
        const grad = ctx.createLinearGradient(s.x, s.y, s.x, s.y + 18);
        grad.addColorStop(0, 'rgba(255,255,255,0.95)');
        grad.addColorStop(1, 'rgba(255,158,208,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(s.x - 1, s.y, 2, 16);
        if (s.y <= s.targetY || s.vy > -60) {
          explode(s.x, s.y, s.shape, s.hue);
          return false;
        }
        return true;
      });

      ctx.globalCompositeOperation = 'lighter';
      parts.current = parts.current.filter((p) => {
        p.vy += 210 * dt;
        const d = Math.pow(p.drag, dt);
        p.vx *= d;
        p.vy *= d;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt / 1.45;
        if (p.life <= 0) return false;
        ctx.globalAlpha = Math.max(0, p.life) * 0.95;
        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.55 + p.life * 0.85), 0, Math.PI * 2);
        ctx.fill();
        return true;
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    raf.current = requestAnimationFrame(loop);

    const onTap = (e: PointerEvent) => {
      if (!active) return;
      if ((e.target as HTMLElement)?.closest('button')) return;
      launch(e.clientX, e.clientY);
    };
    window.addEventListener('pointerdown', onTap);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onTap);
      shells.current = [];
      parts.current = [];
    };
  }, [active, intensity, quality.reduced]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden
    />
  );
}
