/*
 * Реестр экранов — единый источник для страницы-индекса на `/`. Каждый кадр Figma — плитка,
 * которая открывает живое приложение в том же состоянии (роль + адрес с параметрами окон).
 * Новый экран: запись сюда + роут в App.tsx. Повтор того же экрана — правка записи, роут не дублируется.
 */
import type { ScreenEntry } from './types'

const M = 'manager' as const
const E = 'employee' as const

export const screens: ScreenEntry[] = [
  { id: 'scr-01-login', name: 'Вход', description: 'Приветствие Кипи и форма: обязательные поля, неверный пароль, показ пароля, «Забыли пароль?».', route: '/login', scr: 'SCR-01', figmaNode: '96:1923' },
  { id: 'scr-13-home', name: 'Ассистент Кипи', description: 'Чат с ответами по данным, поиск сотрудника, «не нашёл»; сводки ведут в очереди и команду.', route: '/kipi', role: M, scr: 'SCR-13', figmaNode: '95:2136' },
  { id: 'scr-13-home-employee', name: 'Ассистент Кипи · сотрудник', description: 'Тот же экран у сотрудника: без сводок по команде, вопросы про свой результат и задачи.', route: '/kipi', role: E, scr: 'SCR-13', figmaNode: '95:2136' },
  { id: 'scr-02-team', name: 'Сотрудники · никто не выбран', description: 'Список с поиском и светофором; «ничего не найдено»; справа подсказка выбрать сотрудника.', route: '/team', role: M, scr: 'SCR-02', figmaNode: '107:4496' },
  { id: 'scr-02-team-subordinates', name: 'Сотрудники · подчинённые', description: 'Выбран руководитель группы — его подчинённые во второй колонке.', route: '/team?sel=belova', role: M, scr: 'SCR-02', figmaNode: '120:3686' },
  { id: 'scr-02-team-kpi', name: 'Сотрудники · матрица, KPI', description: 'Матрица подчинённого в колонке: прогресс месяца, группы KPI.', route: '/team?sel=belova&emp=mongolov', role: M, scr: 'SCR-02', figmaNode: '123:4491' },
  { id: 'scr-02-team-smart', name: 'Сотрудники · матрица, SMART', description: 'Вкладка SMART-задач в колонке: согласовать и открыть задачу.', route: '/team?emp=sidorov&tab=smart', role: M, scr: 'SCR-02', figmaNode: '131:3849' },
  { id: 'scr-03-matrix', name: 'Матрица сотрудника', description: 'KPI с группами и карточками показателей, оценка, SMART-задачи с выбором и пакетной сменой статуса.', route: '/team/sidorov', role: M, scr: 'SCR-03', figmaNode: '83:729' },
  { id: 'scr-03-matrix-closed', name: 'Матрица · закрытый период', description: 'Октябрь: плашка «Период закрыт», действия скрыты, только просмотр.', route: '/team/sidorov?period=2026-10', role: M, scr: 'SCR-03', figmaNode: '83:729' },
  { id: 'scr-03-matrix-own', name: 'Своя матрица', description: 'Сотрудник: свои KPI, создание задачи на согласование с планом группы, закрытие своей задачи.', route: '/matrix', role: E, scr: 'SCR-03', figmaNode: '228:6050' },
  { id: 'scr-04-indicator', name: 'Карточка показателя · график', description: 'Значения, «О показателе», шкала с отметкой «Вы здесь», вкладка журнала.', route: '/team/sidorov?kpi=revenue', role: M, scr: 'SCR-04', figmaNode: '272:17842' },
  { id: 'scr-04-indicator-nodata', name: 'Карточка показателя · нет данных', description: 'Факт не пришёл из 1С: статус «нет данных», пустой график.', route: '/team/orlov?kpi=shelf', role: M, scr: 'SCR-04', figmaNode: '282:15660' },
  { id: 'scr-04-indicator-log', name: 'Карточка показателя · журнал', description: 'Журнал загрузки плана и факта из мок-слоя.', route: '/team/sidorov?kpi=revenue&ktab=log', role: M, scr: 'SCR-04', figmaNode: '275:18805' },
  { id: 'scr-05-task-card', name: 'Карточка задачи · в работе', description: 'Статус, описание, исполнитель, история; «Сменить статус» и «Изменить».', route: '/tasks?task=t3', role: M, scr: 'SCR-05', figmaNode: '276:19739' },
  { id: 'scr-05-task-card-closed', name: 'Карточка задачи · закрыта', description: 'Закрытая задача прошлого месяца: только просмотр.', route: '/team/sidorov?period=2026-10&task=t12', role: M, scr: 'SCR-05', figmaNode: '276:22076' },
  { id: 'scr-05-task-card-error', name: 'Карточка задачи · ошибка', description: 'Задачи нет в 1С: Кипи с ошибкой, «Повторить» и «Закрыть».', route: '/tasks?task=missing', role: M, scr: 'SCR-05', figmaNode: '278:24284' },
  { id: 'scr-06-task-form', name: 'Новая задача · одному', description: 'Название, описание, выбор сотрудника, план с остатком группы SMART; валидация.', route: '/tasks?create=1&to=one&who=sidorov', role: M, scr: 'SCR-06', figmaNode: '142:5033' },
  { id: 'scr-06-task-form-many', name: 'Новая задача · нескольким', description: 'Чипы сотрудников, план для каждого; превышение плана группы — ошибка на строке.', route: '/tasks?create=1&to=many&who=sidorov,osidorova', role: M, scr: 'SCR-06', figmaNode: '110:7609' },
  { id: 'scr-06-task-form-add', name: 'Новая задача · добавить сотрудника', description: 'Поиск по подчинённым, отметка чекбоксом, «ничего не найдено».', route: '/tasks?create=1&to=many&who=sidorov,osidorova&pick=1', role: M, scr: 'SCR-06', figmaNode: '292:17040' },
  { id: 'scr-06-task-edit', name: 'Изменить задачу', description: 'Название, описание, план исполнителя с остатком группы.', route: '/tasks?edit=t3', role: M, scr: 'SCR-06', figmaNode: '291:16131' },
  { id: 'scr-07-task-close', name: 'Закрыть задачу', description: 'Сотрудник: факт, файлы до 20 МБ с ошибками формата и размера → «Выполнена».', route: '/matrix?close=t3', role: E, scr: 'SCR-07', figmaNode: '290:14897' },
  { id: 'scr-08-batch-status', name: 'Смена статуса', description: 'Выбранные задачи одного сотрудника, допустимые статусы, причина при отклонении.', route: '/tasks?sel=t1,t2&batch=1', role: M, scr: 'SCR-08', figmaNode: '216:5413' },
  { id: 'scr-09-assessment', name: 'Оценка руководителя', description: 'Оценка по группе KPI: шкала +2…−2, комментарий обязателен для ±2, сохранение в матрицу.', route: '/team/sidorov?assess=sales', role: M, scr: 'SCR-09', figmaNode: '234:7169' },
  { id: 'scr-10-period-picker', name: 'Выбор периода', description: 'Календарь под месяцем матрицы; месяц без данных — подсказка.', route: '/team/sidorov?periodPicker=1', role: M, scr: 'SCR-10', figmaNode: '238:7803' },
  { id: 'scr-11-notifications', name: 'Уведомления', description: 'Новые с точкой, «Отметить всё прочитанными», клик ведёт к задаче или показателю.', route: '/tasks?notifications=1', role: M, scr: 'SCR-11', figmaNode: '239:8383' },
  { id: 'scr-14-tasks', name: 'Задачи · на согласовании', description: 'Очередь по сотрудникам: выбор в пределах одного, согласовать, отклонить, пакетная смена статуса.', route: '/tasks?sel=t1', role: M, scr: 'SCR-14', figmaNode: '91:968' },
  { id: 'scr-14-tasks-to-close', name: 'Задачи · ждут закрытия', description: 'Выполненные задачи: закрыть по плану или факту, вернуть на доработку.', route: '/tasks?tab=close', role: M, scr: 'SCR-14', figmaNode: '244:11396' },
  { id: 'scr-14-tasks-reason', name: 'Задачи · причина отклонения', description: 'Окно отклонения: причина обязательна, сотрудник увидит её в карточке.', route: '/tasks?reject=t1', role: M, scr: 'SCR-14', figmaNode: '245:11508' },
]

/** Названия групп на индексе: SCR-xx → название из prototype/INDEX.md. */
export const SCR_TITLES: Record<string, string> = {
  'SCR-01': 'Вход',
  'SCR-02': 'Сотрудники',
  'SCR-03': 'Матрица',
  'SCR-04': 'Карточка показателя',
  'SCR-05': 'Карточка задачи',
  'SCR-06': 'Создание и изменение задачи',
  'SCR-07': 'Закрытие задачи',
  'SCR-08': 'Смена статуса задач',
  'SCR-09': 'Оценка',
  'SCR-10': 'Выбор периода',
  'SCR-11': 'Уведомления',
  'SCR-13': 'Кипи (главная)',
  'SCR-14': 'Задачи',
}

export const FIGMA_FILE = 'https://www.figma.com/design/g7J26Px38QrCpxkS043gXB/kpi-bro-%C2%B7-web'
