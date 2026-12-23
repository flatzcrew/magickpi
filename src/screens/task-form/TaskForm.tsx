import { personDescription } from '../../data/person'
/*
 * SCR-06 · Создание и изменение задачи — одному (142:5033) · нескольким (110:7609) · добавить сотрудника (292:17040) ·
 * изменить (291:16131). Панель 480 поверх экрана.
 * Логика (FLOW-04, FLOW-05): у руководителя задача сразу «В работе» у каждого (REQ-57), у сотрудника — себе
 * «На согласовании». Остаток плана группы SMART (100) — подсказка: превышение не блокирует сохранение (правки 2026-11-29).
 * Изменить: руководитель добавляет исполнителей (копия задачи со своим планом), к задаче прикладываются файлы.
 * Адрес: ?create=1 [&to=one|many] [&who=id,id] [&pick=1] · ?edit=ID.
 */
import { PersonAvatar } from '../PersonAvatar'
import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { Person } from '../../data/types'
import { Button, Checkbox, Chip, InfoNote, InputCell, InputField, PlanPerEmployeeRow, Switcher } from '../../components'
import { smartRemaining } from '../../data/calc'
import { TODAY } from '../../data/mock'
import { createTask, editTask, useStore } from '../../data/store'
import { FilesSection, goodFiles, hasBadFiles } from '../shell/Files'
import type { PickedFile } from '../shell/Files'
import { closeOverlay, setQuery, useRoute } from '../../router'
import { OverlayPanel, PanelSection } from '../shell/OverlayPanel'
import { useSession } from '../shell/session'
import s from './task-form.module.css'

const TITLE_MAX = 120
const DESC_MAX = 500

/** Низ панели: подсказка InfoNote (если есть) и две кнопки lg поровну. Общий для SCR-06 и SCR-07. */
export function PanelFooter({ note, primary, secondary = 'Отмена', onPrimary, onSecondary, busy, disabled }: {
  note?: ReactNode
  primary: string
  secondary?: string
  onPrimary: () => void
  onSecondary: () => void
  busy?: boolean
  disabled?: boolean
}) {
  return (
    <div className={s.footer}>
      {note && <InfoNote size="md">{note}</InfoNote>}
      <div className={s.buttons}>
        <Button type="primary-gradient" size="lg" onClick={onPrimary} disabled={busy || disabled}>
          {busy ? 'Сохраняем…' : primary}
        </Button>
        <Button type="tertiary" size="lg" onClick={onSecondary}>
          {secondary}
        </Button>
      </div>
    </div>
  )
}

const titleError = (v: string, touched: boolean) =>
  !touched ? undefined : !v.trim() ? 'Назовите задачу' : v.length > TITLE_MAX ? `Не длиннее ${TITLE_MAX} символов` : undefined

/** Ошибка плана: пусто, не целое, ноль и минус. Превышение остатка группы SMART — не ошибка, см. planHint. */
export function planError(raw: string): string | undefined {
  if (!raw.trim()) return 'Укажите план'
  if (!/^\d+$/.test(raw.trim())) return 'Только целое число'
  if (Number(raw) <= 0) return 'План больше нуля'
  return undefined
}

/** Подсказка под планом: остаток группы SMART или превышение (гипотеза 2026-11-29: сохранить можно, превышение видно). */
export function planHint(raw: string, remaining: number): string {
  const left = remaining - Number(/^\d+$/.test(raw.trim()) ? raw : 0)
  return left >= 0 ? `в группе SMART осталось ${left} из 100` : `план группы SMART превышен на ${-left} — сохранить можно`
}

/** Название и описание. */
function TaskFields({ title, description, onTitle, onDescription, touched }: { title: string; description: string; onTitle: (v: string) => void; onDescription: (v: string) => void; touched: boolean }) {
  const tErr = titleError(title, touched)
  const dErr = description.length > DESC_MAX ? `Не длиннее ${DESC_MAX} символов` : undefined
  return (
    <>
      <InputField inputLabel="Название" value={title} onChange={(e) => onTitle(e.target.value)} state={tErr ? 'danger' : undefined} inputHint={tErr} placeholder="Например, выкладка новинки в 10 точках" />
      <InputField
        type="textarea"
        inputLabel="Описание"
        value={description}
        onChange={(e) => onDescription(e.target.value)}
        state={dErr ? 'danger' : undefined}
        inputHint={dErr ?? `${description.length} / ${DESC_MAX}`}
        placeholder="Что сделать и как подтвердить результат"
      />
    </>
  )
}

/** Выбор сотрудника (292:17040): аватар, имя и роль, чекбокс справа — карточка-строка. Локальная композиция. */
function PickRow({ person, checked, onToggle }: { person: Person; checked: boolean; onToggle: () => void }) {
  const { name } = person
  const role = personDescription(person)
  return (
    <label className={s.pick}>
      <PersonAvatar person={person} size="md" />
      <span className={s.pickText}>
        <span className="matrix-person-name">{name}</span>
        <span className={`${s.muted} matrix-person-role`}>{role}</span>
      </span>
      <Checkbox size="md" checked={checked} onChange={onToggle} aria-label={name} />
    </label>
  )
}

export function TaskFormPanel() {
  const { query } = useRoute()
  const { person, role } = useSession()
  const people = useStore((st) => st.people)
  const tasks = useStore((st) => st.tasks)
  const reports = useMemo(() => people.filter((p) => p.managerId === person.id), [people, person.id])
  const to = (query.get('to') === 'many' ? 'many' : 'one') as 'one' | 'many'
  const who = (query.get('who') ?? '').split(',').filter((id) => reports.some((p) => p.id === id))
  const picking = query.get('pick') === '1'

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [plans, setPlans] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [picked, setPicked] = useState<string[]>(who)

  const close = () => closeOverlay('create', 'to', 'who', 'pick', 'self')
  // Своя задача: у сотрудника всегда (на согласование); у руководителя — из своей матрицы (?self=1), сразу в работе
  const lead = role === 'manager' && query.get('self') !== '1'
  const owners = lead ? (to === 'one' ? who.slice(0, 1) : who) : [person.id]
  const remaining = (id: string) => smartRemaining(tasks, id, TODAY.open)
  const errors = Object.fromEntries(owners.map((id) => [id, planError(plans[id] ?? '')]))
  const invalid = !!titleError(title, true) || description.length > DESC_MAX || owners.length === 0 || owners.some((id) => errors[id])

  if (picking) {
    const found = reports.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
    const toggle = (id: string) => setPicked((x) => (to === 'one' ? [id] : x.includes(id) ? x.filter((y) => y !== id) : [...x, id]))
    return (
      <OverlayPanel
        title={to === 'one' ? 'Выбрать сотрудника' : 'Добавить сотрудника'}
        onClose={close}
        footer={<PanelFooter primary="Сохранить" onPrimary={() => setQuery({ pick: null, who: picked.join(',') || null })} onSecondary={() => setQuery({ pick: null })} />}
      >
        {picked.length > 0 && (
          <PanelSection>
            <div className={s.chips}>
              {picked.map((id) => (
                <Chip key={id} type="unselected" size="sm" rightIcon="cross" onClick={() => toggle(id)}>
                  <span className="matrix-person-chip">{people.find((p) => p.id === id)?.name}</span>
                </Chip>
              ))}
            </div>
          </PanelSection>
        )}
        <PanelSection>
          <InputCell size="lg" leftIcon="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск сотрудника" aria-label="Поиск сотрудника" autoFocus />
          {found.length ? (
            found.map((p) => <PickRow key={p.id} person={p} checked={picked.includes(p.id)} onToggle={() => toggle(p.id)} />)
          ) : (
            <InfoNote size="md" icon="search">
              Никого не нашли по «{search.trim()}». Проверьте имя — в списке только ваши подчинённые
            </InfoNote>
          )}
        </PanelSection>
      </OverlayPanel>
    )
  }

  const submit = async () => {
    setTouched(true)
    if (invalid) return
    setBusy(true)
    try {
      await createTask({ title, description, plans: Object.fromEntries(owners.map((id) => [id, Number(plans[id])])) }, TODAY.open)
      close()
    } catch {
      /* ошибка 1С — тост, форма остаётся */
    } finally {
      setBusy(false)
    }
  }

  const planRow = (id: string) => {
    const p = people.find((x) => x.id === id)!
    const err = touched || plans[id] ? errors[id] : undefined
    return (
      <PlanPerEmployeeRow
        key={id}
        className={s.fill}
        name={p.name}
        state={err ? 'error' : 'default'}
        value={plans[id] ?? ''}
        onValueChange={(v) => setPlans((x) => ({ ...x, [id]: v }))}
        hint={err ?? planHint(plans[id] ?? '', remaining(id))}
      />
    )
  }

  return (
    <OverlayPanel
      title="Новая задача"
      onClose={close}
      footer={
        <PanelFooter
          note={role === 'manager' ? (to === 'many' && lead ? 'Задача сразу будет в работе у каждого — согласование не нужно' : 'Задача сразу будет в работе — согласование не нужно') : 'Задача уйдёт руководителю на согласование'}
          primary={role === 'manager' ? 'Создать' : 'Отправить на согласование'}
          onPrimary={submit}
          onSecondary={close}
          busy={busy}
        />
      }
    >
      <PanelSection>
        <TaskFields title={title} description={description} onTitle={setTitle} onDescription={setDescription} touched={touched} />
        {lead ? (
          <>
            <h3 className={`${s.subtitle} ui-title-1-semibold`}>Кому</h3>
            <Switcher
              size="lg"
              className={s.tabs}
              value={to}
              onChange={(v) => setQuery({ to: v, who: v === 'one' ? who.slice(0, 1).join(',') || null : query.get('who') }, { replace: true })}
              items={[
                { value: 'one', label: 'Одному сотруднику' },
                { value: 'many', label: 'Нескольким' },
              ]}
            />
            <div className={s.chips}>
              {owners.map((id) => (
                <Chip key={id} type="unselected" size="sm" rightIcon="cross" onClick={() => setQuery({ who: who.filter((x) => x !== id).join(',') || null }, { replace: true })}>
                  <span className="matrix-person-chip">{people.find((p) => p.id === id)?.name}</span>
                </Chip>
              ))}
              {(to === 'many' || owners.length === 0) && (
                <Chip type="selected" size="sm" rightIcon="plus" onClick={() => setQuery({ pick: '1' })}>
                  {to === 'one' ? 'Выбрать сотрудника' : 'Добавить сотрудника'}
                </Chip>
              )}
            </div>
            {touched && owners.length === 0 && (
              <InfoNote state="danger" size="md">
                Выберите, кому поставить задачу
              </InfoNote>
            )}
            {owners.length > 0 && (
              <>
                <h3 className={`${s.subtitle} ui-title-1-semibold`}>{to === 'many' ? 'План для каждого' : 'План'}</h3>
                {owners.map(planRow)}
              </>
            )}
          </>
        ) : (
          planRow(person.id)
        )}
      </PanelSection>
    </OverlayPanel>
  )
}

/**
 * SCR-06 · Изменить задачу (291:16131): название, описание, план исполнителя с остатком группы.
 * Правки 2026-11-29: руководитель добавляет исполнителей — каждому создаётся такая же задача со своим планом
 * (гипотеза: у задачи один исполнитель в 1С, поэтому «добавить» = копия); файлы прикладываются к задаче.
 */
export function TaskEditPanel({ id }: { id: string }) {
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const { person, role } = useSession()
  const task = tasks.find((t) => t.id === id)
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [plan, setPlan] = useState(String(task?.plan ?? ''))
  const [extra, setExtra] = useState<Record<string, string>>({})
  const [picking, setPicking] = useState(false)
  const [search, setSearch] = useState('')
  const [files, setFiles] = useState<PickedFile[]>([])
  const [busy, setBusy] = useState(false)
  const close = () => closeOverlay('edit')
  if (!task) return null
  const owner = people.find((p) => p.id === task.ownerId)!
  const remaining = smartRemaining(tasks, task.ownerId, task.period, task.id)
  const pErr = planError(plan)
  const extraIds = Object.keys(extra)
  const extraErr = Object.fromEntries(extraIds.map((pid) => [pid, planError(extra[pid])]))
  // Добавить можно своих подчинённых, кроме текущего исполнителя
  const candidates = role === 'manager' ? people.filter((p) => p.managerId === person.id && p.id !== task.ownerId) : []
  const invalid = !!titleError(title, true) || description.length > DESC_MAX || !!pErr || extraIds.some((pid) => extraErr[pid]) || hasBadFiles(files)
  const drop = (pid: string) =>
    setExtra((x) => {
      const next = { ...x }
      delete next[pid]
      return next
    })

  const submit = async () => {
    if (invalid) return
    setBusy(true)
    try {
      await editTask(task.id, { title, description, plan: Number(plan), files: goodFiles(files) })
      if (extraIds.length) await createTask({ title, description, plans: Object.fromEntries(extraIds.map((pid) => [pid, Number(extra[pid])])) }, task.period)
      close()
    } catch {
      /* тост */
    } finally {
      setBusy(false)
    }
  }

  if (picking) {
    const found = candidates.filter((p) => p.name.toLowerCase().includes(search.trim().toLowerCase()))
    const toggle = (pid: string) => (pid in extra ? drop(pid) : setExtra((x) => ({ ...x, [pid]: '' })))
    return (
      <OverlayPanel title="Добавить исполнителя" onClose={() => setPicking(false)} footer={<PanelFooter primary="Готово" onPrimary={() => setPicking(false)} onSecondary={() => setPicking(false)} />}>
        <PanelSection>
          <InputCell size="lg" leftIcon="search" placeholder="Найти сотрудника" value={search} onChange={(e) => setSearch(e.target.value)} />
          {found.length ? (
            found.map((p) => <PickRow key={p.id} person={p} checked={p.id in extra} onToggle={() => toggle(p.id)} />)
          ) : (
            <InfoNote size="md" icon="search">
              Никого не нашли по «{search.trim()}». В списке только ваши подчинённые
            </InfoNote>
          )}
        </PanelSection>
      </OverlayPanel>
    )
  }

  return (
    <OverlayPanel
      title="Изменить задачу"
      onClose={close}
      footer={
        <PanelFooter
          note={extraIds.length ? `Новым исполнителям задача сразу уйдёт в работу: ${extraIds.length}` : undefined}
          primary="Сохранить"
          secondary="Отменить"
          onPrimary={submit}
          onSecondary={close}
          busy={busy}
          disabled={invalid}
        />
      }
    >
      <PanelSection>
        <TaskFields title={title} description={description} onTitle={setTitle} onDescription={setDescription} touched />
      </PanelSection>
      <PanelSection>
        <h3 className={`${s.subtitle} ui-title-1-semibold`}>{extraIds.length ? 'Исполнители' : 'Исполнитель'}</h3>
        <PlanPerEmployeeRow
          className={s.fill}
          name={owner.name}
          state={pErr ? 'error' : 'default'}
          value={plan}
          onValueChange={setPlan}
          hint={pErr ?? planHint(plan, remaining)}
        />
        {extraIds.map((pid) => {
          const p = people.find((x) => x.id === pid)!
          const err = extra[pid] ? extraErr[pid] : undefined
          return (
            <PlanPerEmployeeRow
              key={pid}
              className={s.fill}
              name={p.name}
              state={err ? 'error' : 'default'}
              value={extra[pid]}
              onValueChange={(v) => setExtra((x) => ({ ...x, [pid]: v }))}
              hint={err ?? planHint(extra[pid], smartRemaining(tasks, pid, task.period))}
            />
          )
        })}
        {candidates.length > 0 && (
          <div className={s.chips}>
            {extraIds.map((pid) => (
              <Chip key={pid} type="unselected" size="sm" rightIcon="cross" onClick={() => drop(pid)}>
                <span className="matrix-person-chip">{people.find((p) => p.id === pid)?.name}</span>
              </Chip>
            ))}
            <Chip type="selected" size="sm" rightIcon="plus" onClick={() => setPicking(true)}>
              Добавить исполнителя
            </Chip>
          </div>
        )}
      </PanelSection>
      <FilesSection files={files} onChange={setFiles} text="Приложите материалы к задаче: Excel, PDF, фото и сканы, до 20 МБ каждый" />
    </OverlayPanel>
  )
}
