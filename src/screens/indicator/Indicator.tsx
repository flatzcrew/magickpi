/*
 * SCR-04 · Карточка показателя — подсекция «KPI Card»: график (272:17842) · нет данных (282:15660) · журнал (275:18805).
 * Панель 640 поверх «Задач». Статика: вкладки не переключаются, значения — из макета.
 */
import { InfoNote, KpiStatus, ScaleChart, Switcher, Table, Tag, Avatar } from '../../components'
import { TasksBackdrop } from '../tasks/Tasks'
import { OverlayPanel, PANEL_WIDE, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'
import s from './indicator.module.css'

type Frame = 'chart' | 'nodata' | 'log'

const SCALE_NOTE = (
  <>
    Меньше 80% — результат 0%
    <br />
    От 80% до 105% — результат равен выполнению
    <br />
    От 105% — результат 117,5%
  </>
)

const LOG_COLUMNS = [
  { key: 'what', title: 'Что', width: 'var(--space-20xl)' },
  { key: 'value', title: 'Значение', width: '1.4fr' },
  { key: 'month', title: 'Месяц учёта', width: '1fr' },
  { key: 'date', title: 'Внесено', width: 'var(--space-20xl)' },
  { key: 'source', title: 'Источник', width: 'var(--space-23xl)' },
  { key: 'author', title: 'Автор', width: '1.4fr' },
]

const kind = (label: string) => (
  <Tag type="neutral" size="sm" className={s.kind}>
    {label}
  </Tag>
)

const LOG_ROWS = [
  { id: '1', cells: { what: kind('Факт'), value: '980 000 ₽', month: 'Ноябрь', date: '22.11', source: '1С', author: 'Система' } },
  { id: '2', cells: { what: kind('Факт'), value: '640 000 ₽', month: 'Ноябрь', date: '15.11', source: '1С', author: 'Система' } },
  { id: '3', cells: { what: kind('Факт'), value: '410 000 ₽', month: 'Ноябрь', date: '08.11', source: '1С', author: 'Система' } },
  {
    id: '4',
    cells: {
      what: kind('План'),
      value: '1 200 000 ₽',
      month: 'Ноябрь',
      date: '01.11',
      source: 'Вручную',
      author: (
        <span className={s.author}>
          <Avatar type="text" size="xxs" initials="ИК" />
          И. Котова
        </span>
      ),
    },
  },
]

function IndicatorPanel({ frame }: { frame: Frame }) {
  return (
    <OverlayPanel title="Выручка по торговым точкам" width={PANEL_WIDE}>
      <PanelSection>
        {frame === 'nodata' ? (
          <>
            <KpiStatus status="nodata" />
            <PanelText>Факт: нет данных · Процент выполнения: нет данных · Результат по шкале: нет данных</PanelText>
          </>
        ) : (
          <>
            <KpiStatus status="progress" type="1+1" value="82%" />
            <PanelValues
              items={[
                ['Вес', '40%'],
                ['План', '1 200 000 ₽'],
                ['Факт', '980 000 ₽'],
                ['Процент выполнения', '82%'],
                ['Результат по шкале', '82%'],
                ['Результат с весом', '32,8%'],
              ]}
            />
          </>
        )}
      </PanelSection>
      <PanelSection title="О показателе">
        <PanelStack>
          <PanelText>
            Сумма выручки всех торговых точек, закреплённых за сотрудником, за месяц учёта. Возвраты вычитаются, предзаказы считаются в месяце отгрузки.
          </PanelText>
          <PanelText>Единица измерения: рубли</PanelText>
          <PanelText>Источник данных: Учёт продаж (1С)</PanelText>
        </PanelStack>
      </PanelSection>
      <PanelSection title="Как считается результат">
        <Switcher
          size="lg"
          className={s.tabs}
          value="chart"
          items={[
            { value: 'chart', label: 'График результатов' },
            { value: 'log', label: 'Журнал загрузки' },
          ]}
        />
        {frame === 'log' ? (
          <Table className={s.table} columns={LOG_COLUMNS} rows={LOG_ROWS} cellSize="md" pagination={false} />
        ) : (
          <>
            {frame === 'chart' ? <ScaleChart fact={82} you="Вы здесь: 82%" /> : <ScaleChart marker="hide" />}
            <InfoNote state="info" size="md">
              {SCALE_NOTE}
            </InfoNote>
          </>
        )}
      </PanelSection>
    </OverlayPanel>
  )
}

function IndicatorScreen({ frame }: { frame: Frame }) {
  return (
    <>
      <TasksBackdrop />
      <IndicatorPanel frame={frame} />
    </>
  )
}

export const IndicatorChart = () => <IndicatorScreen frame="chart" />
export const IndicatorNoData = () => <IndicatorScreen frame="nodata" />
export const IndicatorLog = () => <IndicatorScreen frame="log" />
