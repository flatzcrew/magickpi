/*
 * SCR-04 · Карточка показателя — график (272:17842) · нет данных (282:15660) · журнал (275:18805).
 * Панель 640 поверх матрицы (?kpi=ID, вкладка ?ktab=log). Значения считаются из мок-слоя (data/calc).
 * Правки 2026-11-29: «Внести показатели» (под статусом и значениями, во всю ширину) открывает ручной ввод (?kedit=ID, KpiEdit.tsx); приложенные файлы — отдельной секцией.
 */
import { Avatar, Button, FileItem, InfoNote, KpiStatus, ScaleChart, Switcher, Table, Tag } from '../../components'
import { fmtPct, fmtValue, itemView } from '../../data/calc'
import { useStore } from '../../data/store'
import { closeOverlay, setQuery, useRoute } from '../../router'
import { OverlayPanel, PANEL_WIDE, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'
import { usePeriod } from '../shell/session'
import { useCanEditKpi } from '../matrix/Matrix'
import { fileIcon } from '../shell/Files'
import { useMobile } from '../shell/useMobile'
import s from './indicator.module.css'

const LOG_COLUMNS = [
  { key: 'what', title: 'Что', width: 'var(--space-20xl)' },
  { key: 'value', title: 'Значение', width: '1.4fr' },
  { key: 'month', title: 'Месяц учёта', width: '1fr' },
  { key: 'date', title: 'Внесено', width: 'var(--space-20xl)' },
  { key: 'source', title: 'Источник', width: 'var(--space-23xl)' },
  { key: 'author', title: 'Автор', width: '1.4fr' },
]

export function IndicatorPanel({ personId, itemId }: { personId: string; itemId: string }) {
  const { query } = useRoute()
  const matrices = useStore((st) => st.matrices)
  const tasks = useStore((st) => st.tasks)
  const period = usePeriod()
  const tab = query.get('ktab') === 'log' ? 'log' : 'chart'
  const canEdit = useCanEditKpi(personId)
  // Телефон (мобильная доска n8-d2): значения сеткой 2 × 3, вкладки поменьше — подписи не обрезаются
  const mobile = useMobile()
  const close = () => closeOverlay('kpi', 'ktab')
  const item = matrices.find((m) => m.personId === personId && m.period === period.id)?.groups.flatMap((g) => g.items).find((i) => i.id === itemId)
  if (!item) return null
  const v = itemView(item, tasks, personId, period.id)

  return (
    <OverlayPanel title={item.name} width={PANEL_WIDE} onClose={close}>
      <PanelSection>
        {v.status === 'nodata' ? (
          <>
            <KpiStatus status="nodata" />
            <PanelText>Факт: нет данных · Процент выполнения: нет данных · Результат по шкале: нет данных</PanelText>
            <InfoNote size="md">Факт ещё не пришёл из 1С — обычно он загружается до 25 числа</InfoNote>
          </>
        ) : (
          <>
            <KpiStatus status={v.status} type="1+1" value={fmtPct(v.completion)} />
            <PanelValues
              columns={mobile ? 2 : undefined}
              items={[
                ['Вес', `${item.weight}%`],
                ['План', fmtValue(item, item.plan)],
                ['Факт', fmtValue(item, v.fact)],
                ['Процент выполнения', fmtPct(v.completion)],
                ['Результат по шкале', fmtPct(v.score)],
                ['Результат с весом', fmtPct(v.weighted)],
              ]}
            />
          </>
        )}
        {canEdit && (
          <Button type="secondary" size="lg" leftIcon="edit" className={s.editButton} onClick={() => setQuery({ kedit: item.id, kpi: null, ktab: null })}>
            Внести показатели
          </Button>
        )}
      </PanelSection>
      {item.files && item.files.length > 0 && (
        <PanelSection title="Файлы">
          <PanelStack>
            {item.files.map((f, i) => (
              <FileItem key={`${f.name}${i}`} state="done" icon={fileIcon(f.name)} name={f.name} size={f.size} className={s.fileRo} />
            ))}
          </PanelStack>
        </PanelSection>
      )}
      <PanelSection title="О показателе">
        <PanelStack>
          <PanelText>{item.description}</PanelText>
          <PanelText>Единица измерения: {item.unit}</PanelText>
          <PanelText>Источник данных: {item.source}</PanelText>
        </PanelStack>
      </PanelSection>
      <PanelSection title="Как считается результат">
        <Switcher
          size={mobile ? 'sm' : 'lg'}
          className={s.tabs}
          value={tab}
          onChange={(t) => setQuery({ ktab: t === 'log' ? 'log' : null }, { replace: true })}
          items={[
            { value: 'chart', label: 'График результатов' },
            { value: 'log', label: 'Журнал загрузки' },
          ]}
        />
        {tab === 'log' ? (
          <Table
            className={s.table}
            columns={LOG_COLUMNS}
            cellSize="md"
            pagination={false}
            rows={item.log.map((l, i) => ({
              id: String(i),
              cells: {
                what: (
                  <Tag type="neutral" size="sm" className={s.kind}>
                    {l.what}
                  </Tag>
                ),
                value: l.value,
                month: period.label.split(' ')[0],
                date: l.date,
                source: l.source,
                author:
                  l.author === 'Система' ? (
                    l.author
                  ) : (
                    <span className={s.author}>
                      <Avatar type="text" size="xxs" initials={l.author.replace(/[^А-ЯЁA-Z]/g, '').slice(0, 2)} />
                      {l.author}
                    </span>
                  ),
              },
            }))}
          />
        ) : (
          <>
            {v.completion == null ? <ScaleChart marker="hide" /> : <ScaleChart fact={Math.min(v.completion, 130)} you={`Вы здесь: ${fmtPct(v.completion)}`} />}
            <InfoNote state="info" size="md">
              Меньше 80% — результат 0%
              <br />
              От 80% до 105% — результат равен выполнению
              <br />
              От 105% — результат 117,5%
            </InfoNote>
          </>
        )}
      </PanelSection>
    </OverlayPanel>
  )
}
