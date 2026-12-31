'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GIFTS } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Mini-game: lima kado, satu yang beneran.
 * Empat sisanya isinya celetukan — hadiahnya cuma universe ini.
 */
export function OverlayGift({ onNext }: { onNext: () => void }) {
  const { play, note, duck } = useSettings();
  const [opened, setOpened] = useState<number[]>([]);
  const [card, setCard] = useState<{ title: string; body: string; prize: boolean } | null>(null);

  // posisi hadiah asli diacak sekali per kunjungan
  const prizeIndex = useMemo(() => Math.floor(Math.random() * 5), []);
  const allOpen = opened.length >= 5;

  const openBox = (i: number) => {
    if (opened.includes(i)) {
      const isPrize = i === prizeIndex;
      setCard({
        title: isPrize ? GIFTS.prizeTitle : `kado ${i + 1}`,
        body: isPrize ? GIFTS.prize : GIFTS.messages[i % GIFTS.messages.length],
        prize: isPrize
      });
      play('flip');
      return;
    }
    setOpened((prev) => [...prev, i]);
    const isPrize = i === prizeIndex;
    if (isPrize) {
      duck(0.4, 1.2);
      play('fanfare');
      window.setTimeout(() => play('sparkleBig'), 600);
    } else {
      play('pop');
      window.setTimeout(() => play('rustle'), 120);
    }
    note(opened.length);
    setCard({
      title: isPrize ? GIFTS.prizeTitle : `kado ${i + 1}`,
      body: isPrize ? GIFTS.prize : GIFTS.messages[i % GIFTS.messages.length],
      prize: isPrize
    });
    if (opened.length + 1 >= 5) window.setTimeout(() => play('sparkle'), 700);
  };

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.4rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.4 }}
          className="font-display text-[clamp(1.15rem,4.8vw,1.9rem)] gradient-text glow-text"
        >
          {GIFTS.title}
        </motion.p>
        <p className="max-w-[30ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {GIFTS.subtitle}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
        <span className="text-[11px] font-semibold text-blush">{opened.length}</span>
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
          / 5 {GIFTS.counter}
        </span>
      </div>

      {/* lima kado */}
      <div className="my-auto grid w-full max-w-[286px] grid-cols-2 gap-3.5 sm:max-w-[320px] sm:grid-cols-3">
        {Array.from({ length: 5 }).map((_, i) => {
          const isOpen = opened.includes(i);
          const isPrize = i === prizeIndex && isOpen;
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => openBox(i)}
              aria-label={`Buka kado ${i + 1}`}
              whileTap={{ scale: 0.93 }}
              animate={isOpen ? { y: -4 } : { y: [0, -3, 0] }}
              transition={
                isOpen ? { duration: 0.3 } : { duration: 3 + (i % 3) * 0.7, repeat: Infinity }
              }
              className="relative flex aspect-square items-center justify-center rounded-2xl border"
              style={{
                borderColor: isPrize ? 'rgba(255,214,232,0.65)' : 'rgba(255,255,255,0.14)',
                background: isOpen
                  ? 'linear-gradient(160deg, rgba(255,214,232,0.22), rgba(120,80,180,0.3))'
                  : 'linear-gradient(160deg, rgba(255,158,208,0.42), rgba(150,110,220,0.42))',
                boxShadow: isPrize
                  ? '0 0 26px rgba(255,158,208,0.6)'
                  : '0 10px 24px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.16)'
              }}
            >
              <span className="absolute inset-x-[22%] top-0 h-full bg-white/15" style={{ borderRadius: 3 }} />
              <span className="absolute inset-y-[34%] left-0 w-full bg-white/15" style={{ borderRadius: 3 }} />
              {isOpen ? (
                <span className="relative text-[clamp(1.2rem,5.4vw,1.7rem)]">
                  {isPrize ? '♡' : '·'}
                </span>
              ) : (
                <svg
                  viewBox="0 0 40 30"
                  className="relative w-[46%]"
                  aria-hidden
                  style={{ filter: 'drop-shadow(0 1px 2px rgba(60,20,50,0.35))' }}
                >
                  <defs>
                    <linearGradient id={`bow${i}`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffe0ee" />
                      <stop offset="55%" stopColor="#ff9ed0" />
                      <stop offset="100%" stopColor="#c9a7ff" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M20 15 C 12 4, 2 6, 4 13 C 5.5 18, 14 18, 20 15 Z"
                    fill={`url(#bow${i})`}
                    opacity="0.95"
                  />
                  <path
                    d="M20 15 C 28 4, 38 6, 36 13 C 34.5 18, 26 18, 20 15 Z"
                    fill={`url(#bow${i})`}
                    opacity="0.95"
                  />
                  <circle cx="20" cy="15" r="3.4" fill="#fff3f8" opacity="0.9" />
                </svg>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* kartu pesan */}
      <div className="pointer-events-none relative mt-5 flex min-h-[96px] w-full max-w-[330px] items-start justify-center">
        <AnimatePresence mode="wait">
          {card && (
            <motion.div
              key={card.body}
              initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={`glass-soft w-full rounded-2xl px-4 py-3 text-center ${
                card.prize ? 'border-blush/40' : ''
              }`}
            >
              <p className="text-[8.5px] uppercase tracking-[0.3em] text-blush/70">{card.title}</p>
              <p className="mt-1.5 serif-italic text-[clamp(0.78rem,3.1vw,0.95rem)] leading-relaxed text-white/90">
                {card.body}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-auto flex flex-col items-center gap-2 pt-5">
        <AnimatePresence mode="wait">
          {allOpen ? (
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
              {GIFTS.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {GIFTS.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
