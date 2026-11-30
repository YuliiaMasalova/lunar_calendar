import type { Meta, StoryObj } from '@storybook/react-vite';
import { DayHero } from '../components/DayHero';
import { astro15, astroDouble, astroTriple, content15, content1 } from './_fixtures';

const EYEBROW = 'НЕБЕСНЫЙ ПРОГНОЗ НА СЕГОДНЯ';

// Symbols of the day (RU knowledge base) for the fixtures' lunar days.
const SYMBOL_15 = [{ lunarDay: 15, symbol: 'Змей, Шакал' }];
const SYMBOL_DOUBLE = [
  { lunarDay: 20, symbol: 'Орёл' },
  { lunarDay: 21, symbol: 'Конь, Колесница' },
];
const SYMBOL_TRIPLE = [
  { lunarDay: 29, symbol: 'Гидра, Спрут' },
  { lunarDay: 1, symbol: 'Светильник' },
  { lunarDay: 2, symbol: 'Рог изобилия' },
];

const meta = {
  title: 'Daily/DayHero',
  component: DayHero,
  parameters: { layout: 'fullscreen' },
  tags: ['autodocs'],
} satisfies Meta<typeof DayHero>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Single lunar day, full moon, Pisces → Aries transit (SPEC §5.2.1). */
export const SingleDay: Story = {
  args: { astro: astro15, motto: content15.motto, eyebrow: EYEBROW, symbols: SYMBOL_15 },
};

/** Double lunar day (SPEC §7.1). */
export const DoubleDay: Story = {
  args: { astro: astroDouble, motto: content1.motto, eyebrow: EYEBROW, symbols: SYMBOL_DOUBLE },
};

/** Triple lunar day — 29/1/2 (SPEC §7.1). */
export const TripleDay: Story = {
  args: { astro: astroTriple, motto: content1.motto, eyebrow: '15 ОКТЯБРЯ 2027', symbols: SYMBOL_TRIPLE },
};

/** Mobile hero (Figma 278:4539): lunar day 32px on one line, smaller orbit rings. */
export const Mobile: Story = {
  args: { astro: astro15, motto: content15.motto, eyebrow: EYEBROW, symbols: SYMBOL_15 },
  globals: { viewport: { value: 'mobile', isRotated: false } },
};

/** Mobile hero with the longest label (triple lunar day) — must not overflow 390px. */
export const MobileTripleDay: Story = {
  args: { astro: astroTriple, motto: content1.motto, eyebrow: '15 ОКТЯБРЯ 2027', symbols: SYMBOL_TRIPLE },
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
