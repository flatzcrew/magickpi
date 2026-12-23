/*
 * SCR-04 · Карточка показателя — график (272:17842) · нет данных (282:15660) · журнал (275:18805).
 * Панель 640 поверх матрицы (?kpi=ID, вкладка ?ktab=log). Значения считаются из мок-слоя (data/calc).
 */
import { Avatar, Button, FileItem, InfoNote, ScaleChart, Switcher, Table, Tag } from '../../components'
import { fmtPct, itemView } from '../../data/calc'
import { useStore } from '../../data/store'
import { closeOverlay, setQuery, useRoute } from '../../router'
import { OverlayPanel, PANEL_WIDE, PanelSection, PanelStack, PanelText } from '../shell/OverlayPanel'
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
  const mobile = useMobile()
  const close = () => closeOverlay('kpi', 'ktab')
  const item = matrices.find((m) => m.personId === personId && m.period === period.id)?.groups.flatMap((g) => g.items).find((i) => i.id === itemId)
  if (!item) return null
  const v = itemView(item, tasks, personId, period.id)

  return (
    <OverlayPanel title={item.name} width={PANEL_WIDE} onClose={close}
      footer={item.smart && canEdit && (
        <Button type="primary-gradient" size="lg" leftIcon="edit" className={s.editButton} onClick={() => setQuery({ kedit: item.id, kpi: null, ktab: null })}>
          Внести показатели
        </Button>
      )}
    >
      <PanelSection title="О показателе">
        <PanelStack>
          <PanelText>{item.description}</PanelText>
          <PanelText><strong>Единица измерения</strong> · {item.unit}</PanelText>
          <PanelText><strong>Источник данных</strong> · {item.source}</PanelText>
          {v.fact == null && <InfoNote size="md">Факт ещё не поступил из 1С</InfoNote>}
        </PanelStack>
      </PanelSection>
      <PanelSection title="Интерпретация">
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
            <Table
              className={s.table}
              columns={[{ key: 'x', title: '%(x)', width: '1fr' }, { key: 'y', title: 'Интерпретация, %', width: '1fr' }]}
              cellSize="md"
              pagination={false}
              rows={[
                { id: 'low', cells: { x: 'Менее 80', y: '0' } },
                { id: 'target', cells: { x: 'От 80 до 105 включительно', y: 'Равно выполнению' } },
                { id: 'high', cells: { x: 'Свыше 105', y: '117,5' } },
              ]}
            />
          </>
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
    </OverlayPanel>
  )
}
