'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { STARCATCH } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Mini-game: tangkap bintang yang jatuh dengan keranjang hati.
 * Kumpulkan 12 bintang → tombol lanjut terbuka.
 */

type Falling = { id: number; x: number; y: number; v: number; size: number; hue: string };

const TARGET = 12;
const POOL = 26;

export function OverlayStarCatch({ onNext }: { onNext: () => void }) {
  const { play, note } = useSettings();
  const [caught, setCaught] = useState(0);
  const [missed, setMissed] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const stars = useRef<Falling[]>([]);
  const nodes = useRef<Map<number, HTMLDivElement>>(new Map());
  const basket = useRef<HTMLDivElement>(null);
  const basketX = useRef(0.5);
  const raf = useRef(0);
  const spawnAt = useRef(0);
  const idRef = useRef(0);
  const caughtRef = useRef(0);
  const noteStep = useRef(0);

  const spawn = useCallback(() => {
    const id = idRef.current++;
    const x = 0.12 + Math.random() * 0.76;
    const size = 16 + Math.random() * 10;
    stars.current.push({
      id,
      x,
      y: -0.05,
      v: 0.22 + Math.random() * 0.12,
      size,
      hue: Math.random() > 0.5 ? '#ffe6a8' : '#ffd0e6'
    });
    // tampilkan elemen pool-nya langsung
    const el = nodes.current.get(id % POOL);
    if (el) {
      el.style.opacity = '1';
      el.style.fontSize = `${size}px`;
      el.style.color = Math.random() > 0.5 ? '#ffe6a8' : '#ffd0e6';
      el.style.transform = `translate3d(${x * window.innerWidth - size / 2}px, ${
        -0.05 * window.innerHeight
      }px, 0)`;
    }
  }, []);

  useEffect(() => {
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (now - spawnAt.current > 760) {
        spawnAt.current = now;
        spawn();
      }

      const basketY = 0.745;
      const bx = basketX.current;
      if (basket.current) {
        basket.current.style.transform = `translate3d(${bx * window.innerWidth - 46}px, ${basketY * window.innerHeight}px, 0)`;
      }

      stars.current = stars.current.filter((s) => {
        s.y += s.v * dt;
        const el = nodes.current.get(s.id % POOL);
        if (el) {
          el.style.transform = `translate3d(${s.x * window.innerWidth - s.size / 2}px, ${
            s.y * window.innerHeight - s.size / 2
          }px, 0) rotate(${s.y * 200}deg)`;
        }

        if (s.y > basketY - 0.02 && Math.abs(s.x - bx) < 0.13) {
          note(noteStep.current++);
          play('catch');
          caughtRef.current += 1;
          setCaught(caughtRef.current);
          setToast(STARCATCH.messages[caughtRef.current % STARCATCH.messages.length]);
          window.setTimeout(() => setToast(null), 1600);
          if (el) el.style.opacity = '0';
          return false;
        }
        if (s.y > 1.02) {
          play('poof');
          setMissed((m) => m + 1);
          const missEl = nodes.current.get(s.id % POOL);
          if (missEl) missEl.style.opacity = '0';
          return false;
        }
        return true;
      });

      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf.current);
      nodes.current.clear();
      stars.current = [];
    };
  }, [note, play, spawn]);

  const move = (clientX: number) => {
    basketX.current = Math.min(0.9, Math.max(0.1, clientX / window.innerWidth));
  };

  const unlocked = caught >= TARGET;

  return (
    <div
      className="absolute inset-0 touch-none select-none"
      onPointerMove={(e) => move(e.clientX)}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).closest('button')) move(e.clientX);
      }}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center gap-2 px-6 pt-[4.6rem] text-center sm:pt-24">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[240px] w-[min(700px,96vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(9,5,22,0.94)_0%,rgba(9,5,22,0.6)_46%,rgba(9,5,22,0)_80%)]" />
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.5 }}
          className="relative font-display text-[clamp(1.15rem,4.8vw,1.9rem)] gradient-text glow-text"
        >
          {STARCATCH.title}
        </motion.p>
        <p className="relative max-w-[26ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/65">
          {STARCATCH.subtitle}
        </p>
      </div>

      {/* bintang jatuh */}
      {Array.from({ length: POOL }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            if (el) nodes.current.set(i, el);
          }}
          className="pointer-events-none absolute left-0 top-0 z-10 leading-none"
          style={{
            fontSize: 20,
            color: i % 2 ? '#ffe6a8' : '#ffd0e6',
            filter: 'drop-shadow(0 0 8px rgba(255,214,150,0.9))',
            opacity: 0,
            transition: 'opacity .2s linear',
            willChange: 'transform'
          }}
        >
          ★
        </div>
      ))}

      {/* keranjang hati */}
      <div
        ref={basket}
        className="pointer-events-none absolute left-0 top-0 z-20 flex h-[86px] w-[92px] items-start justify-center"
        style={{ willChange: 'transform' }}
      >
        <div className="mt-3 flex h-8 w-[92px] items-center justify-center rounded-b-[26px] rounded-t-lg border border-blush/50 bg-[linear-gradient(180deg,rgba(255,158,208,0.28),rgba(255,158,208,0.12))] shadow-[0_0_26px_rgba(255,158,208,0.35)] backdrop-blur">
          <span className="heart-glyph text-[18px] leading-none">♥</span>
        </div>
      </div>

      {/* toast */}
      <div className="pointer-events-none absolute inset-x-0 top-[46%] z-10 flex justify-center px-8">
        <AnimatePresence mode="wait">
          {toast && (
            <motion.p
              key={toast}
              initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              className="glass-soft rounded-2xl px-4 py-2 text-center text-[clamp(0.72rem,2.9vw,0.9rem)] text-white/90"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* panel */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-5 pb-24">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
          <span className="text-[11px] font-semibold text-blush">{Math.min(caught, TARGET)}</span>
          <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
            / {TARGET} {STARCATCH.counter}
          </span>
          <span className="h-3 w-px bg-white/15" />
          <span className="text-[9px] uppercase tracking-[0.22em] text-white/30">
            {missed} {STARCATCH.missed}
          </span>
        </div>
        <AnimatePresence mode="wait">
          {unlocked ? (
            <motion.button
              key="next"
              type="button"
              onClick={() => {
                play('sparkleBig');
                onNext();
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {STARCATCH.cta}
            </motion.button>
          ) : (
            <p className="text-[9px] uppercase tracking-[0.3em] text-white/35">{STARCATCH.hint}</p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
