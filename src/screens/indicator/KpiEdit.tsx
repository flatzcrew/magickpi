/*
 * Ручной ввод показателей (правки 2026-11-29, гипотеза: в макетах нет) — панель 480 поверх матрицы (?kedit=ID,ID).
 * Открывается из карточки показателя («Изменить») или из плашки выбора строк «Месячного KPI».
 * Вес, План, Факт каждого выбранного показателя; у SMART-задач факт считается из задач — поле не редактируется.
 * Файлы прикладываются ко всем изменённым показателям. Сумма весов группы ≠ 100 — предупреждение, не блок.
 * Доступно в своей матрице и в матрицах подчинённых, кроме закрытого месяца (useCanEditKpi).
 */
import { useState } from 'react'
import { InfoNote, InputField } from '../../components'
import { updateKpi, useStore } from '../../data/store'
import type { KpiPatch } from '../../data/store'
import { closeOverlay } from '../../router'
import { useCanEditKpi } from '../matrix/Matrix'
import { FilesSection, goodFiles, hasBadFiles } from '../shell/Files'
import type { PickedFile } from '../shell/Files'
import { OverlayPanel, PanelSection } from '../shell/OverlayPanel'
import { usePeriod } from '../shell/session'
import { PanelFooter } from '../task-form/TaskForm'
import s from './indicator.module.css'

interface Draft {
  weight: string
  plan: string
  fact: string
}

const toStr = (n: number | null) => (n == null ? '' : String(n).replace('.', ','))
const toNum = (v: string) => (v.trim() === '' ? null : Number(v.replace(/\s/g, '').replace(',', '.')))
const NUM = /^\d+([.,]\d+)?$/

function numError(v: string, { required, max }: { required?: boolean; max?: number } = {}) {
  const t = v.replace(/\s/g, '')
  if (!t) return required ? 'Укажите значение' : undefined
  if (!NUM.test(t)) return 'Только число, без минуса'
  if (max != null && Number(t.replace(',', '.')) > max) return `Не больше ${max}`
  return undefined
}

export function KpiEditPanel({ personId, ids }: { personId: string; ids: string[] }) {
  const matrices = useStore((st) => st.matrices)
  const period = usePeriod()
  const canEdit = useCanEditKpi(personId)
  const matrix = matrices.find((m) => m.personId === personId && m.period === period.id)
  const items = (matrix?.groups ?? []).flatMap((g) => g.items.map((item) => ({ item, group: g }))).filter(({ item }) => ids.includes(item.id))
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(items.map(({ item }) => [item.id, { weight: String(item.weight), plan: toStr(item.plan), fact: toStr(item.fact) }])),
  )
  const [files, setFiles] = useState<PickedFile[]>([])
  const [busy, setBusy] = useState(false)
  const close = () => closeOverlay('kedit')
  if (!matrix || !items.length) return null

  const errors = Object.fromEntries(
    items.map(({ item }) => {
      const d = drafts[item.id]
      return [item.id, { weight: numError(d.weight, { required: true, max: 100 }), plan: numError(d.plan), fact: item.smart ? undefined : numError(d.fact) }]
    }),
  )
  const invalid = Object.values(errors).some((e) => e.weight || e.plan || e.fact) || hasBadFiles(files)
  const set = (id: string, patch: Partial<Draft>) => setDrafts((x) => ({ ...x, [id]: { ...x[id], ...patch } }))

  // Сумма весов по группам, которых касается правка (с учётом черновика)
  const groups = [...new Map(items.map(({ group }) => [group.id, group])).values()]
  const weightWarnings = groups
    .map((g) => ({ g, sum: g.items.reduce((acc, it) => acc + (drafts[it.id] ? Number(toNum(drafts[it.id].weight) ?? 0) : it.weight), 0) }))
    .filter(({ sum }) => Math.round(sum) !== 100)

  const submit = async () => {
    if (invalid || !canEdit) return
    setBusy(true)
    try {
      const patches: Record<string, KpiPatch> = Object.fromEntries(
        items.map(({ item }) => {
          const d = drafts[item.id]
          return [item.id, { weight: Number(toNum(d.weight)), plan: toNum(d.plan), ...(item.smart ? {} : { fact: toNum(d.fact) }) }]
        }),
      )
      await updateKpi(personId, period.id, patches, goodFiles(files))
      close()
    } catch {
      /* тост с «Повторить» */
    } finally {
      setBusy(false)
    }
  }

  return (
    <OverlayPanel
      title={items.length > 1 ? `Изменить показатели: ${items.length}` : 'Изменить показатель'}
      onClose={close}
      footer={
        <PanelFooter
          note={!canEdit ? 'Период закрыт — показатели только для просмотра' : 'Изменения попадут в журнал загрузки с пометкой «Вручную»'}
          primary="Сохранить"
          secondary="Отменить"
          onPrimary={submit}
          onSecondary={close}
          busy={busy}
          disabled={invalid || !canEdit}
        />
      }
    >
      {items.map(({ item }) => {
        const d = drafts[item.id]
        const e = errors[item.id]
        return (
          <PanelSection key={item.id} title={item.name}>
            <div className={s.fields}>
              <InputField inputLabel="Вес, %" inputMode="decimal" value={d.weight} onChange={(ev) => set(item.id, { weight: ev.target.value })} state={e.weight ? 'danger' : undefined} inputHint={e.weight} />
              <InputField
                inputLabel={`План${item.unit ? `, ${item.unit}` : ''}`}
                inputMode="decimal"
                value={d.plan}
                onChange={(ev) => set(item.id, { plan: ev.target.value })}
                state={e.plan ? 'danger' : undefined}
                inputHint={e.plan}
              />
              <InputField
                inputLabel={`Факт${item.unit ? `, ${item.unit}` : ''}`}
                inputMode="decimal"
                value={item.smart ? '' : d.fact}
                placeholder={item.smart ? 'из задач' : 'нет данных'}
                disabled={item.smart}
                onChange={(ev) => set(item.id, { fact: ev.target.value })}
                state={e.fact ? 'danger' : undefined}
                inputHint={item.smart ? 'Считается из закрытых SMART-задач' : e.fact}
              />
            </div>
          </PanelSection>
        )
      })}
      {weightWarnings.length > 0 && (
        <PanelSection>
          {weightWarnings.map(({ g, sum }) => (
            <InfoNote key={g.id} size="md" state="warning">
              Сумма весов в группе «{g.name}» — {String(Math.round(sum * 10) / 10).replace('.', ',')}%, а не 100%. Сохранить можно, но результат группы посчитается по этим весам
            </InfoNote>
          ))}
        </PanelSection>
      )}
      <FilesSection files={files} onChange={setFiles} text="Подтвердите значения файлами: Excel, PDF, фото и сканы, до 20 МБ каждый" />
    </OverlayPanel>
  )
}
