'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { VOICE } from '@/lib/texts';
import { useSettings } from '@/lib/settings';

/**
 * Kaset suara kecil di bawah surat. Kalau `public/audio/voice.mp3` belum ada,
 * kasetnya tetap tampil tapi menampilkan pesan manis — tidak pernah error.
 */
export function VoiceCassette({ src = '/audio/voice.mp3' }: { src?: string }) {
  const { play, duck } = useSettings();
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<'unknown' | 'ready' | 'missing'>('unknown');
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let alive = true;
    const probe = async () => {
      try {
        const res = await fetch(src, { method: 'HEAD' });
        const type = res.headers.get('content-type') ?? '';
        if (!alive) return;
        setState(res.ok && !type.includes('text/html') ? 'ready' : 'missing');
      } catch {
        if (alive) setState('missing');
      }
    };
    probe();
    return () => {
      alive = false;
    };
  }, [src]);

  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      play('click');
      return;
    }
    el.volume = 0.9;
    void el.play().then(() => {
      setPlaying(true);
      duck(0.25, 1.6);
      play('cork');
    });
  };

  if (state === 'missing') {
    return (
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.1 }}
        className="mt-3 max-w-[32ch] text-center text-[9px] uppercase leading-relaxed tracking-[0.22em] text-white/30"
      >
        {VOICE.missing}
      </motion.p>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1 }}
      className="mt-3 flex w-full max-w-[320px] items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.05] px-3 py-2 backdrop-blur"
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? VOICE.pause : VOICE.play}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose/90 to-lav/90 text-[12px] text-[#2a0f28]"
      >
        {playing ? '❚❚' : '▶'}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[9px] uppercase tracking-[0.26em] text-blush/75">
            {VOICE.label}
          </span>
          <span className="text-[8px] uppercase tracking-[0.22em] text-white/25">
            {VOICE.title}
          </span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blush to-lav transition-[width] duration-200"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
        <p className="mt-1 truncate text-[8.5px] uppercase tracking-[0.18em] text-white/25">
          {VOICE.caption}
        </p>
      </div>

      <audio
        ref={audio}
        src={src}
        preload="none"
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          if (el.duration) setProgress(el.currentTime / el.duration);
        }}
        onEnded={() => {
          setPlaying(false);
          setProgress(0);
        }}
        onError={() => setState('missing')}
      />
    </motion.div>
  );
}
