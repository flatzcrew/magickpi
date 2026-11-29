/*
 * SCR-03 · Матрица — Screen/Matrix (83:729, сотрудник глазами руководителя) и Screen/Matrix.Own (228:6050, своя).
 * Живая: значения из мок-слоя, группы раскрываются, строка открывает карточку показателя, месяц переключается,
 * закрытый период — только просмотр (FLOW-07). SMART-задачи — действия по роли и статусу (FLOW-04, FLOW-05).
 * Адрес: /matrix — своя, /team/:id — сотрудника; ?period=2026-10 · ?sel=ID,ID (выбор задач руководителем).
 * Правки 2026-11-29: показатели выбираются чекбоксами и правятся вручную (?kedit=ID,ID — вес, план, факт, файлы) в своей
 * матрице и у подчинённых; «Создать задачу» есть и в своей матрице руководителя и не блокируется распределённым планом;
 * плашки выбора липнут к низу экрана.
 */
import { useState } from 'react'
import type { MouseEvent } from 'react'
import { BatchBar, Button, InfoNote, KipiAvatar, MatrixRow, ResultBanner, Tag, TaskRow } from '../../components'
import type { MatrixRowStatus } from '../../components'
import { fmtPct, fmtValue, markLabel, matrixResult, smartRemaining, SMART_GROUP_PLAN } from '../../data/calc'
import { assessmentGroup, setStatus, useStore } from '../../data/store'
import type { PeriodId } from '../../data/types'
import type { Task } from '../../data/types'
import { navigate, setQuery, useRoute } from '../../router'
import { AppShell } from '../shell/AppShell'
import { usePeriod, useSession } from '../shell/session'
import { MatrixHeader, PersonTitle } from './parts/Header'
import { AssessmentRow, MatrixColumns, MatrixGroup, Section } from './parts/Section'
import p from './parts/parts.module.css'
import s from './matrix.module.css'

/** Можно ли вписывать показатели вручную: своя матрица или подчинённого, открытый месяц. */
export function useCanEditKpi(personId: string) {
  const { person, role } = useSession()
  const period = usePeriod()
  return !period.closed && (personId === person.id || role === 'manager')
}

const rowStatus = (st: string): MatrixRowStatus => (st === 'nodata' ? 'progress' : (st as MatrixRowStatus))
/** Клик по строке, но не по кнопке, чекбоксу или ссылке внутри неё. */
export const fromRow = (e: MouseEvent) => !(e.target as HTMLElement).closest('button, input, label, a')

export function MatrixKpi({ personId }: { personId: string }) {
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const assessments = useStore((st) => st.assessments)
  const { person, role } = useSession()
  const { query } = useRoute()
  const period = usePeriod()
  const [collapsed, setCollapsed] = useState<string[]>(['autumn'])
  const [picked, setPicked] = useState<{ key: string; ids: string[] }>({ key: '', ids: [] })
  const canEdit = useCanEditKpi(personId)
  const matrix = matrices.find((m) => m.personId === personId && m.period === period.id)
  if (!matrix) return null
  // Выбор показателей сбрасывается при смене человека или месяца
  const key = `${personId}|${period.id as PeriodId}`
  const ksel = picked.key === key ? picked.ids : []
  const setKsel = (ids: string[]) => setPicked({ key, ids })
  // Плашки KPI и SMART стоят в одном месте у низа экрана: выбор показателей снимает выбор задач, и наоборот
  const toggleItems = (ids: string[], on: boolean) => {
    if (query.get('sel')) setQuery({ sel: null }, { replace: true })
    setKsel(on ? [...new Set([...ksel, ...ids])] : ksel.filter((x) => !ids.includes(x)))
  }
  const { views } = matrixResult(matrix.groups, tasks, personId, period.id)
  // Оценка руководителя — у каждой группы KPI своя (правки 2026-11-29, как в кадре 83:729)
  const assessmentOf = (groupId: string) => assessments.find((a) => a.personId === personId && a.period === period.id && assessmentGroup(a) === groupId)
  const canAssess = role === 'manager' && personId !== person.id && !period.closed

  return (
    <Section tour="matrix-kpi" title={period.closed ? `Месячный KPI · ${period.short}` : 'Месячный KPI'}>
      <div className={`${p.list} ${p.scroll}`}>
        <MatrixColumns />
        <div className={p.stack}>
          {views.map((g, gi) => {
            const open = !collapsed.includes(g.group.id)
            return (
              <MatrixGroup key={g.group.id} tone={gi === 0 ? 'default' : 'muted'}>
                <MatrixRow
                  level="group"
                  checked={g.items.length > 0 && g.items.every((v) => ksel.includes(v.item.id))}
                  onCheckedChange={canEdit ? (on) => toggleItems(g.items.map((v) => v.item.id), on) : undefined}
                  expanded={open}
                  onExpandedChange={() => setCollapsed((c) => (open ? [...c, g.group.id] : c.filter((x) => x !== g.group.id)))}
                  name={g.group.name}
                  status={rowStatus(g.status)}
                  values={{ weight: `${g.group.weight}%`, plan: '—', fact: '—', completion: '—', score: fmtPct(g.score), weighted: fmtPct(g.weighted) }}
                />
                {open &&
                  g.items.map((v) => (
                    <MatrixRow
                      key={v.item.id}
                      level="item"
                      checked={ksel.includes(v.item.id)}
                      onCheckedChange={canEdit ? (on) => toggleItems([v.item.id], on) : undefined}
                      className={p.clickable}
                      onClick={(e) => fromRow(e) && setQuery({ kpi: v.item.id })}
                      onKeyDown={(e) => e.key === 'Enter' && setQuery({ kpi: v.item.id })}
                      name={v.item.name}
                      status={rowStatus(v.status)}
                      noData={v.status === 'nodata'}
                      statusLabel={fmtPct(v.completion)}
                      values={{
                        weight: `${v.item.weight}%`,
                        plan: fmtValue(v.item, v.item.plan),
                        fact: fmtValue(v.item, v.fact),
                        completion: fmtPct(v.completion),
                        score: fmtPct(v.score),
                        weighted: fmtPct(v.weighted),
                      }}
                    />
                  ))}
                <AssessmentRow
                  value={(() => {
                    const a = assessmentOf(g.group.id)
                    return a ? `${markLabel(a.mark)}${a.comment ? ` — ${a.comment}` : ''}` : canAssess ? undefined : 'Оценки пока нет'
                  })()}
                  action={canAssess ? (assessmentOf(g.group.id) ? 'Изменить оценку' : 'Оценить') : undefined}
                  onAction={() => setQuery({ assess: g.group.id })}
                />
              </MatrixGroup>
            )
          })}
        </div>
      </div>
      {canEdit && ksel.length > 0 && !query.get('sel') && (
        <BatchBar
          className={p.sticky}
          count={`Выбрано ${ksel.length}`}
          clearAction={{ label: 'Снять выбор', onClick: () => setKsel([]) }}
          primaryAction={{ label: 'Внести показатели', onClick: () => setQuery({ kedit: ksel.join(',') }) }}
        />
      )}
    </Section>
  )
}

export function MatrixSmart({ personId }: { personId: string }) {
  const tasks = useStore((st) => st.tasks)
  const { query } = useRoute()
  const { person, role } = useSession()
  const period = usePeriod()
  const [busy, setBusy] = useState<string | null>(null)
  const list = tasks.filter((t) => t.ownerId === personId && t.period === period.id)
  const own = personId === person.id
  const manage = role === 'manager' && !own && !period.closed
  const sel = (query.get('sel') ?? '').split(',').filter((id) => list.some((t) => t.id === id))
  const remaining = smartRemaining(tasks, personId, period.id)
  const count = (st: Task['status']) => list.filter((t) => t.status === st).length
  const canCreate = !period.closed && (manage || own)

  const toggle = (id: string, on: boolean) => setQuery({ sel: (on ? [...sel, id] : sel.filter((x) => x !== id)).join(',') || null }, { replace: true })
  const approve = async (id: string) => {
    setBusy(id)
    try {
      await setStatus([id], 'in-progress')
    } catch {
      /* тост */
    } finally {
      setBusy(null)
    }
  }
  const open = (id: string) => setQuery({ task: id })

  const actions = (t: Task) => {
    if (period.closed) return { primaryAction: null, secondaryAction: { label: 'Подробнее', onClick: () => open(t.id) } }
    if (manage) {
      if (t.status === 'on-approval')
        return {
          primaryAction: { label: busy === t.id ? 'Согласуем…' : 'Согласовать', onClick: () => approve(t.id) },
          secondaryAction: { label: 'Отклонить', onClick: () => setQuery({ reject: t.id }) },
        }
      if (t.status === 'done') return { primaryAction: { label: 'Закрыть', onClick: () => setQuery({ sel: t.id, batch: '1' }) }, secondaryAction: null }
    }
    if (own) {
      if (t.status === 'in-progress') return { primaryAction: null, secondaryAction: { label: 'Закрыть задачу', onClick: () => setQuery({ close: t.id }) } }
      if (t.status === 'on-approval') return { primaryAction: null, secondaryAction: { label: 'Изменить', onClick: () => setQuery({ edit: t.id }) } }
    }
    return { primaryAction: null, secondaryAction: { label: 'Подробнее', onClick: () => open(t.id) } }
  }

  return (
    <Section
      tour="matrix-smart"
      title="SMART-задачи"
      extra={
        <div className={s.tags}>
          <Tag type="warning" size="md">На согласовании {count('on-approval')}</Tag>
          <Tag type="info" size="md">В работе {count('in-progress')}</Tag>
          <Tag type="success" size="md">Выполнена {count('done')}</Tag>
        </div>
      }
      actions={
        canCreate && (
          <Button type="primary-gradient" size="lg" onClick={() => setQuery(manage ? { create: '1', to: 'one', who: personId } : role === 'manager' ? { create: '1', self: '1' } : { create: '1' })}>
            Создать задачу
          </Button>
        )
      }
    >
      <InfoNote size="md" state={remaining < 0 ? 'danger' : 'default'}>
        План группы {SMART_GROUP_PLAN} · в задачах {SMART_GROUP_PLAN - remaining} · {remaining > 0 ? `свободно ${remaining}` : remaining === 0 ? 'всё распределено' : `превышен на ${-remaining}`}
      </InfoNote>
      {list.length ? (
        <div className={p.list}>
          {list.map((t) => (
            <TaskRow
              key={t.id}
              className={p.clickable}
              selectable={manage}
              selected={sel.includes(t.id)}
              onSelectedChange={(on) => toggle(t.id, on)}
              onClick={(e) => fromRow(e) && open(t.id)}
              title={t.title}
              meta={`план ${t.plan}${t.fact != null ? ` · факт ${t.fact}` : ` · отправлена ${t.createdAt}`}`}
              status={t.status}
              {...actions(t)}
            />
          ))}
        </div>
      ) : (
        <div className={s.empty}>
          <KipiAvatar size={96} state="idle" />
          <p className="ui-body-2-normal">{period.closed ? 'В этом месяце задач не было' : own ? 'Задач пока нет — создайте первую, план группы 100' : 'У сотрудника пока нет задач'}</p>
        </div>
      )}
      {manage && sel.length > 0 && (
        <BatchBar
          className={p.sticky}
          count={`Выбрано ${sel.length}`}
          clearAction={{ label: 'Снять выбор', onClick: () => setQuery({ sel: null }, { replace: true }) }}
          primaryAction={{ label: 'Сменить статус', onClick: () => setQuery({ batch: '1' }) }}
        />
      )}
    </Section>
  )
}

/** Матрица: своя (/matrix) или сотрудника (/team/:id). */
export function MatrixPage({ personId }: { personId: string }) {
  const people = useStore((st) => st.people)
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const { person: me } = useSession()
  const period = usePeriod()
  const owner = people.find((x) => x.id === personId)
  const matrix = matrices.find((m) => m.personId === personId && m.period === period.id)
  const own = personId === me.id

  return (
    <AppShell active={own ? 'matrix' : 'team'}>
      <div className={s.page}>
        {owner ? (
          <>
            <MatrixHeader
              back={own ? undefined : 'Сотрудники'}
              onBack={() => navigate('/team')}
              person={<PersonTitle initials={owner.initials} name={owner.name} role={owner.role} />}
            />
            <div className={s.content}>
              {period.closed && (
                <InfoNote size="md" icon="lock">
                  Период закрыт — {period.short} только для просмотра, действия недоступны
                </InfoNote>
              )}
              {matrix && (
                <ResultBanner
                  data-tour="matrix-result"
                  className={p.fill}
                  type="month-result"
                  title={
                    /* В кадре 83:729 заголовок крупнее мастера: UI/heading-1/medium (оверрайд инстанса Summary 181:10) */
                    <span className="ui-heading-1-medium">{`Результат за ${period.short}: ${fmtPct(matrixResult(matrix.groups, tasks, personId, period.id).result)}`}</span>
                  }
                  status={matrixResult(matrix.groups, tasks, personId, period.id).status}
                />
              )}
              <MatrixKpi personId={personId} />
              <MatrixSmart personId={personId} />
            </div>
          </>
        ) : (
          <div className={s.empty}>
            <KipiAvatar size={96} state="error" />
            <p className="ui-body-2-semibold">Сотрудник не найден</p>
            <Button type="secondary" size="sm" onClick={() => navigate('/team')}>
              К списку сотрудников
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  )
}

/** /matrix — своя матрица. */
export function Matrix() {
  const { person } = useSession()
  return <MatrixPage personId={person.id} />
}
