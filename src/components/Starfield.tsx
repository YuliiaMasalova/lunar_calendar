import { useEffect, useRef } from 'react';
import { isTouchOnly, motionAllowed, pointerTarget, seededRandom } from '../utils/motion';

/**
 * Full-page starry sky behind all content (fixed, decorative, aria-hidden).
 *
 * Three depth layers — far (tiny, dim, still), mid (some twinkle), near (brighter) — plus a
 * few bright stars with diffraction spikes, kept to the left/right edges so they never sit
 * under the hero title. The sky is quiet on purpose: the hero moon is the focal point.
 *
 * Motion: rare, slow twinkle and a mouse parallax where nearer layers shift further (depth).
 * Touch devices get a very slow drift instead of parallax. With reduced motion (or frozen
 * for Chromatic) a single still frame is drawn. The loop pauses while the tab is hidden.
 */

interface Star {
  x: number; // 0…1 of the viewport (slightly beyond, so parallax never shows an edge)
  y: number;
  r: number; // css px
  alpha: number;
  layer: 0 | 1 | 2;
  tint: boolean; // faint lavender, echoing the accent purple
  twinkle: number; // 0 = steady, else angular speed (rad/s)
  phase: number;
}

interface Flare {
  x: number;
  y: number;
  size: number; // spike half-length, css px
  phase: number;
}

// Parallax reach per layer (css px at the screen edge); flares move with the near layer.
const PARALLAX = [3, 7, 12] as const;
const SEED = 20261130;

function buildSky(width: number, height: number): { stars: Star[]; flares: Flare[] } {
  const rand = seededRandom(SEED);
  const mobile = width < 768;
  const count = Math.round(
    Math.min(mobile ? 260 : 650, Math.max(150, (width * height) / (mobile ? 3200 : 2400))),
  );

  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    const roll = rand();
    const layer: Star['layer'] = roll < 0.7 ? 0 : roll < 0.94 ? 1 : 2;
    const base = [
      { r: [0.45, 0.85], a: [0.12, 0.38] },
      { r: [0.75, 1.2], a: [0.3, 0.58] },
      { r: [1.1, 1.6], a: [0.5, 0.8] },
    ][layer];
    stars.push({
      x: -0.03 + rand() * 1.06,
      y: -0.03 + rand() * 1.06,
      r: base.r[0] + rand() * (base.r[1] - base.r[0]),
      alpha: base.a[0] + rand() * (base.a[1] - base.a[0]),
      layer,
      tint: rand() < 0.15,
      // Only some mid/near stars twinkle, each at its own slow rate (period 2–6 s).
      twinkle: layer > 0 && rand() < 0.35 ? (Math.PI * 2) / (2 + rand() * 4) : 0,
      phase: rand() * Math.PI * 2,
    });
  }

  // Bright spiked stars: outer columns only, away from the centred hero text.
  const flares: Flare[] = [];
  const flareCount = mobile ? 2 : 4;
  for (let i = 0; i < flareCount; i++) {
    const left = i % 2 === 0;
    flares.push({
      x: left ? 0.05 + rand() * 0.2 : 0.75 + rand() * 0.2,
      y: 0.1 + rand() * 0.8,
      size: (mobile ? 7 : 9) + rand() * (mobile ? 6 : 12),
      phase: rand() * Math.PI * 2,
    });
  }
  return { stars, flares };
}

function drawFlare(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, k: number) {
  // Soft halo.
  const halo = ctx.createRadialGradient(x, y, 0, x, y, size * 0.6);
  halo.addColorStop(0, `rgba(255,255,255,${0.35 * k})`);
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - size, y - size, size * 2, size * 2);

  // Four diffraction spikes, slightly rotated like the reference, longer on one axis.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  for (const [len, w] of [
    [size, 0.9],
    [size * 0.6, 0.7],
  ] as const) {
    for (const dir of [0, Math.PI / 2]) {
      ctx.save();
      ctx.rotate(dir);
      const g = ctx.createLinearGradient(-len, 0, len, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, `rgba(255,255,255,${0.85 * k})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-len, -w / 2, len * 2, w);
      ctx.restore();
    }
  }
  ctx.restore();

  // Bright core.
  ctx.fillStyle = `rgba(255,255,255,${k})`;
  ctx.beginPath();
  ctx.arc(x, y, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const animate = motionAllowed();
    const touch = isTouchOnly();
    const pointer = pointerTarget();
    const eased = { x: 0, y: 0 };
    let sky = buildSky(window.innerWidth, window.innerHeight);
    let width = 0;
    let height = 0;
    let frame = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sky = buildSky(width, height);
    };

    const draw = (timeMs: number) => {
      const t = timeMs / 1000;
      if (animate && !touch) {
        // Ease toward the cursor so the sky glides rather than jumps.
        eased.x += (pointer.x - eased.x) * 0.05;
        eased.y += (pointer.y - eased.y) * 0.05;
      } else if (animate && touch) {
        // No cursor on touch screens: a barely-there drift keeps the sky alive.
        eased.x = Math.sin(t / 40) * 0.6;
        eased.y = Math.cos(t / 55) * 0.6;
      }

      ctx.clearRect(0, 0, width, height);
      for (const s of sky.stars) {
        const shift = PARALLAX[s.layer];
        const x = s.x * width - eased.x * shift;
        const y = s.y * height - eased.y * shift;
        const tw = s.twinkle && animate ? 0.55 + 0.45 * Math.sin(t * s.twinkle + s.phase) : 1;
        const a = s.alpha * tw;
        ctx.fillStyle = s.tint ? `rgba(201,184,255,${a})` : `rgba(255,255,255,${a})`;
        ctx.beginPath();
        ctx.arc(x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const f of sky.flares) {
        const x = f.x * width - eased.x * PARALLAX[2];
        const y = f.y * height - eased.y * PARALLAX[2];
        const k = animate ? 0.75 + 0.25 * Math.sin(t * 0.8 + f.phase) : 0.9;
        drawFlare(ctx, x, y, f.size, k);
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (animate && !document.hidden) frame = requestAnimationFrame(loop);
      else draw(0);
    };
    const onResize = () => {
      resize();
      start();
    };

    resize();
    start();
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
