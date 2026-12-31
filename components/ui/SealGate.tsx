'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSettings } from '@/lib/settings';

/**
 * Segel lilin sebelum masuk: harus ditekan & ditahan sampai retak.
 * Tidak ada kunci waktu — bisa dibuka kapan saja.
 */
const HOLD_MS = 1500;

export function SealGate({ onOpen }: { onOpen: () => void }) {
  const { play } = useSettings();
  const [progress, setProgress] = useState(0);
  const [broken, setBroken] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [showSkip, setShowSkip] = useState(false);

  // jaring pengaman: kalau 14 detik belum berhasil, kasih jalan lain
  useEffect(() => {
    const id = window.setTimeout(() => setShowSkip(true), 14000);
    return () => window.clearTimeout(id);
  }, []);
  const holding = useRef(false);
  const timer = useRef<number | null>(null);

  const tick = useCallback(() => {
    setProgress((p) => {
      const next = Math.min(1, p + 60 / HOLD_MS);
      if (next >= 1 && !broken) {
        setBroken(true);
        play('crack');
        window.setTimeout(() => setLeaving(true), 900);
        window.setTimeout(() => onOpen(), 1900);
      }
      return next;
    });
  }, [broken, onOpen, play]);

  useEffect(() => {
    if (broken) return;
    if (holding.current) {
      timer.current = window.setInterval(tick, 60);
    } else if (timer.current) {
      window.clearInterval(timer.current);
      timer.current = null;
      if (progress > 0) play('swish');
      setProgress((p) => (p > 0.98 ? p : 0));
    }
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [holding.current, broken, tick]);

  const down = () => {
    if (broken) return;
    holding.current = true;
    play('breath');
    timer.current = window.setInterval(tick, 60);
  };
  const up = () => {
    holding.current = false;
    if (timer.current) {
      window.clearInterval(timer.current);
      timer.current = null;
    }
    if (!broken && progress > 0) setProgress(0);
  };

  const ring = 2 * Math.PI * 54;

  return (
    <AnimatePresence>
      {!leaving && (
        <motion.div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-[#06030d] px-6"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9 }}
        >
          <div className="pointer-events-none absolute inset-0 css-stars opacity-60" />

          <motion.p
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 1.2 }}
            className="mb-8 text-center text-[9.5px] uppercase tracking-[0.34em] text-white/40"
          >
            sebuah universe kecil menunggu di balik segel ini
          </motion.p>

          <motion.button
            type="button"
            onPointerDown={down}
            onPointerUp={up}
            onPointerLeave={up}
            onPointerCancel={up}
            aria-label="Tekan dan tahan segel"
            className="relative flex h-[168px] w-[168px] touch-none items-center justify-center rounded-full"
            animate={broken ? { scale: [1, 1.12, 0.96], rotate: [0, -3, 4] } : { scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            {/* cincin progres */}
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="url(#sealGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray={ring}
                strokeDashoffset={ring * (1 - progress)}
                style={{ transition: 'stroke-dashoffset 120ms linear' }}
              />
              <defs>
                <linearGradient id="sealGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ff9ed0" />
                  <stop offset="100%" stopColor="#c9a7ff" />
                </linearGradient>
              </defs>
            </svg>

            {/* lilin */}
            <div
              className="relative flex h-[124px] w-[124px] items-center justify-center rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 34% 28%, #ff9fc4 0%, #e0629b 42%, #a63a70 78%, #7d2953 100%)',
                boxShadow:
                  'inset 0 6px 16px rgba(255,255,255,0.35), inset 0 -10px 18px rgba(60,10,40,0.55), 0 0 46px rgba(255,140,190,0.45)'
              }}
            >
              <span className="font-display text-[26px] tracking-[0.18em] text-[#5d1636]/85 drop-shadow-[0_1px_0_rgba(255,255,255,0.35)]">
                SINTA
              </span>

              {/* garis retak */}
              {broken && (
                <svg viewBox="0 0 124 124" className="absolute inset-0">
                  <motion.path
                    d="M62 6 L54 44 L70 58 L48 76 L62 118"
                    fill="none"
                    stroke="#2a0a1a"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.85 }}
                    transition={{ duration: 0.45 }}
                  />
                  <motion.path
                    d="M8 66 L40 60 L58 70 L92 62 L118 70"
                    fill="none"
                    stroke="#2a0a1a"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.7 }}
                    transition={{ duration: 0.42, delay: 0.06 }}
                  />
                </svg>
              )}
            </div>

            {/* pecahan */}
            {broken &&
              Array.from({ length: 14 }).map((_, i) => {
                const a = (i / 14) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    className="absolute h-1.5 w-1.5 rounded-[2px] bg-[#ff9fc4]"
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{
                      x: Math.cos(a) * (70 + (i % 4) * 16),
                      y: Math.sin(a) * (70 + (i % 3) * 18) + 40,
                      opacity: 0,
                      rotate: 180
                    }}
                    transition={{ duration: 1.1, ease: 'easeOut' }}
                  />
                );
              })}
          </motion.button>

          <motion.p
            className="mt-8 text-center text-[10px] uppercase tracking-[0.3em] text-white/45"
            animate={{ opacity: broken ? 0 : [0.35, 0.85, 0.35] }}
            transition={{ duration: 2.6, repeat: Infinity }}
          >
            {showSkip ? 'tekan & tahan segelnya, atau ketuk di sini' : 'tekan & tahan segelnya'}
          </motion.p>

          {showSkip && !broken && (
            <button
              type="button"
              onClick={() => {
                play('unlock');
                setBroken(true);
                window.setTimeout(() => setLeaving(true), 500);
                window.setTimeout(() => onOpen(), 1200);
              }}
              className="mt-4 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[9px] uppercase tracking-[0.26em] text-white/55 backdrop-blur"
            >
              buka saja ♡
            </button>
          )}

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: broken ? 1 : 0 }}
            transition={{ duration: 0.6 }}
            className="mt-8 font-display text-[clamp(1.1rem,4.6vw,1.6rem)] gradient-text glow-text"
          >
            terbuka ♡
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
