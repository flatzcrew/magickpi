/*
 * Расчёт матрицы по мок-данным: выполнение, результат по шкале, с весом, итог месяца.
 * Шкала из карточки показателя (SCR-04): < 80% → 0; 80–105% → равен выполнению; > 105% → 117,5%.
 */
import type { KpiStatusStatus } from '../components'
import type { KpiGroup, KpiItem, PeriodId, Task } from './types'

export const SMART_GROUP_PLAN = 100

export const scale = (completion: number) => (completion < 80 ? 0 : completion <= 105 ? completion : 117.5)

export const statusOf = (pct: number | null): KpiStatusStatus => (pct == null ? 'nodata' : pct >= 100 ? 'done' : pct >= 80 ? 'progress' : 'fail')

export const fmtPct = (n: number | null | undefined) => (n == null ? '—' : `${String(Math.round(n * 10) / 10).replace('.', ',')}%`)
export const fmtNum = (n: number | null | undefined) => (n == null ? '—' : n.toLocaleString('ru-RU'))
export const fmtValue = (item: KpiItem, n: number | null) => (n == null ? '—' : item.unit === 'рубли' ? `${n.toLocaleString('ru-RU')} ₽` : fmtNum(n))

/** Факт SMART-задач: закрытые по плану берут план, закрытые по факту — факт. */
export function smartFact(tasks: Task[], personId: string, period: PeriodId) {
  return tasks
    .filter((t) => t.ownerId === personId && t.period === period)
    .reduce((sum, t) => sum + (t.status === 'closed-plan' ? t.plan : t.status === 'closed-fact' ? (t.fact ?? 0) : 0), 0)
}

/** Сколько плана группы SMART ещё не распределено по задачам (отклонённые не считаются). */
export function smartRemaining(tasks: Task[], personId: string, period: PeriodId, exceptTaskId?: string) {
  const used = tasks
    .filter((t) => t.ownerId === personId && t.period === period && t.status !== 'rejected' && t.id !== exceptTaskId)
    .reduce((sum, t) => sum + t.plan, 0)
  return SMART_GROUP_PLAN - used
}

export interface ItemView {
  item: KpiItem
  fact: number | null
  completion: number | null
  score: number | null
  weighted: number | null
  status: KpiStatusStatus
}

export function itemView(item: KpiItem, tasks: Task[], personId: string, period: PeriodId): ItemView {
  const fact = item.smart ? smartFact(tasks, personId, period) : item.fact
  const completion = fact == null || !item.plan ? null : (fact / item.plan) * 100
  const score = completion == null ? null : scale(completion)
  const weighted = score == null ? null : (score * item.weight) / 100
  return { item, fact, completion, score, weighted, status: statusOf(completion) }
}

export interface GroupView {
  group: KpiGroup
  items: ItemView[]
  score: number
  weighted: number
  status: KpiStatusStatus
}

export function groupView(group: KpiGroup, tasks: Task[], personId: string, period: PeriodId): GroupView {
  const items = group.items.map((i) => itemView(i, tasks, personId, period))
  const score = items.reduce((s, i) => s + (i.weighted ?? 0), 0)
  return { group, items, score, weighted: (score * group.weight) / 100, status: statusOf(score) }
}

export function matrixResult(groups: KpiGroup[], tasks: Task[], personId: string, period: PeriodId) {
  const views = groups.map((g) => groupView(g, tasks, personId, period))
  const result = views.reduce((s, g) => s + g.weighted, 0)
  return { views, result, status: statusOf(result) }
}

export const MARKS = [
  { value: 2, label: '+2 · Значительно превосходит ожидания' },
  { value: 1, label: '+1 · Превосходит ожидания' },
  { value: 0, label: '0 · Соответствует ожиданиям' },
  { value: -1, label: '−1 · Частично соответствует' },
  { value: -2, label: '−2 · Не соответствует' },
]
export const markLabel = (mark: number) => MARKS.find((m) => m.value === mark)?.label ?? ''

/** Склонение: 1 задача, 2 задачи, 5 задач. */
export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return `${n} ${one}`
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} ${few}`
  return `${n} ${many}`
}
