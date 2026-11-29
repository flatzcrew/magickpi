/*
 * Окна и панели поверх экрана — по параметрам адреса, поэтому «назад» закрывает их, а ссылку можно открыть сразу.
 *   ?task=ID        карточка задачи (SCR-05)          ?close=ID   закрытие задачи (SCR-07)
 *   ?create=1       новая задача (SCR-06)             ?edit=ID    изменить задачу (SCR-06)
 *   ?reject=ID      причина отклонения (SCR-14)       ?batch=1    смена статуса выбранных ?sel= (SCR-08)
 *   ?kpi=ID         карточка показателя (SCR-04)      ?assess=1   оценка за месяц (SCR-09)
 *   ?notifications=1  уведомления (SCR-11)
 */
import { useRoute } from '../../router'
import { TaskCardPanel } from '../task-card/TaskCard'
import { TaskEditPanel, TaskFormPanel } from '../task-form/TaskForm'
import { TaskClosePanel } from '../task-close/TaskClose'
import { AssessmentModal, BatchStatusModal, NotificationsPanel, RejectModal } from '../dialogs/Dialogs'
import { IndicatorPanel } from '../indicator/Indicator'
import { useMatrixOwner } from '../matrix/owner'

export function Overlays() {
  const { query } = useRoute()
  const owner = useMatrixOwner()
  const kpi = query.get('kpi')
  return (
    <>
      {kpi && owner && <IndicatorPanel personId={owner} itemId={kpi} />}
      {query.get('assess') && owner && <AssessmentModal personId={owner} />}
      {query.get('create') && <TaskFormPanel />}
      {query.get('edit') && <TaskEditPanel id={query.get('edit')!} />}
      {query.get('task') && <TaskCardPanel id={query.get('task')!} />}
      {query.get('close') && <TaskClosePanel id={query.get('close')!} />}
      {query.get('batch') && <BatchStatusModal />}
      {query.get('reject') && <RejectModal id={query.get('reject')!} />}
      {query.get('notifications') && <NotificationsPanel />}
    </>
  )
}
