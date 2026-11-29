/*
 * Окна и панели поверх экрана — по параметрам адреса, поэтому «назад» закрывает их, а ссылку можно открыть сразу.
 *   ?task=ID        карточка задачи (SCR-05)          ?close=ID   закрытие задачи (SCR-07)
 *   ?create=1       новая задача (SCR-06)             ?edit=ID    изменить задачу (SCR-06)
 *   ?reject=ID      причина отклонения (SCR-14)       ?batch=1    смена статуса выбранных ?sel= (SCR-08)
 *   ?kpi=ID         карточка показателя (SCR-04)      ?assess=GROUP оценка по KPI (SCR-09)
 *   ?notifications=1  уведомления (SCR-11)           ?redzone=1  сотрудники в красной зоне (с экрана Кипи)
 *   ?kedit=ID,ID    ручной ввод показателей (правки 2026-11-29)
 * Пока открыто любое окно, страница под ним не прокручивается — только содержимое окна.
 */
import { useEffect } from 'react'
import { useRoute } from '../../router'
import { TaskCardPanel } from '../task-card/TaskCard'
import { TaskEditPanel, TaskFormPanel } from '../task-form/TaskForm'
import { TaskClosePanel } from '../task-close/TaskClose'
import { AssessmentModal, BatchStatusModal, NotificationsPanel, RedZoneModal, RejectModal } from '../dialogs/Dialogs'
import { IndicatorPanel } from '../indicator/Indicator'
import { KpiEditPanel } from '../indicator/KpiEdit'
import { useMatrixOwner } from '../matrix/owner'

export function Overlays() {
  const { query } = useRoute()
  const owner = useMatrixOwner()
  const kpi = query.get('kpi')
  const kedit = query.get('kedit')
  const open = ['kpi', 'kedit', 'assess', 'create', 'edit', 'task', 'close', 'batch', 'reject', 'notifications', 'redzone'].some((k) => query.get(k))
  // Блокировка прокрутки фона; scrollbar-gutter держит место полосы прокрутки, чтобы контент не прыгал
  useEffect(() => {
    if (!open) return
    const root = document.documentElement
    const prev = [root.style.overflow, root.style.scrollbarGutter]
    root.style.scrollbarGutter = 'stable'
    root.style.overflow = 'hidden'
    return () => {
      ;[root.style.overflow, root.style.scrollbarGutter] = prev
    }
  }, [open])
  return (
    <>
      {kpi && owner && <IndicatorPanel personId={owner} itemId={kpi} />}
      {kedit && owner && <KpiEditPanel key={kedit} personId={owner} ids={kedit.split(',')} />}
      {query.get('assess') && owner && <AssessmentModal personId={owner} groupId={query.get('assess')!} />}
      {query.get('create') && <TaskFormPanel />}
      {query.get('edit') && <TaskEditPanel id={query.get('edit')!} />}
      {query.get('task') && <TaskCardPanel id={query.get('task')!} />}
      {query.get('close') && <TaskClosePanel id={query.get('close')!} />}
      {query.get('batch') && <BatchStatusModal />}
      {query.get('reject') && <RejectModal id={query.get('reject')!} />}
      {query.get('notifications') && <NotificationsPanel />}
      {query.get('redzone') && <RedZoneModal />}
    </>
  )
}
