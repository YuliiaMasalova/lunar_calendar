import { useTranslation } from 'react-i18next';
import type { AstroData } from '../types/astro';
import { ZodiacIcon } from './ZodiacIcon';
import { HeroBackground } from './HeroBackground';

interface DayHeroProps {
  astro: AstroData;
  motto: string;
  eyebrow: string;
  /** Symbol of each active lunar day, in order (one entry per day of a double/triple day). */
  symbols?: { lunarDay: number; symbol: string }[];
}

// A dark halo around the small hero lines: lifts them off the moon's bright dots.
const SHADOW = '[text-shadow:0_0_10px_theme(colors.bg.primary),0_0_2px_theme(colors.bg.primary)]';

/** SPEC §5.2.1 — hero block: glow + dotted moon in the real phase of the shown date. */
export function DayHero({ astro, motto, eyebrow, symbols = [] }: DayHeroProps) {
  const { t } = useTranslation();
  const days = astro.lunar_days.join('/');
  const signName = t(`zodiac.${astro.zodiac_sign}`);
  const transitionName = astro.zodiac_transition_sign
    ? t(`zodiac.${astro.zodiac_transition_sign}`)
    : null;

  return (
    // md:py-[70px]: the Figma hero leaves 476px between header and category chips (24px page
    // padding + section + 24px gap), so the 288px text block gets 70px above and below and
    // the background moon (418px) sits clear of the sticky header and the chips.
    <section className="relative px-16 py-40 text-center md:py-[70px]">
      <HeroBackground phaseAngle={astro.moon_phase_angle} latitude={astro.location.lat} />
      {/* Figma hero-text 36:817 (desktop) / Celestial orb 278:4572 (mobile): eyebrow -32-> lunar
          day -40-> moon sign -8-> motto on desktop; an even 14px rhythm on phones. */}
      <div className="relative z-10 flex flex-col items-center gap-[14px] md:gap-32">
        {/* Shade between the moon and the text (inside this stacking context, so it sits
            above the moon but below the words). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-48 -inset-y-40 -z-10 bg-hero-scrim opacity-60 md:opacity-100"
        />
        {/* label/md 16/24 Medium (meta/sm 12/18 on phones), heading-accent, no tracking. */}
        <p className={`text-meta-sm uppercase text-text-heading-accent md:text-label-md ${SHADOW}`}>
          {eyebrow}
        </p>

        <div className="flex flex-col items-center gap-[14px] md:gap-40">
          {/* Lunar day + its symbol (the symbol is not in Figma; it uses the hero's type ramp). */}
          <div className="flex flex-col items-center gap-[14px] md:gap-8">
            <h1 className="text-display-cal text-text-primary md:text-display-lunar">
              {t('daily:lunarDay', { days })}
            </h1>

            {/* With several lunar days each symbol is prefixed by its day so it is clear which
                is which. Phones: label and each day on their own lines; wider: one line. */}
            {symbols.length > 0 && (
              <p
                className={`flex flex-col items-center gap-4 text-meta-sm md:flex-row md:flex-wrap md:items-baseline md:justify-center md:gap-x-12 md:text-label-md ${SHADOW}`}
              >
                <span className="uppercase text-text-tertiary">{t('daily:symbolOfDay')}</span>
                {symbols.map((s, i) => (
                  <span key={s.lunarDay} className="text-text-primary">
                    {symbols.length > 1 && (
                      <span className="text-text-tertiary">
                        {s.lunarDay} {t('calendar:lunarDaySuffix')} —{' '}
                      </span>
                    )}
                    {s.symbol}
                    {i < symbols.length - 1 && (
                      <span className="ml-12 hidden text-text-tertiary md:inline">/</span>
                    )}
                  </span>
                ))}
              </p>
            )}
          </div>

          <div className="flex flex-col items-center gap-[14px] md:gap-8">
            {/* Desktop: typography/label/lg 24/32 Medium, tracking 0.05em, 24px glyph (was Figma
                32/48 SemiBold; reduced so it does not compete with the title, Figma updated).
                Phones: meta/sm 12/18, tracking 0.1px, 20px glyph. Colour link-default. */}
            <div
              className={`flex flex-wrap items-center justify-center gap-4 text-meta-sm uppercase tracking-[0.1px] text-accent md:gap-12 md:text-label-lg md:tracking-[0.05em] ${SHADOW}`}
            >
              <span className="flex items-center gap-4 md:gap-12">
                {t('daily:moonIn')} {signName.toUpperCase()}
                <ZodiacIcon
                  sign={astro.zodiac_sign}
                  title={signName}
                  size={24}
                  className="h-20 w-20 md:h-24 md:w-24"
                />
              </span>
              {transitionName && astro.zodiac_transition_sign && (
                <span className="flex items-center gap-4 md:gap-12">
                  ➔ {transitionName.toUpperCase()}
                  <ZodiacIcon
                    sign={astro.zodiac_transition_sign}
                    title={transitionName}
                    size={24}
                    className="h-20 w-20 md:h-24 md:w-24"
                  />
                </span>
              )}
            </div>

            {/* label/md 16/24 Medium on desktop; caption/sm 12/18 Regular, tracking 0.25px on
                phones. Colour body-primary. */}
            <p
              className={`max-w-2xl text-caption-sm tracking-[0.25px] text-text-secondary md:text-label-md md:tracking-normal ${SHADOW}`}
            >
              {motto}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
