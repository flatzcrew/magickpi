/*
 * SCR-07 · Закрытие задачи — Screen/TaskClose (290:14897). Панель 480 поверх экрана (?close=ID).
 * Сотрудник отправляет факт и файлы → «Выполнена» (ждёт руководителя); руководитель закрывает сам (REQ-58).
 * Файлы: Excel, PDF, фото и сканы, до 20 МБ каждый; больше — ошибка на файле, его можно убрать.
 */
import { useRef, useState } from 'react'
import { Button, FileItem, InputField, TaskStatus } from '../../components'
import { closeTask, useStore } from '../../data/store'
import { closeOverlay } from '../../router'
import { PanelFooter } from '../task-form/TaskForm'
import { OverlayPanel, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'
import { useSession } from '../shell/session'

const MAX = 20 * 1024 * 1024
const ACCEPT = '.xlsx,.xls,.csv,.pdf,.jpg,.jpeg,.png,.heic'

interface Picked {
  name: string
  size: string
  error?: string
}

const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} МБ` : `${Math.max(1, Math.round(b / 1024))} КБ`)
const iconOf = (name: string) => (/\.(jpe?g|png|heic)$/i.test(name) ? 'image' : 'doc')

export function TaskClosePanel({ id }: { id: string }) {
  const tasks = useStore((st) => st.tasks)
  const { role } = useSession()
  const task = tasks.find((t) => t.id === id)
  const [fact, setFact] = useState(task ? String(task.plan) : '')
  const [files, setFiles] = useState<Picked[]>([])
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const close = () => closeOverlay('close')
  if (!task) return null

  const n = Number(fact)
  const factError = !fact.trim()
    ? 'Укажите, сколько сделано'
    : !/^\d+$/.test(fact.trim())
      ? 'Только целое число, без минуса'
      : n > task.plan * 2
        ? `Слишком много: факт не больше ${task.plan * 2}`
        : undefined
  const bad = files.some((f) => f.error)

  const add = (list: FileList | null) => {
    if (!list) return
    setFiles((x) => [
      ...x,
      ...Array.from(list).map((f) => ({
        name: f.name,
        size: fmtSize(f.size),
        error: f.size > MAX ? 'Файл больше 20 МБ — прикрепите поменьше' : !new RegExp(`(${ACCEPT.replace(/\./g, '\\.').replace(/,/g, '|')})$`, 'i').test(f.name) ? 'Такой формат не подходит' : undefined,
      })),
    ])
  }

  const submit = async () => {
    if (factError || bad) return
    setBusy(true)
    try {
      await closeTask(task.id, n, files.map(({ name, size }) => ({ name, size })))
      close()
    } catch {
      /* тост */
    } finally {
      setBusy(false)
    }
  }

  return (
    <OverlayPanel
      title="Закрыть задачу"
      onClose={close}
      footer={
        <PanelFooter
          note={role === 'employee' ? 'Факт и файлы уйдут руководителю — он примет результат' : undefined}
          primary={role === 'employee' ? 'Отправить' : 'Закрыть'}
          secondary="Отменить"
          onPrimary={submit}
          onSecondary={close}
          busy={busy}
          disabled={!!factError || bad}
        />
      }
    >
      <PanelSection>
        <PanelRow>
          <TaskStatus status={task.status} />
        </PanelRow>
        <PanelStack>
          <h3 className="ui-title-2-semibold">{task.title}</h3>
          {task.description && <PanelText>{task.description}</PanelText>}
        </PanelStack>
        <PanelValues columns={1} items={[['План', String(task.plan)]]} />
        <InputField
          inputLabel="Факт"
          inputMode="numeric"
          value={fact}
          onChange={(e) => setFact(e.target.value)}
          state={factError ? 'danger' : undefined}
          inputHint={factError ?? `Сколько сделано из плана ${task.plan}`}
        />
      </PanelSection>
      <PanelSection title="Файлы">
        <PanelText>Подтвердите файлами Excel, PDF, фото и сканы, до 20 МБ каждый</PanelText>
        <PanelRow>
          <Button type="secondary" size="sm" leftIcon="attachement" onClick={() => input.current?.click()}>
            Прикрепить файлы
          </Button>
          <input ref={input} type="file" multiple accept={ACCEPT} hidden onChange={(e) => (add(e.target.files), (e.target.value = ''))} />
        </PanelRow>
        {files.length > 0 && (
          <PanelStack>
            {files.map((f, i) => (
              <FileItem
                key={`${f.name}${i}`}
                state={f.error ? 'error' : 'done'}
                icon={iconOf(f.name)}
                name={f.name}
                size={f.size}
                errorText={f.error}
                onRemove={() => setFiles((x) => x.filter((_, j) => j !== i))}
              />
            ))}
          </PanelStack>
        )}
      </PanelSection>
    </OverlayPanel>
  )
}
