'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BIRTHDAY, CANDLES } from '@/lib/texts';
import { Kicker } from '../ui/TextReveal';
import { Chibi } from '../ui/Chibi';
import { Bunny, HappyStar, Teddy } from '../ui/Companions';
import { useSettings } from '@/lib/settings';

type Stage = 'idle' | 'lighting' | 'blow' | 'party';

export function OverlayBirthday({
  candlesLit,
  onNext,
  onCelebrate,
  onBlow
}: {
  candlesLit: number;
  onNext: () => void;
  onCelebrate: (v: boolean) => void;
  onBlow: () => void;
}) {
  const [stage, setStage] = useState<Stage>('idle');
  const [micState, setMicState] = useState<'off' | 'asking' | 'live' | 'denied'>('off');
  const [blowPower, setBlowPower] = useState(0);
  const [held, setHeld] = useState(0);
  const { play, duck } = useSettings();
  const reduce = useReducedMotion();
  const stream = useRef<MediaStream | null>(null);
  const raf = useRef<number | null>(null);
  const holdTimer = useRef<number | null>(null);

  const party = stage === 'party';

  const blowOut = useCallback(() => {
    setStage('party');
    setMicState('off');
    setBlowPower(0);
    if (raf.current) cancelAnimationFrame(raf.current);
    if (holdTimer.current) window.clearInterval(holdTimer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    onBlow();
    duck(0.35, 1.2);
    play('breath');
    window.setTimeout(() => play('fanfare'), 380);
    window.setTimeout(() => play('sparkle'), 1100);
  }, [duck, onBlow, play]);

  const celebrate = () => {
    if (stage !== 'idle') return;
    setStage('lighting');
    onCelebrate(true);
    duck(0.6, 1);
  };

  // begitu 20 lilin menyala, masuk tahap tiup
  useEffect(() => {
    if (stage === 'lighting' && candlesLit >= 20) {
      const id = window.setTimeout(() => setStage('blow'), 700);
      return () => window.clearTimeout(id);
    }
  }, [candlesLit, stage]);

  // dengarkan tiupan lewat mikrofon (kalau diizinkan)
  const startMic = async () => {
    if (micState === 'asking' || micState === 'live') return;
    setMicState('asking');
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = s;
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const src = ctx.createMediaStreamSource(s);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      src.connect(analyser);
      setMicState('live');
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(data);
        // tiupan = energi rendah-mid yang naik, bukan suara tinggi
        let sum = 0;
        for (let i = 2; i < 40; i += 1) sum += data[i];
        const level = sum / (38 * 255);
        setBlowPower((p) => Math.max(p * 0.82, Math.min(1, level * 2.6)));
        if (level > 0.34) {
          blowOut();
          return;
        }
        raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
    } catch {
      setMicState('denied');
    }
  };

  // fallback: tekan & tahan (selalu ada, biar aman di in-app browser)
  const holdDown = () => {
    if (stage !== 'blow' || holdTimer.current) return;
    holdTimer.current = window.setInterval(() => {
      setHeld((h) => {
        const next = h + 0.05;
        if (next >= 1) {
          if (holdTimer.current) window.clearInterval(holdTimer.current);
          holdTimer.current = null;
          blowOut();
          return 1;
        }
        if (Math.round(next * 20) % 4 === 0) play('breath');
        return next;
      });
    }, 50);
  };
  const holdUp = () => {
    if (holdTimer.current) window.clearInterval(holdTimer.current);
    holdTimer.current = null;
    setHeld(0);
  };

  useEffect(
    () => () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      if (holdTimer.current) window.clearInterval(holdTimer.current);
      stream.current?.getTracks().forEach((t) => t.stop());
    },
    []
  );

  return (
    <div className="absolute inset-0 flex flex-col items-center px-4 pb-24 pt-[4.4rem] sm:pt-24">
      <div className="pointer-events-none flex flex-col items-center gap-2 text-center">
        <Kicker>dua puluh</Kicker>
        {!party && (
          <p className="text-[10px] uppercase tracking-[0.3em] text-white/35">{BIRTHDAY.title}</p>
        )}
        {stage === 'blow' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[10px] uppercase tracking-[0.3em] text-blush/80"
          >
            {micState === 'live' ? CANDLES.blowMicAsking : CANDLES.blowTitle}
          </motion.p>
        )}
      </div>

      {/* judul besar */}
      <AnimatePresence>
        {party && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5, duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none relative z-30 mt-2 flex flex-col items-center gap-1.5 px-1"
          >
            <motion.h2
              className="max-w-[22ch] text-center font-display text-[clamp(1.05rem,5.2vw,2.5rem)] leading-[1.1] gradient-text glow-text"
              animate={reduce ? undefined : { scale: [1, 1.025, 1] }}
              transition={{ duration: 3.2, repeat: Infinity }}
            >
              {BIRTHDAY.happy}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5, duration: 1.4 }}
              className="serif-italic text-[clamp(0.8rem,3.4vw,1.15rem)] text-white/70"
            >
              {BIRTHDAY.sub}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none relative w-full flex-1">
        {/* chibi keluar dari balik kue */}
        <AnimatePresence>
          {party && (
            <motion.div
              initial={{ opacity: 0, y: 90, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 z-20 w-[42vw] max-w-[190px] sm:right-8 sm:max-w-[220px]"
            >
              <Chibi pose="cake" float={!reduce} delay={0.2} />
            </motion.div>
          )}
        </AnimatePresence>

        <Teddy className="absolute bottom-2 left-1 h-9 w-9 opacity-70 sm:h-12 sm:w-12" delay={1} />
        <Bunny className="absolute bottom-6 left-12 h-8 w-8 opacity-70 sm:h-11 sm:w-11" delay={1.4} />
        <HappyStar className="absolute bottom-1 left-24 h-7 w-7 opacity-80 sm:h-9 sm:w-9" delay={0.6} />
      </div>

      <div className="pointer-events-auto relative z-30 mt-2 flex flex-col items-center gap-2.5">
        {stage === 'idle' ? (
          <>
            <button
              type="button"
              onClick={celebrate}
              className="btn-glow rounded-full bg-gradient-to-r from-rose via-[#e58ad2] to-lav px-7 py-3 text-[11.5px] font-bold uppercase tracking-[0.22em] text-[#2a0f28]"
            >
              {CANDLES.prep}
            </button>
            <p className="max-w-[24ch] text-center text-[9.5px] uppercase leading-relaxed tracking-[0.22em] text-white/35">
              {CANDLES.prepHint}
            </p>
          </>
        ) : stage === 'lighting' ? (
          <p className="max-w-[24ch] text-center text-[9.5px] uppercase leading-relaxed tracking-[0.22em] text-white/35">
            {BIRTHDAY.hint}
          </p>
        ) : stage === 'blow' ? (
          <div className="flex flex-col items-center gap-2.5">
            {micState !== 'live' && (
              <button
                type="button"
                onClick={startMic}
                className="btn-glow rounded-full bg-gradient-to-r from-rose/90 to-lav/90 px-6 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#2a0f28]"
              >
                {CANDLES.blowMic}
              </button>
            )}
            <button
              type="button"
              onPointerDown={holdDown}
              onPointerUp={holdUp}
              onPointerLeave={holdUp}
              onPointerCancel={holdUp}
              className="relative touch-none overflow-hidden rounded-full border border-blush/40 bg-white/[0.06] px-6 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur"
            >
              <span
                className="absolute inset-y-0 left-0 bg-gradient-to-r from-rose/45 to-lav/45 transition-[width] duration-100"
                style={{ width: `${Math.round(held * 100)}%` }}
              />
              <span className="relative">{micState === 'denied' ? CANDLES.micDenied : CANDLES.blowHold}</span>
            </button>
            {micState === 'live' && (
              <div className="h-1 w-32 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blush to-lav transition-[width] duration-100"
                  style={{ width: `${Math.round(blowPower * 100)}%` }}
                />
              </div>
            )}
          </div>
        ) : (
          <motion.button
            type="button"
            onClick={onNext}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.2, duration: 1 }}
            className="btn-glow rounded-full border border-blush/40 bg-white/[0.06] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur"
          >
            Satu scene lagi ♡
          </motion.button>
        )}
      </div>
    </div>
  );
}
