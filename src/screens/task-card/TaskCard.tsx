import { personDescription } from '../../data/person'
/*
 * SCR-05 · Карточка задачи — подсекция «Task Card»: в работе (276:19739) · закрыта (276:22076) · ошибка (278:24284).
 * Панель 480 поверх экрана (?task=ID). Кнопки — по роли и статусу (FLOW-04, FLOW-05); в закрытом периоде действий нет.
 */
import { PersonAvatar } from '../PersonAvatar'
import { useState } from 'react'
import { Avatar, Button, IconButton, InfoNote, KipiAvatar, List, TaskStatus } from '../../components'
import { PERIODS } from '../../data/mock'
import { deleteTask, setStatus, useStore } from '../../data/store'
import { closeOverlay, setQuery } from '../../router'
import { OverlayPanel, PanelPerson, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'
import { useSession } from '../shell/session'
import s from './task-card.module.css'

/** Запись истории: аватар xs + «кто · что» UI/body-1 + время UI/caption-2. Локальная композиция. */
function HistoryItem({ who, what, when }: { who: string; what: string; when: string }) {
  const person = useStore(st => st.people.find(p => p.name === who))
  return (
    <div className={s.history}>
      {person ? <PersonAvatar person={person} size="xs" /> : <Avatar type="text" size="xs" initials={who.split(' ').slice(0, 2).map((w) => w[0]).join('')} />}
      <div className={s.historyText}>
        <span className="ui-body-1-medium">
          {who} · {what}
        </span>
        <span className={`${s.muted} ui-caption-2-normal`}>{when}</span>
      </div>
    </div>
  )
}

/** Файл: List с иконкой скрепки и двумя IconButton справа (скачать, посмотреть — в моке без действия). */
function FileRow({ name, size }: { name: string; size: string }) {
  return (
    <div className={s.file}>
      <List className={s.fileList} size="md" leftIcon="attachement" description={size}>
        {name}
      </List>
      <div className={s.fileActions}>
        <IconButton type="secondary" size="xs" icon="download" aria-label={`Скачать ${name}`} disabled />
        <IconButton type="secondary" size="xs" icon="eye" aria-label={`Посмотреть ${name}`} disabled />
      </div>
    </div>
  )
}

export function TaskCardPanel({ id }: { id: string }) {
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const { person, role } = useSession()
  const [busy, setBusy] = useState(false)
  const [, retry] = useState(0)
  const task = tasks.find((t) => t.id === id)
  const close = () => closeOverlay('task')

  if (!task) {
    return (
      <OverlayPanel title="Задание" onClose={close} footer={<Button type="tertiary" size="lg" onClick={close}>Закрыть</Button>}>
        <PanelSection>
          <div className={s.error}>
            <KipiAvatar size={96} state="error" />
            <h3 className="ui-body-2-semibold">Не удалось загрузить данные</h3>
            <p className={`${s.muted} ui-caption-2-normal`}>Задачи нет в 1С — возможно, её удалили. Попробуйте ещё раз через минуту</p>
            <Button type="secondary" size="sm" onClick={() => retry((n) => n + 1)}>
              Повторить
            </Button>
          </div>
        </PanelSection>
      </OverlayPanel>
    )
  }

  const owner = people.find((p) => p.id === task.ownerId)
  const closedPeriod = PERIODS.find((p) => p.id === task.period)?.closed
  const mine = task.ownerId === person.id
  const run = async (fn: () => Promise<unknown>, after?: () => void) => {
    setBusy(true)
    try {
      await fn()
      after?.()
    } catch {
      /* ошибка показана тостом */
    } finally {
      setBusy(false)
    }
  }

  let footer = (
    <Button type="tertiary" size="lg" onClick={close}>
      Закрыть
    </Button>
  )
  if (!closedPeriod && role === 'manager' && !mine) {
    if (task.status === 'on-approval')
      footer = (
        <>
          <Button type="primary-gradient" size="lg" disabled={busy} onClick={() => run(() => setStatus([task.id], 'in-progress'))}>
            {busy ? 'Согласуем…' : 'Согласовать'}
          </Button>
          <Button type="tertiary" size="lg" onClick={() => setQuery({ task: null, reject: task.id })}>
            Отклонить
          </Button>
        </>
      )
    else if (task.status === 'in-progress' || task.status === 'done')
      footer = (
        <>
          <Button type="primary-gradient" size="lg" onClick={() => setQuery({ task: null, sel: task.id, batch: '1' })}>
            Сменить статус
          </Button>
          <Button type="tertiary" size="lg" onClick={() => setQuery({ task: null, edit: task.id })}>
            Изменить
          </Button>
        </>
      )
  }
  if (!closedPeriod && mine) {
    if (task.status === 'on-approval')
      footer = (
        <>
          <Button type="secondary" size="lg" onClick={() => setQuery({ task: null, edit: task.id })}>
            Изменить
          </Button>
          <Button type="tertiary" size="lg" disabled={busy} onClick={() => run(() => deleteTask(task.id), close)}>
            {busy ? 'Удаляем…' : 'Удалить'}
          </Button>
        </>
      )
    else if (task.status === 'in-progress')
      footer = (
        <Button type="primary-gradient" size="lg" onClick={() => setQuery({ task: null, close: task.id })}>
          Закрыть задачу
        </Button>
      )
  }

  return (
    <OverlayPanel title="Задание" onClose={close} footer={footer}>
      <PanelSection>
        <PanelRow>
          <TaskStatus status={task.status} />
        </PanelRow>
        <PanelStack>
          <h3 className="ui-title-2-semibold">{task.title}</h3>
          {task.description && <PanelText>{task.description}</PanelText>}
        </PanelStack>
        <PanelValues
          items={[
            ['План', String(task.plan)],
            ['Факт', task.fact == null ? '—' : String(task.fact)],
            ['Доля группы', `${task.plan}%`],
          ]}
        />
        {task.status === 'rejected' && task.rejectReason && (
          <InfoNote state="danger" size="md">
            Причина отклонения: {task.rejectReason}
          </InfoNote>
        )}
        {closedPeriod && (
          <InfoNote size="md" icon="lock">
            Период закрыт — задача только для просмотра
          </InfoNote>
        )}
      </PanelSection>
      {owner && (
        <PanelSection title="Исполнитель">
          <PanelPerson avatar={<PersonAvatar person={owner} size="sm" />} name={owner.name} role={personDescription(owner)} />
        </PanelSection>
      )}
      <PanelSection title="Файлы">
        {task.files.length ? (
          <PanelStack>
            {task.files.map((f) => (
              <FileRow key={f.name} name={f.name} size={f.size} />
            ))}
          </PanelStack>
        ) : (
          <PanelText>Сотрудник ещё не прикладывал файлы</PanelText>
        )}
      </PanelSection>
      <PanelSection title="История">
        {task.history.map((h, i) => (
          <HistoryItem key={i} {...h} />
        ))}
      </PanelSection>
    </OverlayPanel>
  )
}
