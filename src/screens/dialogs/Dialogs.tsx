/*
 * Окна поверх экранов:
 *  SCR-08 · Смена статуса — Screen/BatchStatus (216:5413), поверх «Задач».
 *  SCR-09 · Оценка за месяц — Screen/Assessment (234:7169), поверх матрицы.
 *  SCR-10 · Выбор периода — Screen/PeriodPicker (238:7803), Datepicker под месяцем матрицы.
 *  SCR-11 · Уведомления — Screen/Notifications (239:8383), панель поверх «Задач».
 * Статика: значения из макетов, кнопки и выбор не работают.
 */
import type { ReactNode } from 'react'
import { Button, Datepicker, Icon, InfoNote, InputField, Modal, NotificationItem, Radio, RadioLabel, TaskStatus } from '../../components'
import type { TaskStatusStatus } from '../../components'
import { Matrix } from '../matrix/Matrix'
import { Tasks, TasksBackdrop } from '../tasks/Tasks'
import { OverlayPanel, PanelSection } from '../shell/OverlayPanel'
import s from './dialogs.module.css'

/** Поле только для чтения (Сотрудник / Месяц): иконка, подпись caption, значение body-2 на Surface/s2. Локальная композиция. */
function ReadField({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className={s.readField}>
      <span className={s.readLabel}>
        <Icon name={icon} size={16} />
        <span className="ui-caption-2-normal">{label}</span>
      </span>
      <span className={`${s.readValue} ui-body-2-semibold`}>{value}</span>
    </div>
  )
}

const actions = (primary: string): { children: ReactNode } => ({
  children: (
    <>
      <Button type="tertiary" size="md">
        Отмена
      </Button>
      <Button type="primary-gradient" size="md">
        {primary}
      </Button>
    </>
  ),
})

/* onClose — пустой: ModalHeader рисует крестик только при обработчике; поведения нет. */
const header = (heading: string, description: string) => ({ heading, description, headingSize: 'lg' as const, onClose: () => {} })

/** Вариант статуса: Radio + TaskStatus + пояснение. Локальная композиция (RadioLabel не принимает тег вместо подписи). */
function StatusOption({ status, text, checked }: { status: TaskStatusStatus; text: string; checked?: boolean }) {
  return (
    <label className={s.option}>
      <Radio size="md" defaultChecked={checked} name="status" />
      <span className={s.optionText}>
        <TaskStatus status={status} />
        <span className={`${s.muted} ui-body-1-normal`}>{text}</span>
      </span>
    </label>
  )
}

export function BatchStatus() {
  return (
    <>
      <Tasks />
      <Modal size="large" header={header('Смена статуса', 'Выберите новый статус для выбранных задач')} actions={actions('Перевести задачи')}>
        <div className={s.body}>
          <ReadField icon="user-filled" label="Сотрудник" value="Пётр Сидоров" />
          <h3 className={`${s.subtitle} ui-body-2-semibold`}>Задачи</h3>
          <div className={s.taskList}>
            <div className={s.taskLine}>
              <span className="ui-body-1-medium">Ввести 5 новых торговых точек в Заречном районе</span>
              <TaskStatus status="on-approval" />
            </div>
            <div className={s.taskLine}>
              <span className="ui-body-1-medium">Провести дегустацию в 3 магазинах сети</span>
              <TaskStatus status="on-approval" />
            </div>
          </div>
          <h3 className={`${s.subtitle} ui-body-2-semibold`}>Новый статус</h3>
          <StatusOption status="in-progress" text="Задача согласована, сотрудник начинает работу" checked />
          <StatusOption status="rejected" text="Отклонить задачу" />
          <InfoNote state="warning" size="md">
            Задачи на согласовании нельзя закрыть — сначала переведите их в работу
          </InfoNote>
        </div>
      </Modal>
    </>
  )
}

const MARKS = ['+2 · Значительно превосходит ожидания', '+1 · Превосходит ожидания', '0 · Соответствует ожиданиям', '−1 · Частично соответствует', '−2 · Не соответствует']

export function Assessment() {
  return (
    <>
      <Matrix />
      <Modal size="large" header={header('Оценка за месяц', 'Выберите какую оценку поставите сотруднику')} actions={actions('Сохранить')}>
        <div className={s.body}>
          <div className={s.readRow}>
            <ReadField icon="user-filled" label="Сотрудник" value="Пётр Сидоров" />
            <ReadField icon="calender-filled" label="Месяц" value="Ноябрь 2026" />
          </div>
          <div className={s.marks}>
            {MARKS.map((mark, i) => (
              <RadioLabel key={mark} size="md" name="mark" defaultChecked={i === MARKS.length - 1}>
                {mark}
              </RadioLabel>
            ))}
          </div>
          <InputField type="textarea" inputLabel="Комментарий" placeholder="За что такая оценка (сотрудник увидит этот текст)." readOnly />
          <p className={`${s.muted} ui-caption-2-normal`}>Дата оценки: 21 ноября 2026</p>
        </div>
      </Modal>
    </>
  )
}

const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']

export function PeriodPicker() {
  return (
    <Matrix
      periodPopover={
        <Datepicker
          type="single-sm"
          month={new Date(2026, 10, 1)}
          value={new Date(2026, 10, 12)}
          dateField={false}
          monthNames={MONTHS}
          cancelLabel="Сбросить"
          applyLabel="Применить"
        />
      }
    />
  )
}

const NOTIFICATIONS_TODAY = [
  { icon: 'history', text: 'Пётр Сидоров отправил задачу «Ввести 5 новых торговых точек в Заречном районе» на согласование', time: '10:42' },
  { icon: 'check', text: 'Мария Иванова выполнила задачу «Выкладка новинки в 10 точках»', time: '09:15' },
  { icon: 'info', text: 'Загружен факт по показателю «Выручка по торговым точкам»', time: '08:30' },
]

export function Notifications() {
  return (
    <>
      <TasksBackdrop />
      <OverlayPanel title="Уведомления">
        <PanelSection>
          <div>
            <Button type="secondary" size="sm">
              Отметить всё прочитанными
            </Button>
          </div>
          <span className={`${s.muted} ui-caption-2-medium`}>Сегодня</span>
          <div className={s.notes}>
            {NOTIFICATIONS_TODAY.map((n) => (
              <NotificationItem key={n.time} read={false} icon={n.icon} text={n.text} time={n.time} />
            ))}
            <NotificationItem read icon="history" text="Через 2 дня закрытие ноября — подведите итоги" time="08:00" />
          </div>
          <span className={`${s.muted} ui-caption-2-medium`}>Вчера</span>
          <div className={s.notes}>
            <NotificationItem read icon="history" text="Денис Орлов отправил задачу «Провести дегустацию в 3 магазинах сети» на согласование" time="17:20" />
            <NotificationItem read icon="star" text="Поставлена оценка за октябрь" time="12:05" />
          </div>
        </PanelSection>
      </OverlayPanel>
    </>
  )
}
