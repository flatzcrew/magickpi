import type { Meta, StoryObj } from '@storybook/react-vite'
import { KipiWidget } from './KipiWidget'

const meta = {
  title: 'Components/KipiWidget',
  component: KipiWidget,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof KipiWidget>
export default meta

/** Изолированный пример из веб-макета, не меняет сессию прототипа. */
export const Open: StoryObj<typeof meta> = {
  args: {
    initiallyOpen: true,
    respond: question => {
      if (/красн/i.test(question)) return 'В красной зоне — 2.\nСидоров Пётр С. — 78,6%\nОрлов Денис А. — 10,6%'
      if (/итог/i.test(question)) return 'Итог — 87,7%.'
      if (/согласов/i.test(question)) return 'На согласовании — 5 задач.'
      if (/уведом/i.test(question)) return 'Непрочитанных уведомлений — 3.'
      return 'В этом примере можно спросить «Кто в красной зоне?» или выбрать подсказку.'
    },
  },
  render: args => <div style={{ minHeight: '100vh', background: 'linear-gradient(115deg, var(--surface-s1), var(--surface-s3), var(--surface-s0))' }}><KipiWidget {...args} /></div>,
}
