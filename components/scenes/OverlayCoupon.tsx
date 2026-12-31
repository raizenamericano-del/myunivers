'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { COUPONS } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Kupon sayang: kartu bisa dibalik (flip 3D), lalu "diklaim" dengan cap.
 * Semua kupon habis → lanjut.
 */
export function OverlayCoupon({ onNext }: { onNext: () => void }) {
  const { play, note, duck } = useSettings();
  const [flipped, setFlipped] = useState<number[]>([]);
  const [claimed, setClaimed] = useState<number[]>([]);

  const total = COUPONS.items.length;
  const done = claimed.length >= total;

  const flip = (i: number) => {
    if (claimed.includes(i)) return;
    setFlipped((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
    play('flip');
  };

  const claim = (i: number) => {
    if (claimed.includes(i)) return;
    setClaimed((prev) => [...prev, i]);
    play('stamp');
    note(claimed.length);
    if (claimed.length + 1 >= total) {
      window.setTimeout(() => {
        duck(0.4, 1.1);
        play('fanfare');
      }, 220);
      window.setTimeout(() => play('sparkleBig'), 900);
    }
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
          {COUPONS.title}
        </motion.p>
        <p className="max-w-[30ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {COUPONS.subtitle}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
        <span className="text-[11px] font-semibold text-blush">{claimed.length}</span>
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
          / {total} {COUPONS.counter}
        </span>
      </div>

      <div className="my-auto grid w-full max-w-[300px] grid-cols-2 gap-3 sm:max-w-[330px]">
        {COUPONS.items.map((item, i) => {
          const isFlipped = flipped.includes(i) || claimed.includes(i);
          const isClaimed = claimed.includes(i);
          return (
            <div key={item.title} className="relative aspect-square [perspective:900px]">
              <motion.div
                className="relative h-full w-full [transform-style:preserve-3d]"
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* depan */}
                <button
                  type="button"
                  onClick={() => flip(i)}
                  aria-label={`Buka kupon ${item.title}`}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-xl border border-white/15 bg-[linear-gradient(155deg,rgba(255,158,208,0.32),rgba(150,110,220,0.4))] px-2 text-center shadow-[0_10px_24px_rgba(0,0,0,0.35)] [backface-visibility:hidden]"
                >
                  <span className="text-[15px] leading-none text-white/80">✿</span>
                  <span className="text-[9px] uppercase tracking-[0.2em] text-white/75">
                    kupon {i + 1}
                  </span>
                </button>

                {/* belakang */}
                <div className="absolute inset-0 flex flex-col items-center justify-between rounded-xl border border-white/12 bg-[linear-gradient(160deg,rgba(38,18,42,0.9),rgba(18,9,28,0.94))] px-2 py-2 text-center shadow-[0_10px_24px_rgba(0,0,0,0.4)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <p className="px-1 text-[9.5px] font-semibold leading-tight text-white/95">{item.title}</p>
                  <p className="px-0.5 text-[8.5px] leading-snug text-white/55">{item.note}</p>
                  <button
                    type="button"
                    onClick={() => claim(i)}
                    className={`w-full rounded-full px-2 py-1 text-[8px] uppercase tracking-[0.2em] transition ${
                      isClaimed
                        ? 'bg-white/10 text-blush/80'
                        : 'bg-gradient-to-r from-rose/90 to-lav/90 text-[#2a0f28]'
                    }`}
                  >
                    {isClaimed ? COUPONS.claimed : COUPONS.claim}
                  </button>
                  <AnimatePresence>
                    {isClaimed && (
                      <motion.span
                        initial={{ opacity: 0, scale: 1.8, rotate: -14 }}
                        animate={{ opacity: 0.7, scale: 1, rotate: -6 }}
                        className="pointer-events-none absolute bottom-[26px] left-1/2 -translate-x-1/2 rounded border border-blush/60 px-1 py-[1px] text-[6.5px] uppercase tracking-[0.16em] text-blush/90"
                      >
                        klaim
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          {done ? (
            <>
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
                {COUPONS.cta}
              </motion.button>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="max-w-[30ch] text-center text-[10px] leading-relaxed text-white/45"
              >
                {COUPONS.done}
              </motion.p>
            </>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {COUPONS.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
