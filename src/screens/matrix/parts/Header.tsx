/* Шапка матрицы (MatrixHeader 83:899): «назад», кто, переключатель месяца. Локальная композиция из базы. */
import type { ReactNode } from 'react'
import { Avatar, Button, IconButton, InputCell } from '../../../components'
import s from './header.module.css'

export function PersonTitle({ initials, name, role }: { initials: string; name: ReactNode; role: ReactNode }) {
  return (
    <div className={s.who}>
      <Avatar type="text" size="lg" initials={initials} />
      <div className={s.name}>
        <span className={`${s.nameText} ui-title-1-bold`}>{name}</span>
        <span className={`${s.role} ui-body-2-normal`}>{role}</span>
      </div>
    </div>
  )
}

/** Переключатель месяца (PeriodSwitch 83:929): IconButton · Input-cell с календарём · IconButton. */
export function PeriodSwitch({ month = 'Ноябрь 2026', popover }: { month?: string; popover?: ReactNode }) {
  return (
    <div className={s.period}>
      <IconButton type="secondary" size="md" icon="chevron-left" aria-label="Предыдущий месяц" />
      <InputCell size="md" leftIcon="calender" rightIcon="chevron-down" value={month} readOnly className={s.month} aria-label="Месяц" />
      <IconButton type="secondary" size="md" icon="chevron-right" aria-label="Следующий месяц" />
      {popover && <div className={s.popover}>{popover}</div>}
    </div>
  )
}

export function MatrixHeader({
  back,
  person,
  period = true,
  periodPopover,
}: {
  back?: ReactNode
  person: ReactNode
  period?: boolean
  /** SCR-10: открытый Datepicker под переключателем месяца. */
  periodPopover?: ReactNode
}) {
  return (
    <header className={s.header}>
      <div className={s.left}>
        {back && (
          <Button type="tertiary" size="lg" leftIcon="arrow-left">
            {back}
          </Button>
        )}
        {person}
      </div>
      {period && <PeriodSwitch popover={periodPopover} />}
    </header>
  )
}
