import { useTranslation } from 'react-i18next';
import { useLocation } from '../context/LocationContext';
import { formatLatitude } from '../utils/format';

const ASTRONOMY_ENGINE = 'https://github.com/cosinekitty/astronomy';

const LINK =
  'text-text-secondary underline-offset-4 transition-colors hover:text-accent hover:underline';

/**
 * SPEC §5.1 — shared footer. Left: author credit and an honest note on where the
 * numbers come from. Right: the active location coordinates and copyright.
 */
export function Footer() {
  const { t } = useTranslation();
  const { location } = useLocation();
  const lonHemi = location.lon >= 0 ? 'E' : 'W';
  const coords = `${location.city} ${formatLatitude(location.lat)} ${Math.abs(location.lon).toFixed(2)}° ${lonHemi}`;

  return (
    <footer className="mt-48 border-t border-border-secondary">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-16 px-16 py-24 text-caption-sm text-text-tertiary md:flex-row md:items-center md:justify-between md:px-32">
        <div className="flex flex-col gap-4">
          <p>{t('footer.credit')}</p>
          <p>
            {t('footer.calcPrefix')}{' '}
            <a href={ASTRONOMY_ENGINE} target="_blank" rel="noopener noreferrer" className={LINK}>
              astronomy-engine
            </a>{' '}
            · {t('footer.calcDetails')}
          </p>
        </div>
        <span>{t('footer.copyright', { coords, year: new Date().getFullYear() })}</span>
      </div>
    </footer>
  );
}
