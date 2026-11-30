import { useEffect, useRef } from 'react';
import { isTouchOnly, motionAllowed, pointerTarget, seededRandom } from '../utils/motion';

interface MoonSphereProps {
  /** Sun–Moon elongation in degrees: 0 New, 90 First Quarter, 180 Full, 270 Last Quarter. */
  phaseAngle: number;
  /** Observer latitude: south of the equator the lit side is mirrored. */
  latitude: number;
}

/**
 * The hero moon: a sphere of dots lit from the side where the Sun really is for the chosen
 * date, so the lit part matches the actual phase. Darker "maria" patches make it read as the
 * Moon; the night side stays faintly visible (earthshine) so the round shape never vanishes.
 *
 * It turns slowly (one turn in ~2 minutes) and shifts a little with the mouse — more than the
 * stars, because it is the nearest object. Reduced motion / Chromatic: one still frame.
 * Purely decorative (aria-hidden); pauses when scrolled out of view or the tab is hidden.
 */

const TURN_SECONDS = 110;
const TILT = -0.22; // rad, so the dots are not lined up with the screen
const PARALLAX_PX = 12;
const SPHERE = 0.36; // radius as a share of the canvas side

// Rough near-side maria: [longitude°, latitude°, radius°, darkness].
const MARIA: [number, number, number, number][] = [
  [-18, 32, 20, 0.6], // Imbrium
  [18, 27, 13, 0.6], // Serenitatis
  [32, 8, 16, 0.58], // Tranquillitatis
  [-55, 12, 30, 0.5], // Procellarum
  [-40, -8, 18, 0.45], // Procellarum (south)
  [60, 16, 9, 0.62], // Crisium
  [-18, -22, 13, 0.45], // Nubium
  [48, -6, 11, 0.5], // Fecunditatis
  [26, -16, 9, 0.4], // Nectaris
  [5, 48, 10, 0.4], // Frigoris
];

interface Dot {
  x: number;
  y: number;
  z: number;
  albedo: number;
}

function vec(lonDeg: number, latDeg: number): [number, number, number] {
  const lon = (lonDeg * Math.PI) / 180;
  const lat = (latDeg * Math.PI) / 180;
  return [Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)];
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/** Evenly spread dots (Fibonacci sphere) with a little jitter and a seeded surface. */
function buildDots(count: number): Dot[] {
  const rand = seededRandom(7);
  const maria = MARIA.map(([lon, lat, r, d]) => ({
    c: vec(lon, lat),
    cosR: Math.cos((r * Math.PI) / 180),
    cosCore: Math.cos((r * 0.55 * Math.PI) / 180),
    d,
  }));
  const golden = Math.PI * (3 - Math.sqrt(5));
  const dots: Dot[] = [];
  for (let i = 0; i < count; i++) {
    const y0 = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y0 * y0);
    const th = i * golden;
    // Jitter breaks up the Fibonacci spiral so the surface reads as grain, not a pattern.
    const j = 0.035;
    let x = Math.cos(th) * ring + (rand() - 0.5) * j;
    let y = y0 + (rand() - 0.5) * j;
    let z = Math.sin(th) * ring + (rand() - 0.5) * j;
    const len = Math.hypot(x, y, z);
    x /= len;
    y /= len;
    z /= len;

    let albedo = 0.92 + (rand() - 0.5) * 0.3;
    for (const m of maria) {
      const d = x * m.c[0] + y * m.c[1] + z * m.c[2];
      albedo -= m.d * smoothstep(m.cosR, m.cosCore, d);
    }
    dots.push({ x, y, z, albedo: Math.min(1, Math.max(0.22, albedo)) });
  }
  return dots;
}

export function MoonSphere({ phaseAngle, latitude }: MoonSphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const animate = motionAllowed();
    const touch = isTouchOnly();
    const pointer = pointerTarget();
    const eased = { x: 0, y: 0 };

    // Sun direction in view space (viewer looks along -z). Waxing = lit on the right in
    // the northern hemisphere; mirrored in the southern one.
    const phi = (phaseAngle * Math.PI) / 180;
    const hemi = latitude < 0 ? -1 : 1;
    const sun = [Math.sin(phi) * hemi, 0, -Math.cos(phi)] as const;
    const illumination = (1 - Math.cos(phi)) / 2;

    let side = 0;
    let dots: Dot[] = [];
    let frame = 0;
    let visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      side = canvas.clientWidth;
      canvas.width = Math.round(side * dpr);
      canvas.height = Math.round(side * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = side * SPHERE;
      // ~one dot per 70 px² of surface: dense on desktop, lighter on phones.
      const count = Math.round(Math.min(6500, Math.max(1500, (4 * Math.PI * r * r) / 70)));
      if (count !== dots.length) dots = buildDots(count);
    };

    const draw = (timeMs: number) => {
      const t = timeMs / 1000;
      if (animate && !touch) {
        eased.x += (pointer.x - eased.x) * 0.05;
        eased.y += (pointer.y - eased.y) * 0.05;
      }
      const R = side * SPHERE;
      const cx = side / 2 - eased.x * PARALLAX_PX;
      const cy = side / 2 - eased.y * PARALLAX_PX;
      const dotScale = Math.min(1.1, Math.max(0.65, R / 200));

      ctx.clearRect(0, 0, side, side);

      // Soft purple halo, a bit stronger and shifted toward the lit limb.
      const hx = cx + sun[0] * R * 0.1;
      // Outer radius stays inside the canvas (R*1.3 < side/2 incl. parallax), so it never
      // ends in a straight line at the canvas edge.
      const halo = ctx.createRadialGradient(hx, cy, R * 0.9, hx, cy, R * 1.28);
      halo.addColorStop(0, `rgba(168,139,255,${0.05 + 0.1 * illumination})`);
      halo.addColorStop(1, 'rgba(168,139,255,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, side, side);

      const a = animate ? (t * Math.PI * 2) / TURN_SECONDS : 0.6;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const ct = Math.cos(TILT);
      const st = Math.sin(TILT);

      for (const d of dots) {
        // Spin about the Moon's axis, then tilt toward the viewer.
        const x1 = d.x * ca + d.z * sa;
        const z1 = -d.x * sa + d.z * ca;
        const y2 = d.y * ct - z1 * st;
        const z2 = d.y * st + z1 * ct;
        if (z2 <= 0) continue; // far side

        const l = x1 * sun[0] + y2 * sun[1] + z2 * sun[2];
        const lit = smoothstep(-0.06, 0.2, l);
        const bright = d.albedo * (0.3 + 0.7 * Math.pow(Math.max(l, 0), 0.6)) * lit;
        const limb = 0.35 + 0.65 * z2;
        // Night side (earthshine): faint but sized so the whole sphere stays readable even
        // at a thin crescent. Capped overall so the text on top stays easy to read.
        const night = 0.2 * d.albedo * (0.55 + 0.45 * limb);
        const alpha = Math.min(0.62, Math.max(bright * limb * 0.8, night));
        const size = Math.max(0.6, 0.4 + 0.95 * bright) * dotScale * (0.6 + 0.4 * z2);

        // Lit dots are pale lavender-white, night-side dots a soft lavender.
        const r = Math.round(184 + (236 - 184) * lit);
        const g = Math.round(166 + (230 - 166) * lit);
        ctx.fillStyle = `rgba(${r},${g},255,${alpha})`;
        ctx.beginPath();
        ctx.arc(cx + x1 * R, cy - y2 * R, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (animate && visible && !document.hidden) frame = requestAnimationFrame(loop);
      else draw(performance.now());
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      start();
    });
    resizeObserver.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', start);

    resize();
    start();
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', start);
    };
  }, [phaseAngle, latitude]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}
