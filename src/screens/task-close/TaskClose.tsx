/*
 * SCR-07 · Закрытие задачи — Screen/TaskClose (290:14897). Панель 480 поверх экрана (?close=ID).
 * Сотрудник отправляет факт и файлы → «Выполнена» (ждёт руководителя); руководитель закрывает сам (REQ-58).
 * Файлы: Excel, PDF, фото и сканы, до 20 МБ каждый; больше — ошибка на файле, его можно убрать.
 */
import { useState } from 'react'
import { InputField, TaskStatus } from '../../components'
import { closeTask, useStore } from '../../data/store'
import { closeOverlay } from '../../router'
import { PanelFooter } from '../task-form/TaskForm'
import { FilesSection, goodFiles, hasBadFiles } from '../shell/Files'
import type { PickedFile } from '../shell/Files'
import { OverlayPanel, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'
import { useSession } from '../shell/session'


export function TaskClosePanel({ id }: { id: string }) {
  const tasks = useStore((st) => st.tasks)
  const { role } = useSession()
  const task = tasks.find((t) => t.id === id)
  const [fact, setFact] = useState(task ? String(task.plan) : '')
  const [files, setFiles] = useState<PickedFile[]>([])
  const [busy, setBusy] = useState(false)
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
  const bad = hasBadFiles(files)


  const submit = async () => {
    if (factError || bad) return
    setBusy(true)
    try {
      await closeTask(task.id, n, goodFiles(files))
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
      <FilesSection files={files} onChange={setFiles} />
    </OverlayPanel>
  )
}
