/*
 * Онбординг Кипи при первом входе (F-67, flows/first-login.mmd). Гипотеза: кадра в Figma нет — собрано 2026-11-29.
 * Экран затемнён (Overlay/med-em), нужный блок интерфейса подсвечен «окном» вне затемнения, рядом Кипи с облаком-текстом.
 * Шаги под роль: руководителю — Кипи, сводка решений, меню, сотрудники, задачи, своя матрица; сотруднику — матрица,
 * показатели, SMART-задачи, чат. Каждый шаг сам открывает нужный экран. «Пропустить» и Esc — завершить сразу.
 * Запускается учётками novichok.ruk / novichok.sotr (каждый вход — первый) и с индекса. Тексты — content/strings.md, onboarding.*.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Button, KipiAvatar, PageIndicator } from '../../components'
import { finishOnboarding, setTourStep, useStore } from '../../data/store'
import type { Role } from '../../data/types'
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

const steps = (role: Role, firstName: string): Step[] =>
  role === 'manager'
    ? [
        { route: '/kipi', title: `Привет, ${firstName}! Я Кипи`, text: 'Я помогу разобраться в портале KPI: покажу, где команда, задачи и ваша матрица. Это займёт минуту.' },
        { route: '/kipi', target: 'kipi-chat', title: 'Спросите меня', text: 'Кто в красной зоне, какие задачи ждут согласования, как считается результат — отвечу по данным из 1С и дам ссылку.' },
        { route: '/kipi', target: 'kipi-side', title: 'Ждёт вашего решения', text: 'Сводка на сегодня: задачи на согласовании, задачи к закрытию и сотрудники в красной зоне. Нажмите на плашку — откроется нужный список.' },
        { route: '/kipi', target: 'menu', title: 'Меню', text: 'Отсюда — в свою матрицу, к сотрудникам и задачам. Наведите на меню, чтобы раскрыть его, или закрепите кнопкой у логотипа.' },
        { route: '/team', target: 'team-list', title: 'Сотрудники', text: 'Вся команда с результатом месяца. Выберите сотрудника — откроется его матрица: там согласуют задачи и ставят оценку.' },
        { route: '/tasks', target: 'tasks', title: 'Задачи', text: 'Две очереди: на согласовании и ждут закрытия. Отметьте несколько задач одного сотрудника — и смените статус разом.' },
        { route: '/matrix', target: 'matrix-result', title: 'Ваша матрица', text: 'Ваш результат за месяц. Ниже — показатели: нажмите на строку KPI, чтобы увидеть расчёт и внести показатели.' },
        { route: '/kipi', title: 'Готово!', text: 'Если что-то забудете — спросите меня в чате. Я всегда здесь.' },
      ]
    : [
        { route: '/matrix', title: `Привет, ${firstName}! Я Кипи`, text: 'Покажу, где ваш результат, показатели и задачи. Это займёт минуту.' },
        { route: '/matrix', target: 'matrix-result', title: 'Результат месяца', text: 'Итог по всем KPI с учётом весов. Ниже 80% — красная зона, от 100% — план выполнен.' },
        { route: '/matrix', target: 'matrix-kpi', title: 'Месячный KPI', text: 'Нажмите на показатель — увидите план, факт и шкалу расчёта. Если факт не пришёл из 1С, внесите его сами и приложите файл.' },
        { route: '/matrix', target: 'matrix-smart', title: 'SMART-задачи', text: 'Ставьте себе задачи на месяц — руководитель их согласует. Сделали — закройте задачу и укажите факт.' },
        { route: '/kipi', target: 'kipi-chat', title: 'Спросите меня', text: 'Как считается результат, какие задачи закрыть — отвечу по вашим данным.' },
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
  return { top: vh - card.h - EDGE, left: vw - card.w - EDGE }
}

export function Onboarding() {
  const active = useStore((st) => !!st.session?.onboarding)
  return active ? <Tour /> : null
}

function Tour() {
  const { person, role } = useSession()
  const { path } = useRoute()
  const list = steps(role, person.name.split(' ')[0])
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
