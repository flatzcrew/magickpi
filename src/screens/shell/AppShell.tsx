/*
 * Каркас экрана портала — локальная композиция, общая для экранов (не компонент ДС).
 * По кадрам kpi-bro · web: колонка 96 с Sidebar (инстанс 83:730, свёрнутый «как в макете»),
 * справа контент; KipiLauncher в правом нижнем углу (181:22). Статика: пункты не переключаются.
 */
import type { ReactNode } from 'react'
import { KipiLauncher, NavDot, Sidebar } from '../../components'
import s from './AppShell.module.css'

export type NavValue = 'kipi' | 'matrix' | 'team' | 'tasks' | 'notifications'

export interface AppShellProps {
  /** Текущий пункт меню. */
  active: NavValue
  /** Пункты меню: у сотрудника нет «Сотрудников». */
  role?: 'manager' | 'employee'
  /** NavDot на «Задачах» (181:46 в макетах). */
  tasksDot?: boolean
  /** KipiLauncher — на всех экранах, кроме экрана Кипи. */
  launcher?: boolean
  /** Инициалы в аватаре внизу сайдбара. */
  initials?: string
  /** card — контент одной белой панелью (матрица); panels — экран сам кладёт панели (Сотрудники, Кипи, Задачи). */
  layout?: 'card' | 'panels'
  /** Меню: свёрнутое 64 (матрица, сотрудники) или развёрнутое 240 (Задачи 91:969). */
  sidebar?: 'collapsed' | 'expanded'
  children: ReactNode
}

export function AppShell({
  active,
  role = 'manager',
  tasksDot = true,
  launcher = true,
  initials = 'АС',
  layout = 'card',
  sidebar = 'collapsed',
  children,
}: AppShellProps) {
  const expanded = sidebar === 'expanded'
  return (
    <div className={`${s.root} ${layout === 'panels' ? s.panels : ''}`}>
      <div className={s.nav}>
        <Sidebar
          className={s.sidebar}
          state={expanded ? 'expanded' : 'collapsed-compact'}
          title="Magic KPI"
          subtitle="ver. 1.0"
          headerAction={expanded ? { icon: 'panel', 'aria-label': 'Свернуть меню' } : undefined}
          cta={false}
          activeType="active-neutral"
          value={active}
          sections={[
            {
              items: [
                { value: 'kipi', label: 'Ассистент Кипи', icon: 'ai' },
                { value: 'matrix', label: 'Моя матрица', icon: 'pie-chart' },
                ...(role === 'manager' ? [{ value: 'team', label: 'Сотрудники', icon: 'users' }] : []),
                expanded
                  ? { value: 'tasks', label: 'Задачи', icon: 'list', tag: '8' }
                  : { value: 'tasks', label: 'Задачи', icon: 'list', badge: tasksDot ? <NavDot label="Есть новые задачи" /> : undefined },
              ],
            },
          ]}
          bottomItems={
            expanded
              ? [
                  { value: 'settings', label: 'Настройки', icon: 'settings' },
                  { value: 'help', label: 'Помощь', icon: 'help' },
                  { value: 'notifications', label: 'Уведомления', icon: 'notification', tag: '3' },
                  { value: 'logout', label: 'Выйти', icon: 'logout' },
                ]
              : [{ value: 'notifications', label: 'Уведомления', icon: 'notification', badge: <NavDot label="Есть новые уведомления" /> }]
          }
          profile={{ name: 'Андрей Смирнов', subtitle: 'Procter&Gamble', initials, icon: expanded ? 'edit-note' : undefined }}
          themes={expanded ? undefined : false}
        />
      </div>
      <main className={s.main}>{children}</main>
      {launcher && <KipiLauncher className={s.launcher} />}
    </div>
  )
}
