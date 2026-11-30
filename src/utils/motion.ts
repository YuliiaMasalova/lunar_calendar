/**
 * Decorative motion helpers shared by the starfield and the hero moon (SPEC §8).
 * Motion runs only when the user has not asked to reduce it and nothing has frozen it
 * (Storybook freezes it for Chromatic so visual snapshots are stable).
 */

let frozen = false;

/** Render decorative canvases as a single still frame from now on. */
export function freezeMotion(): void {
  frozen = true;
}

export function motionAllowed(): boolean {
  if (frozen || typeof window === 'undefined') return false;
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Touch-first device (no hover): no cursor to follow, so no parallax. */
export function isTouchOnly(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;
}

// --- cursor -----------------------------------------------------------------

const target = { x: 0, y: 0 };
let listening = false;

/**
 * Mouse position normalised to -1…1 from the viewport centre (0,0 when the mouse never
 * moved). One passive listener for the whole app; each canvas eases toward it on its own.
 */
export function pointerTarget(): Readonly<{ x: number; y: number }> {
  if (!listening && typeof window !== 'undefined') {
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return;
        target.x = (e.clientX / window.innerWidth) * 2 - 1;
        target.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true },
    );
    listening = true;
  }
  return target;
}

// --- deterministic randomness ----------------------------------------------

/** Seeded PRNG (mulberry32): the sky and the moon surface look the same on every visit. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
