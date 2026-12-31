'use client';

import { useEffect, useRef } from 'react';
import { useSettings } from '@/lib/settings';

/**
 * Jejak hati kecil yang mengikuti jari/kursor. Cuma jalan di layar sentuh &
 * desktop tanpa reduced-motion, dan sangat murah (maks 18 elemen).
 */
type Dot = {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
};

const MAX = 18;

export function HeartCursor() {
  const { quality } = useSettings();
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quality.reduced) return;
    const host = layer.current;
    if (!host) return;

    const dots: Dot[] = [];
    let raf = 0;
    let lastSpawn = 0;

    const spawn = (x: number, y: number) => {
      if (dots.length >= MAX) return;
      const el = document.createElement('span');
      const size = 5 + Math.random() * 7;
      el.textContent = Math.random() > 0.72 ? '✦' : '♡';
      el.style.cssText = `position:absolute;left:0;top:0;font-size:${size}px;line-height:1;will-change:transform,opacity;color:${
        Math.random() > 0.5 ? 'rgba(255,158,208,0.85)' : 'rgba(201,167,255,0.8)'
      };`;
      host.appendChild(el);
      dots.push({
        el,
        x,
        y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -0.35 - Math.random() * 0.5,
        life: 1,
        size
      });
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      for (let i = dots.length - 1; i >= 0; i -= 1) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        d.life -= 0.016;
        if (d.life <= 0) {
          d.el.remove();
          dots.splice(i, 1);
          continue;
        }
        d.el.style.transform = `translate3d(${d.x}px, ${d.y}px, 0) scale(${0.5 + d.life * 0.7})`;
        d.el.style.opacity = String(Math.max(0, d.life));
      }
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastSpawn < 46) return;
      lastSpawn = now;
      spawn(e.clientX, e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      dots.forEach((d) => d.el.remove());
    };
  }, [quality.reduced]);

  return <div ref={layer} className="pointer-events-none fixed inset-0 z-[45]" aria-hidden />;
}
