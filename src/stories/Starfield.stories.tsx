import type { Meta, StoryObj } from '@storybook/react-vite';
import { Starfield } from '../components/Starfield';

/**
 * Full-page starry sky (fixed, behind all content). Move the mouse to see the parallax;
 * some stars twinkle. Chromatic and reduced motion get one still frame.
 */
const meta = {
  title: 'Hero/Starfield',
  component: Starfield,
  parameters: { layout: 'fullscreen' },
  decorators: [
    (Story) => (
      <div className="relative h-screen">
        <Story />
        <div className="flex h-full items-center justify-center">
          <p className="text-display-lunar text-text-primary">AuraLunar</p>
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof Starfield>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile' } },
  parameters: { chromatic: { viewports: [390] } },
};
