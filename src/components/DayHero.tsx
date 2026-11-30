import { useTranslation } from 'react-i18next';
import type { AstroData } from '../types/astro';
import { ZodiacIcon } from './ZodiacIcon';
import { HeroBackground } from './HeroBackground';

interface DayHeroProps {
  astro: AstroData;
  motto: string;
  eyebrow: string;
}

// A dark halo around the small hero lines: lifts them off the moon's bright dots.
const SHADOW = '[text-shadow:0_0_10px_theme(colors.bg.primary),0_0_2px_theme(colors.bg.primary)]';

/** SPEC §5.2.1 — hero block: glow + dotted moon in the real phase of the shown date. */
export function DayHero({ astro, motto, eyebrow }: DayHeroProps) {
  const { t } = useTranslation();
  const days = astro.lunar_days.join('/');
  const signName = t(`zodiac.${astro.zodiac_sign}`);
  const transitionName = astro.zodiac_transition_sign
    ? t(`zodiac.${astro.zodiac_transition_sign}`)
    : null;

  return (
    // md:py-[110px]: the Figma hero leaves 476px between header and category chips, so the
    // background moon sits fully clear of both instead of sliding under the sticky header
    // and over the chips.
    <section className="relative px-16 py-40 text-center md:py-[110px]">
      <HeroBackground phaseAngle={astro.moon_phase_angle} latitude={astro.location.lat} />
      <div className="relative z-10 flex flex-col items-center gap-16">
        {/* Shade between the moon and the text (inside this stacking context, so it sits
            above the moon but below the words). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-48 -inset-y-40 -z-10 bg-hero-scrim opacity-60 md:opacity-100"
        />
        <p className={`text-label-sm uppercase tracking-[0.2em] text-status-favorable ${SHADOW}`}>
          {eyebrow}
        </p>

        <h1 className="text-display-cal text-text-primary md:text-display-lunar">
          {t('daily:lunarDay', { days })}
        </h1>

        <div className={`flex flex-wrap items-center justify-center gap-8 text-accent ${SHADOW}`}>
          <span className="text-label-md tracking-[0.15em]">{t('daily:moonIn')}</span>
          <span className="flex items-center gap-8 text-label-md tracking-[0.15em]">
            {signName.toUpperCase()}
            <ZodiacIcon sign={astro.zodiac_sign} title={signName} />
          </span>
          {transitionName && astro.zodiac_transition_sign && (
            <span className="flex items-center gap-8 text-label-md tracking-[0.15em]">
              ➔ {transitionName.toUpperCase()}
              <ZodiacIcon sign={astro.zodiac_transition_sign} title={transitionName} />
            </span>
          )}
        </div>

        <p className={`max-w-2xl text-label-md-regular text-text-secondary ${SHADOW}`}>{motto}</p>
      </div>
    </section>
  );
}
