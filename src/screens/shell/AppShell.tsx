import { personDescription } from '../../data/person'
/*
 * Каркас экрана портала — локальная композиция, общая для экранов (не компонент ДС).
 * По кадрам kpi-bro · web: колонка меню с Sidebar (свёрнутый 83:730 или развёрнутый 91:969), справа контент;
 * KipiLauncher в правом нижнем углу (181:22).
 * Оживление: пункты меню ведут на экраны, активный подсвечен по адресу, тема переключается и запоминается,
 * «Выйти» завершает сессию; поверх — окна по параметрам адреса и тосты.
 * Свёрнутое меню разворачивается по наведению и сдвигает контент, как закреплённое (плавно, по ширине колонки);
 * кнопка у логотипа закрепляет его открытым (правки 2026-11-29).
 */
import { selectionFeedback } from './feedback'
import { portraitFor } from '../PersonAvatar'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { KipiWidget } from './KipiWidget'
import { NavDot, Sidebar } from '../../components'
import { logout, useStore } from '../../data/store'
import { navigate, setQuery } from '../../router'
import { useSession } from './session'
import { Overlays } from '../overlays/Overlays'
import { Toasts } from './Toasts'
import { Onboarding } from '../onboarding/Onboarding'
import { useMobile } from './useMobile'
import { MobileShell } from '../mobile/MobileShell'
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

export const THEME = 'kpi-screens-theme'
export const readTheme = () => {
  try {
    return localStorage.getItem(THEME) ?? 'system'
  } catch {
    return 'system'
  }
}

export function applyTheme(theme: string) {
  const dark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  document.documentElement.dataset.themePref = theme
}
// Тема применяется при загрузке приложения (и на входе), а не только когда открыт каркас.
applyTheme(readTheme())

/** На телефоне (< 768) экраны веба вне мобильной партии открываются в мобильном каркасе: без сайдбара, с нижней панелью. */
export function AppShell(props: AppShellProps) {
  const mobile = useMobile()
  if (mobile) return <MobileShell active={props.active === 'notifications' ? 'profile' : props.active}>{props.children}</MobileShell>
  return <DesktopShell {...props} />
}

function DesktopShell({ active, launcher = true, layout = 'card', sidebar = 'collapsed', children }: AppShellProps) {
  const { person, role } = useSession()
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const notifications = useStore((st) => st.notifications)
  const personal = role === 'employee' && active === 'matrix'
  const [pref, setPref] = useState(() => personal ? null : readPref())
  const [theme, setTheme] = useState(readTheme)
  // Событие scroll не всплывает. В фазе захвата видны и страница, и вложенные списки.
  useEffect(() => {
    const timers = new Map<Element, number>()
    function showThumb(event: Event) {
      const target = event.target === document ? document.documentElement : event.target
      if (!(target instanceof Element)) return
      target.classList.add(s.scrolling)
      window.clearTimeout(timers.get(target))
      timers.set(target, window.setTimeout(() => {
        target.classList.remove(s.scrolling)
        timers.delete(target)
      }, 700))
    }
    document.addEventListener('scroll', showThumb, true)
    return () => {
      document.removeEventListener('scroll', showThumb, true)
      timers.forEach((timer, target) => {
        window.clearTimeout(timer)
        target.classList.remove(s.scrolling)
      })
    }
  }, [])

  const pinned = (pref ?? sidebar) === 'expanded'
  const [hover, setHover] = useState(false)
  const hoverTimer = useRef<number | undefined>(undefined)
  const hoverOn = () => {
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => setHover(true), 120)
  }
  const hoverOff = () => {
    window.clearTimeout(hoverTimer.current)
    setHover(false)
  }
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])
  const open = pinned || hover
  // Развёрнутое содержимое держим, пока колонка плавно сужается, — иначе меню схлопнется раньше анимации
  const [showExpanded, setShowExpanded] = useState(open)
  useEffect(() => {
    if (open) setShowExpanded(true)
  }, [open])

  useEffect(() => {
    applyTheme(theme)
    try {
      localStorage.setItem(THEME, theme)
    } catch {
      /* только на эту сессию */
    }
  }, [theme])

  const toggle = (next: 'collapsed' | 'expanded') => {
    hoverOff()
    setPref(next)
    if (personal) return
    try {
      localStorage.setItem(PREF, next)
    } catch {
      /* только на эту сессию */
    }
  }

  const myIds = new Set(people.filter((p) => p.managerId === person.id).map((p) => p.id))
  const waiting = tasks.filter((t) => myIds.has(t.ownerId) && (t.status === 'on-approval' || t.status === 'done')).length
  const unread = notifications.filter((n) => n.to === person.id && !n.read).length

  const renderSidebar = (expanded: boolean, className: string) => (
      <Sidebar
        personal={personal}
        className={className}
        state={expanded ? 'expanded' : 'collapsed-compact'}
        headerAction={
          !expanded
            ? { 'aria-label': 'Закрепить меню открытым', onClick: () => toggle('expanded') }
            : pinned
              ? { icon: 'panel', 'aria-label': 'Свернуть меню', onClick: () => toggle('collapsed') }
              : { icon: 'panel', 'aria-label': 'Закрепить меню открытым', onClick: () => toggle('expanded') }
        }
        cta={false}
        activeType="active-primary-light"
        value={active}
        onChange={(v) => ROUTES[v] && navigate(ROUTES[v])}
        sections={[
          {
            items: [
              { value: 'kipi', label: 'Ассистент Кипи', icon: 'ai-filled' },
              role === 'manager' ? { value: 'team', label: 'Все матрицы', icon: 'pie-chart-filled' } : { value: 'matrix', label: 'Матрица', icon: 'pie-chart-filled' },
              ...(role === 'manager'
                ? [
                    expanded
                      ? { value: 'tasks', label: 'Задачи', icon: 'list', tag: waiting ? String(waiting) : undefined }
                      : { value: 'tasks', label: 'Задачи', icon: 'list', badge: waiting ? <NavDot label={`Ждут решения: ${waiting}`} /> : undefined },
                  ]
                : personal && !expanded
                  ? [{ value: 'smart', label: 'SMART-задачи', icon: 'list', onClick: () => document.querySelector('[data-tour="matrix-smart"]')?.scrollIntoView({ block: 'start' }) }]
                  : []),
            ],
          },
        ]}
        bottomItems={[
          expanded
            ? { value: 'notifications', label: 'Уведомления', icon: 'notification-filled', tag: unread ? String(unread) : undefined, onClick: () => setQuery({ notifications: '1' }) }
            : {
                value: 'notifications',
                label: 'Уведомления',
                icon: 'notification-filled',
                badge: unread ? <NavDot label={`Непрочитанных: ${unread}`} /> : undefined,
                onClick: () => setQuery({ notifications: '1' }),
              },
          { value: 'logout', label: 'Выйти', icon: 'logout', onClick: () => (logout(), navigate('/login')) },
        ]}
        profile={{ name: person.name, subtitle: personDescription(person), initials: person.initials, src: portraitFor(person) }}
        showProfile
        themes={expanded ? undefined : false}
        theme={theme}
        onThemeChange={setTheme}
      />
  )

  return (
    <div onClickCapture={selectionFeedback} className={`${s.root} ${layout === 'panels' ? s.panels : ''}`}>
      <div className={s.nav} data-tour="menu" onMouseOver={pinned || open ? undefined : e => {
        if (personal && (e.target as Element).closest('[data-nav-item="smart"]')) hoverOff()
        else hoverOn()
      }} onMouseLeave={pinned ? undefined : hoverOff}>
        <div
          className={`${s.navBox} ${open ? s.navBoxOpen : ''}`}
          onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'width' && !open && setShowExpanded(false)}
        >
          {renderSidebar(showExpanded || open, s.sidebar)}
        </div>
      </div>
      <main className={s.main} data-sidebar-open={open}>{children}</main>
      {launcher && <KipiWidget />}
      <Overlays />
      <Onboarding />
      <Toasts />
    </div>
  )
}
