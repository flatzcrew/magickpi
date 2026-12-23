import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Block, Frame, Labeled, Row, Stack, Stateful, Width } from '../../catalog/Catalog'
import { NavDot } from '../NavDot'
import type { SidebarNavOption, SidebarSection } from './Sidebar'
import { Sidebar } from './Sidebar'

const STATES = ['expanded', 'collapsed-compact'] as const

const SECTIONS: SidebarSection[] = [{ items: [
  { value: 'kipi', label: 'Ассистент Кипи', icon: 'ai-filled' },
  { value: 'team', label: 'Все матрицы', icon: 'pie-chart-filled' },
  { value: 'tasks', label: 'Задачи', icon: 'list', tag: '8' },
] }]
const BOTTOM: SidebarNavOption[] = [
  { value: 'notifications', label: 'Уведомления', icon: 'notification-filled', tag: '3' },
  { value: 'logout', label: 'Выйти', icon: 'logout' },
]

/**
 * Боковая навигация приложения. Figma: кит, `Sidebar` `12171:3030` — State expanded (240) · collapsed-compact (64), +5
 * (CTAs, профиль, секции, header, переключатель темы).
 * expanded — `SidebarItem` md с заголовками секций; collapsed-compact — `SidebarItemCompact` md, только иконки.
 * Высота — 100% родителя, поэтому в stories панель живёт в `Frame tall`. Наведение пунктов нативное.
 * Логомарк в шапке — `LogomarkKpi` (знак из макетов).
 */
const meta = {
  title: 'Components/Sidebar',
  component: Sidebar,
  tags: ['autodocs'],
  args: {
    state: 'expanded',
    cta: false,
    sections: SECTIONS,
    value: 'team',
    bottomItems: BOTTOM,
    showProfile: true,
    themeLabel: 'Тема',
    onChange: fn(),
    onThemeChange: fn(),
  },
  argTypes: {
    state: { control: 'inline-radio', options: STATES },
    header: { control: false },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    headerAction: { control: 'object' },
    cta: { control: 'object' },
    sections: { control: 'object' },
    value: { control: 'text' },
    onChange: { control: false },
    activeType: {
      control: 'select',
      options: [undefined, 'active-neutral', 'inactive', 'active', 'active-primary', 'active-primary-light', 'active-secondary', 'active-tertiary'],
    },
    bottomItems: { control: 'object' },
    profile: { control: 'object' },
    showProfile: { control: 'boolean' },
    themes: { control: 'object' },
    theme: { control: 'text' },
    onThemeChange: { control: false },
    themeLabel: { control: 'text' },
  },
  parameters: { layout: 'centered' },
  decorators: [
    (Story, { parameters }) =>
      parameters.bare ? (
        <Story />
      ) : (
        <Frame tall>
          <Story />
        </Frame>
      ),
  ],
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

/** Развёрнутая панель. */
export const Expanded: Story = { args: { state: 'expanded' } }

export const Manager: Story = {
  name: 'Матрицы · руководитель',
  parameters: { bare: true, layout: 'centered' },
  args: {
    value: 'team',
    activeType: 'active-primary-light',
    cta: false,
    headerAction: { icon: 'panel', 'aria-label': 'Свернуть меню' },
  },
  render: args => (
    <Frame screen flush>
      <Width size="nav">
        <Sidebar {...args} />
      </Width>
    </Frame>
  ),
}
/** Свёрнутая: только иконки, профиль — аватар. */
export const CollapsedCompact: Story = { args: { state: 'collapsed-compact' } }

/** Живая навигация: выбор пункта, смена темы и сворачивание кнопкой в шапке. */
export const Live: Story = {
  render: (args) => (
    <Stateful initial={{ value: 'team', theme: 'system', compact: false }}>
      {(st, set) => (
        <Sidebar
          {...args}
          state={st.compact ? 'collapsed-compact' : 'expanded'}
          value={st.value}
          onChange={(value) => set({ ...st, value })}
          theme={st.theme}
          onThemeChange={(theme) => set({ ...st, theme })}
          headerAction={{ icon: 'panel', 'aria-label': st.compact ? 'Развернуть меню' : 'Свернуть меню', onClick: () => set({ ...st, compact: !st.compact }) }}
        />
      )}
    </Stateful>
  ),
}

/** State expanded · collapsed-compact рядом. */
export const AllVariants: Story = {
  parameters: { layout: 'padded', bare: true },
  render: () => (
    <Stack>
      <Block title="State">
        <Row>
          {STATES.map((st) => (
            <Labeled key={st} label={st}>
              <Frame tall>
                <Sidebar
                  state={st}
                  showProfile
                />
              </Frame>
            </Labeled>
          ))}
        </Row>
      </Block>
    </Stack>
  ),
}

export const AsInMockup: Story = { ...Manager, name: 'Как в макете' }

/**
 * Свёрнутая — как в макете: инстанс `83:730` экранов (ширина 64). Только иконки без подписей, текущий пункт подсвечен синим,
 * внизу «Уведомления» с NavDot и аватар. Клик по логотипу — развернуть, кнопка в шапке развёрнутой — свернуть:
 * сценарий целиком. Пункты выбираются кликом.
 */
export const AsInMockupCollapsed: Story = {
  name: 'Свёрнутая — как в макете',
  parameters: { bare: true, layout: 'centered', liveArgs: false },
  args: {
    ...AsInMockup.args,
    state: 'collapsed-compact',
    value: 'team',
    bottomItems: [{ value: 'notifications', label: 'Уведомления', icon: 'notification-filled', badge: <NavDot label="Есть новые уведомления" /> }],
  },
  render: (args) => (
    <Stateful<{ state: 'expanded' | 'collapsed-compact'; value: string }> initial={{ state: 'collapsed-compact', value: 'team' }}>
      {(st, set) => {
        const expanded = st.state === 'expanded'
        return (
          <Frame screen flush>
            <Width size={expanded ? 'nav' : 'rail'}>
              <Sidebar
                {...args}
                state={st.state}
                value={st.value}
                onChange={(v) => set({ ...st, value: v })}
                headerAction={{
                  icon: 'panel',
                  'aria-label': expanded ? 'Свернуть меню' : 'Развернуть меню',
                  onClick: () => set({ ...st, state: expanded ? 'collapsed-compact' : 'expanded' }),
                }}
                bottomItems={expanded ? AsInMockup.args?.bottomItems : args.bottomItems}
              />
            </Width>
          </Frame>
        )
      }}
    </Stateful>
  ),
}

const personalItems = [
  { value: 'kipi', label: 'Ассистент Кипи', icon: 'ai-filled' },
  { value: 'matrix', label: 'Матрица', icon: 'pie-chart-filled' },
]
export const Employee: Story = {
  ...Manager,
  name: 'Матрица · сотрудник',
  args: { ...Manager.args, personal: true, value: 'matrix', sections: [{ items: personalItems }] },
}
export const EmployeeCompact: Story = {
  name: 'Матрица · сотрудник, меню свёрнуто',
  args: {
    ...Employee.args,
    state: 'collapsed-compact',
    headerAction: { 'aria-label': 'Закрепить меню открытым' },
    sections: [{ items: [...personalItems, { value: 'smart', label: 'SMART-задачи', icon: 'list' }] }],
  },
}
