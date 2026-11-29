/* Шапка матрицы (MatrixHeader 83:899): «назад», кто, переключатель месяца с календарём (SCR-10, 238:7803). */
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { Avatar, Button, Datepicker, IconButton, InputCell } from '../../../components'
import { PERIODS } from '../../../data/mock'
import { toast } from '../../../data/store'
import { setQuery, useRoute } from '../../../router'
import { usePeriod } from '../../shell/session'
import s from './header.module.css'

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']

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

/** Переключатель месяца: стрелки — соседний период из доступных; поле открывает календарь (?periodPicker=1). */
export function PeriodSwitch() {
  const { query } = useRoute()
  const period = usePeriod()
  const open = query.get('periodPicker') === '1'
  const box = useRef<HTMLDivElement>(null)
  const idx = PERIODS.findIndex((p) => p.id === period.id)
  const go = (i: number) => setQuery({ period: PERIODS[i].id, periodPicker: null }, { replace: true })

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setQuery({ periodPicker: null }, { replace: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setQuery({ periodPicker: null }, { replace: true })
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => (document.removeEventListener('mousedown', onDown), window.removeEventListener('keydown', onKey))
  }, [open])

  const pick = (d: Date) => {
    const id = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const i = PERIODS.findIndex((p) => p.id === id)
    if (i < 0) {
      toast({ state: 'info', title: 'За этот месяц данных нет', description: 'В портале доступны октябрь и ноябрь 2026' })
      return
    }
    go(i)
  }

  return (
    <div className={s.period} ref={box}>
      <IconButton type="secondary" size="md" icon="chevron-left" aria-label="Предыдущий месяц" disabled={idx <= 0} onClick={() => go(idx - 1)} />
      <InputCell
        size="md"
        leftIcon="calender"
        rightIcon={open ? 'chevron-up' : 'chevron-down'}
        value={period.label}
        readOnly
        className={s.month}
        aria-label="Месяц"
        aria-expanded={open}
        onClick={() => setQuery({ periodPicker: open ? null : '1' }, { replace: true })}
      />
      <IconButton type="secondary" size="md" icon="chevron-right" aria-label="Следующий месяц" disabled={idx >= PERIODS.length - 1} onClick={() => go(idx + 1)} />
      {open && (
        <div className={s.popover}>
          <Datepicker
            type="single-sm"
            month={new Date(2026, Number(period.id.slice(5)) - 1, 1)}
            defaultValue={new Date(2026, Number(period.id.slice(5)) - 1, 1)}
            dateField={false}
            monthNames={MONTHS}
            onChange={pick}
            cancelLabel="Сбросить"
            applyLabel="Применить"
            onCancel={() => setQuery({ period: null, periodPicker: null }, { replace: true })}
            onApply={() => setQuery({ periodPicker: null }, { replace: true })}
          />
        </div>
      )}
    </div>
  )
}

export function MatrixHeader({ back, onBack, person, period = true }: { back?: ReactNode; onBack?: () => void; person: ReactNode; period?: boolean }) {
  return (
    <header className={s.header}>
      <div className={s.left}>
        {back && (
          <Button type="tertiary" size="lg" leftIcon="arrow-left" onClick={onBack}>
            {back}
          </Button>
        )}
        {person}
      </div>
      {period && <PeriodSwitch />}
    </header>
  )
}
