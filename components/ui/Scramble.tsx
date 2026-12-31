'use client';

import { useEffect, useState } from 'react';

/**
 * Teks yang "diacak" dulu (glyph acak) lalu pelan-pelan mengunci jadi kata asli.
 * Ringan: satu interval, tanpa dependensi.
 */
const GLYPHS = '✦✧·♡*+.,ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function Scramble({
  text,
  className,
  delay = 120,
  speed = 1
}: {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
}) {
  const [out, setOut] = useState(() =>
    text.replace(/[^ ]/g, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)])
  );

  useEffect(() => {
    const startAt = performance.now() + delay;
    const perChar = 58 / Math.max(0.25, speed);
    const id = window.setInterval(() => {
      const t = performance.now() - startAt;
      if (t < 0) return;
      const locked = Math.floor(t / perChar);
      if (locked >= text.length) {
        setOut(text);
        window.clearInterval(id);
        return;
      }
      setOut(
        text
          .split('')
          .map((ch, i) => (ch === ' ' || i < locked ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join('')
      );
    }, 50);
    return () => window.clearInterval(id);
  }, [delay, speed, text]);

  return (
    <span className={className} aria-label={text}>
      {out}
    </span>
  );
}
