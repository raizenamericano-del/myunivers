'use client';

import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { REASONS } from '@/lib/texts';
import { useSettings } from '@/lib/settings';
import { Scramble } from '../ui/Scramble';

/**
 * Toples alasan: bintang kertas di dalam toples. Tiap bintang dibuka
 * jadi satu alasan, lalu terbang jadi titik di "dinding hati".
 */

type Star = { id: number; x: number; y: number; rot: number; opened: boolean };

const JAR_W = 78; // persen lebar
const JAR_H = 46; // persen tinggi

export function OverlayReasons({ onNext }: { onNext: () => void }) {
  const { play, note } = useSettings();
  const [opened, setOpened] = useState<number[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const timers = useRef<number[]>([]);

  const stars = useMemo<Star[]>(() => {
    const n = REASONS.items.length;
    return Array.from({ length: n }).map((_, i) => {
      const col = i % 4;
      const row = Math.floor(i / 4);
      return {
        id: i,
        x: 14 + col * 24 + ((i * 37) % 9) - 4,
        y: 30 + row * 24 + ((i * 53) % 11) - 5,
        rot: ((i * 61) % 50) - 25,
        opened: false
      };
    });
  }, []);

  const open = (id: number) => {
    if (opened.includes(id)) {
      setActive(id);
      return;
    }
    play('rustle');
    play('chime');
    note(opened.length);
    setOpened((prev) => [...prev, id]);
    setActive(id);
    const t = window.setTimeout(() => setActive((cur) => (cur === id ? null : cur)), 3200);
    timers.current.push(t);
  };

  const done = opened.length >= REASONS.items.length;

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.4rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-1.5 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[clamp(1.15rem,4.8vw,1.9rem)] gradient-text glow-text"
        >
          <Scramble text={REASONS.title} delay={320} />
        </motion.p>
        <p className="max-w-[28ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {REASONS.subtitle}
        </p>
      </div>

      {/* dinding hati: titik-titik yang sudah dibuka */}
      <div className="pointer-events-none relative mt-3 h-[54px] w-full max-w-[320px]">
        <svg viewBox="0 0 320 54" className="h-full w-full">
          <path
            d="M160 50 C 120 26, 96 14, 76 14 C 50 14, 40 30, 58 40 C 74 49, 104 46, 160 22 C 216 46, 246 49, 262 40 C 280 30, 270 14, 244 14 C 224 14, 200 26, 160 50 Z"
            fill="none"
            stroke="rgba(255,158,208,0.18)"
            strokeWidth="1.4"
          />
          {opened.map((id, i) => {
            // sebar titik di sepanjang kurva hati (kasar, cukup untuk dekorasi)
            const t = (i + 1) / (REASONS.items.length + 1);
            const x = 60 + t * 200;
            const y = 34 - Math.sin(t * Math.PI) * 20;
            return (
              <motion.circle
                key={id}
                cx={x}
                cy={y}
                r="2.6"
                fill="#ffd0e6"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                style={{ filter: 'drop-shadow(0 0 4px rgba(255,158,208,0.9))' }}
              />
            );
          })}
        </svg>
      </div>

      {/* toples */}
      <div
        className="relative mt-1 w-full max-w-[330px] flex-1"
        style={{ maxHeight: '46vh', minHeight: 300 }}
      >
        <div
          className="absolute inset-x-0 bottom-0 top-6 rounded-b-[42px] rounded-t-[26px] border border-white/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,158,208,0.06))] backdrop-blur-[2px]"
          style={{
            boxShadow:
              'inset 0 0 40px rgba(255,255,255,0.06), 0 18px 50px rgba(0,0,0,0.45)'
          }}
        />
        {/* tutup toples */}
        <div className="absolute inset-x-6 top-0 h-8 rounded-full border border-white/15 bg-[linear-gradient(180deg,rgba(255,214,232,0.35),rgba(255,158,208,0.15))]" />

        {/* kilau kaca */}
        <div className="pointer-events-none absolute inset-y-8 left-3 w-6 rounded-full bg-white/10 blur-md" />

        {stars.map((s) => {
          const isOpened = opened.includes(s.id);
          return (
            <motion.button
              key={s.id}
              type="button"
              onClick={() => open(s.id)}
              aria-label="Buka bintang alasan"
              animate={isOpened ? { opacity: 0.25, scale: 0.8 } : { opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              <motion.span
                animate={{ rotate: [s.rot, s.rot + 8, s.rot], y: [0, -2.5, 0] }}
                transition={{ duration: 3 + (s.id % 4) * 0.6, repeat: Infinity, ease: 'easeInOut' }}
                className="text-[19px] leading-none"
                style={{
                  color: isOpened ? 'rgba(255,208,230,0.5)' : '#ffe6a8',
                  filter: isOpened
                    ? 'none'
                    : 'drop-shadow(0 0 7px rgba(255,214,150,0.95)) drop-shadow(0 0 14px rgba(255,158,208,0.6))'
                }}
              >
                ★
              </motion.span>
            </motion.button>
          );
        })}

        <div className="pointer-events-none absolute inset-x-0 -bottom-5 flex justify-center">
          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[9px] uppercase tracking-[0.24em] text-white/45">
            {opened.length} / {REASONS.items.length}
          </span>
        </div>
      </div>

      {/* kartu alasan */}
      <div className="pointer-events-none relative mt-6 flex h-[86px] w-full max-w-[340px] items-center justify-center">
        <AnimatePresence mode="wait">
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 18, scale: 0.94, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, scale: 0.97, filter: 'blur(6px)' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="glass-soft w-full rounded-2xl px-4 py-3 text-center"
            >
              <p className="serif-italic text-[clamp(0.8rem,3.2vw,0.98rem)] leading-relaxed text-white/95">
                {REASONS.items[active]}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-3 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          {done ? (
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
              {REASONS.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {REASONS.hint}
            </motion.p>
          )}
        </AnimatePresence>
        {done && (
          <p className="max-w-[30ch] text-center text-[10px] leading-relaxed text-white/45">
            {REASONS.done}
          </p>
        )}
      </div>
    </div>
  );
}
