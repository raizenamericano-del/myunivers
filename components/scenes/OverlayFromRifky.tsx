'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FROM_RIFKY } from '@/lib/texts';
import { Chibi } from '../ui/Chibi';
import { useSettings } from '@/lib/settings';
import { VoiceCassette } from '../ui/VoiceCassette';
import { Handwriting } from '../ui/Handwriting';

/**
 * Surat dari Rifky — teks diketik huruf demi huruf dengan bunyi pena,
 * lalu tanda tangan muncul di akhir. Ketuk di mana saja untuk mempercepat.
 */
export function OverlayFromRifky({ onNext }: { onNext: () => void }) {
  const { play, typeTick } = useSettings();
  const reduce = useReducedMotion();
  const full = useMemo(() => FROM_RIFKY.paragraphs.join('\n'), []);
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const skip = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (reduce) {
      setCount(full.length);
      setDone(true);
      return;
    }
    play('breath');
    let i = 0;
    const step = () => {
      if (skip.current) return;
      i += Math.random() < 0.25 ? 2 : 1;
      setCount(Math.min(i, full.length));
      if (i % 3 === 1) typeTick(Math.floor(i / 3));
      if (i >= full.length) {
        setDone(true);
        play('ink');
        window.setTimeout(() => play('heartbeat'), 700);
        return;
      }
      const ch = full[i - 1] ?? ' ';
      const wait = /[.,!?]/.test(ch) ? 150 : ch === ' ' ? 8 : 13;
      timer.current = window.setTimeout(step, wait);
    };
    timer.current = window.setTimeout(step, 600);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full, reduce]);

  // ketuk = percepat
  const fastForward = () => {
    if (done) return;
    skip.current = true;
    if (timer.current) window.clearTimeout(timer.current);
    setCount(full.length);
    setDone(true);
    play('ink');
    window.setTimeout(() => play('heartbeat'), 500);
  };

  // potong teks sesuai progres
  const visible = useMemo(() => {
    let remaining = count;
    return FROM_RIFKY.paragraphs.map((p) => {
      const shown = p.slice(0, Math.max(0, remaining));
      remaining -= p.length + 1;
      return shown;
    });
  }, [count]);

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.4rem] sm:pt-24" onPointerDown={fastForward}>
      <motion.div
        initial={{ opacity: 0, y: 18, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative my-auto w-full max-w-[420px]"
      >
        {/* kertas surat */}
        <div className="relative flex max-h-full flex-col overflow-hidden rounded-[26px] border border-white/12 bg-[linear-gradient(160deg,rgba(38,18,42,0.82),rgba(18,9,28,0.9))] px-5 py-6 shadow-[0_18px_60px_rgba(0,0,0,0.45)] backdrop-blur-md sm:px-7">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(255,158,208,0.35),transparent_70%)] blur-2xl" />

          <p className="text-[9px] uppercase tracking-[0.32em] text-blush/70">{FROM_RIFKY.title}</p>

          <div className="mt-4 space-y-3 text-left">
            {visible.map((p, i) =>
              p ? (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'serif-italic text-[clamp(0.86rem,3.5vw,1.02rem)] leading-relaxed text-white/90'
                      : 'serif-italic text-[clamp(0.8rem,3.2vw,0.96rem)] leading-relaxed text-white/75'
                  }
                >
                  {p}
                  {!done && i === visible.length - 1 && (
                    <motion.span
                      animate={{ opacity: [1, 0.15, 1] }}
                      transition={{ duration: 0.9, repeat: Infinity }}
                      className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[2px] bg-blush"
                    />
                  )}
                </p>
              ) : null
            )}
          </div>

          <AnimatePresence>
            {done && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 1.2 }}
                className="mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-3"
              >
                <div>
                  <p className="serif-italic text-[clamp(0.78rem,3vw,0.92rem)] text-white/55">
                    {FROM_RIFKY.ps}
                  </p>
                  <p className="mt-1 font-display text-[clamp(1rem,4.2vw,1.4rem)] gradient-text glow-text">
                    — <Handwriting text={FROM_RIFKY.sign} delay={0.3} /> ♡
                  </p>
                </div>
                <div className="w-[74px] shrink-0 sm:w-[88px]">
                  <Chibi pose="bearLetter" glow={false} float={!reduce} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {done && <VoiceCassette />}

      <div className="mt-4 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.button
              key="next"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                play('sparkle');
                onNext();
              }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {FROM_RIFKY.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {FROM_RIFKY.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
