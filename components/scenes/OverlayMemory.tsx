'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MEMORY } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Mini-game: cari pasangan kartu.
 * 6 pasangan (12 kartu), tiap pasangan punya nada sendiri saat ketemu.
 */
type Card = { key: number; icon: string; pair: number };

const ICONS = MEMORY.pairs;

function buildDeck(): Card[] {
  const deck: Card[] = [];
  ICONS.forEach((icon, pair) => {
    deck.push({ key: pair * 2, icon, pair });
    deck.push({ key: pair * 2 + 1, icon, pair });
  });
  // acak deterministik cukup pakai Fisher–Yates sekali di awal
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function OverlayMemory({ onNext }: { onNext: () => void }) {
  const { play, note } = useSettings();
  const [deck] = useState<Card[]>(() => buildDeck());
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  const total = ICONS.length;
  const done = matched.length >= total;

  const tap = (card: Card) => {
    if (busy || done) return;
    if (matched.includes(card.pair) || open.includes(card.key)) return;
    play('flip');
    const next = [...open, card.key];
    setOpen(next);
    if (next.length < 2) return;

    const [a, b] = next.map((k) => deck.find((c) => c.key === k)!);
    if (a.pair === b.pair) {
      window.setTimeout(() => {
        play('match');
        note(matched.length);
        setMatched((m) => [...m, a.pair]);
        setOpen([]);
        if (matched.length + 1 >= total) window.setTimeout(() => play('sparkleBig'), 320);
      }, 260);
    } else {
      setBusy(true);
      window.setTimeout(() => {
        play('poof');
        setOpen([]);
        setBusy(false);
      }, 780);
    }
  };

  const pairsLeft = useMemo(() => total - matched.length, [matched.length, total]);

  return (
    <div className="absolute inset-0 flex flex-col items-center px-5 pb-24 pt-[4.4rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2 text-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.02em', y: 0 }}
          transition={{ duration: 1.4 }}
          className="font-display text-[clamp(1.15rem,4.8vw,1.9rem)] gradient-text glow-text"
        >
          {MEMORY.title}
        </motion.p>
        <p className="max-w-[28ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {MEMORY.subtitle}
        </p>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
        <span className="text-[11px] font-semibold text-blush">{matched.length}</span>
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
          / {total} {MEMORY.counter}
        </span>
        <span className="h-3 w-px bg-white/15" />
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/30">{pairsLeft} lagi</span>
      </div>

      <div className="my-auto grid w-full max-w-[300px] grid-cols-3 gap-2.5 sm:max-w-[330px]">
        {deck.map((card) => {
          const isOpen = open.includes(card.key) || matched.includes(card.pair);
          const isMatched = matched.includes(card.pair);
          return (
            <motion.button
              key={card.key}
              type="button"
              onClick={() => tap(card)}
              aria-label={isOpen ? MEMORY.pairs[card.pair] : 'Kartu tertutup'}
              whileTap={{ scale: 0.94 }}
              animate={{
                rotateY: isOpen ? 0 : 180,
                scale: isMatched ? 0.92 : 1,
                opacity: isMatched ? 0.55 : 1
              }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] rounded-2xl border border-white/12"
              style={{
                transformStyle: 'preserve-3d',
                background: isOpen
                  ? 'linear-gradient(160deg, rgba(255,214,232,0.22), rgba(201,167,255,0.18))'
                  : 'linear-gradient(160deg, rgba(255,158,208,0.5), rgba(150,110,220,0.55))',
                boxShadow: isMatched
                  ? '0 0 18px rgba(255,158,208,0.55)'
                  : '0 8px 22px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.18)'
              }}
            >
              {isOpen ? (
                <span className="flex h-full w-full items-center justify-center text-[clamp(1.3rem,6vw,1.9rem)] leading-none">
                  {card.icon}
                </span>
              ) : (
                <span className="flex h-full w-full flex-col items-center justify-center gap-1">
                  <span className="text-[13px] text-white/55">✦</span>
                  <span className="h-px w-4 bg-white/25" />
                  <span className="text-[12px] text-white/40">♡</span>
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          {done ? (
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
              {MEMORY.cta}
            </motion.button>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.3, 0.75, 0.3] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="text-[9px] uppercase tracking-[0.3em] text-white/40"
            >
              {MEMORY.hint}
            </motion.p>
          )}
        </AnimatePresence>
        {done && (
          <p className="max-w-[30ch] text-center text-[10px] leading-relaxed text-white/45">
            {MEMORY.done}
          </p>
        )}
      </div>
    </div>
  );
}
