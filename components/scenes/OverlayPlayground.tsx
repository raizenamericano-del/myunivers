'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PLAYGROUND } from '@/lib/texts';
import { useSettings } from '@/lib/settings';
import { playground } from '@/lib/playground';

/**
 * Taman Hati Sinta — mini-game fisika.
 * Hati-hati kecil bisa ditarik, dilempar, jatuh karena gravitasi, dan memantul.
 * Kalau masuk ke hati besar di tengah → "ketangkap": nada naik + sparkle + skor.
 */

type Body = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  state: 'free' | 'drag' | 'caught';
  caughtAt: number;
};

const BODIES = 6;
const GRAVITY = 1500;
const RESTITUTION = 0.58;
const TARGET_HITS = 8;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function OverlayPlayground({ onNext }: { onNext: () => void }) {
  const { play, note, stir, duck } = useSettings();
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [stirring, setStirring] = useState(false);

  const bodies = useRef<Body[]>([]);
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const dragId = useRef<number | null>(null);
  const lastPointer = useRef({ x: 0, y: 0, t: 0 });
  const raf = useRef<number>(0);
  const stirLevel = useRef(0);
  const noteStep = useRef(0);
  const timers = useRef<number[]>([]);
  const warned = useRef(false);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  const spawn = useCallback((b: Body, initial = false) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    b.x = rand(w * 0.16, w * 0.84);
    b.y = initial ? rand(h * 0.3, h * 0.62) : rand(h * 0.18, h * 0.3);
    b.vx = rand(-40, 40);
    b.vy = rand(-10, 40);
    b.state = 'free';
  }, []);

  // init bodies
  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    bodies.current = Array.from({ length: BODIES }).map((_, i) => {
      const b: Body = {
        id: i,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 30 + Math.random() * 10,
        hue: Math.random(),
        state: 'free',
        caughtAt: 0
      };
      spawn(b, true);
      return b;
    });
    void w;
    void h;
    return () => timers.current.forEach((t) => window.clearTimeout(t));
  }, [spawn]);

  // loop fisika + suara gesekan
  useEffect(() => {
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.19;

      bodies.current.forEach((b) => {
        const el = nodes.current[b.id];
        if (b.state === 'drag') {
          stirLevel.current = Math.min(1, stirLevel.current + dt * 2.2);
        } else if (b.state === 'free') {
          b.vy += GRAVITY * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;

          // dinding
          const half = b.size / 2;
          if (b.x < half) {
            b.x = half;
            b.vx = Math.abs(b.vx) * RESTITUTION;
            play('bounce');
          } else if (b.x > w - half) {
            b.x = w - half;
            b.vx = -Math.abs(b.vx) * RESTITUTION;
            play('bounce');
          }
          if (b.y < half + 60) {
            b.y = half + 60;
            b.vy = Math.abs(b.vy) * RESTITUTION;
          }

          // lantai
          const floor = h - 120;
          if (b.y > floor) {
            b.y = floor;
            if (Math.abs(b.vy) > 90) play('bounce');
            b.vy = -Math.abs(b.vy) * RESTITUTION;
            b.vx *= 0.86;
            if (Math.abs(b.vy) < 70) b.vy = 0;
          }

          // masuk ke hati besar?
          const d = Math.hypot(b.x - cx, b.y - cy);
          if (d < radius && Math.hypot(b.vx, b.vy) < 1700 && now - b.caughtAt > 260) {
            b.caughtAt = now;
            b.state = 'caught';
            const step = noteStep.current++;
            note(step);
            play('catch');
            const nx = (b.x / w) * 2 - 1;
            const ny = -((b.y / h) * 2 - 1);
            playground.fireBurst(nx, ny);
            setScore((s) => {
              const next = s + 1;
              if (next >= TARGET_HITS && !warned.current) {
                warned.current = true;
                duck(0.4, 1.3);
                play('fanfare');
                later(() => play('sparkleBig'), 620);
              }
              return next;
            });
            setCombo((c) => c + 1);
            setToast(PLAYGROUND.catchMessages[step % PLAYGROUND.catchMessages.length]);
            later(() => setToast(null), 2200);
            later(() => {
              spawn(b, false);
              setCombo(0);
            }, 900);
          }
        }

        if (el) {
          const scale = b.state === 'caught' ? 0.2 : 1;
          el.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0) scale(${scale})`;
          el.style.opacity = b.state === 'caught' ? '0' : '1';
        }
      });

      // suara angin mengikuti gerakan
      stirLevel.current *= 0.92;
      stir(stirLevel.current);
      setStirring(stirLevel.current > 0.05);

      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf.current);
      stir(0);
    };
  }, [note, play, spawn, stir]);

  const onGrab = (b: Body, e: React.PointerEvent<HTMLDivElement>) => {
    if (b.state === 'caught') return;
    dragId.current = b.id;
    b.state = 'drag';
    play('pluck');
    lastPointer.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    b.vx = 0;
    b.vy = 0;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // jejak jari untuk mengusik partikel hati besar
    playground.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    playground.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    playground.pointer.active = true;
    stirLevel.current = Math.min(1, stirLevel.current + 0.18);

    const id = dragId.current;
    if (id === null) return;
    const b = bodies.current.find((x) => x.id === id);
    if (!b) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastPointer.current.t);
    b.vx = ((e.clientX - lastPointer.current.x) / dt) * 1000;
    b.vy = ((e.clientY - lastPointer.current.y) / dt) * 1000;
    b.x = e.clientX;
    b.y = e.clientY;
    lastPointer.current = { x: e.clientX, y: e.clientY, t: now };
  };

  const onRelease = () => {
    const id = dragId.current;
    dragId.current = null;
    playground.pointer.active = false;
    if (id === null) return;
    const b = bodies.current.find((x) => x.id === id);
    if (!b) return;
    if (b.state === 'drag') {
      b.state = 'free';
      play('swish');
      // batasi lemparan supaya tidak terlalu liar
      b.vx = Math.max(-1900, Math.min(1900, b.vx));
      b.vy = Math.max(-1900, Math.min(1900, b.vy));
    }
  };

  const unlocked = score >= TARGET_HITS;

  return (
    <div
      className="absolute inset-0 touch-none select-none"
      onPointerMove={onMove}
      onPointerUp={onRelease}
      onPointerCancel={onRelease}
      onPointerLeave={() => {
        playground.pointer.active = false;
        stir(0);
        onRelease();
      }}
    >
      {/* judul (tanpa nama chapter, cuma sapaan) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-2 px-6 pt-[4.6rem] sm:pt-24">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[260px] w-[min(720px,96vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(9,5,22,0.86)_0%,rgba(9,5,22,0.5)_46%,rgba(9,5,22,0)_78%)]" />
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.34em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative max-w-[18ch] font-display text-[clamp(1.2rem,5vw,2rem)] leading-snug gradient-text glow-text"
        >
          {PLAYGROUND.welcome}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 1 }}
          className="relative max-w-[24ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/65"
        >
          {PLAYGROUND.subtitle}
        </motion.p>
      </div>

      {/* hati-hati kecil dengan fisika */}
      {Array.from({ length: BODIES }).map((_, i) => (
        <div
          key={i}
          ref={(el) => {
            nodes.current[i] = el;
          }}
          data-heart="1"
          onPointerDown={(e) => {
            e.stopPropagation();
            const b = bodies.current[i];
            if (b) onGrab(b, e);
          }}
          className="absolute left-0 top-0 z-20 flex cursor-grab items-center justify-center rounded-full active:cursor-grabbing"
          style={{ width: 38, height: 38, touchAction: 'none', willChange: 'transform' }}
        >
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,158,208,0.6),rgba(255,158,208,0)_66%)] blur-[2px]" />
          <span className="heart-glyph relative text-[24px] drop-shadow-[0_0_10px_rgba(255,158,208,0.9)]">
            ♥
          </span>
        </div>
      ))}

      {/* target: hati besar di tengah (cincin penanda) */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.035, 1], opacity: [0.55, 0.9, 0.55] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="rounded-full border-2 border-dashed border-blush/60"
          style={{
            width: 'min(44vh, 62vw)',
            height: 'min(44vh, 62vw)',
            boxShadow:
              '0 0 70px rgba(255,158,208,0.28) inset, 0 0 26px rgba(255,158,208,0.35)'
          }}
        />
      </div>

      {/* toast di dalam hati */}
      <div className="pointer-events-none absolute inset-x-0 top-[52%] z-10 flex justify-center px-8">
        <AnimatePresence mode="wait">
          {toast && (
            <motion.p
              key={toast}
              initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.6 }}
              className="glass-soft max-w-[22ch] rounded-2xl px-4 py-2 text-center text-[clamp(0.72rem,2.9vw,0.9rem)] text-white/90"
            >
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* panel skor */}
      <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 px-5 pb-24">
        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
          <span className="text-[11px] font-semibold tracking-[0.1em] text-blush">
            {Math.min(score, TARGET_HITS)}
          </span>
          <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
            / {TARGET_HITS} {PLAYGROUND.counter}
          </span>
          {combo > 1 && (
            <motion.span
              key={combo}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-full bg-blush/20 px-1.5 text-[9px] tracking-[0.14em] text-blush"
            >
              x{combo}
            </motion.span>
          )}
        </div>

        <AnimatePresence mode="wait">
          {unlocked ? (
            <motion.button
              key="next"
              type="button"
              onClick={() => {
                play('whoosh');
                onNext();
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {PLAYGROUND.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: stirring ? 0.9 : 0.45 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none max-w-[30ch] text-center text-[9.5px] uppercase leading-relaxed tracking-[0.28em] text-white/50"
            >
              {PLAYGROUND.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
