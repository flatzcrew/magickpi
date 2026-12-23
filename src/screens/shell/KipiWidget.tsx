import { useEffect, useRef, useState } from 'react'
import { Chip, IconButton, InputField, KipiAvatar, KipiLauncher, KipiMessage } from '../../components'
import { useStore } from '../../data/store'
import { useRoute } from '../../router'
import { portraitFor } from '../PersonAvatar'
import { useMatrixOwner } from '../matrix/owner'
import { usePeriod, useSession } from './session'
import { kipiAnswer } from './matrixAnswer'
import s from './kipi-widget.module.css'

interface WidgetProps {
  initiallyOpen?: boolean
  respond?: typeof kipiAnswer
}

export function KipiWidget({ initiallyOpen = false, respond = kipiAnswer }: WidgetProps = {}) {
  const { person, role } = useSession()
  const { path, query } = useRoute()
  const period = usePeriod()
  const matrixOwner = useMatrixOwner()
  const people = useStore(st => st.people)
  const tasks = useStore(st => st.tasks)
  const taskPage = path === '/tasks'
  const selected = query.get('sel')?.split(',')[0]
  const selectedOwner = tasks.find(t => t.id === selected)?.ownerId
  const [picked, setPicked] = useState<string>()
  const [open, setOpen] = useState(initiallyOpen)
  const launcher = useRef<HTMLDivElement>(null)
  const allowed = people.filter(p => p.id === person.id || (role === 'manager' && (!taskPage || p.managerId === person.id)))
  const id = taskPage ? picked ?? selectedOwner : matrixOwner
  const owner = allowed.find(p => p.id === id)

  useEffect(() => {
    if (open) launcher.current?.querySelector<HTMLElement>('input')?.focus({ preventScroll: true })
  }, [open])
  function close() {
    setOpen(false)
    launcher.current?.querySelector<HTMLElement>('[aria-expanded]')?.focus({ preventScroll: true })
  }

  return (
    <div className={s.widget} ref={launcher} onKeyDown={e => {
      if (open && e.key === 'Escape') close()
    }}>
      <div hidden={!open}>
        <aside className={s.panel} role="dialog" aria-label="Мини-чат с Кипи">
          <header className={s.header}>
            <KipiAvatar size={36} state="idle" />
            <div className={s.caption}>
              <strong className="ui-title-1-semibold">Кипи</strong>
              <span className="ui-caption-2-normal">{taskPage ? period.label : (owner?.name ?? 'Нет данных') + ' · ' + period.label}</span>
            </div>
            <IconButton size="sm" type="tertiary" icon="cross" aria-label="Закрыть мини-чат" onClick={close} />
          </header>
          {taskPage && (
            <select className={s.select + ' ui-body-1-medium'} aria-label="Сотрудник для вопроса" value={owner?.id ?? ''} onChange={e => setPicked(e.target.value)}>
              <option value="">Вся команда</option>
              {allowed.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          )}
          <Conversation respond={respond} key={(owner?.id ?? "team") + period.id} owner={owner?.id} />
        </aside>
      </div>
      <KipiLauncher attention aria-expanded={open} aria-label={open ? 'Свернуть Кипи' : 'Открыть Кипи'} onClick={() => setOpen(!open)} />
    </div>
  )
}

function Conversation({ owner, respond }: { owner?: string; respond: typeof kipiAnswer }) {
  const { person, role } = useSession()
  const period = usePeriod()
  const [lines, setLines] = useState<{ author: 'user' | 'kipi'; text: string }[]>([])
  const [draft, setDraft] = useState('')
  const feed = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [lines])
  function ask(value: string) {
    const text = value.trim()
    if (!text) return
    const reply = respond(text, owner, period.id)
    setLines(old => [...old, { author: 'user', text }, { author: 'kipi', text: reply }])
    setDraft('')
  }
  return (
    <>
      <div className={s.feed} ref={feed} role="log" aria-label="Сообщения Кипи">
        <KipiMessage text={role === 'manager' ? 'Спросите про команду, задачи, показатели или работу портала.' : 'Спросите про свои задачи, показатели или работу портала.'} />
        {lines.map((l, i) => <KipiMessage key={i} author={l.author} text={l.text} avatarSrc={portraitFor(person)} avatarInitials={person.initials} />)}
      </div>
      <div className={s.chips}>
        {(role === 'manager' ? [owner ? 'Какой итог?' : 'Команда', 'На согласовании', 'Уведомления'] : ['Какой итог?', 'Мои задачи', 'Уведомления']).map(q => <Chip key={q} size="sm" onClick={() => ask(q)}>{q}</Chip>)}
      </div>
      <InputField type="default-with-button" size="md" placeholder="Задайте вопрос" aria-label="Вопрос Кипи"
        value={draft} onChange={e => setDraft(e.target.value.slice(0, 300))}
        onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) ask(draft) }}
        buttonText="Отправить" onButtonClick={() => ask(draft)} />
    </>
  )
}
