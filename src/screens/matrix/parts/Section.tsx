/*
 * Локальные блоки матрицы — композиции из базы (не компоненты ДС). Кандидаты на вынос:
 * встречаются на SCR-03 (руководитель и своя), SCR-02 (вкладки KPI и SMART).
 */
import type { ReactNode } from 'react'
import { Button, TableCell } from '../../../components'
import s from './parts.module.css'

/** Карточка раздела (patterns.md «Тени»): обводка Surface/s3, Radius/8xl, Space/7xl. KpiSection 83:976, SmartSection 83:1620. */
export function Section({ title, extra, actions, children }: { title: ReactNode; extra?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className={s.section}>
      <header className={s.sectionHeader}>
        <div className={s.sectionTitleWrap}>
          <h2 className={`${s.sectionTitle} ui-heading-2-medium`}>{title}</h2>
          {extra}
        </div>
        {actions}
      </header>
      {children}
    </section>
  )
}

const COLUMNS: [string, 'start' | 'end' | 'center'][] = [
  ['Вес', 'end'],
  ['План', 'center'],
  ['Факт', 'center'],
  ['Выполнение', 'center'],
  ['По шкале', 'center'],
  ['С весом', 'center'],
]

/** Шапка таблицы матрицы — Table-cell type=header (ColumnsHeader 83:979). */
export function MatrixColumns() {
  return (
    <div className={s.columns}>
      <TableCell type="header" className={s.colStatus}>Статус</TableCell>
      <TableCell type="header" className={s.colName}>Показатель</TableCell>
      {COLUMNS.map(([label]) => (
        <TableCell key={label} type="header" className={s.colValue}>
          {label}
        </TableCell>
      ))}
      <span className={s.colSpacer} />
    </div>
  )
}

/** Группа показателей в рамке Radius/5xl (Frame 8 87:1660). */
export function MatrixGroup({ tone = 'default', children }: { tone?: 'default' | 'muted'; children: ReactNode }) {
  return <div className={`${s.group} ${tone === 'muted' ? s.groupMuted : ''}`}>{children}</div>
}

/**
 * Строка «Оценка руководителя» — композиция, не вариант MatrixRow (решение 2026-11-25):
 * подпись UI/body-2 слева, Button secondary справа под колонкой «Выполнение».
 */
export function AssessmentRow({ action = 'Оценить', value }: { action?: ReactNode; value?: ReactNode }) {
  return (
    <div className={s.assessment}>
      <span className={`${s.assessmentName} ui-body-2-medium`}>Оценка руководителя</span>
      {value && <span className="ui-body-1-semibold">{value}</span>}
      {action && (
        <Button type="secondary" size="sm">
          {action}
        </Button>
      )}
    </div>
  )
}
