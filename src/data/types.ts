/* Типы мок-слоя KPI-портала (directive_wire, Фаза 2). Бэкенда нет: это модель того, что портал получает из 1С. */
import type { TaskStatusStatus } from '../components'

export type Role = 'manager' | 'employee'
export type PeriodId = '2026-10' | '2026-11'

export interface Person {
  id: string
  name: string
  role: string
  company?: string
  initials: string
  /** Руководитель (id). У Андрея Смирнова — нет. */
  managerId?: string
}

export interface Account {
  login: string
  password: string
  personId: string
  role: Role
  /** Учётка «всегда первый вход»: после каждого входа Кипи проводит онбординг. */
  onboarding?: boolean
}

export interface KpiLogEntry {
  what: 'Факт' | 'План'
  value: string
  date: string
  source: string
  author: string
}

export interface KpiItem {
  id: string
  name: string
  /** Вес внутри группы, %. */
  weight: number
  plan: number | null
  /** null — факт ещё не загружен из 1С. */
  fact: number | null
  unit: string
  description: string
  source: string
  log: KpiLogEntry[]
  /** Показатель «SMART-задачи»: факт считается из закрытых задач. */
  smart?: boolean
  /** Файлы, приложенные при ручном вводе (правки 2026-11-29). */
  files?: TaskFile[]
}

export interface KpiGroup {
  id: string
  name: string
  /** Вес группы в матрице, %. */
  weight: number
  items: KpiItem[]
}

export interface Matrix {
  personId: string
  period: PeriodId
  groups: KpiGroup[]
}

export interface TaskHistory {
  who: string
  what: string
  when: string
}

export interface TaskFile {
  name: string
  size: string
}

export interface Task {
  id: string
  ownerId: string
  period: PeriodId
  title: string
  description: string
  plan: number
  fact: number | null
  status: TaskStatusStatus
  createdAt: string
  history: TaskHistory[]
  files: TaskFile[]
  rejectReason?: string
}

export interface Assessment {
  personId: string
  period: PeriodId
  /** Группа KPI, к которой относится оценка (правки 2026-11-29: оценка у каждого KPI). Нет — первая группа матрицы. */
  groupId?: string
  /** +2 … −2 */
  mark: number
  comment: string
  date: string
}

export interface Notification {
  id: string
  /** Кому: id человека. */
  to: string
  icon: string
  text: string
  time: string
  day: 'Сегодня' | 'Вчера'
  read: boolean
  /** Куда ведёт клик. */
  link?: string
}

export interface Session {
  personId: string
  role: Role
  /** Идёт онбординг Кипи (первый вход). */
  onboarding?: boolean
  /** Текущий шаг онбординга — в сессии, потому что каждый экран рисует свой каркас. */
  tourStep?: number
}

export interface Toast {
  id: number
  state: 'success' | 'danger' | 'info'
  title: string
  description?: string
  /** «Повторить» — повтор того же действия. */
  retry?: () => void
  /** Что не прошло (названия задач) — для шторки «Не всё прошло» на телефоне. */
  items?: string[]
}

export interface State {
  session: Session | null
  people: Person[]
  matrices: Matrix[]
  tasks: Task[]
  assessments: Assessment[]
  notifications: Notification[]
  /** Служебный переключатель «Сбой 1С»: действия не проходят. */
  fail1c: boolean
  toasts: Toast[]
}
