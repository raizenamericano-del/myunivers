'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BUBBLES } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Mini-game paling nagih: bubble wrap. Tiap gelembung meletus dengan nada
 * yang makin tinggi, jadi rasanya seperti main alat musik.
 */
const COLS = 6;
const ROWS = 7;
const TOTAL = COLS * ROWS;

export function OverlayBubbles({ onNext }: { onNext: () => void }) {
  const { play, note } = useSettings();
  const [popped, setPopped] = useState<number[]>([]);
  const cells = useMemo(() => Array.from({ length: TOTAL }, (_, i) => i), []);

  const pop = (i: number) => {
    if (popped.includes(i)) return;
    play('cork');
    note(popped.length % 12);
    setPopped((prev) => [...prev, i]);
    if (popped.length + 1 === TOTAL) {
      window.setTimeout(() => play('sparkleBig'), 260);
    }
  };

  const done = popped.length >= TOTAL;

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.6rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.5 }}
          className="font-display text-[clamp(1.15rem,4.8vw,1.9rem)] gradient-text glow-text"
        >
          {BUBBLES.title}
        </motion.p>
        <p className="max-w-[26ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {BUBBLES.subtitle}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
        <span className="text-[11px] font-semibold text-blush">{popped.length}</span>
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
          / {TOTAL} {BUBBLES.counter}
        </span>
      </div>

      <div
        className="mt-5 grid w-full max-w-[312px] gap-2 sm:max-w-[330px]"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {cells.map((i) => {
          const isPopped = popped.includes(i);
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => pop(i)}
              aria-label="Gelembung"
              whileTap={{ scale: 0.86 }}
              animate={
                isPopped
                  ? { scale: 0.72, opacity: 0.4 }
                  : { scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.18 }}
              className="relative aspect-square rounded-full"
              style={{
                background: isPopped
                  ? 'radial-gradient(circle at 34% 30%, rgba(255,255,255,0.06), rgba(255,255,255,0.02) 70%)'
                  : 'radial-gradient(circle at 34% 30%, rgba(255,255,255,0.92), rgba(255,208,230,0.55) 42%, rgba(201,167,255,0.42) 72%, rgba(255,158,208,0.28) 100%)',
                boxShadow: isPopped
                  ? 'inset 0 0 6px rgba(255,255,255,0.06)'
                  : '0 0 12px rgba(255,158,208,0.35), inset 0 -3px 6px rgba(255,255,255,0.35)'
              }}
            >
              {!isPopped && (
                <span className="pointer-events-none absolute left-[26%] top-[20%] h-[18%] w-[26%] rounded-full bg-white/80 blur-[1px]" />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col items-center gap-2 pt-6">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.button
              key="next"
              type="button"
              onClick={() => {
                play('whoosh');
                onNext();
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {BUBBLES.cta}
            </motion.button>
          ) : (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {BUBBLES.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
