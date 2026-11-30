import type { Meta, StoryObj } from '@storybook/react-vite';
import { HeroBackground } from '../components/HeroBackground';

/**
 * Hero backdrop: glow + dotted moon lit in the real phase of the date.
 * phaseAngle 0 = New, 90 = First Quarter, 180 = Full, 270 = Last Quarter;
 * a negative latitude mirrors the lit side (southern hemisphere).
 */
const meta = {
  title: 'Hero/HeroBackground',
  component: HeroBackground,
  parameters: { layout: 'fullscreen' },
  args: { phaseAngle: 180, latitude: 50.45 },
  argTypes: { phaseAngle: { control: { type: 'range', min: 0, max: 360, step: 1 } } },
  decorators: [
    (Story) => (
      <div className="relative flex h-[680px] items-center justify-center bg-bg-primary">
        <Story />
        <span className="relative z-10 text-display-lunar text-text-primary">15</span>
      </div>
    ),
  ],
} satisfies Meta<typeof HeroBackground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullMoon: Story = {};
export const WaxingCrescent: Story = { args: { phaseAngle: 45 } };
export const FirstQuarter: Story = { args: { phaseAngle: 90 } };
export const WaningGibbous: Story = { args: { phaseAngle: 232 } };
export const NewMoon: Story = { args: { phaseAngle: 2 } };
/** Same date seen from the southern hemisphere: the crescent is lit on the other side. */
export const SouthernHemisphere: Story = { args: { phaseAngle: 45, latitude: -33.9 } };

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
  parameters: { chromatic: { viewports: [390] } },
};
