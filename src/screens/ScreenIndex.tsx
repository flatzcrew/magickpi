/*
 * Навигационная страница-индекс (directive_screens, Фаза 5): строится из реестра, плитки не хардкодятся.
 * После оживления плитка входит под нужной ролью и открывает живой экран в состоянии кадра.
 * Служебное: «Сбой 1С» (действия не проходят — проверка ошибок и «Повторить») и сброс мок-данных.
 */
import { Button, Link, LogomarkKpi, Tag, ToggleLabel } from '../components'
import { enterAs, enterOnboarding, resetData, toast, toggleFail1c, useStore } from '../data/store'
import { navigate } from '../router'
import { SCR_TITLES, screens } from './registry'
import type { ScreenEntry } from './types'
import s from './ScreenIndex.module.css'

const open = (screen: ScreenEntry) => {
  enterAs(screen.role)
  navigate(screen.route)
}

export function ScreenIndex() {
  const fail1c = useStore((st) => st.fail1c)
  const groups = [...new Set(screens.map((screen) => screen.scr))].sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }))

  return (
    <div className={s.page}>
      <header className={s.header}>
        <LogomarkKpi />
        <div className={s.titles}>
          <h1 className={`${s.title} ui-heading-3-medium`}>Magic KPI — экраны</h1>
          <p className={`${s.subtitle} ui-body-2-normal`}>Экраны из дизайн-системы, оживлённые на мок-данных. Плитка входит под нужной ролью и открывает экран в состоянии кадра.</p>
        </div>
      </header>

      <section className={s.service}>
        <div className={s.serviceRow}>
          <Button type="primary-gradient" size="md" onClick={() => open({ role: 'manager', route: '/kipi' } as ScreenEntry)}>
            Войти руководителем
          </Button>
          <Button type="secondary" size="md" onClick={() => open({ role: 'employee', route: '/kipi' } as ScreenEntry)}>
            Войти сотрудником
          </Button>
          <Button type="secondary" size="md" onClick={() => (enterOnboarding('manager'), navigate('/kipi'))}>
            Онбординг руководителя
          </Button>
          <Button type="secondary" size="md" onClick={() => (enterOnboarding('employee'), navigate('/kipi'))}>
            Онбординг сотрудника
          </Button>
          <ToggleLabel size="md" checked={fail1c} onChange={toggleFail1c} description="Действия не проходят: ошибки, «Повторить», «Изменено N из M»">
            Сбой 1С
          </ToggleLabel>
          <Button type="tertiary" size="md" onClick={() => (resetData(), toast({ state: 'success', title: 'Мок-данные сброшены' }))}>
            Сбросить данные
          </Button>
        </div>
      </section>

      {groups.map((scr) => (
        <section key={scr} className={s.group}>
          <h2 className={`${s.groupTitle} ui-title-2-semibold`}>
            <Tag type="neutral" size="sm">{scr}</Tag>
            {SCR_TITLES[scr] ?? scr}
          </h2>
          <div className={s.grid}>
            {screens
              .filter((screen) => screen.scr === scr)
              .map((screen) => (
                <a
                  key={screen.id}
                  href={screen.route}
                  className={s.tile}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey) return
                    e.preventDefault()
                    open(screen)
                  }}
                >
                  <span className={`${s.tileName} ui-title-2-semibold`}>{screen.name}</span>
                  <span className={`${s.tileText} ui-body-1-normal`}>{screen.description}</span>
                  <span className={`${s.tileRoute} ui-caption-2-medium`}>
                    {screen.role === 'employee' ? 'сотрудник · ' : screen.role === 'manager' ? 'руководитель · ' : ''}
                    {screen.route}
                  </span>
                </a>
              ))}
          </div>
        </section>
      ))}

      <footer className={s.footer}>
        <Link type="primary" size="md" href="/showcase">
          Витрина дизайн-системы
        </Link>
        {/* Storybook собирается в ту же сборку (npm run build:all → dist/storybook): одна версия с экранами. */}
        <Link type="secondary" size="md" href="/storybook/" target="_blank" rel="noreferrer">
          Storybook
        </Link>
      </footer>
    </div>
  )
}
