/*
 * SCR-02 · Сотрудники — Screen/Team, 4 кадра: никто не выбран (107:4496) · подчинённые (120:3686) ·
 * матрица сотрудника, KPI (123:4491) · SMART (131:3849). Статика по макетам, без выбора и переходов.
 */
import { EmployeeCard, EmployeeHeader, InputCell, KpiCard, MonthProgress, Switcher, TaskCard } from '../../components'
import { AppShell } from '../shell/AppShell'
import { Panel, PanelEmpty, PanelList } from '../shell/Panel'
import s from './team.module.css'

export type TeamFrame = 'none' | 'subordinates' | 'kpi' | 'smart'

/** Ширина колонок-списков: 417 / 433 из 1352 — доля, а не прибитые пиксели. */
const LIST_WIDTH = '31%'

const EMPTY_TEXT = 'Выберите сотрудника, чтобы открыть его матрицу или список его подчинённых'

function TeamList({ frame }: { frame: TeamFrame }) {
  return (
    <Panel title="Сотрудники" summary="12 сотрудников · 2 в красной зоне" width={LIST_WIDTH}>
      <PanelList>
        <InputCell size="lg" leftIcon="search" placeholder="Поиск сотрудника" readOnly className={s.search} />
        <EmployeeCard
          className={s.card}
          name="Пётр Сидоров"
          role={frame === 'smart' ? 'руководитель фондового рынка' : 'торговый представитель'}
          initials="ПС"
          status="progress"
          statusValue="60%"
          footer="16 подчинённых · 19 открытых заданий"
        />
        {frame !== 'kpi' && <EmployeeCard className={s.card} name="Павел Безумнов" role="дворник" initials="ПБ" status="done" statusValue="100%" />}
      </PanelList>
    </Panel>
  )
}

function Subordinates() {
  return (
    <Panel
      title="Подчинённые"
      width={LIST_WIDTH}
      header={<EmployeeCard className={s.card} name="Пётр Сидоров" role="руководитель фондового рынка" initials="ПС" status="progress" statusValue="60%" />}
    >
      <PanelList muted>
        <EmployeeCard
          className={s.card}
          name="Олег Монголов"
          role="торговый представитель"
          initials="ОМ"
          status="progress"
          statusValue="60%"
          footer="16 подчинённых · 19 открытых заданий"
        />
        <EmployeeCard className={s.card} name="Ирина Чипинкосова" role="секретарь" initials="ИЧ" status="fail" statusValue="0%" />
        <EmployeeCard className={s.card} name="Михаил Зубенко" role="кассир" initials="МЗ" status="done" statusValue="100%" />
      </PanelList>
    </Panel>
  )
}

const DESCRIPTION = 'Описание задания, которое вмещается только в две строки в данной карточке и всё больше нет'

function EmployeeMatrix({ tab }: { tab: 'kpi' | 'smart' }) {
  return (
    <Panel
      title="Матрица сотрудника"
      header={
        <>
          <EmployeeHeader className={s.card} name="Пётр Сидоров" role="руководитель фондового рынка" initials="ПС" showInfo />
          <MonthProgress
            className={s.card}
            status="progress"
            value={tab === 'kpi' ? 25 : 50}
            label="Месячный прогресс"
            valueText="0%"
            period="ноябрь 2026"
          />
          <Switcher
            size="lg"
            className={`${s.card} ${s.switcher}`}
            value={tab}
            items={[
              { value: 'kpi', label: 'Месячный KPI' },
              { value: 'smart', label: 'SMART-задачи' },
            ]}
          />
        </>
      }
    >
      <PanelList>
        {tab === 'kpi' ? (
          <KpiCard className={s.card} name="Осенние распродажи" sub="KPI внутри: 3" weight="70%" plan="921 200 000" fact="41 980 000" status="progress" />
        ) : (
          <>
            <TaskCard className={s.card} status="on-approval" title="Ввести 5 новых торговых точек в Заречном районе" description={DESCRIPTION} plan="План: 25" date="от 03.11.2026" />
            <TaskCard className={s.card} status="on-approval" title="Провести дегустацию в трёх магазинах сети" description={DESCRIPTION} plan="План: 25" date="от 03.11.2026" />
            <TaskCard className={s.card} status="in-progress" title="Провести дегустацию в трёх магазинах сети" description={DESCRIPTION} plan="План: 25" date="от 03.11.2026" assignees="1 сотрудник" />
            <TaskCard className={s.card} status="done" title="Провести дегустацию в 3 магазинах сети" description={DESCRIPTION} plan="План: 25" date="от 03.11.2026" />
          </>
        )}
      </PanelList>
    </Panel>
  )
}

export function Team({ frame }: { frame: TeamFrame }) {
  return (
    <AppShell active="team" layout="panels" launcher={false}>
      <TeamList frame={frame} />
      {frame !== 'none' && <Subordinates />}
      {frame === 'none' || frame === 'subordinates' ? (
        <Panel>
          <PanelEmpty>{EMPTY_TEXT}</PanelEmpty>
        </Panel>
      ) : (
        <EmployeeMatrix tab={frame} />
      )}
    </AppShell>
  )
}

export const TeamNone = () => <Team frame="none" />
export const TeamSubordinates = () => <Team frame="subordinates" />
export const TeamKpi = () => <Team frame="kpi" />
export const TeamSmart = () => <Team frame="smart" />
