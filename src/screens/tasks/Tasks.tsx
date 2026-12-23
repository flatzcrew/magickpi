import { personDescription } from '../../data/person'
/*
 * SCR-14 · Задачи — Screen/Tasks (91:968) · Ждут закрытия (244:11396). Очереди руководителя по сотрудникам (FLOW-05).
 * Живые: вкладки, «Выбрать все» — только в пределах одного сотрудника (AP-11), согласовать, отклонить с причиной,
 * сменить статус пакетом, вернуть на доработку; пустая очередь. Адрес: /tasks?tab=close &sel=ID,ID.
 */
import { PersonAvatar } from '../PersonAvatar'
import { useState } from 'react'
import { BatchBar, Button, EmployeeGroupHeader, KipiAvatar, Switcher, TaskRow } from '../../components'
import { plural } from '../../data/calc'
import { TODAY } from '../../data/mock'
import { setStatus, useStore } from '../../data/store'
import type { Person, Task } from '../../data/types'
import { navigate, setQuery, useRoute } from '../../router'
import { fromRow } from '../matrix/Matrix'
import { AppShell } from '../shell/AppShell'
import { useSession } from '../shell/session'
import s from './tasks.module.css'

/** Родительный падеж для «Выбрано 2 у …»: Пётр Сидоров → Петра Сидорова (достаточно для мок-имён). */
function genitive(name: string) {
  return name
    .split(' ')
    .map((w) =>
      w.endsWith('.') ? w : /[ая]$/.test(w) ? w.replace(/а$/, 'ой').replace(/я$/, 'и') : /ий$/.test(w) ? w.replace(/ий$/, 'ия') : /й$/.test(w) ? w.replace(/й$/, 'я') : /ь$/.test(w) ? w.replace(/ь$/, 'я') : `${w.replace('Пётр', 'Петр')}а`,
    )
    .join(' ')
}

function TaskGroup({ person, tasks, queue, sel, onSel, tour }: { person: Person; tasks: Task[]; queue: 'approval' | 'close'; sel: string[]; onSel: (ids: string[]) => void; tour?: string }) {
  const [busy, setBusy] = useState<string | null>(null)
  const ids = tasks.map((t) => t.id)
  const mineSel = sel.filter((id) => ids.includes(id))
  const run = async (id: string, fn: () => Promise<unknown>) => {
    setBusy(id)
    try {
      await fn()
    } catch {
      /* тост */
    } finally {
      setBusy(null)
    }
  }
  return (
    <section className={s.group} data-tour={tour}>
      <EmployeeGroupHeader
        data-feedback=""
        className={s.fill}
        name={person.name}
        role={personDescription(person)}
        avatar={<PersonAvatar person={person} size="sm" />}
        count={plural(tasks.length, 'задача', 'задачи', 'задач')}
        matrixLabel="К матрице"
        onMatrixClick={(e) => (e.preventDefault(), navigate(`/team/${person.id}`))}
        selectAllLabel="Выбрать все"
        selectAllChecked={mineSel.length === ids.length && ids.length > 0}
        selectAllIndeterminate={mineSel.length > 0 && mineSel.length < ids.length}
        onSelectAllChange={(on) => onSel(on ? ids : [])}
      />
      <div className={s.rows}>
        {tasks.map((t) => (
          <TaskRow
            data-feedback=""
            statusFirst
            key={t.id}
            className={`${s.fill} ${s.row}`}
            selectable
            selected={mineSel.includes(t.id)}
            onSelectedChange={(on) => onSel(on ? [...mineSel, t.id] : mineSel.filter((x) => x !== t.id))}
            onClick={(e) => fromRow(e) && setQuery({ task: t.id })}
            title={t.title}
            meta={queue === 'approval' ? `план ${t.plan} · отправлена ${t.createdAt}` : `план ${t.plan} · факт ${t.fact ?? '—'}${t.files.length ? ` · ${plural(t.files.length, 'файл', 'файла', 'файлов')}` : ''}`}
            status={t.status}
            primaryAction={
              queue === 'approval'
                ? { label: busy === t.id ? 'Согласуем…' : 'Согласовать', onClick: () => run(t.id, () => setStatus([t.id], 'in-progress')) }
                : { label: 'Закрыть', onClick: () => setQuery({ sel: t.id, batch: '1' }) }
            }
            secondaryAction={
              queue === 'approval'
                ? { label: 'Отклонить', onClick: () => setQuery({ reject: t.id }) }
                : { label: busy === t.id ? 'Возвращаем…' : 'Вернуть', onClick: () => run(t.id, () => setStatus([t.id], 'in-progress')) }
            }
          />
        ))}
      </div>
    </section>
  )
}

export function Tasks() {
  const { query } = useRoute()
  const { person: me } = useSession()
  const people = useStore((st) => st.people)
  const tasks = useStore((st) => st.tasks)
  const queue = query.get('tab') === 'close' ? 'close' : 'approval'
  const sel = (query.get('sel') ?? '').split(',').filter(Boolean)
  const mine = people.filter((p) => p.managerId === me.id)
  const ofQueue = (st: Task['status']) => tasks.filter((t) => t.period === TODAY.open && t.status === st && mine.some((p) => p.id === t.ownerId))
  const approval = ofQueue('on-approval')
  const toClose = ofQueue('done')
  const list = queue === 'approval' ? approval : toClose
  const groups = mine.map((p) => ({ person: p, tasks: list.filter((t) => t.ownerId === p.id) })).filter((g) => g.tasks.length)
  const selected = list.filter((t) => sel.includes(t.id))
  const owner = people.find((p) => p.id === selected[0]?.ownerId)

  /** Выбор — только у одного сотрудника: отметка у другого сбрасывает прежний выбор. */
  const onSel = (ids: string[]) => setQuery({ sel: ids.join(',') || null }, { replace: true })

  return (
    <AppShell active="tasks" sidebar="expanded">
      <div className={s.page}>
        <header className={s.header}>
          <h1 className={`${s.title} matrix-manrope-32-40-bold`}>Задачи</h1>
          <Button type="secondary" size="lg" data-tour="tasks-create" onClick={() => setQuery({ create: '1', to: 'one' })}>
            Создать задачу
          </Button>
        </header>
        <div className={s.body} data-tour="tasks">
          <Switcher
            data-tour="tasks-queues"
            size="md"
            className={s.switcher}
            value={queue}
            onChange={(v) => setQuery({ tab: v === 'close' ? 'close' : null, sel: null })}
            items={[
              { value: 'approval', label: `На согласовании · ${approval.length}` },
              { value: 'close', label: `Ждут закрытия · ${toClose.length}` },
            ]}
          />
          {groups.length ? (
            <div className={s.groups}>
              {groups.map((g, gi) => (
                <TaskGroup tour={gi === 0 ? 'tasks-group' : undefined} key={g.person.id} person={g.person} tasks={g.tasks} queue={queue} sel={sel} onSel={onSel} />
              ))}
            </div>
          ) : (
            <div className={s.empty}>
              <KipiAvatar size={96} state="success" />
              <p className="ui-body-2-semibold">{queue === 'approval' ? 'Всё согласовано' : 'Закрывать пока нечего'}</p>
              <p className={`${s.muted} ui-body-1-normal`}>
                {queue === 'approval' ? 'Новые задачи сотрудников появятся здесь — Кипи напомнит' : 'Когда сотрудник отправит факт по задаче, она появится здесь'}
              </p>
            </div>
          )}
          {selected.length > 0 && owner && (
            <BatchBar
              className={s.batch}
              count={`Выбрано ${selected.length} у ${genitive(owner.name)}`}
              clearAction={{ label: 'Снять выбор', onClick: () => setQuery({ sel: null }, { replace: true }) }}
              primaryAction={{ label: 'Сменить статус', onClick: () => setQuery({ batch: '1' }) }}
            />
          )}
        </div>
      </div>
    </AppShell>
  )
}
