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

/** Выбор владельца выполняется в виджете. Вопрос не меняет человека или месяц. */
export function matrixAnswer(question: string, owner: string, period: PeriodId): string {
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
  return 'Могу разобрать результат, оценку или задачи. Для плана и факта укажите показатель, например «Какая выручка?»'
}
