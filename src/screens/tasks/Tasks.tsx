/*
 * SCR-14 · Задачи — Screen/Tasks (91:968) · Screen/Tasks.ToClose (244:11396) · Screen/ReasonComment (245:11508).
 * Очереди руководителя по сотрудникам. Статика по макетам: выбор, вкладки и окно не работают.
 */
import { BatchBar, Button, ButtonDanger, EmployeeGroupHeader, InputField, Modal, Switcher, TaskRow } from '../../components'
import type { TaskStatusStatus } from '../../components'
import { AppShell } from '../shell/AppShell'
import s from './tasks.module.css'

type Row = { title: string; meta: string; status: TaskStatusStatus; selected?: boolean }
type Group = { name: string; role: string; initials: string; count: string; rows: Row[] }

const APPROVAL: Group[] = [
  {
    name: 'Пётр Сидоров',
    role: 'торговый представитель',
    initials: 'ПС',
    count: '2 задачи',
    rows: [
      { title: 'Ввести 5 новых торговых точек в Заречном районе', meta: 'план 25 · отправлена 3 ноября', status: 'on-approval', selected: true },
      { title: 'Провести дегустацию в 3 магазинах сети', meta: 'план 25 · отправлена 4 ноября', status: 'on-approval' },
    ],
  },
  {
    name: 'Денис Орлов',
    role: 'торговый представитель',
    initials: 'ДО',
    count: '1 задача',
    rows: [{ title: 'Обновить ценники в 12 точках после переоценки', meta: 'план 30 · отправлена 5 ноября', status: 'on-approval' }],
  },
  {
    name: 'Мария Белова',
    role: 'мерчендайзер',
    initials: 'МБ',
    count: '2 задачи',
    rows: [
      { title: 'Собрать заявки на новогоднюю выкладку', meta: 'план 40 · отправлена 5 ноября', status: 'on-approval' },
      { title: 'Обучить нового мерчендайзера стандарту выкладки', meta: 'план 20 · отправлена 6 ноября', status: 'on-approval' },
    ],
  },
]

const TO_CLOSE: Group[] = [
  {
    name: 'Мария Белова',
    role: 'мерчендайзер',
    initials: 'МБ',
    count: '2 задачи',
    rows: [
      { title: 'Собрать заявки на новогоднюю выкладку', meta: 'план 40 · факт 40 · 2 файла', status: 'done' },
      { title: 'Обучить нового мерчендайзера', meta: 'план 20 · факт 20', status: 'rejected' },
    ],
  },
  {
    name: 'Денис Орлов',
    role: 'торговый представитель',
    initials: 'ДО',
    count: '1 задача',
    rows: [{ title: 'Обновить ценники в 12 точках после переоценки', meta: 'план 30 · факт 24 · 1 файл', status: 'done' }],
  },
]

function TaskGroup({ group, queue }: { group: Group; queue: 'approval' | 'close' }) {
  return (
    <section className={s.group}>
      <EmployeeGroupHeader className={s.fill} name={group.name} role={group.role} initials={group.initials} count={group.count} matrixLabel="К матрице" selectAllLabel="Выбрать все" />
      <div className={s.rows}>
        {group.rows.map((row, i) =>
          queue === 'approval' ? (
            <TaskRow
              key={i}
              className={s.fill}
              selectable
              selected={row.selected}
              title={row.title}
              meta={row.meta}
              status={row.status}
              primaryAction={{ label: 'Согласовать' }}
              secondaryAction={{ label: 'Отклонить' }}
            />
          ) : (
            <TaskRow key={i} className={s.fill} title={row.title} meta={row.meta} status={row.status} primaryAction={null} secondaryAction={{ label: 'Вернуть' }} />
          ),
        )}
      </div>
    </section>
  )
}

function TasksPage({ queue, batch = true }: { queue: 'approval' | 'close'; batch?: boolean }) {
  const groups = queue === 'approval' ? APPROVAL : TO_CLOSE
  return (
    <AppShell active="tasks" sidebar="expanded">
      <div className={s.page}>
        <header className={s.header}>
          <h1 className={`${s.title} ui-heading-4-bold`}>Задачи</h1>
          <Button type="secondary" size="xl">
            Создать задачу
          </Button>
        </header>
        <div className={s.body}>
          <Switcher
            size="xl"
            className={s.switcher}
            value={queue}
            items={[
              { value: 'approval', label: 'На согласовании · 5' },
              { value: 'close', label: 'Ждут закрытия · 3' },
            ]}
          />
          <div className={s.groups}>
            {groups.map((group) => (
              <TaskGroup key={group.name} group={group} queue={queue} />
            ))}
          </div>
          {queue === 'approval' && batch && (
            <BatchBar
              className={s.fill}
              count="Выбрано 2 у Петра Сидорова"
              clearAction={{ label: 'Снять выбор' }}
              primaryAction={{ label: 'Сменить статус' }}
            />
          )}
        </div>
      </div>
    </AppShell>
  )
}

export const Tasks = () => <TasksPage queue="approval" />
/** Экран под панелями и окнами (карточки, создание, закрытие): очередь согласования без BatchBar. */
export const TasksBackdrop = () => <TasksPage queue="approval" batch={false} />

export const TasksToClose = () => <TasksPage queue="close" />

/** Окно «Отклонить задачу» поверх очереди (245:11508): Modal compact, поле-причина, ButtonDanger. */
export function TasksReason() {
  return (
    <>
      <TasksPage queue="approval" />
      <Modal
        size="large"
        /* onClose — пустой: ModalHeader показывает крестик только при обработчике; поведения нет (оживление — отдельно). */
        header={{ heading: 'Отклонить задачу', headingSize: 'lg', closeLabel: 'Закрыть', onClose: () => {} }}
        actions={{
          children: (
            <>
              <Button type="tertiary" size="md">
                Отмена
              </Button>
              <ButtonDanger type="primary-gradient" size="md">
                Отклонить
              </ButtonDanger>
            </>
          ),
        }}
      >
        <div className={s.reason}>
          <p className={`${s.quote} ui-body-1-normal`}>«Ввести 5 новых торговых точек в Заречном районе»</p>
          <InputField type="textarea" inputLabel="Почему отклоняете" placeholder="Сотрудник увидит этот текст в карточке задачи" readOnly />
        </div>
      </Modal>
    </>
  )
}
