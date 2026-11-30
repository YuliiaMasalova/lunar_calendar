import { useTranslation } from 'react-i18next';
import { useLocation } from '../context/LocationContext';
import { formatLatitude } from '../utils/format';

// Portfolio links: the design, the code and the component library behind this app.
const LINKS = [
  { label: 'Figma', href: 'https://www.figma.com/design/M1VsbaOwwPoa1l5fpOIJq4/lunar_calendar' },
  { label: 'GitHub', href: 'https://github.com/YuliiaMasalova/lunar_calendar' },
  { label: 'Storybook', href: 'https://main--6ab63463ff05c3364eaf4654.chromatic.com/' },
];
const ASTRONOMY_ENGINE = 'https://github.com/cosinekitty/astronomy';

const LINK =
  'text-text-secondary underline-offset-4 transition-colors hover:text-accent hover:underline';

/**
 * SPEC §5.1 — shared footer. Left: author credit with links to the design, code and
 * Storybook, and an honest note on where the numbers come from. Right: the active
 * location coordinates and copyright.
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
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            <span>{t('footer.credit')}</span>
            <span aria-hidden="true" className="hidden md:inline">
              ·
            </span>
            <nav aria-label={t('footer.linksLabel')} className="flex flex-wrap gap-x-12">
              {LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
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
