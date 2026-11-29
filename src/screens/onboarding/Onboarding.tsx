/*
 * Онбординг Кипи при первом входе (F-67, flows/first-login.mmd). Гипотеза: кадра в Figma нет — собрано 2026-11-29.
 * Экран затемнён (Overlay/med-em), нужный блок интерфейса подсвечен «окном» вне затемнения, рядом Кипи с облаком-текстом.
 * Пример для руководителя (согласовано 2026-11-30): Кипи, сводка решений, меню, затем подсказки по разделам —
 * сотрудники и карточка сотрудника, очереди задач и действия в них, создание задачи, матрица сотрудника, своя матрица.
 * Каждый шаг сам открывает нужный экран. «Пропустить» и Esc — завершить сразу.
 * Запускается учёткой novichok (руководитель, каждый вход — первый) и с индекса. Тексты — content/strings.md, onboarding.*.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Button, KipiAvatar, PageIndicator } from '../../components'
import { finishOnboarding, setTourStep, useStore } from '../../data/store'
import { navigate, useRoute } from '../../router'
import { useSession } from '../shell/session'
import s from './onboarding.module.css'

interface Step {
  route: string
  /** data-tour подсвечиваемого блока; нет — Кипи по центру. */
  target?: string
  title: string
  text: string
}

/** Шаги онбординга руководителя: знакомство, Кипи, меню и подсказки по каждому разделу на живых экранах. */
const steps = (firstName: string): Step[] => [
  { route: '/kipi', title: `Привет, ${firstName}! Я Кипи`, text: 'Я помогу разобраться в портале KPI: пройдём по разделам — команда, задачи, матрицы. Это займёт пару минут.' },
  { route: '/kipi', target: 'kipi-chat', title: 'Спросите меня', text: 'Кто в красной зоне, какие задачи ждут согласования, как считается результат — отвечу по данным из 1С и дам ссылку.' },
  { route: '/kipi', target: 'kipi-side', title: 'Ждёт вашего решения', text: 'Сводка на сегодня: задачи на согласовании, к закрытию и сотрудники в красной зоне. Нажмите на плашку — откроется нужный список.' },
  { route: '/kipi', target: 'menu', title: 'Меню', text: 'Отсюда — в свою матрицу, к сотрудникам и задачам. Наведите на меню, чтобы раскрыть его, или закрепите кнопкой у логотипа.' },
  { route: '/team', target: 'team-list', title: 'Сотрудники', text: 'Вся команда с результатом месяца и статусом. Красные — ниже 80%. Найдите человека поиском или выберите в списке.' },
  { route: '/team?emp=sidorov', target: 'team-employee', title: 'Карточка сотрудника', text: 'Прогресс месяца, KPI и SMART-задачи. Согласуйте задачи прямо отсюда, а стрелка в шапке откроет полную матрицу.' },
  { route: '/tasks', target: 'tasks-queues', title: 'Две очереди задач', text: '«На согласовании» — новые задачи сотрудников. «Ждут закрытия» — выполненные, по ним нужно решение: по плану или по факту.' },
  { route: '/tasks', target: 'tasks-group', title: 'Задачи по сотрудникам', text: 'Согласуйте или отклоните задачу кнопкой в строке. Отметьте несколько задач одного сотрудника — внизу появится плашка, смените статус разом.' },
  { route: '/tasks', target: 'tasks-create', title: 'Новая задача', text: 'Поставьте задачу одному или сразу нескольким сотрудникам. Ваша задача сразу в работе — согласование не нужно.' },
  { route: '/team/sidorov', target: 'matrix-kpi', title: 'Матрица сотрудника', text: 'Показатели месяца с весом, планом и фактом. Нажмите на строку — увидите расчёт и сможете внести показатели. Оценку ставят по каждой группе KPI.' },
  { route: '/team/sidorov', target: 'matrix-smart', title: 'SMART-задачи сотрудника', text: 'Согласуйте, отклоните или закройте задачи. Видно, сколько плана группы уже распределено по задачам.' },
  { route: '/matrix', target: 'matrix-result', title: 'Ваша матрица', text: 'Ваш собственный результат за месяц и показатели — так же, как у сотрудников.' },
  { route: '/kipi', title: 'Готово!', text: 'Если что-то забудете — спросите меня в чате. Я всегда здесь.' },
]

interface Box {
  top: number
  left: number
  width: number
  height: number
}

const PAD = 8 // зазор подсветки вокруг блока (Space/md)
const GAP = 16 // от подсветки до облака (Space/3xl)
const EDGE = 24 // от края экрана (Space/7xl)

/** Найти блок, прокрутить к нему и вернуть его рамку с зазором. */
function measure(target: string): Box | null {
  const el = document.querySelector<HTMLElement>(`[data-tour="${target}"]`)
  if (!el) return null
  const r = el.getBoundingClientRect()
  const top = Math.max(r.top - PAD, EDGE / 2)
  const bottom = Math.min(r.bottom + PAD, window.innerHeight - EDGE / 2)
  return { top, left: r.left - PAD, width: r.width + PAD * 2, height: Math.max(bottom - top, 0) }
}

/** Облако рядом с подсветкой: справа → слева → снизу → сверху; не помещается — в правый нижний угол поверх. */
function place(hole: Box | null, card: { w: number; h: number }): CSSProperties {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const clampTop = (t: number) => Math.min(Math.max(t, EDGE), vh - card.h - EDGE)
  const clampLeft = (l: number) => Math.min(Math.max(l, EDGE), vw - card.w - EDGE)
  if (!hole) return { top: (vh - card.h) / 2, left: (vw - card.w) / 2 }
  const right = hole.left + hole.width + GAP
  if (right + card.w <= vw - EDGE) return { top: clampTop(hole.top), left: right }
  const left = hole.left - GAP - card.w
  if (left >= EDGE) return { top: clampTop(hole.top), left }
  const below = hole.top + hole.height + GAP
  if (below + card.h <= vh - EDGE) return { top: below, left: clampLeft(hole.left) }
  const above = hole.top - GAP - card.h
  if (above >= EDGE) return { top: above, left: clampLeft(hole.left) }
  // Почти помещается сбоку — ставим на сторону, где места больше, с небольшим заходом на край подсветки
  const spaceRight = vw - (hole.left + hole.width) - GAP - EDGE
  const spaceLeft = hole.left - GAP - EDGE
  if (Math.max(spaceRight, spaceLeft) >= card.w * 0.8)
    return spaceRight >= spaceLeft ? { top: clampTop(hole.top), left: vw - card.w - EDGE } : { top: clampTop(hole.top), left: EDGE }
  return { top: vh - card.h - EDGE, left: vw - card.w - EDGE }
}

export function Onboarding() {
  const active = useStore((st) => !!st.session?.onboarding)
  return active ? <Tour /> : null
}

function Tour() {
  const { person } = useSession()
  // Шаг может открывать экран с параметрами (?emp=…) — сравниваем путь вместе с ними
  const { href: path } = useRoute()
  const list = steps(person.name.split(' ')[0])
  const stored = useStore((st) => st.session?.tourStep ?? 0)
  const i = Math.min(stored, list.length - 1)
  const setI = (next: number | ((x: number) => number)) => setTourStep(typeof next === 'function' ? next(i) : next)
  const step = list[i]
  const [hole, setHole] = useState<Box | null>(null)
  const [pos, setPos] = useState<CSSProperties>({ visibility: 'hidden' })
  const card = useRef<HTMLDivElement>(null)
  const last = i === list.length - 1

  const finish = useCallback(() => {
    finishOnboarding()
    if (path !== '/kipi') navigate('/kipi')
  }, [path])

  // Шаг открывает свой экран
  useEffect(() => {
    if (path !== step.route) navigate(step.route)
  }, [step.route, path])

  // Прокрутка страницы под затемнением выключена; к блоку прокручиваем сами
  useEffect(() => {
    const root = document.documentElement
    const prev = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = prev
    }
  }, [])

  // Найти блок (экран может ещё рисоваться), прокрутить к нему, измерить; пересчёт при смене размера окна
  useLayoutEffect(() => {
    let frame = 0
    let tries = 0
    setPos((p) => ({ ...p, visibility: 'hidden' }))
    const update = () => {
      const h = step.target ? measure(step.target) : null
      setHole(h)
      const c = card.current
      if (c) setPos(place(h, { w: c.offsetWidth, h: c.offsetHeight }))
    }
    const seek = () => {
      if (step.target && path === step.route) {
        const el = document.querySelector<HTMLElement>(`[data-tour="${step.target}"]`)
        if (el) {
          const r = el.getBoundingClientRect()
          if (r.top < EDGE || r.bottom > window.innerHeight - EDGE) window.scrollTo({ top: window.scrollY + r.top - EDGE * 2 })
          update()
          return
        }
      }
      if (!step.target && path === step.route) {
        window.scrollTo({ top: 0 })
        update()
        return
      }
      if (tries++ < 120) frame = requestAnimationFrame(seek)
    }
    seek()
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', update)
    }
  }, [step.target, step.route, path])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish()
      if (e.key === 'ArrowRight') setI((x) => Math.min(x + 1, list.length - 1))
      if (e.key === 'ArrowLeft') setI((x) => Math.max(x - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finish, list.length, i])

  return (
    <div className={s.layer} role="dialog" aria-modal="true" aria-label="Знакомство с порталом">
      {hole ? (
        <div className={s.hole} style={{ top: hole.top, left: hole.left, width: hole.width, height: hole.height }} />
      ) : (
        <div className={s.dim} />
      )}
      <div ref={card} className={s.card} style={pos}>
        <KipiAvatar size={96} state="welcome" bounceKey={i} className={s.kipi} />
        <div className={s.bubble} aria-live="polite">
          <h2 className={`${s.title} ui-title-1-semibold`}>{step.title}</h2>
          <p className={`${s.text} ui-body-1-normal`}>{step.text}</p>
          <div className={s.footer}>
            <PageIndicator count={list.length} active={i} />
            <div className={s.buttons}>
              {!last && (
                <Button type="tertiary" size="sm" onClick={finish}>
                  Пропустить
                </Button>
              )}
              {i > 0 && !last && (
                <Button type="secondary" size="sm" onClick={() => setI(i - 1)}>
                  Назад
                </Button>
              )}
              <Button type="primary-gradient" size="sm" onClick={() => (last ? finish() : setI(i + 1))} autoFocus>
                {last ? 'Начать работу' : i === 0 ? 'Поехали' : 'Дальше'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
