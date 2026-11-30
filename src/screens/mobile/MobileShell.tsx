/*
 * Мобильный каркас (партия 1 мобильной версии, mobile/product/MAP.md N0). Ширина < 768.
 * Шапка: «назад» (Icon-button + текст) · заголовок · действие справа — композиция по выжимке ДС (Top-nav не умеет «назад»).
 * Нижняя панель: Mobile-nav-item × 4 + KipiLauncher по центру (выделенного пункта в ките нет — композиция);
 * счётчик ждущих решения — Tag danger xs на «Задачах», непрочитанные уведомления — NavDot на «Профиле».
 * Решения доски: n0 + r2-n0-a…c (5 пунктов, Кипи по центру, уведомления в профиле, в шапках нет колокольчика и аватара).
 */
import type { ReactNode } from 'react'
import { Icon, KipiLauncher, MobileNavItem, NavDot, Tag } from '../../components'
import { useStore } from '../../data/store'
import { navigate } from '../../router'
import { useSession } from '../shell/session'
import { Overlays } from '../overlays/Overlays'
import { Onboarding } from '../onboarding/Onboarding'
import { MobileToasts } from './MobileToasts'
import s from './mobile.module.css'

export type MobileTab = 'matrix' | 'team' | 'kipi' | 'tasks' | 'profile'

const SIDE: { value: MobileTab; label: string; icon: string; to: string; manager?: boolean }[] = [
  { value: 'matrix', label: 'Матрица', icon: 'pie-chart', to: '/matrix' },
  { value: 'team', label: 'Сотрудники', icon: 'users', to: '/team', manager: true },
  { value: 'tasks', label: 'Задачи', icon: 'list', to: '/tasks', manager: true },
  { value: 'profile', label: 'Профиль', icon: 'user', to: '/profile' },
]

export function useWaiting() {
  const { person } = useSession()
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const notifications = useStore((st) => st.notifications)
  const mine = new Set(people.filter((p) => p.managerId === person.id).map((p) => p.id))
  return {
    waiting: tasks.filter((t) => mine.has(t.ownerId) && (t.status === 'on-approval' || t.status === 'done')).length,
    unread: notifications.filter((n) => n.to === person.id && !n.read).length,
  }
}

function BottomNav({ active }: { active: MobileTab }) {
  const { role } = useSession()
  const { waiting, unread } = useWaiting()
  const items = SIDE.filter((i) => !i.manager || role === 'manager')
  const half = Math.ceil(items.length / 2)
  const item = (i: (typeof SIDE)[number]) => (
    <span key={i.value} className={s.navSlot}>
      <MobileNavItem
        size="xl"
        type={i.value === active ? 'active' : 'inactive'}
        icon={i.icon}
        aria-current={i.value === active ? 'page' : undefined}
        onClick={() => navigate(i.to)}
      >
        {i.label}
      </MobileNavItem>
      {i.value === 'tasks' && waiting > 0 && (
        <Tag type="danger" size="xs" className={s.navCount}>
          {waiting}
        </Tag>
      )}
      {i.value === 'profile' && unread > 0 && <NavDot className={s.navDot} label={`Непрочитанных уведомлений: ${unread}`} />}
    </span>
  )
  return (
    <nav className={s.nav} aria-label="Разделы" style={{ gridTemplateColumns: `repeat(${items.length + 1}, minmax(0, 1fr))` }}>
      {items.slice(0, half).map(item)}
      <span className={`${s.navSlot} ${s.navCenter}`}>
        <KipiLauncher aria-label="Ассистент Кипи" aria-current={active === 'kipi' ? 'page' : undefined} onClick={() => navigate('/kipi')} />
        <span className={`${s.navCenterLabel} ${active === 'kipi' ? s.navCenterOn : ''} ui-caption-1-normal`}>Кипи</span>
      </span>
      {items.slice(half).map(item)}
    </nav>
  )
}

export interface MobileShellProps {
  active: MobileTab
  title?: ReactNode
  /** Подпись кнопки «назад» и куда она ведёт. */
  back?: { label: string; to: string }
  /** Действие справа в шапке (текстовая кнопка). */
  action?: ReactNode
  /** Низ над навигацией: поле ввода Кипи, плашка выбора. */
  dock?: ReactNode
  /** Без отступов контента (чат сам управляет прокруткой). */
  bare?: boolean
  children: ReactNode
}

export function MobileShell({ active, title, back, action, dock, bare, children }: MobileShellProps) {
  return (
    <div className={s.app}>
      {(title || back || action) && (
        <header className={s.top}>
          {back && (
            <button type="button" className={s.back} onClick={() => navigate(back.to)}>
              <Icon name="arrow-left" size={20} />
              <span className="ui-body-1-medium">{back.label}</span>
            </button>
          )}
          {title && <h1 className={`${s.title} ${back ? s.titleSmall : ''} ${back ? 'ui-title-1-semibold' : 'ui-heading-1-medium'}`}>{title}</h1>}
          {action && <div className={s.action}>{action}</div>}
        </header>
      )}
      <main className={bare ? s.bare : s.content}>{children}</main>
      {dock && <div className={s.dock}>{dock}</div>}
      <BottomNav active={active} />
      <Overlays />
      <Onboarding />
      <MobileToasts />
    </div>
  )
}
