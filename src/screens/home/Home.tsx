/*
 * SCR-13 · Ассистент Кипи (главная) — Screen/Home (95:2136). Чат слева, сводки справа.
 * Живой: Кипи отвечает по мок-данным на подсказки и свободный вопрос (думает ~1 с), находит сотрудника по имени,
 * на непонятный вопрос — «не нашёл»; права ассистента = права пользователя (F-65): у сотрудника нет ответов о команде.
 */
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Chip, DashboardInfo, InputField, KipiMessage, Link, ResultBanner } from '../../components'
import type { KipiMessageAuthor, KipiMessageState } from '../../components'
import { fmtPct, matrixResult, plural } from '../../data/calc'
import { TODAY } from '../../data/mock'
import { getState, useStore } from '../../data/store'
import { navigate, setQuery } from '../../router'
import { AppShell } from '../shell/AppShell'
import { Panel } from '../shell/Panel'
import { useSession } from '../shell/session'
import s from './home.module.css'

interface Line {
  id: number
  author: KipiMessageAuthor
  state: KipiMessageState
  text: ReactNode
}

export const SUGGEST = {
  manager: ['Покажи задачи на согласовании', 'Найди сотрудника', 'Кто в команде в красной зоне?', 'Как считается мой результат?'],
  employee: ['Как считается мой результат?', 'Какие у меня задачи?', 'Что мне нужно закрыть?'],
}

const go = (to: string, label: string) => (
  <Link type="primary" size="sm" href={to} onClick={(e) => (e.preventDefault(), navigate(to))}>
    {label}
  </Link>
)

/** Ответ Кипи по мок-данным: null — не понял вопрос. */
export function answer(q: string, personId: string, role: 'manager' | 'employee'): ReactNode | null {
  const { people, tasks, matrices } = getState()
  const text = q.toLowerCase()
  const mine = people.filter((p) => p.managerId === personId)
  const result = (id: string) => {
    const m = matrices.find((x) => x.personId === id && x.period === TODAY.open)
    return m ? matrixResult(m.groups, tasks, id, TODAY.open) : null
  }

  if (/результат|считается|матриц/.test(text)) {
    const r = result(personId)
    return (
      <>
        Ваш результат за ноябрь — {fmtPct(r?.result)}. Он складывается из групп показателей с весами: по каждому KPI выполнение переводится по шкале
        (меньше 80% — 0, 80–105% — как есть, выше — 117,5%) и умножается на вес. {go('/matrix', 'Открыть мою матрицу')}
      </>
    )
  }
  if (role === 'employee' && /задач|закры|отправ/.test(text)) {
    const own = tasks.filter((t) => t.ownerId === personId && t.period === TODAY.open)
    const toClose = own.filter((t) => t.status === 'in-progress')
    return toClose.length ? (
      <>
        В работе {plural(toClose.length, 'задача', 'задачи', 'задач')}: {toClose.map((t) => `«${t.title}»`).join(', ')}. Закройте их до 30 ноября — приложите факт и файлы. {go('/matrix', 'К задачам')}
      </>
    ) : (
      <>Задач в работе нет. На согласовании — {own.filter((t) => t.status === 'on-approval').length}. {go('/matrix', 'Открыть матрицу')}</>
    )
  }
  if (role !== 'manager') return null
  if (/согласов/.test(text)) {
    const waiting = tasks.filter((t) => t.status === 'on-approval' && mine.some((p) => p.id === t.ownerId))
    if (!waiting.length) return 'Задач на согласовании нет — всё согласовано.'
    const by = [...new Set(waiting.map((t) => t.ownerId))].map((id) => `${people.find((p) => p.id === id)?.name} (${waiting.filter((t) => t.ownerId === id).length})`)
    return (
      <>
        Ждут согласования {plural(waiting.length, 'задача', 'задачи', 'задач')}: {by.join(', ')}. {go('/tasks', 'Открыть очередь')}
      </>
    )
  }
  if (/красн|зон|отстаю/.test(text)) {
    const red = mine.filter((p) => result(p.id)?.status === 'fail')
    if (!red.length) return 'В красной зоне никого — все выше 80%.'
    return (
      <>
        В красной зоне: {red.map((p) => `${p.name} — ${fmtPct(result(p.id)?.result)}`).join(', ')}. {go(`/team/${red[0].id}`, 'Открыть матрицу')}
      </>
    )
  }
  if (/найди|найти|сотрудник/.test(text) && !people.some((p) => text.includes(p.name.split(' ')[1].toLowerCase().slice(0, 4)))) {
    return 'Кого найти? Напишите имя или фамилию — например, «Орлов».'
  }
  const found = people.filter((p) => p.id !== personId && p.name.toLowerCase().split(' ').some((w) => w.length > 2 && text.includes(w.slice(0, Math.min(5, w.length)))))
  if (found.length) {
    return (
      <>
        Нашёл: {found.map((p) => `${p.name}, ${p.role} — ${fmtPct(result(p.id)?.result)}`).join('; ')}. {go(`/team/${found[0].id}`, 'Открыть матрицу')}
      </>
    )
  }
  return null
}

export function Home() {
  const { person, role } = useSession()
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const matrices = useStore((st) => st.matrices)
  const [draft, setDraft] = useState('')
  const [lines, setLines] = useState<Line[]>(() => [
    { id: 0, author: 'kipi', state: 'default', text: role === 'manager' ? greetManager(person.name, person.id) : `Добрый день, ${person.name.split(' ')[0]}! Спросите про свой результат или задачи.` },
  ])
  const feed = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const thinking = lines.some((l) => l.state === 'thinking')

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    feed.current?.scrollTo({ top: feed.current.scrollHeight, behavior: 'smooth' })
  }, [lines])

  const ask = (q: string) => {
    const question = q.trim()
    if (!question || thinking) return
    const id = Date.now()
    setDraft('')
    setLines((x) => [...x, { id, author: 'user', state: 'default', text: question }, { id: id + 1, author: 'kipi', state: 'thinking', text: '…' }])
    timer.current = window.setTimeout(() => {
      const a = answer(question, person.id, role)
      setLines((x) =>
        x.map((l) =>
          l.id === id + 1
            ? a
              ? { ...l, state: 'default', text: a }
              : { ...l, state: 'error', text: 'Не нашёл ответа. Спросите иначе — например, имя сотрудника или название показателя.' }
            : l,
        ),
      )
    }, 1000)
  }

  const mine = people.filter((p) => p.managerId === person.id)
  const own = (st: string) => tasks.filter((t) => t.period === TODAY.open && t.status === st && mine.some((p) => p.id === t.ownerId))
  const result = (id: string) => {
    const m = matrices.find((x) => x.personId === id && x.period === TODAY.open)
    return m ? matrixResult(m.groups, tasks, id, TODAY.open) : null
  }
  const red = mine.filter((p) => result(p.id)?.status === 'fail')
  const me = result(person.id)
  const toCloseMine = tasks.filter((t) => t.ownerId === person.id && t.period === TODAY.open && t.status === 'in-progress').length
  const owners = (list: { ownerId: string }[]) => `у ${plural(new Set(list.map((t) => t.ownerId)).size, 'сотрудника', 'сотрудников', 'сотрудников')}`

  // Плашки сводки (правки 2026-11-29): вся плашка — переход, стрелка Feature-icon показывает, что она кликабельна
  const tile = (label: string, value: string, sub: string, open: () => void, wide = false, track?: string) => (
    <DashboardInfo
      key={label}
      data-track={track}
      className={`${s.tile} ${wide ? s.tileWide : ''}`}
      role="link"
      tabIndex={0}
      aria-label={`${label}: ${value} ${sub}`}
      onClick={open}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
      label={label}
      labelIcon={false}
      value={value}
      change={sub}
      changeIcon={false}
      changeTone="neutral"
      featureIcon="arrow-right-up"
    />
  )

  return (
    <AppShell active="kipi" sidebar="expanded" layout="panels" launcher={false}>
      <Panel tour="kipi-chat" title="Ассистент Кипи" summary="Ваш личный помощник на портале" width="55%" className={s.chat}>
        <div className={s.feed} ref={feed} aria-live="polite">
          {lines.map((l) => (
            <KipiMessage key={l.id} author={l.author} state={l.state} text={l.text} avatarInitials={person.initials} />
          ))}
        </div>
        <div className={s.bottom}>
          <div className={s.chips}>
            {SUGGEST[role].map((q) => (
              <Chip key={q} size="sm" disabled={thinking} onClick={() => ask(q)}>
                {q}
              </Chip>
            ))}
          </div>
          <InputField
            type="default-with-button"
            size="lg"
            placeholder={role === 'manager' ? 'Спросите Кипи или найдите сотрудника...' : 'Спросите Кипи...'}
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 300))}
            onKeyDown={(e) => e.key === 'Enter' && ask(draft)}
            buttonText={thinking ? 'Думаю…' : 'Отправить'}
            onButtonClick={() => ask(draft)}
            aria-label="Вопрос Кипи"
          />
        </div>
      </Panel>
      <Panel tour="kipi-side" className={s.side}>
        <h2 className={`${s.sideTitle} ui-heading-1-semibold`}>{role === 'manager' ? 'Ждёт вашего решения' : 'Мой месяц'}</h2>
        {role === 'manager' && (
          <div className={s.tiles}>
            {tile('На согласовании', plural(own('on-approval').length, 'задача', 'задачи', 'задач'), owners(own('on-approval')), () => navigate('/tasks'), false, 'home.pending')}
            {tile('Ждут закрытия', plural(own('done').length, 'задача', 'задачи', 'задач'), owners(own('done')), () => navigate('/tasks?tab=close'), false, 'home.toclose')}
            {tile('Команда', plural(red.length, 'сотрудник', 'сотрудника', 'сотрудников'), 'в красной зоне', () => (red.length ? setQuery({ redzone: '1' }) : navigate('/team')), true, 'home.redzone')}
          </div>
        )}
        <ResultBanner
          className={s.fill}
          type="my-matrix"
          title={`Моя матрица — выполнение ${fmtPct(me?.result)}`}
          status={me?.status}
          linkLabel={toCloseMine ? `Задачи к закрытию: ${toCloseMine}` : 'Открыть мою матрицу'}
          linkHref="/matrix"
          onLinkClick={(e) => (e.preventDefault(), navigate('/matrix'))}
        />
      </Panel>
    </AppShell>
  )
}

function greetManager(name: string, id: string) {
  const { people, tasks } = getState()
  const mine = people.filter((p) => p.managerId === id).map((p) => p.id)
  const n = tasks.filter((t) => t.period === TODAY.open && (t.status === 'on-approval' || t.status === 'done') && mine.includes(t.ownerId)).length
  return `Добрый день, ${name.split(' ')[0]}! За ноябрь у команды ${plural(n, 'задача ждёт', 'задачи ждут', 'задач ждут')} вашего решения. С чего начнём?`
}
