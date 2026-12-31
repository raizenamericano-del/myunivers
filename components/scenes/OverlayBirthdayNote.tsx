'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BIRTHDAY_NOTE } from '@/lib/texts';
import { Chibi } from '../ui/Chibi';
import { useSettings } from '@/lib/settings';

type Petal = { id: number; x: number; y: number; size: number; drift: number };

/**
 * Chapter ucapan: kata-kata ulang tahun untuk Sinta, muncul satu per satu
 * dengan iringan suara. Sentuhan di layar menabur hati yang mengapung.
 */
export function OverlayBirthdayNote({ onNext }: { onNext: () => void }) {
  const { play, note } = useSettings();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [petals, setPetals] = useState<Petal[]>([]);
  const nextId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  // baris muncul berurutan
  useEffect(() => {
    const speeds = reduce ? [500, 1200, 1900, 2500, 3100] : [900, 3600, 6400, 9200, 11800];
    const ids = speeds.map((ms, i) =>
      window.setTimeout(() => {
        setStep(i + 1);
        if (i === 0) {
          play('rustle');
          play('chime');
        } else if (i === BIRTHDAY_NOTE.lines.length - 1) {
          play('fanfare');
          note(9);
        } else {
          play('twinkle');
          note(i + 2);
        }
      }, ms)
    );
    timers.current.push(...ids);
    return () => ids.forEach((t) => window.clearTimeout(t));
  }, [note, play, reduce]);

  const spawnPetal = (x: number, y: number) => {
    const id = nextId.current++;
    setPetals((prev) => [...prev.slice(-14), { id, x, y, size: 16 + Math.random() * 16, drift: (Math.random() - 0.5) * 60 }]);
    play('pop');
    note(Math.floor(Math.random() * 6) + 3);
    const t = window.setTimeout(() => setPetals((prev) => prev.filter((p) => p.id !== id)), 3400);
    timers.current.push(t);
  };

  const done = step >= BIRTHDAY_NOTE.lines.length;

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        spawnPetal(e.clientX, e.clientY);
      }}
    >
      {/* kartu ucapan */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 pb-56 pt-14">
        <motion.h2
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 14 }}
          animate={{ opacity: 1, letterSpacing: '0.01em', y: 0 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="mb-5 max-w-[20ch] text-center font-display text-[clamp(1.35rem,6vw,2.4rem)] leading-tight gradient-text glow-text"
        >
          {BIRTHDAY_NOTE.title}
        </motion.h2>

        <div className="flex w-full max-w-[38ch] flex-col gap-3 text-center">
          <AnimatePresence>
            {BIRTHDAY_NOTE.lines.slice(0, step).map((line, i) => (
              <motion.p
                key={line}
                initial={{ opacity: 0, y: 14, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                className={
                  i === BIRTHDAY_NOTE.lines.length - 1
                    ? 'serif-italic text-[clamp(0.95rem,3.9vw,1.25rem)] leading-relaxed text-white'
                    : 'serif-italic text-[clamp(0.82rem,3.3vw,1.02rem)] leading-relaxed text-white/70'
                }
              >
                {line}
              </motion.p>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {done && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 1.4 }}
                className="mt-2 text-[10px] uppercase tracking-[0.32em] text-blush/80"
              >
                — {BIRTHDAY_NOTE.sign}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* beruang puffy di pojok */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 1.4 }}
        className="pointer-events-none absolute bottom-[10vh] right-1 w-[25vw] max-w-[120px] sm:right-8 sm:max-w-[150px]"
      >
        <Chibi pose={done ? 'bearParty' : 'bear'} float={!reduce} glow={false} />
      </motion.div>

      {/* hati yang ditabur */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {petals.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 0.95, scale: 0.6, x: p.x, y: p.y }}
            animate={{ opacity: 0, scale: 1.15, x: p.x + p.drift, y: p.y - 220 }}
            transition={{ duration: 3.2, ease: 'easeOut' }}
            className="absolute -translate-x-1/2 -translate-y-1/2 heart-glyph"
            style={{ fontSize: p.size }}
          >
            ♥
          </motion.span>
        ))}
      </div>

      {/* tombol lanjut / hint */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-5 pb-24">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.button
              key="next"
              type="button"
              onClick={() => {
                play('portal');
                onNext();
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {BIRTHDAY_NOTE.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 3.6, repeat: Infinity }}
              className="pointer-events-none text-[9.5px] uppercase tracking-[0.3em] text-white/40"
            >
              {BIRTHDAY_NOTE.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
