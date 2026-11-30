/*
 * N4 · Задачи: список сотрудников (r2-n4-a, r2-n4-b, n4-d1) и N4b · Задачи сотрудника (r2-n4b-a, r2-n4b-b, n4-d3, n4-d4).
 * Список: Switcher очередей на всю ширину, карточки-строки List md (аватар, имя, должность, Tag-счётчик, шеврон).
 * Сотрудник: «‹ Задачи», «К матрице» / «Выбрать все» справа; карточки задач — композиция (TaskCard базы — одна кнопка,
 * а доска требует «Согласовать · Отклонить» поровну); выбор — Checkbox, при выборе кнопки скрыты, BatchBar над навигацией.
 * Логика и действия — те же, что на вебе (tasks/Tasks.tsx): setStatus, ?reject=, ?sel=&batch=1, ?task=.
 * Адрес: /tasks?tab=close · /tasks/:id?tab=close&sel=ID,ID.
 */
import { useState } from 'react'
import { Avatar, BatchBar, Button, Checkbox, KipiAvatar, List, Switcher, Tag, TaskStatus } from '../../components'
import { plural } from '../../data/calc'
import { TODAY } from '../../data/mock'
import { setStatus, useStore } from '../../data/store'
import type { Task } from '../../data/types'
import { navigate, setQuery, useRoute } from '../../router'
import { useSession } from '../shell/session'
import { MobileShell } from './MobileShell'
import s from './mobile.module.css'
import t from './tasks.module.css'

type Queue = 'approval' | 'close'
const STATUS: Record<Queue, Task['status']> = { approval: 'on-approval', close: 'done' }

function useQueues(ownerIds: string[]) {
  const tasks = useStore((st) => st.tasks)
  const of = (q: Queue) => tasks.filter((x) => x.period === TODAY.open && x.status === STATUS[q] && ownerIds.includes(x.ownerId))
  return { approval: of('approval'), close: of('close') }
}

function QueueSwitch({ queue, counts, keep }: { queue: Queue; counts: Record<Queue, number>; keep?: Record<string, string | null> }) {
  return (
    <Switcher
      size="sm"
      className={`${s.fill} ${s.seg}`}
      value={queue}
      onChange={(v) => setQuery({ tab: v === 'close' ? 'close' : null, sel: null, ...keep }, { replace: true })}
      items={[
        { value: 'approval', label: `На согласовании · ${counts.approval}` },
        { value: 'close', label: `Ждут закрытия · ${counts.close}` },
      ]}
    />
  )
}

function Empty({ queue }: { queue: Queue }) {
  return (
    <div className={s.empty}>
      <KipiAvatar size={96} state="success" />
      <p className="ui-body-2-semibold">{queue === 'approval' ? 'Всё согласовано' : 'Закрывать пока нечего'}</p>
      <p className="ui-body-1-normal">{queue === 'approval' ? 'Новые задачи сотрудников появятся здесь' : 'Когда сотрудник отправит факт, задача появится здесь'}</p>
    </div>
  )
}

/** N4 · Список сотрудников с задачами в выбранной очереди. */
export function MobileTasks() {
  const { query } = useRoute()
  const { person: me } = useSession()
  const people = useStore((st) => st.people)
  const mine = people.filter((p) => p.managerId === me.id)
  const queue: Queue = query.get('tab') === 'close' ? 'close' : 'approval'
  const q = useQueues(mine.map((p) => p.id))
  const list = q[queue]
  const rows = mine.map((p) => ({ p, n: list.filter((x) => x.ownerId === p.id).length })).filter((r) => r.n > 0)
  const open = (id: string) => navigate(`/tasks/${id}${queue === 'close' ? '?tab=close' : ''}`)

  return (
    <MobileShell active="tasks" title="Задачи">
      <div data-tour="tasks-queues">
        <QueueSwitch queue={queue} counts={{ approval: q.approval.length, close: q.close.length }} />
      </div>
      {rows.length ? (
        rows.map(({ p, n }) => (
          <List
            key={p.id}
            size="lg"
            role="link"
            tabIndex={0}
            className={s.row}
            lead={<Avatar type="text" size="md" initials={p.initials} />}
            description={p.role}
            trailText={
              <Tag type={queue === 'approval' ? 'warning' : 'info'} size="sm" aria-label={plural(n, 'задача', 'задачи', 'задач')}>
                {n}
              </Tag>
            }
            rightIcons={['chevron-right']}
            onClick={() => open(p.id)}
            onKeyDown={(e) => e.key === 'Enter' && open(p.id)}
          >
            {p.name}
          </List>
        ))
      ) : (
        <Empty queue={queue} />
      )}
    </MobileShell>
  )
}

/** N4b · Задачи одного сотрудника: решения по одной и пачкой. */
export function MobileEmployeeTasks({ personId }: { personId: string }) {
  const { query } = useRoute()
  const people = useStore((st) => st.people)
  const person = people.find((p) => p.id === personId)
  const queue: Queue = query.get('tab') === 'close' ? 'close' : 'approval'
  const q = useQueues([personId])
  const list = q[queue]
  const sel = (query.get('sel') ?? '').split(',').filter((id) => list.some((x) => x.id === id))
  const [busy, setBusy] = useState<string | null>(null)
  const selecting = sel.length > 0
  const setSel = (ids: string[]) => setQuery({ sel: ids.join(',') || null }, { replace: true })
  const run = async (id: string, fn: () => Promise<unknown>) => {
    setBusy(id)
    try {
      await fn()
    } catch {
      /* шторка сбоя 1С */
    } finally {
      setBusy(null)
    }
  }
  if (!person) return null

  return (
    <MobileShell
      active="tasks"
      title={person.name}
      back={{ label: 'Задачи', to: `/tasks${queue === 'close' ? '?tab=close' : ''}` }}
      action={
        list.length > 0 && (
          <Button type="tertiary" size="sm" onClick={() => setSel(selecting && sel.length === list.length ? [] : list.map((x) => x.id))}>
            {selecting && sel.length === list.length ? 'Снять все' : 'Выбрать все'}
          </Button>
        )
      }
      dock={
        selecting && (
          <BatchBar
            className={s.fill}
            count={`Выбрано ${sel.length}`}
            clearAction={{ label: 'Снять', onClick: () => setSel([]) }}
            primaryAction={{ label: 'Сменить статус', onClick: () => setQuery({ batch: '1' }) }}
          />
        )
      }
    >
      <div className={t.who}>
        <span className="ui-body-1-normal" style={{ color: 'var(--text-low-em)' }}>
          {person.role}
        </span>
        <Button type="tertiary" size="sm" rightIcon="chevron-right" onClick={() => navigate(`/team/${person.id}`)}>
          К матрице
        </Button>
      </div>
      <QueueSwitch queue={queue} counts={{ approval: q.approval.length, close: q.close.length }} />
      {list.length ? (
        list.map((x) => (
          <article key={x.id} className={`${t.task} ${sel.includes(x.id) ? t.selected : ''}`}>
            <div className={t.head}>
              <Checkbox size="md" checked={sel.includes(x.id)} onChange={(e) => setSel(e.target.checked ? [...sel, x.id] : sel.filter((y) => y !== x.id))} aria-label={`Выбрать: ${x.title}`} />
              <button type="button" className={t.open} onClick={() => setQuery({ task: x.id })}>
                <span className="ui-body-2-semibold">{x.title}</span>
                <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
                  {queue === 'approval' ? `план ${x.plan} · отправлена ${x.createdAt}` : `план ${x.plan} · факт ${x.fact ?? '—'}`}
                </span>
              </button>
            </div>
            <div>
              <TaskStatus status={x.status} />
            </div>
            {!selecting && (
              <div className={s.pair}>
                {queue === 'approval' ? (
                  <>
                    <Button type="primary-gradient" size="md" disabled={busy === x.id} onClick={() => run(x.id, () => setStatus([x.id], 'in-progress'))}>
                      {busy === x.id ? 'Согласуем…' : 'Согласовать'}
                    </Button>
                    <Button type="secondary" size="md" onClick={() => setQuery({ reject: x.id })}>
                      Отклонить
                    </Button>
                  </>
                ) : (
                  <>
                    <Button type="primary-gradient" size="md" onClick={() => setQuery({ sel: x.id, batch: '1' })}>
                      Закрыть
                    </Button>
                    <Button type="secondary" size="md" disabled={busy === x.id} onClick={() => run(x.id, () => setStatus([x.id], 'in-progress'))}>
                      {busy === x.id ? 'Возвращаем…' : 'Вернуть'}
                    </Button>
                  </>
                )}
              </div>
            )}
          </article>
        ))
      ) : (
        <Empty queue={queue} />
      )}
    </MobileShell>
  )
}
