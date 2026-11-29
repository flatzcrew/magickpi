/*
 * SCR-05 · Карточка задачи — подсекция «Task Card»: в работе (276:19739) · закрыта по факту (276:22076) · ошибка (278:24284).
 * Панель 480 поверх «Задач». Статика: кнопки и файлы не работают.
 */
import { Avatar, Button, IconButton, KipiAvatar, List, TaskStatus } from '../../components'
import type { TaskStatusStatus } from '../../components'
import { TasksBackdrop } from '../tasks/Tasks'
import { OverlayPanel, PanelPerson, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'
import s from './task-card.module.css'

type Frame = 'in-progress' | 'closed' | 'error'

const DESCRIPTION =
  'Провести дегустацию новой линейки в трёх магазинах сети в Заречном районе: договориться с управляющими, выставить стойку на выходные, собрать отзывы покупателей и фото с точек.'

/** Запись истории: аватар xs + «кто · что» UI/body-1 + время UI/caption-2. Локальная композиция. */
function HistoryItem({ who, when }: { who: string; when: string }) {
  return (
    <div className={s.history}>
      <Avatar type="text" size="xs" initials={who.slice(0, 1)} />
      <div className={s.historyText}>
        <span className="ui-body-1-medium">{who}</span>
        <span className={`${s.muted} ui-caption-2-normal`}>{when}</span>
      </div>
    </div>
  )
}

/** Файл: List с иконкой скрепки и двумя IconButton справа (скачать, посмотреть). */
function FileRow({ name, size }: { name: string; size: string }) {
  return (
    <div className={s.file}>
      <List className={s.fileList} size="md" leftIcon="attachement" description={size}>
        {name}
      </List>
      <div className={s.fileActions}>
        <IconButton type="secondary" size="xs" icon="download" aria-label="Скачать" />
        <IconButton type="secondary" size="xs" icon="eye" aria-label="Посмотреть" />
      </div>
    </div>
  )
}

function TaskBody({ status, closed }: { status: TaskStatusStatus; closed: boolean }) {
  return (
    <>
      <PanelSection>
        <PanelRow>
          <TaskStatus status={status} />
        </PanelRow>
        <PanelStack>
          <h3 className="ui-title-2-semibold">Провести дегустацию в трёх магазинах сети</h3>
          <PanelText>{DESCRIPTION}</PanelText>
        </PanelStack>
        <PanelValues
          items={[
            ['План', '25'],
            ['Факт', closed ? '25' : '—'],
            ['Вес', closed ? '25' : '—'],
          ]}
        />
      </PanelSection>
      <PanelSection title="Исполнитель">
        <PanelPerson avatar={<Avatar type="text" size="sm" initials="ПС" />} name="Пётр Сидоров" role="Торговый представитель" />
      </PanelSection>
      <PanelSection title="Файлы">
        {closed ? (
          <PanelStack>
            <FileRow name="Фото_дегустация_1.jpg" size="2,4 МБ" />
            <FileRow name="Отчёт.xlsx" size="48 КБ" />
          </PanelStack>
        ) : (
          <PanelText>Сотрудник ещё не прикладывал файлы</PanelText>
        )}
      </PanelSection>
      <PanelSection title="История">
        {closed ? (
          <>
            <HistoryItem who="Андрей Смирнов · перевёл в «Выполнена»" when="09.11, 14:22" />
            <HistoryItem who="Андрей Смирнов · перевёл в «На согласовании»" when="09.11, 14:22" />
            <HistoryItem who="Андрей Смирнов · перевёл в «В работе»" when="04.11, 10:12" />
          </>
        ) : (
          <>
            <HistoryItem who="Андрей Смирнов · перевёл в «В работе»" when="04.11, 10:12" />
            <HistoryItem who="Пётр Сидоров · создал задачу, план 25" when="03.11, 17:40" />
          </>
        )}
      </PanelSection>
    </>
  )
}

function TaskCardPanel({ frame }: { frame: Frame }) {
  const footer =
    frame === 'in-progress' ? (
      <>
        <Button type="primary-gradient" size="lg">
          Сменить статус
        </Button>
        <Button type="tertiary" size="lg">
          Изменить
        </Button>
      </>
    ) : (
      <Button type="tertiary" size="lg">
        {frame === 'closed' ? 'Вернуть в работу' : 'Закрыть'}
      </Button>
    )

  return (
    <OverlayPanel title="Задание" footer={footer}>
      {frame === 'error' ? (
        <PanelSection>
          <div className={s.error}>
            <KipiAvatar size={96} state="error" />
            <h3 className="ui-body-2-semibold">Не удалось загрузить данные</h3>
            <p className={`${s.muted} ui-caption-2-normal`}>1С сейчас не отвечает. Попробуйте ещё раз через минуту</p>
            <Button type="secondary" size="sm">
              Повторить
            </Button>
          </div>
        </PanelSection>
      ) : (
        <TaskBody status={frame === 'closed' ? 'closed-fact' : 'in-progress'} closed={frame === 'closed'} />
      )}
    </OverlayPanel>
  )
}

function TaskCardScreen({ frame }: { frame: Frame }) {
  return (
    <>
      <TasksBackdrop />
      <TaskCardPanel frame={frame} />
    </>
  )
}

export const TaskCardInProgress = () => <TaskCardScreen frame="in-progress" />
export const TaskCardClosed = () => <TaskCardScreen frame="closed" />
export const TaskCardError = () => <TaskCardScreen frame="error" />
