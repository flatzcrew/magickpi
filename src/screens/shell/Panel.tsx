/*
 * Панель экрана (TeamPanel 107:4516): белая колонка Radius/8xl, шапка с заголовком UI/heading-3/bold.
 * Локальная композиция, общая для Сотрудников, Кипи и Задач. Не компонент ДС.
 */
import type { CSSProperties, ReactNode } from 'react'
import { KipiAvatar } from '../../components'
import s from './Panel.module.css'

export interface PanelProps {
  title?: ReactNode
  /** Строка под заголовком — UI/body-2/normal Text/med-em. */
  summary?: ReactNode
  /** Ширина колонки (токен Space/*); без ширины — FILL. */
  width?: string
  /** Блоки шапки под заголовком (EmployeeCard, EmployeeHeader, Switcher…). */
  header?: ReactNode
  children?: ReactNode
  /** Метка для онбординга Кипи (data-tour): что подсветить. */
  tour?: string
  className?: string
}

export function Panel({ title, summary, width, header, children, className, tour }: PanelProps) {
  return (
    <section data-tour={tour} className={`${s.panel} ${width ? s.fixed : ''} ${className ?? ''}`} style={width ? ({ '--panel-width': width } as CSSProperties) : undefined}>
      {(title || header) && (
        <header className={s.header}>
          {title && (
            <div className={s.titles}>
              <h1 className={`${s.title} matrix-manrope-32-40-bold`}>{title}</h1>
              {summary && <p className={`${s.summary} ui-body-2-normal`}>{summary}</p>}
            </div>
          )}
          {header}
        </header>
      )}
      {children}
    </section>
  )
}

/** Пустая панель: Кипи 96 + подпись по центру (EmployeeDetails 107:4531). */
export function PanelEmpty({ children }: { children: ReactNode }) {
  return (
    <div className={s.empty}>
      <KipiAvatar size={96} state="idle" />
      <p className={`${s.emptyText} ui-body-2-normal`}>{children}</p>
    </div>
  )
}

/** Список карточек в панели: шаг Space/md. */
export function PanelList({ children, muted = false }: { children: ReactNode; muted?: boolean }) {
  return <div className={`${s.list} ${muted ? s.listMuted : ''}`}>{children}</div>
}
