'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { KENANGAN } from '@/lib/texts';
import { Chibi, type ChibiPose } from '../ui/Chibi';
import { useSettings } from '@/lib/settings';

/**
 * Polaroid yang "berkembang" satu-satu (shutter per kartu), lalu bisa
 * diketuk untuk membaca caption tulisan tangan di bawahnya.
 */
const POSES: ChibiPose[] = ['wave', 'planet', 'moon', 'cake'];

const TONE: Record<string, string> = {
  sunset: 'linear-gradient(160deg, #ffd7c2, #ffb3d9 55%, #c9a7ff)',
  dawn: 'linear-gradient(160deg, #ffe6f2, #d9c6ff 60%, #a8c8ff)',
  night: 'linear-gradient(160deg, #8f7bd6, #4b3b8a 60%, #2a1f4d)',
  blossom: 'linear-gradient(160deg, #fff0f6, #ffc2e0 55%, #ffd6a8)'
};

export function OverlayKenangan({ onNext }: { onNext: () => void }) {
  const { play } = useSettings();
  const reduce = useReducedMotion();
  const [developed, setDeveloped] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  // foto "berkembang" satu per satu
  useEffect(() => {
    const timers: number[] = [];
    KENANGAN.items.forEach((_, i) => {
      timers.push(
        window.setTimeout(() => {
          setDeveloped((d) => Math.max(d, i + 1));
          play('shutter');
        }, reduce ? 120 * i : 900 + i * 950)
      );
    });
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  const allReady = developed >= KENANGAN.items.length;

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.4rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.4 }}
          className="font-display text-[clamp(1.15rem,4.8vw,1.9rem)] gradient-text glow-text"
        >
          {KENANGAN.title}
        </motion.p>
        <p className="max-w-[30ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {KENANGAN.subtitle}
        </p>
      </div>

      <div className="my-auto grid w-full max-w-[300px] grid-cols-2 gap-3 sm:max-w-[330px]">
        {KENANGAN.items.map((item, i) => {
          const ready = developed > i;
          const isActive = active === i;
          return (
            <motion.button
              key={item.caption}
              type="button"
              onClick={() => {
                if (!ready) return;
                setActive(isActive ? null : i);
                play(isActive ? 'click' : 'rustle');
              }}
              initial={{ opacity: 0, y: 18, rotate: i % 2 ? 2.5 : -2.5 }}
              animate={{
                opacity: ready ? 1 : 0.25,
                y: 0,
                rotate: isActive ? 0 : i % 2 ? 2 : -2,
                scale: isActive ? 1.04 : 1
              }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col rounded-[10px] bg-[#fdf7fb] p-1.5 pb-6 shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
              aria-label={`Kenangan ${i + 1}`}
            >
              <div
                className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-[6px]"
                style={{ background: TONE[item.tone] ?? TONE.dawn }}
              >
                {/* efek "berkembang": lapisan putih yang memudar */}
                <motion.div
                  className="pointer-events-none absolute inset-0 bg-white"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: ready ? 0 : 1 }}
                  transition={{ duration: reduce ? 0.4 : 1.8, ease: 'easeOut' }}
                />
                <motion.div
                  className="pointer-events-none absolute inset-0 backdrop-blur-[6px]"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: ready ? 0 : 1 }}
                  transition={{ duration: reduce ? 0.3 : 1.6 }}
                />
                <Chibi
                  pose={POSES[i % POSES.length]}
                  className="relative w-[92%] [&_img]:h-full [&_img]:w-full [&_img]:object-contain"
                  float={false}
                  glow={false}
                />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_120%,rgba(255,255,255,0.35),transparent_60%)]" />
              </div>

              <p className="mt-2 line-clamp-2 px-0.5 text-left text-[9.5px] leading-snug text-[#5b2a45]">
                {ready ? item.caption : '· · ·'}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* caption besar saat kartu diketuk */}
      <div className="pointer-events-none relative mt-4 flex min-h-[52px] w-full max-w-[320px] items-center justify-center">
        <AnimatePresence mode="wait">
          {active !== null && (
            <motion.p
              key={active}
              initial={{ opacity: 0, y: 8, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
              transition={{ duration: 0.5 }}
              className="serif-italic text-center text-[clamp(0.8rem,3.2vw,0.98rem)] leading-relaxed text-white/90"
            >
              “{KENANGAN.items[active].caption}”
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          {allReady ? (
            <motion.button
              key="next"
              type="button"
              onClick={() => {
                play('sparkle');
                onNext();
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {KENANGAN.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {KENANGAN.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
