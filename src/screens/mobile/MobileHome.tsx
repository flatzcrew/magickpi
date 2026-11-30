/*
 * N2 · Кипи на телефоне — только чат (r3-n2-a). Первые сообщения Кипи — сводка: приветствие и сообщение-карточка
 * «Ждёт вашего решения» со строками-переходами: на согласовании · ждут закрытия · в красной зоне · Моя матрица (r3-n2-b).
 * Нулевые строки не показываются; если решать нечего — Кипи говорит, что всё разобрано, в карточке только матрица (r3-n2-c, r2-n2-d).
 * Подсказки и поле ввода прибиты к низу над навигацией (r2-n2-b). Ответы — та же логика, что в вебе (home/Home.tsx).
 */
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Chip, InputField, KipiMessage, KpiStatus, List } from '../../components'
import type { KipiMessageAuthor, KipiMessageState } from '../../components'
import { fmtPct, plural } from '../../data/calc'
import { navigate, setQuery } from '../../router'
import { answer, SUGGEST } from '../home/Home'
import { useSession } from '../shell/session'
import { MobileShell } from './MobileShell'
import { useDecisions } from './summary'
import h from './home.module.css'

interface Line {
  id: number
  author: KipiMessageAuthor
  state: KipiMessageState
  text: ReactNode
}

function SummaryCard() {
  const d = useDecisions()
  const { role } = useSession()
  const row = (key: string, label: string, value: ReactNode, go: () => void, description?: ReactNode) => (
    <List key={key} size="md" className={h.msgRow} role="link" tabIndex={0} rightIcons={['chevron-right']} trailText={value} description={description} onClick={go} onKeyDown={(e) => e.key === 'Enter' && go()}>
      {label}
    </List>
  )
  return (
    <div className={h.msgCard} aria-label="Ждёт вашего решения">
      {role === 'manager' && d.any && <span className={`${h.msgTitle} ui-caption-2-medium`}>Ждёт вашего решения</span>}
      {role === 'manager' && d.pending > 0 && row('p', 'На согласовании', plural(d.pending, 'задача', 'задачи', 'задач'), () => navigate('/tasks'))}
      {role === 'manager' && d.toClose > 0 && row('c', 'Ждут закрытия', plural(d.toClose, 'задача', 'задачи', 'задач'), () => navigate('/tasks?tab=close'))}
      {role === 'manager' && d.red > 0 && row('r', 'В красной зоне', <span className={h.red}>{plural(d.red, 'сотрудник', 'сотрудника', 'сотрудников')}</span>, () => setQuery({ redzone: '1' }))}
      {row('m', 'Моя матрица', fmtPct(d.me?.result), () => navigate('/matrix'), d.me && <KpiStatus status={d.me.status} type="1" />)}
    </div>
  )
}

export function MobileHome() {
  const { person, role } = useSession()
  const d = useDecisions()
  const first = person.name.split(' ')[0]
  const [draft, setDraft] = useState('')
  const [lines, setLines] = useState<Line[]>(() => [
    {
      id: 0,
      author: 'kipi',
      state: 'default',
      text:
        role !== 'manager'
          ? `Добрый день, ${first}! Вот ваш результат за месяц. Спросите про расчёт или задачи.`
          : d.any
            ? `Добрый день, ${first}! Вот что ждёт вашего решения за ноябрь:`
            : `Добрый день, ${first}! Всё разобрано: задач на согласовании и к закрытию нет, в красной зоне никого.`,
    },
    { id: 1, author: 'kipi', state: 'default', text: <SummaryCard /> },
    ...(role === 'manager' && d.any ? [{ id: 2, author: 'kipi' as const, state: 'default' as const, text: 'С чего начнём?' }] : []),
  ])
  const end = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const thinking = lines.some((l) => l.state === 'thinking')

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (lines.length > 3) end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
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

  return (
    <MobileShell
      active="kipi"
      title="Ассистент Кипи"
      dock={
        <>
          <div className={h.chips}>
            {SUGGEST[role].map((q) => (
              <Chip key={q} size="sm" disabled={thinking} onClick={() => ask(q)}>
                {q}
              </Chip>
            ))}
          </div>
          <InputField
            type="default-with-button"
            size="md"
            placeholder="Спросите Кипи…"
            value={draft}
            onChange={(e) => setDraft(e.target.value.slice(0, 300))}
            onKeyDown={(e) => e.key === 'Enter' && ask(draft)}
            buttonText={thinking ? 'Думаю…' : 'Отправить'}
            onButtonClick={() => ask(draft)}
            aria-label="Вопрос Кипи"
          />
        </>
      }
    >
      <div className={h.feed} aria-live="polite">
        {lines.map((l) =>
          l.id === 1 ? (
            <div key={l.id} className={h.cardLine}>
              {l.text}
            </div>
          ) : (
            <KipiMessage key={l.id} className={h.msg} author={l.author} state={l.state} text={l.text} avatarInitials={person.initials} />
          ),
        )}
        <div ref={end} className={h.end} />
      </div>
    </MobileShell>
  )
}
