import { personDescription } from '../../../data/person'
/*
 * Шапка матрицы (MatrixHeader 83:899): «назад», кто, переключатель месяца с календарём (SCR-10).
 * Правки 2026-11-29: календарь выбирает месяц, а не день — сверху год стрелками, ниже сетка 4 × 3 из MonthCell (226:1029);
 * поле месяца по ширине текста периода (не уже 148, как Month 83:935) открывается кликом и по тексту, и по стрелке.
 */
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { PersonAvatar } from '../../PersonAvatar'
import type { Person } from '../../../data/types'
import { Button, IconButton, InputCell, MonthCell } from '../../../components'
import type { MonthCellPeriod } from '../../../components'
import { PERIODS } from '../../../data/mock'
import { toast } from '../../../data/store'
import { setQuery, useRoute } from '../../../router'
import { usePeriod } from '../../shell/session'
import s from './header.module.css'

const SHORT = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек']
const FULL = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь']
/** Текущий открытый месяц портала — от него прошлые «закрыты», будущие недоступны. */
const OPEN = PERIODS.find((p) => !p.closed)?.id ?? PERIODS[PERIODS.length - 1].id

/** Поповер выбора месяца: год стрелками, 12 месяцев сеткой. Открытый месяц помечен точкой, будущие недоступны. */
function MonthPicker({ value, onPick }: { value: string; onPick: (id: string) => void }) {
  const [year, setYear] = useState(Number(value.slice(0, 4)))
  const openYear = Number(OPEN.slice(0, 4))
  return (
    <div className={s.picker} role="dialog" aria-label="Выбор месяца">
      <div className={s.pickerHead}>
        <IconButton type="tertiary" size="sm" icon="chevron-left" aria-label="Предыдущий год" onClick={() => setYear((y) => y - 1)} />
        <span className={`${s.pickerYear} ui-para-medium`}>{year}</span>
        <IconButton type="tertiary" size="sm" icon="chevron-right" aria-label="Следующий год" disabled={year >= openYear} onClick={() => setYear((y) => y + 1)} />
      </div>
      <div className={s.pickerGrid}>
        {SHORT.map((m, i) => {
          const id = `${year}-${String(i + 1).padStart(2, '0')}`
          const period: MonthCellPeriod = id === OPEN ? 'open' : id > OPEN ? 'future' : 'closed'
          return (
            <MonthCell
              key={id}
              month={m}
              period={period}
              selected={id === value}
              aria-label={`${FULL[i]} ${year}`}
              onClick={() => onPick(id)}
            />
          )
        })}
      </div>
    </div>
  )
}

export function PersonTitle({ person }: { person: Person }) {
  return (
    <div className={s.who}>
      <PersonAvatar person={person} size="lg" />
      <div className={s.name}>
        <span className={`${s.nameText} matrix-person-heading`}>{person.name}</span>
        <span className={`${s.role} matrix-person-subheading`}>{personDescription(person)}</span>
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

  const pick = (id: string) => {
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
      {/* Клик по всей ячейке — и по тексту, и по стрелке (обёртка ловит клик со всех слотов InputCell). */}
      <div className={s.monthBox} onClick={() => setQuery({ periodPicker: open ? null : '1' }, { replace: true })}>
        <InputCell
          size="md"
          leftIcon="calender"
          rightIcon={open ? 'chevron-up' : 'chevron-down'}
          value={period.label}
          readOnly
          className={s.month}
          aria-label="Месяц"
          aria-expanded={open}
          aria-haspopup="dialog"
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setQuery({ periodPicker: open ? null : '1' }, { replace: true }))}
        />
      </div>
      <IconButton type="secondary" size="md" icon="chevron-right" aria-label="Следующий месяц" disabled={idx >= PERIODS.length - 1} onClick={() => go(idx + 1)} />
      {open && (
        <div className={s.popover}>
          <MonthPicker value={period.id} onPick={pick} />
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
