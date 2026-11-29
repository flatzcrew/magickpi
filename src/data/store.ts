/*
 * Единый мок-слой (directive_wire, Фаза 2): состояние в памяти + sessionStorage, подписка через useSyncExternalStore.
 * Действия имитируют ответ 1С: задержка 400–800 мс; при включённом «Сбой 1С» — ошибка и тост с «Повторить».
 */
import { useSyncExternalStore } from 'react'
import type { TaskStatusStatus } from '../components'
import { ACCOUNTS, ASSESSMENTS, MATRICES, NOTIFICATIONS, PEOPLE, TASKS, TODAY } from './mock'
import type { PeriodId, Role, State, Task, Toast } from './types'

const KEY = 'kpi-screens-state-v1'

const initial = (): State => ({
  session: null,
  people: PEOPLE,
  matrices: MATRICES,
  tasks: TASKS,
  assessments: ASSESSMENTS,
  notifications: NOTIFICATIONS,
  fail1c: false,
  toasts: [],
})

function load(): State {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (raw) return { ...initial(), ...JSON.parse(raw), toasts: [] }
  } catch {
    /* хранилище недоступно — работаем в памяти */
  }
  return initial()
}

let state = load()
const listeners = new Set<() => void>()

function set(next: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof next === 'function' ? next(state) : next) }
  try {
    const { toasts: _t, ...rest } = state
    sessionStorage.setItem(KEY, JSON.stringify(rest))
  } catch {
    /* без сохранения между перезагрузками */
  }
  listeners.forEach((l) => l())
}

export function useStore<T>(select: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => select(state),
  )
}
export const getState = () => state

/* ---------- тосты ---------- */

let toastId = 0
export function toast(t: Omit<Toast, 'id'>) {
  const id = ++toastId
  set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }))
  window.setTimeout(() => dismissToast(id), t.retry ? 8000 : 4000)
}
export const dismissToast = (id: number) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))

/* ---------- имитация 1С ---------- */

const wait = () => new Promise((r) => window.setTimeout(r, 400 + Math.random() * 400))

export class SyncError extends Error {}

/** Выполнить действие «через 1С»: задержка, при сбое — тост ошибки с повтором и исключение. */
async function via1c<T>(apply: () => T, fail: { title: string; retry: () => Promise<unknown> }): Promise<T> {
  await wait()
  if (state.fail1c) {
    toast({ state: 'danger', title: fail.title, description: '1С сейчас не отвечает. Попробуйте ещё раз через минуту', retry: () => void fail.retry().catch(() => {}) })
    throw new SyncError('1С не отвечает')
  }
  return apply()
}

/* ---------- сессия ---------- */

export async function login(loginName: string, password: string): Promise<string | null> {
  await wait()
  const account = ACCOUNTS.find((a) => a.login === loginName.trim().toLowerCase())
  if (!account || account.password !== password) return 'Неверный логин или пароль'
  set({ session: { personId: account.personId, role: account.role } })
  return null
}
export const logout = () => set({ session: null })

/** Индекс прототипа: открыть кадр под нужной ролью без ввода пароля (тестовая учётка). */
export function enterAs(role: Role | undefined) {
  const account = ACCOUNTS.find((a) => a.role === role)
  set({ session: account ? { personId: account.personId, role: account.role } : null })
}

export const toggleFail1c = () => set((s) => ({ fail1c: !s.fail1c }))
export const resetData = () => {
  const session = state.session
  state = { ...initial(), session }
  set({})
}

/* ---------- помощники ---------- */

const me = () => state.people.find((p) => p.id === state.session?.personId)
const stamp = () => `${TODAY.stamp}, ${new Date().toTimeString().slice(0, 5)}`
const STATUS_TEXT: Record<TaskStatusStatus, string> = {
  'on-approval': 'На согласовании',
  'in-progress': 'В работе',
  done: 'Выполнена',
  'closed-plan': 'Закрыта по плану',
  'closed-fact': 'Закрыта по факту',
  rejected: 'Отклонена',
}
export const statusText = (s: TaskStatusStatus) => STATUS_TEXT[s]

function patchTask(id: string, patch: (t: Task) => Partial<Task>, historyText?: string) {
  const who = me()?.name ?? 'Система'
  set((s) => ({
    tasks: s.tasks.map((t) =>
      t.id === id ? { ...t, ...patch(t), history: historyText ? [{ who, what: historyText, when: stamp() }, ...t.history] : t.history } : t,
    ),
  }))
}

function notify(to: string, icon: string, text: string, link?: string) {
  set((s) => ({
    notifications: [{ id: `n${Date.now()}${Math.random()}`, to, icon, text, time: new Date().toTimeString().slice(0, 5), day: 'Сегодня', read: false, link }, ...s.notifications],
  }))
}

const taskById = (id: string) => state.tasks.find((t) => t.id === id)

/* ---------- задачи ---------- */

/** Какие статусы руководитель может поставить выбранным задачам (FLOW-05, REQ-55, REQ-58). */
export function allowedStatuses(statuses: TaskStatusStatus[]): TaskStatusStatus[] {
  const per = (s: TaskStatusStatus): TaskStatusStatus[] =>
    s === 'on-approval' ? ['in-progress', 'rejected'] : s === 'in-progress' ? ['closed-plan', 'closed-fact'] : s === 'done' ? ['in-progress', 'closed-plan', 'closed-fact'] : []
  return statuses.reduce<TaskStatusStatus[]>((acc, s, i) => (i === 0 ? per(s) : acc.filter((x) => per(s).includes(x))), [])
}

function applyStatus(id: string, status: TaskStatusStatus, reason?: string) {
  const t = taskById(id)
  if (!t) return
  const back = t.status === 'done' && status === 'in-progress'
  patchTask(
    id,
    (x) => ({
      status,
      rejectReason: status === 'rejected' ? reason : x.rejectReason,
      fact: status === 'closed-plan' ? x.plan : x.fact,
    }),
    back ? 'вернул на доработку' : status === 'rejected' ? `отклонил: ${reason}` : `перевёл в «${STATUS_TEXT[status]}»`,
  )
  notify(t.ownerId, status === 'rejected' ? 'cross' : 'check', `${me()?.name} ${back ? 'вернул на доработку' : status === 'rejected' ? 'отклонил' : `перевёл в «${STATUS_TEXT[status]}»`} задачу «${t.title}»`, `/matrix?task=${id}`)
}

/** Сменить статус пакетом. При сбое 1С меняется только первая половина — итог «Изменено N из M» (AP-11). */
export async function setStatus(ids: string[], status: TaskStatusStatus, reason?: string): Promise<number> {
  await wait()
  const ok = state.fail1c ? (ids.length > 1 ? ids.slice(0, Math.ceil(ids.length / 2)) : []) : ids
  ok.forEach((id) => applyStatus(id, status, reason))
  const rest = ids.filter((id) => !ok.includes(id))
  if (rest.length) {
    toast({
      state: 'danger',
      title: ids.length > 1 ? `Изменено ${ok.length} из ${ids.length}` : 'Статус не изменился',
      description: '1С не ответила по части задач — их статус прежний',
      retry: () => void setStatus(rest, status, reason).catch(() => {}),
    })
    if (!ok.length) throw new SyncError('1С не отвечает')
  } else {
    toast({ state: 'success', title: ids.length > 1 ? `${ids.length} задачи переведены в «${STATUS_TEXT[status]}»` : `Задача: «${STATUS_TEXT[status]}»` })
  }
  return ok.length
}

export interface TaskDraft {
  title: string
  description: string
  /** План на каждого исполнителя. */
  plans: Record<string, number>
}

/** Создать задачу. Руководитель — сразу «В работе» у каждого (REQ-57); сотрудник — себе «На согласовании». */
export function createTask(draft: TaskDraft, period: PeriodId): Promise<Task[]> {
  const retry = () => createTask(draft, period)
  return via1c(
    () => {
      const role = state.session?.role as Role
      const author = me()!
      const created: Task[] = Object.entries(draft.plans).map(([ownerId, plan], i) => ({
        id: `t${Date.now()}${i}`,
        ownerId,
        period,
        title: draft.title.trim(),
        description: draft.description.trim(),
        plan,
        fact: null,
        status: role === 'manager' ? 'in-progress' : 'on-approval',
        createdAt: '21 ноября',
        files: [],
        history: [{ who: author.name, what: `создал задачу, план ${plan}`, when: stamp() }],
      }))
      set((s) => ({ tasks: [...created, ...s.tasks] }))
      if (role === 'employee' && author.managerId) notify(author.managerId, 'history', `${author.name} отправил задачу «${draft.title.trim()}» на согласование`, `/tasks?task=${created[0].id}`)
      created.forEach((t) => role === 'manager' && notify(t.ownerId, 'list', `${author.name} поставил вам задачу «${t.title}»`, `/matrix?task=${t.id}`))
      toast({ state: 'success', title: role === 'manager' ? (created.length > 1 ? `Задача поставлена ${created.length} сотрудникам` : 'Задача в работе') : 'Задача отправлена на согласование' })
      return created
    },
    { title: 'Задача не создана', retry },
  )
}

export function editTask(id: string, patch: { title: string; description: string; plan: number }): Promise<void> {
  return via1c(
    () => {
      patchTask(id, () => ({ title: patch.title.trim(), description: patch.description.trim(), plan: patch.plan }), `изменил задачу, план ${patch.plan}`)
      toast({ state: 'success', title: 'Изменения сохранены' })
    },
    { title: 'Изменения не сохранились', retry: () => editTask(id, patch) },
  )
}

export function deleteTask(id: string): Promise<void> {
  return via1c(
    () => {
      set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }))
      toast({ state: 'success', title: 'Задача удалена' })
    },
    { title: 'Задача не удалена', retry: () => deleteTask(id) },
  )
}

/** Закрыть задачу: сотрудник отправляет факт и файлы → «Выполнена»; руководитель закрывает по факту (REQ-58). */
export function closeTask(id: string, fact: number, files: { name: string; size: string }[]): Promise<void> {
  return via1c(
    () => {
      const t = taskById(id)!
      const role = state.session?.role
      const status: TaskStatusStatus = role === 'employee' ? 'done' : fact === t.plan ? 'closed-plan' : 'closed-fact'
      patchTask(id, () => ({ status, fact, files }), role === 'employee' ? `отправил факт ${fact}${files.length ? ` и ${files.length} файл(а)` : ''}` : `закрыл по факту ${fact}`)
      const author = me()!
      if (role === 'employee' && author.managerId) notify(author.managerId, 'check', `${author.name} выполнил задачу «${t.title}»`, `/tasks?tab=close&task=${id}`)
      toast({ state: 'success', title: role === 'employee' ? 'Отправлено руководителю' : `Задача: «${STATUS_TEXT[status]}»` })
    },
    { title: 'Задача не закрыта', retry: () => closeTask(id, fact, files) },
  )
}

/* ---------- оценка ---------- */

export function assess(personId: string, period: PeriodId, mark: number, comment: string): Promise<void> {
  return via1c(
    () => {
      set((s) => ({
        assessments: [...s.assessments.filter((a) => !(a.personId === personId && a.period === period)), { personId, period, mark, comment: comment.trim(), date: TODAY.label }],
      }))
      notify(personId, 'star', `${me()?.name} поставил оценку за месяц`, `/matrix`)
      toast({ state: 'success', title: 'Оценка сохранена' })
    },
    { title: 'Оценка не сохранилась', retry: () => assess(personId, period, mark, comment) },
  )
}

/* ---------- уведомления ---------- */

export const markAllRead = (to: string) => set((s) => ({ notifications: s.notifications.map((n) => (n.to === to ? { ...n, read: true } : n)) }))
export const readNotification = (id: string) => set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) }))
