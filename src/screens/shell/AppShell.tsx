/*
 * Каркас экрана портала — локальная композиция, общая для экранов (не компонент ДС).
 * По кадрам kpi-bro · web: колонка меню с Sidebar (свёрнутый 83:730 или развёрнутый 91:969), справа контент;
 * KipiLauncher в правом нижнем углу (181:22).
 * Оживление: пункты меню ведут на экраны, активный подсвечен по адресу, меню сворачивается, тема переключается,
 * «Выйти» завершает сессию; поверх — окна по параметрам адреса и тосты.
 */
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { KipiLauncher, NavDot, Sidebar } from '../../components'
import { logout, useStore } from '../../data/store'
import { navigate, setQuery } from '../../router'
import { useSession } from './session'
import { Overlays } from '../overlays/Overlays'
import { Toasts } from './Toasts'
import s from './AppShell.module.css'

export type NavValue = 'kipi' | 'matrix' | 'team' | 'tasks' | 'notifications'

const ROUTES: Record<string, string> = { kipi: '/kipi', matrix: '/matrix', team: '/team', tasks: '/tasks' }

export interface AppShellProps {
  /** Текущий пункт меню. */
  active: NavValue
  /** KipiLauncher — на всех экранах, кроме экрана Кипи. */
  launcher?: boolean
  /** card — контент одной белой панелью (матрица); panels — экран сам кладёт панели (Сотрудники, Кипи). */
  layout?: 'card' | 'panels'
  /** Меню по умолчанию на этом экране (как в макете); выбор пользователя запоминается. */
  sidebar?: 'collapsed' | 'expanded'
  children: ReactNode
}

const PREF = 'kpi-screens-sidebar'
const readPref = () => {
  try {
    return localStorage.getItem(PREF) as 'collapsed' | 'expanded' | null
  } catch {
    return null
  }
}

function applyTheme(theme: string) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function AppShell({ active, launcher = true, layout = 'card', sidebar = 'collapsed', children }: AppShellProps) {
  const { person, role } = useSession()
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const notifications = useStore((st) => st.notifications)
  const [pref, setPref] = useState(readPref)
  const [theme, setTheme] = useState(() => document.documentElement.dataset.themePref ?? 'system')
  const expanded = (pref ?? sidebar) === 'expanded'

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  const toggle = (next: 'collapsed' | 'expanded') => {
    setPref(next)
    try {
      localStorage.setItem(PREF, next)
    } catch {
      /* только на эту сессию */
    }
  }

  const myIds = new Set(people.filter((p) => p.managerId === person.id).map((p) => p.id))
  const waiting = tasks.filter((t) => myIds.has(t.ownerId) && (t.status === 'on-approval' || t.status === 'done')).length
  const unread = notifications.filter((n) => n.to === person.id && !n.read).length

  return (
    <div className={`${s.root} ${layout === 'panels' ? s.panels : ''}`}>
      <div className={s.nav}>
        <Sidebar
          className={s.sidebar}
          state={expanded ? 'expanded' : 'collapsed-compact'}
          title="Magic KPI"
          subtitle="ver. 1.0"
          headerAction={
            expanded
              ? { icon: 'panel', 'aria-label': 'Свернуть меню', onClick: () => toggle('collapsed') }
              : { 'aria-label': 'Развернуть меню', onClick: () => toggle('expanded') }
          }
          cta={false}
          activeType="active-neutral"
          value={active}
          onChange={(v) => ROUTES[v] && navigate(ROUTES[v])}
          sections={[
            {
              items: [
                { value: 'kipi', label: 'Ассистент Кипи', icon: 'ai' },
                { value: 'matrix', label: 'Моя матрица', icon: 'pie-chart' },
                ...(role === 'manager'
                  ? [
                      { value: 'team', label: 'Сотрудники', icon: 'users' },
                      expanded
                        ? { value: 'tasks', label: 'Задачи', icon: 'list', tag: waiting ? String(waiting) : undefined }
                        : { value: 'tasks', label: 'Задачи', icon: 'list', badge: waiting ? <NavDot label={`Ждут решения: ${waiting}`} /> : undefined },
                    ]
                  : []),
              ],
            },
          ]}
          bottomItems={
            expanded
              ? [
                  { value: 'settings', label: 'Настройки', icon: 'settings', disabled: true },
                  { value: 'help', label: 'Помощь', icon: 'help', disabled: true },
                  { value: 'notifications', label: 'Уведомления', icon: 'notification', tag: unread ? String(unread) : undefined, onClick: () => setQuery({ notifications: '1' }) },
                  { value: 'logout', label: 'Выйти', icon: 'logout', onClick: () => (logout(), navigate('/login')) },
                ]
              : [
                  {
                    value: 'notifications',
                    label: 'Уведомления',
                    icon: 'notification',
                    badge: unread ? <NavDot label={`Непрочитанных: ${unread}`} /> : undefined,
                    onClick: () => setQuery({ notifications: '1' }),
                  },
                ]
          }
          profile={{ name: person.name, subtitle: person.role, initials: person.initials, icon: expanded ? 'edit-note' : undefined }}
          onProfileClick={() => navigate('/matrix')}
          themes={expanded ? undefined : false}
          theme={theme}
          onThemeChange={(v) => {
            document.documentElement.dataset.themePref = v
            setTheme(v)
          }}
        />
      </div>
      <main className={s.main}>{children}</main>
      {launcher && <KipiLauncher className={s.launcher} onClick={() => navigate('/kipi')} />}
      <Overlays />
      <Toasts />
    </div>
  )
}
