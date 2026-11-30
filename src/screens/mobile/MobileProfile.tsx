/*
 * N9 · Профиль (r2-n9-a, r3-n9-a, r3-n9-b): аватар, имя, должность; блок «Ждёт вашего решения» — плитки,
 * перенесённые с экрана Кипи (нет решений — блока нет); ниже «Уведомления» со счётчиком первым пунктом,
 * Тема (Switcher), Настройки, Помощь (пока недоступны, как в вебе); «Выйти» — отдельной кнопкой внизу.
 */
import { useState } from 'react'
import { Avatar, Button, DashboardInfo, List, Switcher, Tag } from '../../components'
import { plural } from '../../data/calc'
import { logout } from '../../data/store'
import { navigate, setQuery } from '../../router'
import { THEME, applyTheme, readTheme } from '../shell/AppShell'
import { useSession } from '../shell/session'
import { MobileShell, useWaiting } from './MobileShell'
import { useDecisions } from './summary'
import s from './mobile.module.css'
import p from './profile.module.css'

export function MobileProfile() {
  const { person, role } = useSession()
  const d = useDecisions()
  const { unread } = useWaiting()
  const [theme, setTheme] = useState(readTheme)
  const pickTheme = (v: string) => {
    setTheme(v)
    applyTheme(v)
    try {
      localStorage.setItem(THEME, v)
    } catch {
      /* только на эту сессию */
    }
  }
  const tile = (label: string, value: string, sub: string, open: () => void, wide = false) => (
    <DashboardInfo
      key={label}
      className={`${p.tile} ${wide ? p.wide : ''}`}
      role="link"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
      label={label}
      labelIcon={false}
      value={value}
      change={sub}
      changeIcon={false}
      changeTone="neutral"
      featureIcon="arrow-right-up"
    />
  )

  return (
    <MobileShell active="profile" title="Профиль">
      <div className={p.me}>
        <Avatar type="text" size="lg" initials={person.initials} />
        <div className={p.name}>
          <span className="ui-title-1-semibold">{person.name}</span>
          <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
            {person.role}
          </span>
        </div>
      </div>

      {role === 'manager' && d.any && (
        <section className={s.section}>
          <h2 className={`${s.sectionTitle} ui-caption-2-medium`}>Ждёт вашего решения</h2>
          <div className={p.tiles}>
            {d.pending > 0 && tile('На согласовании', plural(d.pending, 'задача', 'задачи', 'задач'), `у ${plural(d.pendingPeople, 'сотрудника', 'сотрудников', 'сотрудников')}`, () => navigate('/tasks'))}
            {d.toClose > 0 && tile('Ждут закрытия', plural(d.toClose, 'задача', 'задачи', 'задач'), `у ${plural(d.toClosePeople, 'сотрудника', 'сотрудников', 'сотрудников')}`, () => navigate('/tasks?tab=close'))}
            {d.red > 0 && tile('Команда', plural(d.red, 'сотрудник', 'сотрудника', 'сотрудников'), 'в красной зоне', () => setQuery({ redzone: '1' }), true)}
          </div>
        </section>
      )}

      <section className={`${s.section} ${p.menu}`}>
        <List size="md" leftIcon="notification" role="button" tabIndex={0} rightIcons={['chevron-right']} tag={unread ? <Tag type="danger" size="xs">{unread}</Tag> : undefined} className={p.item} onClick={() => setQuery({ notifications: '1' })}>
          Уведомления
        </List>
        <div className={p.themeRow}>
          <span className="ui-body-2-medium">Тема</span>
          <Switcher
            type="secondary"
            size="sm"
            value={theme}
            onChange={pickTheme}
            items={[
              { value: 'system', leftIcon: 'system-theme', 'aria-label': 'Системная тема' },
              { value: 'light', leftIcon: 'light-theme', 'aria-label': 'Светлая тема' },
              { value: 'dark', leftIcon: 'dark-theme', 'aria-label': 'Тёмная тема' },
            ]}
          />
        </div>
        <List size="md" leftIcon="settings" className={`${p.item} ${p.off}`} aria-disabled="true" description="Появятся позже">
          Настройки
        </List>
        <List size="md" leftIcon="help" className={`${p.item} ${p.off}`} aria-disabled="true" description="Появится позже">
          Помощь
        </List>
      </section>

      <Button type="secondary" size="lg" leftIcon="logout" className={p.logout} onClick={() => (logout(), navigate('/login'))}>
        Выйти
      </Button>
    </MobileShell>
  )
}
