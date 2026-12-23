/*
 * Локальные блоки матрицы — композиции из базы (не компоненты ДС). Кандидаты на вынос:
 * встречаются на SCR-03 (руководитель и своя), SCR-02 (вкладки KPI и SMART).
 */
import type { ReactNode } from 'react'
import { Button, TableCell } from '../../../components'
import s from './parts.module.css'

/** Карточка раздела (patterns.md «Тени»): обводка Surface/s3, Radius/8xl, Space/7xl. KpiSection 83:976, SmartSection 83:1620. */
export function Section({ title, extra, actions, children, tour }: { title: ReactNode; extra?: ReactNode; actions?: ReactNode; children: ReactNode; tour?: string }) {
  return (
    <section className={s.section} data-tour={tour}>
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

const COLUMNS = ['Вес', 'План', 'Факт', '%(x)', '%', '% вес']

/** Шапка таблицы матрицы — Table-cell type=header (ColumnsHeader 83:979). */
export function MatrixColumns({ personal = false }: { personal?: boolean }) {
  const columns = personal ? ['Вес', 'План', 'Факт', 'Выполнение', 'По шкале', 'С весом'] : COLUMNS
  return (
    <div className={s.columns}>
      <span className={s.colStatus} />
      <TableCell type="header" className={s.colName}>Показатель</TableCell>
      {columns.map((label) => (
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
 * подпись UI/body-2 слева, значение и Button secondary справа.
 */
export function AssessmentRow({ action, value, onAction }: { action?: ReactNode; value?: ReactNode; onAction?: () => void }) {
  return (
    <div className={s.assessment}>
      <span className={`${s.assessmentName} ui-body-2-medium`}>Оценка руководителя</span>
      {value && <span className={`${s.assessmentValue} ui-body-1-semibold`}>{value}</span>}
      {action && (
        <Button type="secondary" size="sm" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  )
}
