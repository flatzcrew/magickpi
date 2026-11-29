/*
 * SCR-07 · Закрытие задачи — Screen/TaskClose (290:14897). Панель 480 поверх «Задач» с BatchBar.
 * Статика: факт заполнен, файлы во всех состояниях из макета, ничего не загружается.
 */
import { Button, FileItem, InputField, TaskStatus } from '../../components'
import { Tasks } from '../tasks/Tasks'
import { footer } from '../task-form/TaskForm'
import { OverlayPanel, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../shell/OverlayPanel'

export function TaskClose() {
  return (
    <>
      <Tasks />
      <OverlayPanel title="Закрыть задачу" footer={footer('Закрыть', undefined, 'Отменить')}>
        <PanelSection>
          <PanelRow>
            <TaskStatus status="in-progress" />
          </PanelRow>
          <PanelStack>
            <h3 className="ui-title-2-semibold">Провести дегустацию в трёх магазинах сети</h3>
            <PanelText>
              Провести дегустацию новой линейки в трёх магазинах сети в Заречном районе: договориться с управляющими, выставить стойку на выходные, собрать отзывы покупателей и фото с точек.
            </PanelText>
          </PanelStack>
          <PanelValues columns={1} items={[['План', '25']]} />
          <InputField inputLabel="Факт" value="25" inputHint="Сколько сделано из плана 25" readOnly />
        </PanelSection>
        <PanelSection title="Файлы">
          <PanelText>Подтвердите файлами Excel, PDF, фото и сканы, до 20 МБ каждый</PanelText>
          <PanelRow>
            <Button type="secondary" size="sm">
              Прикрепить файлы
            </Button>
          </PanelRow>
          <PanelStack>
            <FileItem state="done" icon="image" name="Фото_дегустация_1.jpg" size="2,4 МБ" />
            <FileItem state="done" icon="doc" name="Отчёт.xlsx" size="48 КБ" />
            <FileItem state="error" icon="doc" name="Скан_акта.pdf" errorText="Файл больше 20 МБ — прикрепите поменьше" />
            <FileItem state="error" icon="doc" name="Скан_акта2.pdf" errorText="Файл не загрузился. Попробуйте снова." />
          </PanelStack>
        </PanelSection>
      </OverlayPanel>
    </>
  )
}
