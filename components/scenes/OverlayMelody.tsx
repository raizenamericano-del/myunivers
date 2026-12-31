'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MELODY } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Mini-game ingatan nada: empat hati menyala bergantian, pemain meniru urutannya.
 * Tiap ronde bertambah satu nada; tersedia empat nada pentatonik dari audio engine.
 */

type Phase = 'ready' | 'playback' | 'input' | 'wrong';

const PAD_NOTES = [0, 2, 4, 6];
const PAD_STYLE = [
  'from-[#ff8fc4] to-[#c05fa8]',
  'from-[#c9a7ff] to-[#7b5fd0]',
  'from-[#ffd0a8] to-[#e08a68]',
  'from-[#a8e6ff] to-[#5f9fd0]'
];
const PAD_LABEL = ['do', 're', 'mi', 'sol'];
const WIN_ROUND = 4;

const randPad = () => Math.floor(Math.random() * 4);

export function OverlayMelody({ onNext }: { onNext: () => void }) {
  const { play, note, duck } = useSettings();
  const [seq, setSeq] = useState<number[]>(() => [randPad()]);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState<Phase>('ready');
  const [active, setActive] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  };

  const playback = useCallback(
    (pattern: number[]) => {
      clearTimers();
      setPhase('playback');
      setCursor(0);
      const gap = 520;
      pattern.forEach((pad, i) => {
        later(() => {
          setActive(pad);
          note(PAD_NOTES[pad]);
        }, 600 + i * gap);
        later(() => setActive(null), 600 + i * gap + 320);
      });
      later(() => {
        setPhase('input');
        setCursor(0);
        play('twinkle');
      }, 600 + pattern.length * gap);
    },
    [clearTimers, note, play]
  );

  // mulai pertama kali
  useEffect(() => {
    const id = window.setTimeout(() => playback([randPad()]), 900);
    timers.current.push(id);
    return () => {
      window.clearTimeout(id);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tapPad = (pad: number) => {
    if (phase !== 'input') {
      note(PAD_NOTES[pad]);
      setActive(pad);
      later(() => setActive(null), 220);
      return;
    }

    setActive(pad);
    later(() => setActive(null), 220);

    if (pad !== seq[cursor]) {
      play('error');
      setPhase('wrong');
      later(() => playback(seq), 1500);
      return;
    }

    note(PAD_NOTES[pad]);
    play('catch');
    const next = cursor + 1;
    setCursor(next);

    if (next >= seq.length) {
      const nextRound = round + 1;
      setRound(nextRound);
      if (nextRound - 1 >= WIN_ROUND) {
        duck(0.35, 1.4);
        play('fanfare');
        later(() => play('sparkleBig'), 650);
      }
      const extended = [...seq, randPad()];
      setSeq(extended);
      later(() => playback(extended), 900);
    }
  };

  const won = round - 1 >= WIN_ROUND;

  return (
    <div className="absolute inset-0 flex flex-col items-center px-6 pb-24 pt-[4.6rem] text-center sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.3em', y: 8 }}
          animate={{ opacity: 1, letterSpacing: '0.01em', y: 0 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[18ch] font-display text-[clamp(1.2rem,5vw,2rem)] leading-snug gradient-text glow-text"
        >
          {MELODY.title}
        </motion.p>
        <p className="max-w-[30ch] text-[clamp(0.7rem,2.9vw,0.86rem)] leading-relaxed text-white/60">
          {MELODY.subtitle}
        </p>
      </div>

      {/* ronde */}
      <div className="pointer-events-none mt-5 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 backdrop-blur">
        <span className="text-[9px] uppercase tracking-[0.24em] text-white/45">
          {MELODY.round}
        </span>
        <span className="text-[11px] font-semibold text-blush">{Math.min(round, WIN_ROUND + 1)}</span>
        <span className="h-3 w-px bg-white/15" />
        <div className="flex gap-[3px]">
          {Array.from({ length: WIN_ROUND }).map((_, i) => (
            <span
              key={i}
              className="h-[3px] rounded-full transition-all duration-500"
              style={{
                width: i < round - 1 ? 12 : 5,
                background: i < round - 1 ? 'rgba(255,158,208,0.95)' : 'rgba(255,255,255,0.2)'
              }}
            />
          ))}
        </div>
      </div>

      {/* empat hati */}
      <div className="mt-7 grid w-full max-w-[300px] grid-cols-2 gap-4">
        {PAD_LABEL.map((label, pad) => (
          <motion.button
            key={pad}
            type="button"
            onClick={() => tapPad(pad)}
            animate={
              active === pad
                ? { scale: 1.08, opacity: 1 }
                : { scale: 1, opacity: phase === 'playback' ? 0.55 : 0.85 }
            }
            transition={{ duration: 0.22 }}
            className={`relative aspect-square rounded-[28px] border border-white/15 bg-gradient-to-br ${PAD_STYLE[pad]} p-[1px] shadow-[0_0_30px_rgba(255,158,208,0.12)]`}
            aria-label={`Hati nada ${label}`}
          >
            <span
              className={`flex h-full w-full flex-col items-center justify-center gap-1 rounded-[27px] bg-[#12071c]/75 transition-colors ${
                active === pad ? 'bg-[#12071c]/30' : ''
              }`}
            >
              <span
                className="heart-glyph text-[30px] leading-none"
                style={{ filter: active === pad ? 'drop-shadow(0 0 14px rgba(255,190,220,1))' : 'none' }}
              >
                ♥
              </span>
              <span className="text-[8.5px] uppercase tracking-[0.28em] text-white/45">{label}</span>
            </span>
            {active === pad && (
              <motion.span
                layoutId="pad-glow"
                className="pointer-events-none absolute inset-0 rounded-[28px] bg-white/20 blur-xl"
              />
            )}
          </motion.button>
        ))}
      </div>

      {/* status */}
      <div className="pointer-events-none mt-6 h-10">
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`text-[10px] uppercase tracking-[0.3em] ${
              phase === 'wrong' ? 'text-rose' : 'text-white/55'
            }`}
          >
            {phase === 'playback' && MELODY.hint}
            {phase === 'input' && MELODY.yourTurn}
            {phase === 'wrong' && MELODY.wrong}
            {phase === 'ready' && MELODY.hint}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="mt-8">
        <AnimatePresence mode="wait">
          {won ? (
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
              {MELODY.cta}
            </motion.button>
          ) : (
            <p className="text-[9px] uppercase tracking-[0.3em] text-white/25">
              {MELODY.subtitleShort}
            </p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
