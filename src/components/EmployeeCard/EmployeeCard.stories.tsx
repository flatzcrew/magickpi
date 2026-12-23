import { useState } from 'react'
import tree from '../../screens/team/team.module.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Block, Labeled, Matrix, Stack, Stateful, Width } from '../../catalog/Catalog'
import { DEMO_EMPLOYEE_CARD_FOOTER, EmployeeCard } from './EmployeeCard'

const STATES = ['default', 'hover', 'focus', 'selected'] as const
const FOOTERS = ['footer=false', 'footer=true'] as const
const KPI_STATUSES = ['done', 'progress', 'fail', 'nodata'] as const

/**
 * Карточка сотрудника в списках «Сотрудники» / «Подчинённые». Figma: kpi-bro · web, ext `EmployeeCard` `171:1455` —
 * Footer: false · true × State: default · hover · focus · selected = 8 ячеек; тексты name, role, footer; showStatus, showExpand.
 *
 * `KpiStatus` с процентом, аватар, имя и должность, кнопка › справа; с `footer` — подложка с подвалом.
 * Корень фокусируемый. Наведение и фокус — нативные; проп `state` только фиксирует состояние для сверки с Figma.
 * Выбор — булев `selected`.
 */
const meta = {
  title: 'Components/EmployeeCard',
  component: EmployeeCard,
  tags: ['autodocs'],
  args: {
    name: 'Петров Иван А.',
    role: 'Менеджер по продажам',
    company: 'Mars',
    showStatus: true,
    status: 'done',
    statusValue: '100%',
    showExpand: true,
    selected: false,
    onExpand: fn(),
  },
  argTypes: {
    state: { control: 'inline-radio', options: [undefined, ...STATES] },
    selected: { control: 'boolean' },
    name: { control: 'text' },
    role: { control: 'text' },
    footer: { control: 'text' },
    showStatus: { control: 'boolean' },
    status: { control: 'inline-radio', options: KPI_STATUSES },
    statusValue: { control: 'text' },
    showExpand: { control: 'boolean' },
    onExpand: { control: false },
    initials: { control: 'text' },
    avatarSrc: { control: 'text' },
  },
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <Width size="md">
        <Story />
      </Width>
    ),
  ],
} satisfies Meta<typeof EmployeeCard>

export default meta
type Story = StoryObj<typeof meta>

/** Обычная карточка: наведи и нажми Tab — состояния нативные. */
export const Default: Story = {}
/** С подвалом: число подчинённых и открытых заданий. */
export const WithFooter: Story = {
  args: { name: 'Смирнова Анна М.', role: 'Руководитель отдела продаж', footer: DEMO_EMPLOYEE_CARD_FOOTER, status: 'progress', statusValue: '89%' },
}
/** Выбранный сотрудник — его матрица открыта справа. */
export const Selected: Story = { args: { selected: true } }
/** Принудительный hover для сверки с Figma. */
export const Hover: Story = { args: { state: 'hover' } }
/** Принудительный focus для сверки с Figma. */
export const Focus: Story = { args: { state: 'focus' } }

/** Живой выбор: клик по карточке переключает `selected`. */
export const LiveSelect: Story = {
  render: (args) => (
    <Stateful initial={false}>{(v, set) => <EmployeeCard {...args} selected={v} onClick={() => set(!v)} />}</Stateful>
  ),
}

/** Матрица Footer × State — 8 ячеек; нижний ряд без принудительного состояния, наведение живое. */
export const AllVariants: Story = {
  parameters: { layout: 'padded' },
  decorators: [],
  render: () => (
    <Stack>
      <Block title="Footer × State">
        <Matrix
          rows={FOOTERS}
          cols={STATES}
          render={(f, st) => (
            <Width size="md">
              <EmployeeCard
                state={st}
                selected={st === 'selected'}
                name="Смирнова Анна М."
                role="Руководитель отдела продаж" company="P&G"
                status="fail" statusValue="79%"
                footer={f === 'footer=true' ? DEMO_EMPLOYEE_CARD_FOOTER : undefined}
              />
            </Width>
          )}
        />
      </Block>
      <Block title="Без state (наведи и нажми Tab — переход живой)">
        <Width size="md">
          <Stack>
            <Labeled label="footer=false">
              <EmployeeCard name="Петров Иван А." role="Менеджер по продажам" company="Mars" status="progress" statusValue="98%" />
            </Labeled>
            <Labeled label="footer=true">
              <EmployeeCard name="Петров Иван А." role="Менеджер по продажам" company="Mars" status="progress" statusValue="98%" footer={DEMO_EMPLOYEE_CARD_FOOTER} />
            </Labeled>
          </Stack>
        </Width>
      </Block>
    </Stack>
  ),
}

/** Вложенные группы в колонке «Все матрицы». */
export const Hierarchy: Story = {
  render: function Hierarchy() {
    const [outer, setOuter] = useState(true)
    const [inner, setInner] = useState(true)
    return (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <li className={outer ? tree.branch : undefined}>
          <EmployeeCard name="Белова Мария Н." role="Руководитель группы" company="P&G" status="progress" statusValue="96,4%"
            footer="2 подчинённых · 3 открытые задачи" expanded={outer} onExpand={() => setOuter(!outer)} />
          {outer && <ul>
            <li><EmployeeCard name="Монголов Олег Е." role="Мерчендайзер" company="Mondelez" status="progress" statusValue="83,7%" showExpand={false} /></li>
            <li className={inner ? tree.branch : undefined}>
              <EmployeeCard name="Зубенко Михаил А." role="Супервайзер" company="P&G" status="progress" statusValue="96,1%"
                footer="1 подчинённый · 0 открытых задач" expanded={inner} onExpand={() => setInner(!inner)} />
              {inner && <ul><li><EmployeeCard selected name="Захаров Виктор Р." role="Мерчендайзер" company="Mars" status="progress" statusValue="82%" showExpand={false} /></li></ul>}
            </li>
          </ul>}
        </li>
      </ul>
    )
  },
}
