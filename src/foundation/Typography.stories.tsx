import type { Meta, StoryObj } from '@storybook/react-vite'
import { TextStyles, TypefaceVars } from './Foundation'

/**
 * Типографика: 84 TextStyle кита строкой-примером и слой Typeface/*, через который они привязаны к 🆎 Font.
 * Источник — src/tokens/typography.css. На ширине до 767px размеры подменяются мобильными (Typeface-1-Mobile).
 */
const meta = {
  title: 'Foundation/Typography',
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Все TextStyle. */
export const TextStylesAll: Story = { name: 'Text styles', render: () => <TextStyles /> }
/** Typeface/* — семейства, размеры, веса, межстрочные и трекинг для TextStyle. */
export const Typeface: Story = { render: () => <TypefaceVars /> }

const webStyles = [
  ['matrix-person-chip', 'ФИО в метке · Geist SemiBold · 12/16 · −0,5 px'],
  ['matrix-person-heading', 'ФИО в матрице · Geist SemiBold · 18/24 · −0,5 px'],
  ['matrix-person-subheading', 'Должность и компания в матрице · Geist Medium · 15/24 · −0,5 px'],
  ['matrix-person-name', 'ФИО · Geist SemiBold · 15/24 · −0,5 px'],
  ['matrix-person-compact', 'ФИО в меню · Geist SemiBold · 13/20 · −0,5 px'],
  ['matrix-person-role', 'Должность и компания · Geist Medium · 13/20 · −0,5 px'],
  [
    "matrix-geist-13-20-semibold",
    "Geist SemiBold · 13/20 · -1 px"
  ],
  [
    "matrix-geist-12-16-medium",
    "Geist Medium · 12/16 · -1 px"
  ],
  [
    "matrix-geist-13-24-semibold",
    "Geist SemiBold · 13/24 · -1 px"
  ],
  [
    "matrix-geist-12-16-semibold",
    "Geist SemiBold · 12/16 · -1 px"
  ],
  [
    "matrix-manrope-42-48-bold",
    "Manrope Bold · 42/48 · -1,5 px"
  ],
  [
    "matrix-geist-18-24-semibold",
    "Geist SemiBold · 18/24 · -1 px"
  ],
  [
    "matrix-geist-15-24-semibold",
    "Geist SemiBold · 15/24 · -1 px"
  ],
  [
    "matrix-geist-15-24-bold",
    "Geist Bold · 15/24 · -1 px"
  ],
  [
    "matrix-geist-18-24-medium",
    "Geist Medium · 18/24 · -1 px"
  ],
  [
    "matrix-geist-15-24-medium",
    "Geist Medium · 15/24 · -1 px"
  ],
  [
    "matrix-manrope-32-40-bold",
    "Manrope Bold · 32/40 · -1,5 px"
  ],
  [
    "matrix-geist-22-28-semibold",
    "Geist SemiBold · 22/28 · -1,5 px"
  ],
  [
    "matrix-manrope-32-40-medium",
    "Manrope Medium · 32/40 · -1,5 px"
  ],
  [
    "matrix-geist-13-24-bold",
    "Geist Bold · 13/24 · -1 px"
  ],
  [
    "matrix-manrope-76-80-bold",
    "Manrope Bold · 76/80 · -4 px"
  ],
  [
    "matrix-geist-22-28-medium",
    "Geist Medium · 22/28 · -1,5 px"
  ],
  [
    "matrix-manrope-32-40-semibold",
    "Manrope SemiBold · 32/40 · -1,5 px"
  ],
  [
    "matrix-geist-18-24-bold",
    "Geist Bold · 18/24 · -1 px"
  ],
  [
    "matrix-geist-13-24-medium",
    "Geist Medium · 13/24 · -1 px"
  ],
  [
    "matrix-geist-25-36-semibold",
    "Geist SemiBold · 25/36 · -1,5 px"
  ],
  [
    "matrix-geist-20-24-semibold",
    "Geist SemiBold · 20/24 · -1 px"
  ]
]

export const MatrixWeb: Story = {
  name: 'Моя матрица · веб',
  render: () => (
    <section style={{ padding: 'var(--space-5xl)', color: 'var(--text-high-em)' }}>
      <h2 className="matrix-manrope-32-40-bold">Типографика веб-портала</h2>
      {webStyles.map(([css, label]) => (
        <div key={css} style={{ borderBottom: '1px solid var(--surface-s3)', paddingBlock: 'var(--space-3xl)' }}>
          <div className="ui-caption-2-normal" style={{ color: 'var(--text-med-em)' }}>{label} · .{css}</div>
          <div className={css}>{css.startsWith('matrix-person-') ? (css.endsWith('role') || css.endsWith('subheading') ? 'Руководитель отдела продаж · P&G' : 'Смирнов Андрей В.') : 'Моя матрица · 87,7%'}</div>
        </div>
      ))}
    </section>
  ),
}
