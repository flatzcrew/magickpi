/*
 * SCR-02 · Сотрудники — Screen/Team: никто не выбран (107:4496) · подчинённые (120:3686) · матрица KPI (123:4491) · SMART (131:3849).
 * Живой (FLOW-03): поиск по имени, клик по руководителю открывает подчинённых, по сотруднику — его матрицу в колонке;
 * «›» на карточке — полная матрица /team/:id. Светофор — результат месяца (REQ-14).
 * Адрес: /team?sel=ID (чьи подчинённые) &emp=ID (чья матрица) &tab=kpi|smart &q=поиск.
 */
import { useMemo } from 'react'
import { EmployeeCard, EmployeeHeader, InfoNote, InputCell, KpiCard, MonthProgress, Switcher, TaskCard } from '../../components'
import type { MonthProgressValue } from '../../components'
import { fmtPct, matrixResult, plural } from '../../data/calc'
import { setStatus, useStore } from '../../data/store'
import type { Person } from '../../data/types'
import { navigate, setQuery, useRoute } from '../../router'
import { AppShell } from '../shell/AppShell'
import { Panel, PanelEmpty, PanelList } from '../shell/Panel'
import { usePeriod, useSession } from '../shell/session'
import s from './team.module.css'

/** Ширина колонок-списков: 417 / 433 из 1352 — доля, а не прибитые пиксели. */
const LIST_WIDTH = '31%'

function useResults() {
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const period = usePeriod()
  return useMemo(() => {
    const map = new Map<string, ReturnType<typeof matrixResult>>()
    matrices.filter((m) => m.period === period.id).forEach((m) => map.set(m.personId, matrixResult(m.groups, tasks, m.personId, period.id)))
    return map
  }, [matrices, tasks, period.id])
}

function Card({ p, people, active, onPick }: { p: Person; people: Person[]; active: boolean; onPick: () => void }) {
  const results = useResults()
  const tasks = useStore((st) => st.tasks)
  const r = results.get(p.id)
  const subs = people.filter((x) => x.managerId === p.id).length
  const open = tasks.filter((t) => t.ownerId === p.id && (t.status === 'on-approval' || t.status === 'in-progress' || t.status === 'done')).length
  return (
    <EmployeeCard
      className={`${s.card} ${s.pick}`}
      selected={active}
      name={p.name}
      role={p.role}
      initials={p.initials}
      status={r?.status === 'nodata' ? undefined : r?.status}
      statusValue={r ? fmtPct(r.result) : undefined}
      footer={subs ? `${plural(subs, 'подчинённый', 'подчинённых', 'подчинённых')} · ${plural(open, 'открытая задача', 'открытые задачи', 'открытых задач')}` : undefined}
      onClick={(e) => !(e.target as HTMLElement).closest('button') && onPick()}
      onKeyDown={(e) => e.key === 'Enter' && onPick()}
      onExpand={() => navigate(`/team/${p.id}`)}
    />
  )
}

function EmployeeMatrix({ person, tab }: { person: Person; tab: 'kpi' | 'smart' }) {
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const { person: me } = useSession()
  const period = usePeriod()
  const matrix = matrices.find((m) => m.personId === person.id && m.period === period.id)
  const r = matrix ? matrixResult(matrix.groups, tasks, person.id, period.id) : null
  const list = tasks.filter((t) => t.ownerId === person.id && t.period === period.id)
  const step = r ? (Math.min(100, Math.round(r.result / 25) * 25) as MonthProgressValue) : 0
  const canManage = person.managerId === me.id && !period.closed

  return (
    <Panel
      tour="team-employee"
      title="Матрица сотрудника"
      header={
        <>
          <EmployeeHeader className={s.card} name={person.name} role={person.role} initials={person.initials} showInfo infoIcon="chevron-right" onClick={() => navigate(`/team/${person.id}`)} />
          <MonthProgress className={s.card} status={r?.status ?? 'nodata'} value={step} label="Месячный прогресс" valueText={r ? fmtPct(r.result) : '—'} period={period.label.toLowerCase()} />
          <Switcher
            size="lg"
            className={`${s.card} ${s.switcher}`}
            value={tab}
            onChange={(v) => setQuery({ tab: v }, { replace: true })}
            items={[
              { value: 'kpi', label: 'Месячный KPI' },
              { value: 'smart', label: 'SMART-задачи' },
            ]}
          />
        </>
      }
    >
      <PanelList>
        {tab === 'kpi' &&
          r?.views.map((g) => (
            <KpiCard
              key={g.group.id}
              className={s.card}
              name={g.group.name}
              sub={`KPI внутри: ${g.items.length}`}
              weight={`${g.group.weight}%`}
              plan={fmtPct(100)}
              fact={fmtPct(g.score)}
              status={g.status}
              onOpen={() => navigate(`/team/${person.id}`)}
            />
          ))}
        {tab === 'smart' &&
          (list.length ? (
            list.map((t) => (
              <TaskCard
                key={t.id}
                className={s.card}
                status={t.status}
                title={t.title}
                description={t.description}
                plan={`План: ${t.plan}`}
                date={`от ${t.createdAt}`}
                onAction={canManage && t.status === 'on-approval' ? () => void setStatus([t.id], 'in-progress').catch(() => {}) : canManage && t.status === 'done' ? () => setQuery({ sel: t.id, batch: '1' }) : undefined}
                onOpen={() => setQuery({ task: t.id })}
              />
            ))
          ) : (
            <InfoNote size="md">У сотрудника нет SMART-задач за {period.short}</InfoNote>
          ))}
        {tab === 'kpi' && !r && <InfoNote size="md">Матрица за {period.short} ещё не пришла из 1С</InfoNote>}
      </PanelList>
    </Panel>
  )
}

export function Team() {
  const { query } = useRoute()
  const people = useStore((st) => st.people)
  const results = useResults()
  const { person: me } = useSession()
  const q = query.get('q') ?? ''
  const sel = people.find((p) => p.id === query.get('sel'))
  const emp = people.find((p) => p.id === query.get('emp'))
  const tab = query.get('tab') === 'smart' ? 'smart' : 'kpi'
  const mine = people.filter((p) => p.managerId === me.id)
  const found = mine.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
  const red = mine.filter((p) => results.get(p.id)?.status === 'fail').length
  const subs = sel ? people.filter((p) => p.managerId === sel.id) : []

  const pick = (p: Person, column: 1 | 2) => {
    const hasSubs = people.some((x) => x.managerId === p.id)
    if (column === 1) setQuery(hasSubs ? { sel: p.id, emp: null } : { sel: null, emp: p.id })
    else setQuery({ emp: p.id })
  }

  return (
    <AppShell active="team" layout="panels" launcher={false}>
      <Panel tour="team-list" title="Сотрудники" summary={`${plural(mine.length, 'сотрудник', 'сотрудника', 'сотрудников')} · ${red} в красной зоне`} width={LIST_WIDTH}>
        <PanelList>
          <InputCell size="lg" leftIcon="search" placeholder="Поиск сотрудника" value={q} onChange={(e) => setQuery({ q: e.target.value || null }, { replace: true })} className={s.search} aria-label="Поиск сотрудника" />
          {found.map((p) => (
            <Card key={p.id} p={p} people={people} active={sel?.id === p.id || (!sel && emp?.id === p.id)} onPick={() => pick(p, 1)} />
          ))}
          {!found.length && (
            <PanelEmpty>
              {mine.length ? `Никого не нашли по «${q.trim()}». Проверьте имя или очистите поиск` : 'У вас пока нет подчинённых'}
            </PanelEmpty>
          )}
        </PanelList>
      </Panel>
      {sel && (
        <Panel title="Подчинённые" width={LIST_WIDTH} header={<Card p={sel} people={people} active={false} onPick={() => setQuery({ emp: sel.id })} />}>
          <PanelList muted>
            {subs.map((p) => (
              <Card key={p.id} p={p} people={people} active={emp?.id === p.id} onPick={() => pick(p, 2)} />
            ))}
          </PanelList>
        </Panel>
      )}
      {emp ? (
        <EmployeeMatrix person={emp} tab={tab} />
      ) : (
        <Panel>
          <PanelEmpty>Выберите сотрудника, чтобы открыть его матрицу или список его подчинённых</PanelEmpty>
        </Panel>
      )}
    </AppShell>
  )
}

