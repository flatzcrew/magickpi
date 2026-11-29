/*
 * Навигационная страница-индекс (directive_screens, Фаза 5): строится из реестра, плитки не хардкодятся.
 * Плитка — обычная ссылка на роут экрана.
 */
import { Link, LogomarkKpi, Tag } from '../components'
import { SCR_TITLES, screens } from './registry'
import s from './ScreenIndex.module.css'

export function ScreenIndex() {
  const groups = [...new Set(screens.map((screen) => screen.scr))].sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }))

  return (
    <div className={s.page}>
      <header className={s.header}>
        <LogomarkKpi />
        <div className={s.titles}>
          <h1 className={`${s.title} ui-heading-3-medium`}>Magic KPI — экраны</h1>
          <p className={`${s.subtitle} ui-body-2-normal`}>Статичные экраны, собранные из дизайн-системы. Логика и данные — отдельный шаг.</p>
        </div>
      </header>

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
                <a key={screen.id} href={screen.route} className={s.tile}>
                  <span className={`${s.tileName} ui-title-2-semibold`}>{screen.name}</span>
                  <span className={`${s.tileText} ui-body-1-normal`}>{screen.description}</span>
                  <span className={`${s.tileRoute} ui-caption-2-medium`}>{screen.route}</span>
                </a>
              ))}
          </div>
        </section>
      ))}

      <footer className={s.footer}>
        <Link type="primary" size="md" href="/showcase">
          Витрина дизайн-системы
        </Link>
        <Link type="secondary" size="md" href="https://kpi-bro.vercel.app/" target="_blank" rel="noreferrer">
          Storybook
        </Link>
      </footer>
    </div>
  )
}
