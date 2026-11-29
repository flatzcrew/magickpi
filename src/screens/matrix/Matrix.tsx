/*
 * SCR-03 · Матрица сотрудника глазами руководителя — Screen/Matrix (83:729).
 * Статика по макету: тексты и значения как в Figma, без данных и обработчиков.
 */
import type { ReactNode } from 'react'
import { InfoNote, MatrixRow, ResultBanner, Tag, TaskRow, Button } from '../../components'
import { AppShell } from '../shell/AppShell'
import { MatrixHeader, PersonTitle } from './parts/Header'
import { AssessmentRow, MatrixColumns, MatrixGroup, Section } from './parts/Section'
import p from './parts/parts.module.css'
import s from './matrix.module.css'

const ITEM = { plan: '150', fact: '162', completion: '108%', score: '110%', weighted: '22%' }

export function MatrixKpi() {
  return (
    <Section title="Месячный KPI">
      <div className={`${p.list} ${p.scroll}`}>
        <MatrixColumns />
        <div className={p.stack}>
          <MatrixGroup>
            <MatrixRow level="group" expanded name="Продажи" status="progress" />
            <MatrixRow level="item" name="Выручка по торговым точкам" status="progress" statusLabel="48%" values={{ weight: '40%', ...ITEM }} />
            <MatrixRow level="item" name="Активная клиентская база" status="done" statusLabel="100%" values={{ weight: '20%', ...ITEM }} />
            <MatrixRow level="item" name="Доля полки" status="fail" statusLabel="0%" values={{ weight: '10%', ...ITEM }} />
            <MatrixRow level="item" name="Мерчендайзинг по стандарту" status="done" statusLabel="100%" values={{ weight: '10%', ...ITEM }} />
            <MatrixRow level="item" name="SMART-задачи" status="progress" statusLabel="11%" values={{ weight: '10%', ...ITEM }} />
            <AssessmentRow />
          </MatrixGroup>
          <MatrixGroup tone="muted">
            <MatrixRow
              level="group"
              name="Осенние распродажи"
              status="done"
              values={{ weight: '70%', plan: '100%', fact: '100%', completion: '100%', score: '86%', weighted: '61%' }}
            />
            <AssessmentRow action="Изменить оценку" />
          </MatrixGroup>
        </div>
      </div>
    </Section>
  )
}

export function MatrixSmart({ own = false }: { own?: boolean }) {
  return (
    <Section
      title="SMART-задачи"
      extra={
        <div className={s.tags}>
          <Tag type="warning" size="md">На согласовании 2</Tag>
          <Tag type="info" size="md">В работе 0</Tag>
          <Tag type="success" size="md">Выполнена 1</Tag>
        </div>
      }
      actions={<Button type="primary" size="lg">Создать задачу</Button>}
    >
      <InfoNote size="md">План группы 100 · в задачах 100 · всё распределено</InfoNote>
      <div className={p.list}>
        <TaskRow selectable={!own} title="Ввести 5 новых торговых точек в Заречном районе" meta="план 25 · отправлена 3 ноября" status="on-approval" primaryAction={{ label: 'Согласовать' }} secondaryAction={{ label: 'Отклонить' }} />
        <TaskRow selectable={!own} title="Провести дегустацию в 3 магазинах сети" meta="план 25 · отправлена 4 ноября" status="on-approval" primaryAction={{ label: 'Согласовать' }} secondaryAction={{ label: 'Отклонить' }} />
        <TaskRow selectable={!own} title="Провести дегустацию в 3 магазинах сети" meta="план 25 · отправлена 4 ноября" status="in-progress" primaryAction={null} secondaryAction={{ label: own ? 'Закрыть задачу' : 'Подробнее' }} />
        <TaskRow selectable={!own} title="Выкладка новинки в 10 точках" meta="план 50 · факт 50" status="done" primaryAction={own ? null : { label: 'Закрыть' }} secondaryAction={null} />
      </div>
    </Section>
  )
}

export function Matrix({ periodPopover }: { periodPopover?: ReactNode }) {
  return (
    <AppShell active="team">
      <div className={s.page}>
        <MatrixHeader
          back="Сотрудники"
          person={<PersonTitle initials="ПС" name="Пётр Сидоров" role="торговый представитель" />}
          periodPopover={periodPopover}
        />
        <div className={s.content}>
          <ResultBanner className={p.fill} type="month-result" title="Результат за ноябрь: 79%" status="progress" />
          <MatrixKpi />
          <MatrixSmart />
        </div>
      </div>
    </AppShell>
  )
}
