/*
 * Сид мок-слоя: люди, матрицы за октябрь (закрыт) и ноябрь (открыт), SMART-задачи, оценки, уведомления.
 * Реалистично, но это мок: числа подобраны вручную, бэкенда нет.
 * Тестовые учётки прототипа — ACCOUNTS ниже (не настоящие пароли, только для мока).
 */
import type { Account, Assessment, KpiGroup, Matrix, Notification, Person, PeriodId, Task } from './types'

export const ACCOUNTS: Account[] = [
  { login: 'smirnov.a', password: 'kpi-demo', personId: 'smirnov', role: 'manager' },
  { login: 'sidorov.p', password: 'kpi-demo', personId: 'sidorov', role: 'employee' },
  // Онбординг Кипи: руководитель, каждый вход — как первый (тот же человек и данные, что у smirnov.a)
  { login: 'novichok', password: 'kpi-demo', personId: 'smirnov', role: 'manager', onboarding: true },
]

export const PEOPLE: Person[] = [
  { id: 'smirnov', name: 'Смирнов Андрей В.', role: 'Руководитель отдела продаж', company: 'P&G', initials: 'СА' },
  { id: 'sidorov', name: 'Сидоров Пётр С.', role: 'Торговый представитель', company: 'P&G', initials: 'СП', managerId: 'smirnov' },
  { id: 'orlov', name: 'Орлов Денис А.', role: 'Торговый представитель', company: 'Mars', initials: 'ОД', managerId: 'smirnov' },
  { id: 'belova', name: 'Белова Мария Н.', role: 'Руководитель группы мерчендайзеров', company: 'P&G', initials: 'БМ', managerId: 'smirnov' },
  { id: 'bezumnov', name: 'Безумнов Павел М.', role: 'Водитель-экспедитор', company: 'Mondelez', initials: 'БП', managerId: 'smirnov' },
  { id: 'osidorova', name: 'Сидорова Ольга И.', role: 'Торговый представитель', company: 'P&G', initials: 'СО', managerId: 'smirnov' },
  { id: 'bezurokova', name: 'Безурокова Алиса П.', role: 'Мерчендайзер', company: 'Mars', initials: 'БА', managerId: 'smirnov' },
  { id: 'mongolov', name: 'Монголов Олег Е.', role: 'Мерчендайзер', company: 'Mondelez', initials: 'МО', managerId: 'belova' },
  { id: 'chipinkosova', name: 'Чипинкосова Ирина Д.', role: 'Мерчендайзер', company: 'P&G', initials: 'ЧИ', managerId: 'belova' },
  { id: 'zubenko', name: 'Зубенко Михаил А.', role: 'Супервайзер', company: 'P&G', initials: 'ЗМ', managerId: 'belova' },
  { id: 'zakharov', name: 'Захаров Виктор Р.', role: 'Мерчендайзер', company: 'Mars', initials: 'ЗВ', managerId: 'zubenko' },
  { id: 'velikoborets', name: 'Великоборец Ратибор М.', role: 'Мерчендайзер', company: 'Mondelez', initials: 'ВР', managerId: 'zubenko' },
  { id: 'chiknikova', name: 'Чикникова Ирина Д.', role: 'Мерчендайзер', company: 'P&G', initials: 'ЧИ', managerId: 'zubenko' },
]

/** Множители факта к плану по людям: выполнение по показателям. */
const PACE: Record<string, number[]> = {
  smirnov: [0.92, 1.05, 0.85, 1, 1.02, 0.9],
  sidorov: [0.82, 1.08, 0, 1, 1.1, 0.96],
  orlov: [0.7, 0.75, 0.6, 0.8, 0.5, 0.65],
  belova: [1.02, 1.1, 1, 1.05, 1.2, 1],
  bezumnov: [1, 1, 1, 1, 1, 1],
  osidorova: [0.88, 0.95, 0.9, 1, 0.97, 0.85],
  bezurokova: [0.95, 1, 1.05, 0.9, 1, 1],
  mongolov: [0.9, 0.95, 0.88, 1, 1, 0.9],
  chipinkosova: [0.55, 0.6, 0.4, 0.5, 0.7, 0.3],
  zakharov: [0.85, 1, 0.95, 1, 0.8, 1],
  velikoborets: [1.1, 1, 1.12, 1, 1.2, 1.15],
  chiknikova: [0.45, 0.7, 0.96, 0.8, 0.97, 0.55],
  zubenko: [1.05, 1.1, 1, 1.2, 1, 1.05],
}

const money = (n: number) => `${Math.round(n).toLocaleString('ru-RU')} ₽`

function groups(personId: string, period: PeriodId): KpiGroup[] {
  const pace = PACE[personId] ?? PACE.bezumnov
  const closed = period === '2026-10'
  const f = (plan: number, i: number, missing = false) => (missing && !closed ? null : Math.round(plan * pace[i] * (closed ? 1.02 : 1)))
  const revenueFact = f(1_200_000, 0)
  const log = (plan: number, fact: number | null, fmt: (n: number) => string) => [
    ...(fact == null
      ? []
      : [
          { what: 'Факт' as const, value: fmt(fact), date: closed ? '31.10' : '22.11', source: '1С', author: 'Система' },
          { what: 'Факт' as const, value: fmt(Math.round(fact * 0.65)), date: closed ? '22.10' : '15.11', source: '1С', author: 'Система' },
          { what: 'Факт' as const, value: fmt(Math.round(fact * 0.42)), date: closed ? '08.10' : '08.11', source: '1С', author: 'Система' },
        ]),
    { what: 'План' as const, value: fmt(plan), date: closed ? '01.10' : '01.11', source: 'Вручную', author: 'И. Котова' },
  ]
  return [
    {
      id: 'sales',
      name: 'Продажи',
      weight: 70,
      items: [
        {
          id: 'revenue',
          name: 'Выручка по торговым точкам',
          weight: 40,
          plan: 1_200_000,
          fact: revenueFact,
          unit: 'рубли',
          description: 'Сумма выручки всех торговых точек, закреплённых за сотрудником, за месяц учёта. Возвраты вычитаются, предзаказы считаются в месяце отгрузки.',
          source: 'Учёт продаж (1С)',
          log: log(1_200_000, revenueFact, money),
        },
        mk('clients', 'Активная клиентская база', 20, 150, f(150, 1), 'клиенты', 'Клиенты, сделавшие хотя бы один заказ за месяц учёта.', 'CRM (1С)'),
        mk('shelf', 'Доля полки', 15, 30, f(30, 2, personId === 'orlov'), 'проценты', 'Доля фейсингов наших SKU на полке категории по данным аудита.', 'Аудит розницы'),
        mk('merch', 'Мерчендайзинг по стандарту', 10, 50, f(50, 3), 'точки', 'Точки, прошедшие проверку выкладки по стандарту без замечаний.', 'Фотоотчёты'),
        { ...mk('smart', 'SMART-задачи', 15, 100, null, 'баллы плана', 'Сумма плана закрытых SMART-задач месяца. План группы — 100.', 'Портал KPI'), smart: true },
      ],
    },
    {
      id: 'autumn',
      name: 'Осенние распродажи',
      weight: 30,
      items: [
        mk('promo-sku', 'Продажи акционных SKU', 50, 400, f(400, 4), 'штуки', 'Продано единиц акционных SKU за период акции.', 'Учёт продаж (1С)'),
        mk('promo-display', 'Выкладка промо', 30, 20, f(20, 5), 'точки', 'Точки с промо-выкладкой по чек-листу акции.', 'Фотоотчёты'),
        mk('tasting', 'Дегустации', 20, 6, f(6, 3), 'мероприятия', 'Проведённые дегустации с отчётом.', 'Фотоотчёты'),
      ],
    },
  ]
}

function mk(id: string, name: string, weight: number, plan: number, fact: number | null, unit: string, description: string, source: string) {
  const fmt = (n: number) => n.toLocaleString('ru-RU')
  return {
    id,
    name,
    weight,
    plan,
    fact,
    unit,
    description,
    source,
    log: [
      ...(fact == null ? [] : [{ what: 'Факт' as const, value: fmt(fact), date: '22.11', source: '1С', author: 'Система' }]),
      { what: 'План' as const, value: fmt(plan), date: '01.11', source: 'Вручную', author: 'И. Котова' },
    ],
  }
}

export const MATRICES: Matrix[] = PEOPLE.flatMap((p) =>
  (['2026-10', '2026-11'] as PeriodId[]).map((period) => ({ personId: p.id, period, groups: groups(p.id, period) })),
)

const h = (who: string, what: string, when: string) => ({ who, what, when })
const DESC = {
  points: 'Найти и подключить 5 новых торговых точек в Заречном районе: договор, первая отгрузка, выкладка по стандарту.',
  tasting:
    'Провести дегустацию новой линейки в трёх магазинах сети в Заречном районе: договориться с управляющими, выставить стойку на выходные, собрать отзывы покупателей и фото с точек.',
}

export const TASKS: Task[] = [
  {
    id: 't1', ownerId: 'sidorov', period: '2026-11', title: 'Ввести 5 новых торговых точек в Заречном районе', description: DESC.points,
    plan: 25, fact: null, status: 'on-approval', createdAt: '3 ноября', files: [], history: [h('Сидоров Пётр С.', 'создал задачу, план 25', '03.11, 17:40')],
  },
  {
    id: 't2', ownerId: 'sidorov', period: '2026-11', title: 'Провести дегустацию в 3 магазинах сети', description: DESC.tasting,
    plan: 25, fact: null, status: 'on-approval', createdAt: '4 ноября', files: [], history: [h('Сидоров Пётр С.', 'создал задачу, план 25', '04.11, 09:12')],
  },
  {
    id: 't3', ownerId: 'sidorov', period: '2026-11', title: 'Провести дегустацию в трёх магазинах сети', description: DESC.tasting,
    plan: 25, fact: null, status: 'in-progress', createdAt: '3 ноября', files: [],
    history: [h('Смирнов Андрей В.', 'перевёл в «В работе»', '04.11, 10:12'), h('Сидоров Пётр С.', 'создал задачу, план 25', '03.11, 17:40')],
  },
  {
    id: 't4', ownerId: 'sidorov', period: '2026-11', title: 'Выкладка новинки в 10 точках', description: 'Выложить новинку на полку в 10 точках по планограмме, приложить фото до и после.',
    plan: 25, fact: 25, status: 'done', createdAt: '2 ноября',
    files: [{ name: 'Фото_выкладка_1.jpg', size: '2,4 МБ' }, { name: 'Отчёт.xlsx', size: '48 КБ' }],
    history: [h('Сидоров Пётр С.', 'отправил факт 25 и 2 файла', '20.11, 18:05'), h('Смирнов Андрей В.', 'перевёл в «В работе»', '03.11, 09:30')],
  },
  {
    id: 't5', ownerId: 'orlov', period: '2026-11', title: 'Обновить ценники в 12 точках после переоценки', description: 'Заменить ценники на всю линейку после переоценки 1 ноября, фото каждой полки.',
    plan: 30, fact: null, status: 'on-approval', createdAt: '5 ноября', files: [], history: [h('Орлов Денис А.', 'создал задачу, план 30', '05.11, 11:20')],
  },
  {
    id: 't6', ownerId: 'orlov', period: '2026-11', title: 'Проверить остатки в 8 точках перед акцией', description: 'Сверить остатки акционных SKU и заказать недостающее.',
    plan: 30, fact: 24, status: 'done', createdAt: '6 ноября', files: [{ name: 'Остатки.xlsx', size: '36 КБ' }],
    history: [h('Орлов Денис А.', 'отправил факт 24 и 1 файл', '21.11, 16:40')],
  },
  {
    id: 't7', ownerId: 'belova', period: '2026-11', title: 'Собрать заявки на новогоднюю выкладку', description: 'Собрать заявки от 20 точек на новогодние стойки до 30 ноября.',
    plan: 40, fact: null, status: 'on-approval', createdAt: '5 ноября', files: [], history: [h('Белова Мария Н.', 'создала задачу, план 40', '05.11, 14:02')],
  },
  {
    id: 't8', ownerId: 'belova', period: '2026-11', title: 'Обучить нового мерчендайзера стандарту выкладки', description: 'Провести два выхода в поле с новым сотрудником и сдать чек-лист.',
    plan: 20, fact: null, status: 'on-approval', createdAt: '6 ноября', files: [], history: [h('Белова Мария Н.', 'создала задачу, план 20', '06.11, 10:15')],
  },
  {
    id: 't9', ownerId: 'belova', period: '2026-11', title: 'Собрать фотоотчёт по осенней выкладке', description: 'Фото промо-выкладки из всех точек группы.',
    plan: 40, fact: 40, status: 'done', createdAt: '2 ноября', files: [{ name: 'Фото_промо.zip', size: '12 МБ' }, { name: 'Сводка.pdf', size: '220 КБ' }],
    history: [h('Белова Мария Н.', 'отправила факт 40 и 2 файла', '19.11, 12:30')],
  },
  {
    id: 't10', ownerId: 'mongolov', period: '2026-11', title: 'Переставить стойку у входа в 4 магазинах', description: 'Стойка у входа, фото до и после.',
    plan: 50, fact: null, status: 'in-progress', createdAt: '4 ноября', files: [], history: [h('Белова Мария Н.', 'создала задачу, план 50', '04.11, 09:00')],
  },
  {
    id: 't11', ownerId: 'sidorov', period: '2026-10', title: 'Подключить 3 точки в Северном районе', description: 'Договор и первая отгрузка.',
    plan: 60, fact: 60, status: 'closed-plan', createdAt: '2 октября', files: [], history: [h('Смирнов Андрей В.', 'закрыл по плану', '30.10, 18:00')],
  },
  {
    id: 't12', ownerId: 'sidorov', period: '2026-10', title: 'Дегустация в ТЦ «Галерея»', description: 'Две смены дегустации.',
    plan: 40, fact: 32, status: 'closed-fact', createdAt: '5 октября', files: [], history: [h('Смирнов Андрей В.', 'закрыл по факту 32', '30.10, 18:02')],
  },
]

export const ASSESSMENTS: Assessment[] = [
  { personId: 'sidorov', period: '2026-10', groupId: 'sales', mark: 1, comment: 'Хорошо закрыл новые точки.', date: '31 октября 2026' },
  { personId: 'orlov', period: '2026-10', groupId: 'sales', mark: 0, comment: '', date: '31 октября 2026' },
  { personId: 'belova', period: '2026-11', groupId: 'autumn', mark: 1, comment: 'Отличная работа по осенней акции.', date: '21 ноября 2026' },
]

export const NOTIFICATIONS: Notification[] = [
  { id: 'n1', to: 'smirnov', icon: 'history', text: 'Сидоров Пётр С. отправил задачу «Ввести 5 новых торговых точек в Заречном районе» на согласование', time: '10:42', day: 'Сегодня', read: false, link: '/tasks?task=t1' },
  { id: 'n2', to: 'smirnov', icon: 'check', text: 'Белова Мария Н. выполнила задачу «Собрать фотоотчёт по осенней выкладке»', time: '09:15', day: 'Сегодня', read: false, link: '/tasks?tab=close&task=t9' },
  { id: 'n3', to: 'smirnov', icon: 'info', text: 'Загружен факт по показателю «Выручка по торговым точкам»', time: '08:30', day: 'Сегодня', read: false, link: '/matrix?kpi=revenue' },
  { id: 'n4', to: 'smirnov', icon: 'history', text: 'Через 2 дня закрытие ноября — подведите итоги', time: '08:00', day: 'Сегодня', read: true },
  { id: 'n5', to: 'smirnov', icon: 'history', text: 'Орлов Денис А. отправил задачу «Обновить ценники в 12 точках после переоценки» на согласование', time: '17:20', day: 'Вчера', read: true, link: '/tasks?task=t5' },
  { id: 'n6', to: 'smirnov', icon: 'star', text: 'Поставлена оценка за октябрь', time: '12:05', day: 'Вчера', read: true, link: '/matrix' },
  { id: 'n7', to: 'sidorov', icon: 'check', text: 'Смирнов Андрей В. согласовал задачу «Провести дегустацию в трёх магазинах сети»', time: '10:12', day: 'Сегодня', read: false, link: '/matrix?task=t3' },
  { id: 'n8', to: 'sidorov', icon: 'info', text: 'Загружен факт по показателю «Выручка по торговым точкам»', time: '08:30', day: 'Сегодня', read: false, link: '/matrix?kpi=revenue' },
  { id: 'n9', to: 'sidorov', icon: 'star', text: 'Поставлена оценка за октябрь: +1', time: '12:05', day: 'Вчера', read: true, link: '/matrix?period=2026-10' },
]

/** Текущая дата прототипа: 21 ноября 2026. Октябрь закрыт, ноябрь открыт. */
export const TODAY = { label: '21 ноября 2026', stamp: '21.11', open: '2026-11' as PeriodId, closed: '2026-10' as PeriodId }
export const PERIODS: { id: PeriodId; label: string; short: string; closed: boolean }[] = [
  { id: '2026-10', label: 'Октябрь 2026', short: 'октябрь', closed: true },
  { id: '2026-11', label: 'Ноябрь 2026', short: 'ноябрь', closed: false },
]
