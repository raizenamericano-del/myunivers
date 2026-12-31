'use client';

import { motion, useReducedMotion } from 'framer-motion';

/**
 * Tanda tangan "ditulis tangan": teks disingkap dengan sapuan mask,
 * lalu garis bawah berlekuk digambar seperti pakai pena.
 */
export function Handwriting({
  text,
  className,
  delay = 0.2,
  swash = true
}: {
  text: string;
  className?: string;
  delay?: number;
  swash?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <span className="relative inline-block">
      <motion.span
        className={className}
        initial={reduce ? undefined : { clipPath: 'inset(0 100% 0 0)' }}
        animate={reduce ? undefined : { clipPath: 'inset(0 0% 0 0)' }}
        transition={{ delay, duration: 1.5, ease: [0.35, 0.02, 0.15, 1] }}
        style={{ display: 'inline-block' }}
      >
        {text}
      </motion.span>

      {swash && (
        <svg
          viewBox="0 0 120 10"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-1 left-0 h-[7px] w-full overflow-visible"
          aria-hidden
        >
          <motion.path
            d="M2 6 C 22 2, 40 9, 58 5 S 96 2, 117 6"
            fill="none"
            stroke="url(#hwGrad)"
            strokeWidth="1.6"
            strokeLinecap="round"
            initial={reduce ? undefined : { pathLength: 0, opacity: 0 }}
            animate={reduce ? undefined : { pathLength: 1, opacity: 0.9 }}
            transition={{ delay: delay + 1.1, duration: 0.9, ease: 'easeInOut' }}
          />
          <defs>
            <linearGradient id="hwGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff9ed0" />
              <stop offset="100%" stopColor="#c9a7ff" />
            </linearGradient>
          </defs>
        </svg>
      )}
    </span>
  );
}
