import { MoonSphere } from './MoonSphere';

interface HeroBackgroundProps {
  /** Sun–Moon elongation for the shown date (0 New … 180 Full … 360). */
  phaseAngle: number;
  /** Observer latitude (mirrors the lit side south of the equator). */
  latitude: number;
}

/**
 * Decorative hero backdrop (SPEC §5.2.1): a radial purple glow behind a dotted moon
 * that shows the real phase of the shown date. The former orbital rings were replaced
 * by the moon — it is the Moon, not a planet with orbits. Purely decorative -> aria-hidden.
 * A gentle radial mask (86%->100%) softens the square edge into the page and the stars.
 */
export function HeroBackground({ phaseAngle, latitude }: HeroBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[86vw] max-w-[300px] -translate-x-1/2 -translate-y-1/2 [mask-image:radial-gradient(circle,black_86%,transparent_100%)] md:max-w-[580px]"
    >
      {/* Radial purple glow (Figma "Gradient", effect/glow/color-purple #a88bff26).
          Its upper part reaches under the translucent sticky header, which cut it off with a
          hard line. A vertical fade (transparent at the very top -> full by 35%) melts it into
          the page background instead; the glow centre (40%) is unaffected. */}
      <div className="absolute inset-0 rounded-full bg-hero-glow [mask-image:linear-gradient(to_bottom,transparent_0%,black_35%)]" />

      <MoonSphere phaseAngle={phaseAngle} latitude={latitude} />
    </div>
  );
}
