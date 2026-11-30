/*
 * N7 · Матрица на телефоне (r2-n7-a, r2-n7-b, n7-d2, n7-d5) и N7b · Группа KPI (r2-n7b-a…d, n7-d3, n7-d4).
 * Матрица: шапка «‹ Сотрудники», человек, месяц (PeriodSwitch веба), итог месяца (ResultBanner), карточки групп KPI
 * (карточка-строка: название, вес, сколько показателей, результат с весом, KpiStatus, шеврон) и карточка SMART-задач
 * (счётчики по статусам → задачи сотрудника N4b). Закрытый месяц — плашка, без действий.
 * Группа: итог группы, показатели раскрываются на месте (один за раз): свёрнутый — лампа, название, факт из плана,
 * результат с весом; раскрытый — значения сеткой и «Подробнее» → карточка показателя (?kpi=, экраном). Внизу оценка (?assess=).
 * Адрес: /matrix · /team/:id · /matrix/kpi/:gid · /team/:id/kpi/:gid (+ ?period=).
 */
import { useState } from 'react'
import { Avatar, Button, Icon, InfoNote, KpiStatus, List, ResultBanner, Tag } from '../../components'
import { fmtPct, fmtValue, markLabel, matrixResult, plural } from '../../data/calc'
import { assessmentGroup, useStore } from '../../data/store'
import type { Task } from '../../data/types'
import { navigate, setQuery, useRoute } from '../../router'
import { PeriodSwitch } from '../matrix/parts/Header'
import { usePeriod, useSession } from '../shell/session'
import { MobileShell } from './MobileShell'
import s from './mobile.module.css'
import x from './matrix.module.css'

const base = (personId: string, meId: string) => (personId === meId ? '/matrix' : `/team/${personId}`)

function useMatrix(personId: string) {
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const period = usePeriod()
  const matrix = matrices.find((m) => m.personId === personId && m.period === period.id)
  return { period, tasks, matrix, res: matrix ? matrixResult(matrix.groups, tasks, personId, period.id) : null }
}

export function MobileMatrix({ personId }: { personId: string }) {
  const { person: me } = useSession()
  const people = useStore((st) => st.people)
  const { query } = useRoute()
  const owner = people.find((p) => p.id === personId)
  const { period, tasks, res } = useMatrix(personId)
  const own = personId === me.id
  const keep = query.get('period') ? `?period=${query.get('period')}` : ''
  const smart = tasks.filter((t) => t.ownerId === personId && t.period === period.id)
  const count = (st: Task['status']) => smart.filter((t) => t.status === st).length
  if (!owner) return null

  return (
    <MobileShell active={own ? 'matrix' : 'team'} title={own ? 'Моя матрица' : undefined} back={own ? undefined : { label: 'Сотрудники', to: '/team' }}>
      {!own && (
        <div className={x.who}>
          <Avatar type="text" size="md" initials={owner.initials} />
          <div className={x.name}>
            <span className="ui-title-1-semibold">{owner.name}</span>
            <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
              {owner.role}
            </span>
          </div>
        </div>
      )}
      <div className={x.period}>
        <PeriodSwitch />
      </div>
      {period.closed && (
        <InfoNote size="md" icon="lock">
          Период закрыт — {period.short} только для просмотра
        </InfoNote>
      )}
      {res && <ResultBanner data-tour="matrix-result" className={`${s.fill} ${x.result}`} type="month-result" title={`Результат за ${period.short}: ${fmtPct(res.result)}`} status={res.status} />}

      <section className={s.section}>
        <h2 className={`${s.sectionTitle} ui-caption-2-medium`}>Месячный KPI</h2>
        {res?.views.map((g) => (
          <List
            key={g.group.id}
            size="lg"
            role="link"
            tabIndex={0}
            className={s.row}
            description={
              <span className={x.groupDesc}>
                <KpiStatus status={g.status} type="1" />
                <span>
                  {plural(g.items.length, 'показатель', 'показателя', 'показателей')} · вес {g.group.weight}%
                </span>
              </span>
            }
            trailText={fmtPct(g.weighted)}
            trailDescription="с весом"
            rightIcons={['chevron-right']}
            onClick={() => navigate(`${base(personId, me.id)}/kpi/${g.group.id}${keep}`)}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`${base(personId, me.id)}/kpi/${g.group.id}${keep}`)}
          >
            {g.group.name}
          </List>
        ))}
      </section>

      <section className={s.section}>
        <h2 className={`${s.sectionTitle} ui-caption-2-medium`}>SMART-задачи</h2>
        <button type="button" className={`${s.card} ${x.smart}`} onClick={() => navigate(`/tasks/${personId}`)}>
          <span className={x.tags}>
            <Tag type="warning" size="sm">
              На согласовании {count('on-approval')}
            </Tag>
            <Tag type="info" size="sm">
              В работе {count('in-progress')}
            </Tag>
            <Tag type="success" size="sm">
              Выполнена {count('done')}
            </Tag>
          </span>
          <Icon name="chevron-right" size={20} />
        </button>
      </section>
    </MobileShell>
  )
}

export function MobileGroup({ personId, groupId }: { personId: string; groupId: string }) {
  const { person: me, role } = useSession()
  const { query } = useRoute()
  const assessments = useStore((st) => st.assessments)
  const { period, res } = useMatrix(personId)
  const [open, setOpen] = useState<string | null>(null)
  const g = res?.views.find((v) => v.group.id === groupId)
  const keep = query.get('period') ? `?period=${query.get('period')}` : ''
  const back = `${base(personId, me.id)}${keep}`
  if (!g) return null
  const a = assessments.find((x) => x.personId === personId && x.period === period.id && assessmentGroup(x) === groupId)
  const canAssess = role === 'manager' && personId !== me.id && !period.closed

  return (
    <MobileShell active={personId === me.id ? 'matrix' : 'team'} title={g.group.name} back={{ label: 'Матрица', to: back }}>
      <div className={`${s.card} ${x.groupHead}`}>
        <div className={x.groupNums}>
          <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
            вес {g.group.weight}% · по шкале {fmtPct(g.score)}
          </span>
          <span className="ui-heading-1-medium">{fmtPct(g.weighted)} с весом</span>
        </div>
        <KpiStatus status={g.status} type="1" />
      </div>

      <div className={x.items}>
        {g.items.map((v) => {
          const isOpen = open === v.item.id
          return (
            <div key={v.item.id} className={x.item}>
              <button type="button" className={x.itemHead} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : v.item.id)}>
                <span className={`${x.lamp} ${x[`lamp-${v.status}`]}`} aria-hidden />
                <span className={x.itemText}>
                  <span className="ui-body-2-semibold">{v.item.name}</span>
                  <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
                    {v.status === 'nodata' ? 'нет данных' : `${fmtValue(v.item, v.fact)} из ${fmtValue(v.item, v.item.plan)}`}
                  </span>
                </span>
                <span className={x.itemVal}>
                  <span className="ui-body-2-semibold">{fmtPct(v.weighted)}</span>
                  <span className="ui-caption-1-normal" style={{ color: 'var(--text-low-em)' }}>
                    с весом
                  </span>
                </span>
                <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={20} />
              </button>
              {isOpen && (
                <div className={x.itemBody}>
                  <dl className={x.grid}>
                    {[
                      ['Вес', `${v.item.weight}%`],
                      ['План', fmtValue(v.item, v.item.plan)],
                      ['Факт', fmtValue(v.item, v.fact)],
                      ['Выполнение', fmtPct(v.completion)],
                      ['По шкале', fmtPct(v.score)],
                      ['С весом', fmtPct(v.weighted)],
                    ].map(([k, val]) => (
                      <div key={k}>
                        <dt className="ui-caption-1-normal">{k}</dt>
                        <dd className="ui-body-2-semibold">{val}</dd>
                      </div>
                    ))}
                  </dl>
                  <Button type="secondary" size="md" rightIcon="chevron-right" onClick={() => setQuery({ kpi: v.item.id })}>
                    Подробнее
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className={`${s.card} ${x.assess}`}>
        <div className={x.groupNums}>
          <span className="ui-body-2-medium">Оценка руководителя</span>
          <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
            {a ? `${markLabel(a.mark)}${a.comment ? ` — ${a.comment}` : ''}` : canAssess ? 'Ещё не поставлена' : 'Оценки пока нет'}
          </span>
        </div>
        {canAssess && (
          <Button type="secondary" size="sm" onClick={() => setQuery({ assess: groupId })}>
            {a ? 'Изменить' : 'Оценить'}
          </Button>
        )}
      </div>
    </MobileShell>
  )
}
