import type { Meta, StoryObj } from '@storybook/react-vite'
import { Block, Labeled, Row, Stack } from '../../catalog/Catalog'
import { LogomarkKpi } from './LogomarkKpi'

const SIZES = [28, 32, 36] as const

/** Logomark-Matrix · Pitonize 58119:45. */
const meta = {
  title: 'Components/LogomarkKpi',
  component: LogomarkKpi,
  tags: ['autodocs'],
  args: {
    type: 'default',
    size: 36,
    label: 'Моя матрица',
  },
  argTypes: {
    type: { control: 'inline-radio', options: ['default', 'linear'] },
    size: { control: 'inline-radio', options: SIZES },
    label: { control: 'text' },
    children: { control: false },
  },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof LogomarkKpi>

export default meta
type Story = StoryObj<typeof meta>

/** 36 — шапка развёрнутого Sidebar. */
export const Size36: Story = { args: { size: 36, type: 'linear' } }
/** 28 — шапка свёрнутого Sidebar. */
export const Size28: Story = { args: { size: 28 } }

/** Оба варианта знака. */
export const AllVariants: Story = {
  parameters: { layout: 'padded' },
  render: () => (
    <Stack>
      {(['linear', 'default'] as const).map((type) => (
        <Block key={type} title={type}>
          <Row>
            {SIZES.map((size) => (
              <Labeled key={size} label={String(size)}>
                <LogomarkKpi type={type} size={size} />
              </Labeled>
            ))}
          </Row>
        </Block>
      ))}
    </Stack>
  ),
}
