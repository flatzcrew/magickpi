import { fmtPct, fmtValue, markLabel, matrixResult, smartFact, smartRemaining } from '../../data/calc'
import { assessmentGroup, getState, statusText } from '../../data/store'
import type { PeriodId } from '../../data/types'

const topics: Record<string, RegExp> = {
  revenue: /выруч|оборот/,
  clients: /клиент/,
  shelf: /полк|полоч/,
  merch: /мерч/,
  'promo-sku': /sku|акционн/,
  'promo-display': /промо|выклад/,
  tasting: /дегуст/,
}

/** Общие вопросы имеют приоритет над контекстом открытой матрицы. */
export function kipiAnswer(question: string, context: string | undefined, period: PeriodId): string {
  const { session, people, tasks, notifications, matrices } = getState()
  if (!session) return 'Войдите в систему, чтобы задать вопрос.'
  const { personId, role } = session
  const manager = role === 'manager'
  const normalize = (s: string) => s.toLowerCase().replaceAll('ё', 'е')
  const q = normalize(question)
  const words = q.split(/[^а-яa-z]+/).filter(Boolean)
  const personal = /(^| )(мой|моя|мою|мои|моей|моим|мне|меня|моих|моего)( |$)/.test(words.join(' '))
  const team = /команд|подчин|сотрудник|красн|у кого|кто из/.test(q)
  const direct = people.filter(p => p.managerId === personId)
  const firstNames = people.filter(p => words.includes(normalize(p.name).split(' ')[1]))
  const named = firstNames.length ? firstNames : people.filter(p => {
    const surname = normalize(p.name).split(' ')[0]
    // «У Сидорова» относится к Петру, «Сидорова» без предлога — к Ольге.
    return words.includes(surname) && !(surname.endsWith('а') && q.includes('у ' + surname) &&
      people.some(other => normalize(other.name).split(' ')[0] === surname.slice(0, -1)))
  })
  if (!named.length) {
    for (const p of people) {
      const surname = normalize(p.name).split(' ')[0]
      if (words.some(w => w === surname + 'а' || w === surname + 'у' || (surname.endsWith('а') && w === surname.slice(0, -1) + 'ой'))) named.push(p)
    }
  }
  const denied = 'Вам доступны только свои показатели, задачи и уведомления.'
  if (!manager && (team || named.some(p => p.id !== personId))) return denied

  if (named.length > 1) return 'Уточните, о ком из сотрудников спросить. Укажите одно имя или фамилию.'
  if (/уведом|непрочит/.test(q)) {
    if (named.some(p => p.id !== personId)) return 'Я могу показать только ваши уведомления.'
    const unread = notifications.filter(n => n.to === personId && !n.read)
    return unread.length ? 'Ваши непрочитанные уведомления — ' + unread.length + '.\n' +
      unread.map(n => '• ' + n.text).join('\n') : 'У вас нет непрочитанных уведомлений.'
  }
  if (/как (создать|поставить|добавить).*задач/.test(q)) {
    return 'Откройте ' + (manager ? 'матрицу исполнителя' : 'свою матрицу') +
      ' за открытый месяц. В блоке SMART-задач нажмите «Создать задачу». ' +
      (manager ? 'Задача руководителя сразу попадёт в работу.' : 'Задача отправится руководителю на согласование.')
  }
  if (/(^| )тем[уаы]( |$)|темн.*режим/.test(q)) return 'Внизу боковой панели в блоке «Тема» выберите системную, светлую или тёмную тему.'
  if (/период|месяц/.test(q) && /менять|менить|выбрать|переключ/.test(q)) {
    return 'Нажмите на месяц рядом с именем в шапке матрицы и выберите нужный период.'
  }
  const approval = /согласов/.test(q)
  const closing = /закры/.test(q)
  const queue = approval || (closing && !/закрыт(ый|ого|ом) (месяц|период)/.test(q)) || /решени|очеред/.test(q)
  const specific = named[0]?.id ?? (personal ? personId : undefined)
  if (manager && !specific && (queue || ((team || !context) && /задач|смарт|smart/.test(q)))) {
    const rows = direct.flatMap(p => tasks
      .filter(t => t.period === period && t.ownerId === p.id)
      .map(t => ({ name: p.name, status: t.status, title: t.title })))
    const blocks = []
    for (const [status, label] of [['on-approval', 'На согласовании'], ['done', 'Ждут закрытия']]) {
      if (approval !== closing && approval !== (status === 'on-approval')) continue
      const list = rows.filter(t => t.status === status)
      blocks.push([label + ' — ' + list.length, ...list.map(t => '• ' + t.name + ' · ' + t.title)].join('\n'))
    }
    return blocks.join('\n')
  }
  if (manager && !specific && (team || /найди|найти/.test(q))) {
    const red = /красн|ниже 80/.test(q)
    const lines = direct.flatMap(p => {
      const m = matrices.find(x => x.personId === p.id && x.period === period)
      const r = m && matrixResult(m.groups, tasks, p.id, period)
      if (red && (!r || r.result >= 80)) return []
      return [p.name + ' — ' + (r ? fmtPct(r.result) : 'нет данных')]
    })
    return (red ? 'В красной зоне — ' : 'В команде — ') + lines.length + '.\n' + lines.join('\n')
  }
  const id = specific ?? context ?? personId
  if (!manager && id !== personId) return denied
  const person = people.find(p => p.id === id)
  if (!person) return 'Не нашёл сотрудника.'
  const prompt = named.length && (words.length === 1 || /найди|найти/.test(q)) ? 'Какой итог?' : question
  const reply = matrixAnswer(prompt, id, period)
  return id === context ? reply : person.name + '\n' + reply
}

function matrixAnswer(question: string, owner: string, period: PeriodId): string {
  const { matrices, tasks, assessments } = getState()
  const matrix = matrices.find(m => m.personId === owner && m.period === period)
  if (!matrix) return 'Матрица за этот месяц ещё не загружена из 1С.'
  const q = question.toLowerCase().replaceAll('ё', 'е')
  const { result, views } = matrixResult(matrix.groups, tasks, owner, period)
  const items = views.flatMap(v => v.items)
  const metric = items.find(v => !v.item.smart && (topics[v.item.id]?.test(q) || q.includes(v.item.name.toLowerCase())))
  if (metric) {
    const { item, fact, completion, score } = metric
    const plan = 'План — ' + fmtValue(item, item.plan) + '. '
    if (fact == null) return plan + 'Факт пока не загружен из ' + item.source + '.'
    return item.name + '. ' + plan + 'Факт — ' + fmtValue(item, fact) +
      '. Выполнение — ' + fmtPct(completion) + ', по шкале — ' + fmtPct(score) + '. Вес в группе — ' + fmtPct(item.weight) + '.'
  }
  if (/задач|smart|смарт|согласов|закры|балл/.test(q)) {
    const list = tasks.filter(t => t.ownerId === owner && t.period === period)
    if (!list.length) return 'В этом месяце SMART-задач нет.'
    const rows = /согласов/.test(q) ? list.filter(t => t.status === 'on-approval') : list
    if (!rows.length) return 'На согласовании задач нет.'
    return 'Зачтено баллов — ' + smartFact(tasks, owner, period) + '. Остаток плана — ' +
      smartRemaining(tasks, owner, period) + '.\n' + rows.map(t => '• ' + t.title + ' — ' + statusText(t.status)).join('\n')
  }
  if (/оценк|оценил/.test(q)) {
    return views.map(({ group }) => {
      const a = assessments.find(a => a.period === period && a.personId === owner && assessmentGroup(a) === group.id)
      return group.name + ' — ' + (a ? markLabel(a.mark) + (a.comment ? ' · ' + a.comment : '') : 'оценки пока нет')
    }).join('\n')
  }
  if (/ниже|отста|улучш|просед|провал|не выполн|подтян|слаб/.test(q)) {
    const low = items.filter(v => v.completion != null && v.completion < 100)
    const missing = items.filter(v => v.completion == null)
    return (low.length ? low.map(v => v.item.name + ' — ' + fmtPct(v.completion)).join('\n') : 'Среди загруженных показателей нет отстающих.') +
      (missing.length ? '\nНет данных по ' + missing.map(v => v.item.name).join(', ') + '.' : '')
  }
  if (/шкал|интерпретац|порог/.test(q)) return 'При выполнении меньше 80 % результат равен нулю. От 80 до 105 % включительно он равен выполнению, выше 105 % — 117,5 %.'
  if (/результат|итог|матриц|счита|процент|почему|вес|продаж|kpi|кпи|выполн|сколько/.test(q)) {
    return 'Итог — ' + fmtPct(result) + '. Складываю вклад групп с учётом их веса.\n' +
      views.map(v => v.group.name + ' — ' + fmtPct(v.score) + ' × ' + fmtPct(v.group.weight) + ' = ' + fmtPct(v.weighted)).join('\n')
  }
  return 'Спросите про результат, задачи, уведомления или работу портала. Например, «Как создать задачу?»'
}
