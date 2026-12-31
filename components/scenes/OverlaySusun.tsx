'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SUSUN } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Mini-game: susun kalimat dari kata-kata yang diacak.
 * Dua kalimat; salah kata = kata itu bergetar, tanpa hukuman.
 */
function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function OverlaySusun({ onNext }: { onNext: () => void }) {
  const { play, note, typeTick } = useSettings();
  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const sentence = SUSUN.sentences[Math.min(round, SUSUN.sentences.length - 1)];
  // urutan tampil diacak, tapi stabil per ronde
  const order = useMemo(
    () => shuffle(sentence.words.map((_, i) => i)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round]
  );

  const done = placed.length >= sentence.words.length;

  const tap = (wordIndex: number) => {
    if (finished || placed.includes(wordIndex) || done) return;
    // kata kembar: cukup teksnya cocok, jadi bebas pilih chip yang mana
    const expectedText = sentence.words[placed.length];
    if (sentence.words[wordIndex] !== expectedText) {
      play('error');
      setWrong(wordIndex);
      window.setTimeout(() => setWrong(null), 420);
      return;
    }
    typeTick(placed.length);
    play('pluck');
    const next = [...placed, wordIndex];
    setPlaced(next);
    if (next.length >= sentence.words.length) {
      window.setTimeout(() => {
        note(0);
        play('chime');
      }, 200);
      window.setTimeout(() => {
        if (round + 1 >= SUSUN.sentences.length) {
          setFinished(true);
          play('sparkleBig');
        } else {
          play('twinkle');
          setRound((r) => r + 1);
          setPlaced([]);
        }
      }, 1500);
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
          {SUSUN.title}
        </motion.p>
        <p className="max-w-[28ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {SUSUN.subtitle}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
        <span className="text-[11px] font-semibold text-blush">
          {Math.min(round + 1, SUSUN.sentences.length)}
        </span>
        <span className="text-[9px] uppercase tracking-[0.22em] text-white/45">
          / {SUSUN.sentences.length} kalimat
        </span>
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center">
      {/* papan kalimat */}
      <motion.div
        className="mt-6 w-full max-w-[330px] rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-5 backdrop-blur"
        animate={done ? { boxShadow: '0 0 30px rgba(255,158,208,0.35)' } : {}}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 text-center font-display text-[clamp(0.82rem,3.5vw,1.05rem)] leading-relaxed">
          {sentence.words.map((word, i) => {
            const isPlaced = i < placed.length;
            return (
              <motion.span
                key={`${round}-${i}`}
                initial={false}
                animate={{ opacity: isPlaced ? 1 : 1, y: isPlaced ? 0 : 1 }}
                className={
                  isPlaced
                    ? 'text-white'
                    : 'flex h-[1.5em] min-w-[2.2em] items-center justify-center rounded-md border border-dashed border-white/20 bg-white/[0.03] px-1'
                }
                style={
                  isPlaced
                    ? undefined
                    : { flexBasis: `${Math.max(1.6, Math.min(4.2, word.length * 0.52))}em` }
                }
              >
                {isPlaced ? word : null}
              </motion.span>
            );
          })}
        </div>
      </motion.div>

      {/* kata yang bisa diketuk */}
      <div className="mt-5 flex w-full max-w-[340px] flex-wrap items-center justify-center gap-2">
        {order.map((wordIndex) => {
          const used = placed.includes(wordIndex);
          const isWrong = wrong === wordIndex;
          return (
            <motion.button
              key={`${round}-${wordIndex}`}
              type="button"
              onClick={() => tap(wordIndex)}
              disabled={used}
              animate={
                isWrong
                  ? { x: [0, -6, 6, -4, 0] }
                  : used
                    ? { opacity: 0.18, scale: 0.94 }
                    : { opacity: 1, scale: 1 }
              }
              transition={{ duration: isWrong ? 0.4 : 0.25 }}
              className="rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[clamp(0.72rem,3vw,0.85rem)] text-white/85 backdrop-blur"
              style={{
                borderColor: isWrong ? 'rgba(255,120,150,0.75)' : undefined
              }}
            >
              {sentence.words[wordIndex]}
            </motion.button>
          );
        })}
      </div>

      </div>

      <div className="mt-4 flex flex-col items-center gap-2">
        <AnimatePresence mode="wait">
          {finished ? (
            <>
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
                {SUSUN.cta}
              </motion.button>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="max-w-[30ch] text-center text-[10px] leading-relaxed text-white/45"
              >
                {SUSUN.done}
              </motion.p>
            </>
          ) : (
            <motion.p
              key={wrong ? 'wrong' : 'hint'}
              initial={{ opacity: 0 }}
              animate={{ opacity: wrong ? 1 : [0.3, 0.75, 0.3] }}
              transition={{ duration: wrong ? 0.3 : 3.4, repeat: wrong ? 0 : Infinity }}
              className="text-[9px] uppercase tracking-[0.28em] text-white/40"
            >
              {wrong ? SUSUN.wrong : SUSUN.hint}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
