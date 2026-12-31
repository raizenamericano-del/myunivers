/**
 * Jembatan kecil antara overlay DOM dan scene tiga dimensi di chapter "Hati Sinta".
 * Dipakai supaya gerakan jari tidak memicu re-render React tiap frame.
 */
export type PlaygroundPointer = { x: number; y: number; active: boolean };

export const playground: {
  pointer: PlaygroundPointer;
  burst: { id: number; x: number; y: number };
  fireBurst: (x: number, y: number) => void;
} = {
  pointer: { x: 0, y: 0, active: false },
  burst: { id: 0, x: 0, y: 0 },
  fireBurst(x: number, y: number) {
    playground.burst = { id: playground.burst.id + 1, x, y };
  }
};
