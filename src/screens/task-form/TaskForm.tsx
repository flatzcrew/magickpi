/*
 * SCR-06 · Создание задачи (панель руководителя) — одному (142:5033) · нескольким (110:7609) · добавить сотрудника (292:17040).
 * Панель 480 поверх «Задач». Статика: поля заполнены текстом из макета, ничего не отправляется.
 */
import { Avatar, Button, Checkbox, Chip, InfoNote, InputCell, InputField, PlanPerEmployeeRow, Switcher } from '../../components'
import { Tasks, TasksBackdrop } from '../tasks/Tasks'
import { OverlayPanel, PanelSection } from '../shell/OverlayPanel'
import s from './task-form.module.css'

type Frame = 'one' | 'many' | 'add'

/** Низ панели: подсказка InfoNote (если есть) и две кнопки lg поровну. Общий для SCR-06 и SCR-07. */
export const footer = (primary: string, note?: string, secondary = 'Отмена') => (
  <div className={s.footer}>
    {note && <InfoNote size="md">{note}</InfoNote>}
    <div className={s.buttons}>
      <Button type="primary-gradient" size="lg">
        {primary}
      </Button>
      <Button type="tertiary" size="lg">
        {secondary}
      </Button>
    </div>
  </div>
)

const person = (name: string) => (
  <Chip key={name} type="unselected" size="sm" rightIcon="cross">
    {name}
  </Chip>
)

/** Основа формы: название, описание, «Кому». */
export function TaskFields({ to }: { to?: 'one' | 'many' }) {
  return (
    <>
      <InputField inputLabel="Название" value="Выкладка новогодней продукции на отдельной стойке" readOnly />
      <InputField type="textarea" inputLabel="Описание" value="Стойка у входа, не менее 6 SKU, фото до и после" readOnly />
      {to && (
        <>
          <h3 className={`${s.subtitle} ui-title-1-semibold`}>Кому</h3>
          <Switcher
            size="lg"
            className={s.tabs}
            value={to}
            items={[
              { value: 'one', label: 'Одному сотруднику' },
              { value: 'many', label: 'Нескольким' },
            ]}
          />
        </>
      )}
    </>
  )
}

/** Выбор сотрудника (292:17040): аватар, имя и роль, чекбокс справа — карточка-строка. Локальная композиция. */
function PickRow({ initials, name, role, checked }: { initials: string; name: string; role: string; checked?: boolean }) {
  return (
    <label className={s.pick}>
      <Avatar type="text" size="md" initials={initials} />
      <span className={s.pickText}>
        <span className="ui-body-2-medium">{name}</span>
        <span className={`${s.muted} ui-caption-2-normal`}>{role}</span>
      </span>
      <Checkbox size="md" checked={checked} readOnly aria-label={name} />
    </label>
  )
}

function TaskFormPanel({ frame }: { frame: Frame }) {
  if (frame === 'add') {
    return (
      <OverlayPanel title="Добавить сотрудника" footer={footer('Сохранить')}>
        <PanelSection>
          <div className={s.chips}>{['Пётр Сидоров', 'Ольга Сидорова', 'Павел Безумнов'].map(person)}</div>
        </PanelSection>
        <PanelSection>
          <InputCell size="lg" leftIcon="search" value="Безу" readOnly aria-label="Поиск сотрудника" />
          <PickRow initials="ПБ" name="Павел Безумнов" role="дворник" checked />
          <PickRow initials="АБ" name="Алиса Безурокова" role="рекрутер" />
        </PanelSection>
      </OverlayPanel>
    )
  }

  return (
    <OverlayPanel
      title="Новая задача"
      footer={footer('Создать', frame === 'one' ? 'Задача сразу будет в работе — согласование не нужно' : 'Задача сразу будет в работе у каждого — согласование не нужно')}
    >
      <PanelSection>
        <TaskFields to={frame} />
        {frame === 'many' && (
          <>
            <div className={s.chips}>
              {['Пётр Сидоров', 'Ольга Сидорова'].map(person)}
              <Chip type="selected" size="sm" rightIcon="plus">
                Добавить сотрудника
              </Chip>
            </div>
            <h3 className={`${s.subtitle} ui-title-1-semibold`}>План для каждого</h3>
            <PlanPerEmployeeRow className={s.fill} name="Пётр Сидоров" value="20" hint="в группе SMART осталось 0 из 100" />
            <PlanPerEmployeeRow className={s.fill} state="error" name="Ольга Сидорова" value="20" hint="не хватает 10 до плана группы" />
          </>
        )}
      </PanelSection>
    </OverlayPanel>
  )
}

function TaskFormScreen({ frame }: { frame: Frame }) {
  return (
    <>
      <TasksBackdrop />
      <TaskFormPanel frame={frame} />
    </>
  )
}

/** SCR-06 · Изменить задачу (291:16131): поля + раздел «Сотрудники» с планом; под панелью — очередь с BatchBar. */
export function TaskEdit() {
  return (
    <>
      <Tasks />
      <OverlayPanel title="Изменить задачу" footer={footer('Сохранить', undefined, 'Отменить')}>
        <PanelSection>
          <TaskFields />
        </PanelSection>
        <PanelSection>
          <div className={s.sectionHead}>
            <h3 className={`${s.subtitle} ui-title-1-semibold`}>Сотрудники</h3>
            <Chip type="selected" size="sm" rightIcon="plus">
              Добавить сотрудника
            </Chip>
          </div>
          <PlanPerEmployeeRow className={s.fill} name="Пётр Сидоров" value="20" hint="в группе SMART осталось 0 из 100" />
        </PanelSection>
      </OverlayPanel>
    </>
  )
}

export const TaskFormOne = () => <TaskFormScreen frame="one" />
export const TaskFormMany = () => <TaskFormScreen frame="many" />
export const TaskFormAdd = () => <TaskFormScreen frame="add" />
