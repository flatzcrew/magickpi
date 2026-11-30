/*
 * Окна поверх экранов:
 *  SCR-14 · Отклонить задачу (245:11508) — ?reject=ID, причина обязательна (REQ-60).
 *  SCR-08 · Смена статуса (216:5413) — ?batch=1&sel=ID,ID; статусы — только допустимые для всех выбранных (FLOW-05).
 *  SCR-09 · Оценка руководителя (234:7169) — ?assess=ID группы KPI на матрице подчинённого (у каждой группы своя).
 *  SCR-11 · Уведомления (239:8383) — ?notifications=1.
 */
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Avatar, Button, ButtonDanger, Icon, InfoNote, InputField, KipiAvatar, List, Modal, NotificationItem, Radio, RadioLabel, TaskStatus } from '../../components'
import type { TaskStatusStatus } from '../../components'
import { fmtPct, MARKS, matrixResult, plural } from '../../data/calc'
import { TODAY } from '../../data/mock'
import { allowedStatuses, assess, assessmentGroup, markAllRead, readNotification, setStatus, statusText, useStore } from '../../data/store'
import { closeOverlay, navigate, useRoute } from '../../router'
import { OverlayPanel, PanelSection, useEscape } from '../shell/OverlayPanel'
import { usePeriod, useSession } from '../shell/session'
import { useMobile } from '../shell/useMobile'
import { Sheet } from '../mobile/Sheet'
import s from './dialogs.module.css'

/** Поле только для чтения (Сотрудник / Месяц): иконка, подпись caption, значение body-2 на Surface/s2. Локальная композиция. */
function ReadField({ icon, label, value }: { icon?: string; label: string; value: string }) {
  return (
    <div className={s.readField}>
      <span className={s.readLabel}>
        {icon && <Icon name={icon} size={16} />}
        <span className="ui-caption-2-normal">{label}</span>
      </span>
      <span className={`${s.readValue} ${icon ? '' : s.readValuePlain} ui-body-2-semibold`}>{value}</span>
    </div>
  )
}

function Actions({ primary, onPrimary, onCancel, busy, disabled, danger }: { primary: string; onPrimary: () => void; onCancel: () => void; busy?: boolean; disabled?: boolean; danger?: boolean }) {
  const P = danger ? ButtonDanger : Button
  return (
    <>
      <Button type="tertiary" size="md" onClick={onCancel}>
        Отмена
      </Button>
      <P type="primary-gradient" size="md" onClick={onPrimary} disabled={busy || disabled}>
        {busy ? 'Отправляем…' : primary}
      </P>
    </>
  )
}

function Dialog({ heading, description, onClose, actions, children }: { heading: string; description?: ReactNode; onClose: () => void; actions: ReactNode; children: ReactNode }) {
  const mobile = useMobile()
  useEscape(onClose)
  // На телефоне окно — шторкой снизу с ручкой (мобильная доска: n3-d1, n5-d1, n6-d1)
  if (mobile)
    return (
      <Sheet heading={heading} description={description} onClose={onClose} actions={actions}>
        <div className={s.body}>{children}</div>
      </Sheet>
    )
  return (
    // По кадрам модалок (234:7802): заголовок UI/heading-3/bold, заголовок и описание по центру, под шапкой Space/7xl
    <Modal
      size="large"
      onClose={onClose}
      header={{
        heading: <span className="ui-heading-3-bold">{heading}</span>,
        // Подзаголовок крупнее мастера (UI/para → UI/body-2, правки 2026-11-30): мелкий текст терялся
        description: description != null ? <span className="ui-body-2-normal">{description}</span> : undefined,
        headingSize: 'lg', align: 'center', className: s.dialogHeader, onClose }}
      actions={{ children: actions }}
    >
      <div className={s.body}>{children}</div>
    </Modal>
  )
}

const REASON_MIN = 5
const REASON_MAX = 300
const reasonError = (v: string) => (v.trim().length < REASON_MIN ? 'Напишите причину — сотрудник увидит её в карточке задачи' : v.length > REASON_MAX ? `Не длиннее ${REASON_MAX} символов` : undefined)

export function RejectModal({ id }: { id: string }) {
  const tasks = useStore((st) => st.tasks)
  const task = tasks.find((t) => t.id === id)
  const [reason, setReason] = useState('')
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const close = () => closeOverlay('reject')
  if (!task) return null
  const err = touched ? reasonError(reason) : undefined
  const submit = async () => {
    setTouched(true)
    if (reasonError(reason)) return
    setBusy(true)
    try {
      await setStatus([task.id], 'rejected', reason.trim())
      closeOverlay('reject', 'sel')
    } catch {
      /* тост */
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog heading="Отклонить задачу" onClose={close} actions={<Actions primary="Отклонить" danger onPrimary={submit} onCancel={close} busy={busy} />}>
      <ReadField label="Задача" value={task.title} />
      <InputField
        type="textarea"
        inputLabel="Почему отклоняете"
        placeholder="Сотрудник увидит этот текст в карточке задачи"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        state={err ? 'danger' : undefined}
        inputHint={err ?? `Отклонённую задачу не исправляют — сотрудник создаст новую · ${reason.length} / ${REASON_MAX}`}
        autoFocus
      />
    </Dialog>
  )
}

/** Вариант статуса: Radio + TaskStatus + пояснение. Локальная композиция (RadioLabel не принимает тег вместо подписи). */
function StatusOption({ status, text, checked, onSelect }: { status: TaskStatusStatus; text: string; checked: boolean; onSelect: () => void }) {
  return (
    <label className={s.option}>
      <Radio size="md" checked={checked} onChange={onSelect} name="status" />
      <span className={s.optionText}>
        <TaskStatus status={status} />
        <span className={`${s.muted} ui-body-1-normal`}>{text}</span>
      </span>
    </label>
  )
}

const OPTION_TEXT: Partial<Record<TaskStatusStatus, string>> = {
  'in-progress': 'Задача согласована или возвращена на доработку — сотрудник работает',
  rejected: 'Отклонить задачу — сотрудник создаст новую',
  'closed-plan': 'Закрыть по плану — в результат идёт план задачи',
  'closed-fact': 'Закрыть по факту — в результат идёт факт, впишите его ниже',
}

export function BatchStatusModal() {
  const mobile = useMobile()
  const { query } = useRoute()
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const ids = (query.get('sel') ?? '').split(',').filter(Boolean)
  const chosen = tasks.filter((t) => ids.includes(t.id))
  const allowed = allowedStatuses(chosen.map((t) => t.status))
  const [status, setStatusValue] = useState<TaskStatusStatus | null>(null)
  const [reason, setReason] = useState('')
  // «Закрыть по факту» (правки 2026-11-29): факт по каждой задаче, по умолчанию — факт сотрудника или план
  const [facts, setFacts] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const close = () => closeOverlay('batch')
  const current = status && allowed.includes(status) ? status : (allowed[0] ?? null)
  const owners = [...new Set(chosen.map((t) => t.ownerId))].map((id) => people.find((p) => p.id === id)?.name ?? '')
  const needReason = current === 'rejected'
  const rErr = needReason ? reasonError(reason) : undefined
  const needFact = current === 'closed-fact'
  const factOf = (t: (typeof chosen)[number]) => facts[t.id] ?? String(t.fact ?? t.plan)
  const factErr = (t: (typeof chosen)[number]) => {
    const v = factOf(t).trim()
    return !v ? 'Укажите факт' : !/^\d+$/.test(v) ? 'Только целое число, без минуса' : Number(v) > t.plan * 2 ? `Не больше ${t.plan * 2}` : undefined
  }
  const fErr = needFact && chosen.some((t) => factErr(t))

  const submit = async () => {
    if (!current || rErr || fErr) return
    setBusy(true)
    try {
      await setStatus(
        chosen.map((t) => t.id),
        current,
        needReason ? reason.trim() : undefined,
        needFact ? Object.fromEntries(chosen.map((t) => [t.id, Number(factOf(t))])) : undefined,
      )
      closeOverlay('batch', 'sel')
    } catch {
      /* тост */
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      heading="Смена статуса"
      description="Выберите новый статус для выбранных задач"
      onClose={close}
      actions={<Actions primary={mobile ? 'Перевести' : chosen.length > 1 ? 'Перевести задачи' : 'Перевести задачу'} onPrimary={submit} onCancel={close} busy={busy} disabled={!current || !!rErr || fErr} />}
    >
      <ReadField icon="user-filled" label={owners.length > 1 ? 'Сотрудники' : 'Сотрудник'} value={owners.join(', ') || '—'} />
      <h3 className={`${s.subtitle} ui-body-2-semibold`}>Задачи</h3>
      <div className={s.taskList}>
        {chosen.map((t) => (
          <div key={t.id} className={s.taskLine}>
            <span className="ui-body-1-medium">{t.title}</span>
            <TaskStatus status={t.status} />
          </div>
        ))}
        {!chosen.length && <InfoNote size="md">Задачи не выбраны — отметьте их в списке</InfoNote>}
      </div>
      {allowed.length > 0 ? (
        <>
          <h3 className={`${s.subtitle} ui-body-2-semibold`}>Новый статус</h3>
          {allowed.map((st) => (
            <StatusOption key={st} status={st} text={OPTION_TEXT[st] ?? statusText(st)} checked={current === st} onSelect={() => setStatusValue(st)} />
          ))}
          {needReason && (
            <InputField type="textarea" inputLabel="Почему отклоняете" value={reason} onChange={(e) => setReason(e.target.value)} state={reason && rErr ? 'danger' : undefined} inputHint={reason ? rErr : 'Сотрудник увидит этот текст в карточке задачи'} />
          )}
          {needFact &&
            chosen.map((t) => (
              <InputField
                key={t.id}
                inputLabel={chosen.length > 1 ? `Факт: ${t.title}` : 'Факт'}
                inputMode="numeric"
                value={factOf(t)}
                onChange={(e) => setFacts((x) => ({ ...x, [t.id]: e.target.value }))}
                state={factErr(t) ? 'danger' : undefined}
                inputHint={factErr(t) ?? `План ${t.plan}${t.fact != null ? ` · сотрудник указал ${t.fact}` : ''}`}
              />
            ))}
          {chosen.some((t) => t.status === 'on-approval') && (
            <InfoNote state="warning" size="md">
              Задачи на согласовании нельзя закрыть — сначала переведите их в работу
            </InfoNote>
          )}
        </>
      ) : (
        chosen.length > 0 && (
          <InfoNote state="warning" size="md">
            У выбранных задач нет общего статуса: задачи на согласовании нельзя закрыть, а закрытые — менять. Выберите задачи в одном статусе
          </InfoNote>
        )
      )}
    </Dialog>
  )
}

export function AssessmentModal({ personId, groupId }: { personId: string; groupId: string }) {
  const people = useStore((st) => st.people)
  const assessments = useStore((st) => st.assessments)
  const matrices = useStore((st) => st.matrices)
  const period = usePeriod()
  const groups = matrices.find((m) => m.personId === personId && m.period === period.id)?.groups ?? []
  // ?assess=1 (старые ссылки) — первая группа
  const group = groups.find((g) => g.id === groupId) ?? groups[0]
  const existing = assessments.find((a) => a.personId === personId && a.period === period.id && assessmentGroup(a) === group?.id)
  const [mark, setMark] = useState<number | null>(existing?.mark ?? null)
  const [comment, setComment] = useState(existing?.comment ?? '')
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const close = () => closeOverlay('assess')
  const person = people.find((p) => p.id === personId)
  const cErr = comment.length > 500 ? 'Не длиннее 500 символов' : mark !== null && Math.abs(mark) === 2 && !comment.trim() ? 'Для оценки ±2 нужен комментарий' : undefined

  const submit = async () => {
    setTouched(true)
    if (mark === null || cErr || !group) return
    setBusy(true)
    try {
      await assess(personId, period.id, group.id, mark, comment)
      close()
    } catch {
      /* тост */
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog heading="Оценка руководителя" description={`Оценка по KPI «${group?.name ?? ''}» за месяц`} onClose={close} actions={<Actions primary="Сохранить" onPrimary={submit} onCancel={close} busy={busy} />}>
      <div className={s.readRow}>
        <ReadField icon="user-filled" label="Сотрудник" value={person?.name ?? ''} />
        <ReadField icon="calender-filled" label="Месяц" value={period.label} />
      </div>
      <div className={s.marks} role="radiogroup" aria-label="Оценка">
        {MARKS.map((m) => (
          <RadioLabel key={m.value} size="md" name="mark" checked={mark === m.value} onChange={() => setMark(m.value)}>
            {m.label}
          </RadioLabel>
        ))}
      </div>
      {touched && mark === null && (
        <InfoNote state="danger" size="md">
          Выберите оценку
        </InfoNote>
      )}
      <InputField
        type="textarea"
        inputLabel="Комментарий"
        placeholder="За что такая оценка (сотрудник увидит этот текст)."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        state={(touched || comment) && cErr ? 'danger' : undefined}
        inputHint={(touched || comment) && cErr ? cErr : undefined}
      />
      <p className={`${s.muted} ui-caption-2-normal`}>Дата оценки: {TODAY.label}</p>
    </Dialog>
  )
}

/**
 * Красная зона (правки 2026-11-29, гипотеза: кадра нет) — окно с плашки «Команда» на экране Кипи (?redzone=1).
 * Подчинённые с результатом месяца ниже 80%: аватар, имя, должность и результат; строка ведёт в матрицу сотрудника.
 */
export function RedZoneModal() {
  const mobile = useMobile()
  const { person } = useSession()
  const people = useStore((st) => st.people)
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const close = () => closeOverlay('redzone')
  const red = people
    .filter((p) => p.managerId === person.id)
    .map((p) => {
      const m = matrices.find((x) => x.personId === p.id && x.period === TODAY.open)
      return { p, r: m ? matrixResult(m.groups, tasks, p.id, TODAY.open) : null }
    })
    .filter(({ r }) => r?.status === 'fail')
  return (
    <Dialog
      heading="Красная зона"
      description={
        red.length ? (
          <>
            {plural(red.length, 'сотрудник', 'сотрудника', 'сотрудников')} с результатом ниже 80% за месяц.
            <br />
            Откройте матрицу, чтобы разобраться
          </>
        ) : (
          'В красной зоне никого — все выше 80%'
        )
      }
      onClose={close}
      actions={
        <Button type="tertiary" size="md" onClick={close}>
          Закрыть
        </Button>
      }
    >
      <div className={s.redList}>
        {red.map(({ p, r }) => (
          <List
            key={p.id}
            size="lg"
            role="link"
            tabIndex={0}
            className={s.redRow}
            data-track="redzone.open-matrix"
            lead={<Avatar type="text" size="md" initials={p.initials} />}
            description={p.role}
            trailText={<span className={s.redValue}>{fmtPct(r?.result)}</span>}
            trailDescription={mobile ? undefined : 'результат месяца'}
            rightIcons={['chevron-right']}
            onClick={() => navigate(`/team/${p.id}`)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/team/${p.id}`)}
          >
            {p.name}
          </List>
        ))}
      </div>
    </Dialog>
  )
}

export function NotificationsPanel() {
  const { person } = useSession()
  const all = useStore((st) => st.notifications)
  const mine = all.filter((n) => n.to === person.id)
  const close = () => closeOverlay('notifications')
  const open = (id: string, link?: string) => {
    readNotification(id)
    if (link) navigate(link)
  }
  return (
    <OverlayPanel title="Уведомления" onClose={close}>
      <PanelSection>
        {mine.length ? (
          <>
            <div>
              <Button type="secondary" size="sm" disabled={!mine.some((n) => !n.read)} onClick={() => markAllRead(person.id)}>
                Отметить всё прочитанными
              </Button>
            </div>
            {(['Сегодня', 'Вчера'] as const).map((day) => {
              const list = mine.filter((n) => n.day === day)
              return (
                list.length > 0 && (
                  <div key={day} className={s.notes}>
                    <span className={`${s.muted} ui-caption-2-medium`}>{day}</span>
                    {list.map((n) => (
                      <NotificationItem
                        key={n.id}
                        read={n.read}
                        icon={n.icon}
                        text={n.text}
                        time={n.time}
                        role="button"
                        tabIndex={0}
                        className={s.note}
                        onClick={() => open(n.id, n.link)}
                        onKeyDown={(e) => e.key === 'Enter' && open(n.id, n.link)}
                      />
                    ))}
                  </div>
                )
              )
            })}
          </>
        ) : (
          <div className={s.empty}>
            <KipiAvatar size={96} state="idle" />
            <p className={`${s.muted} ui-body-2-normal`}>Уведомлений пока нет</p>
          </div>
        )}
      </PanelSection>
    </OverlayPanel>
  )
}
