/*
 * Панель справа поверх экрана (локальный TaskCreatePanel kpi-bro · web: 272:17874, 276:19771, 290:14897).
 * Разметка и стили — те же, что у ScreenPanel песочниц (src/sandboxes/screens), секции берутся оттуда же.
 * Закрытие: крестик, клик по подложке, Esc.
 */
import { useEffect } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { IconButton, ModalOverlay } from '../../components'
import s from '../../sandboxes/screens/ScreenPanel.module.css'
import m from './overlayMobile.module.css'
import { useMobile } from './useMobile'
import { Icon } from '../../components'

export { PanelList, PanelPerson, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../../sandboxes/screens/ScreenPanel'

export interface OverlayPanelProps {
  title: ReactNode
  /** Ширина панели: 640 (карточка показателя) = Space/26xl × 4; по умолчанию 480 из ScreenPanel. */
  width?: string
  footer?: ReactNode
  onClose: () => void
  children: ReactNode
}

export function useEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
}

export function OverlayPanel({ title, width, footer, onClose, children }: OverlayPanelProps) {
  const mobile = useMobile()
  useEscape(onClose)
  // На телефоне панель — отдельный экран с «‹ Назад» (мобильная доска n8-d1: карточка показателя — отдельный экран)
  if (mobile)
    return (
      <div className={m.page} role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
        <header className={m.top}>
          <button type="button" className={m.back} onClick={onClose}>
            <Icon name="arrow-left" size={20} />
            <span className="ui-body-1-medium">Назад</span>
          </button>
        </header>
        <h2 className={`${m.title} ui-heading-1-medium`}>{title}</h2>
        <div className={`${s.body} ${m.body}`}>{children}</div>
        {footer && <div className={m.footer}>{footer}</div>}
      </div>
    )
  return (
    <div className={s.layer}>
      <ModalOverlay onClick={onClose} />
      <aside
        className={s.panel}
        role="dialog"
        aria-modal="true"
        style={width ? ({ '--screen-panel-width': width } as CSSProperties) : undefined}
        aria-label={typeof title === 'string' ? title : undefined}
      >
        <div className={`${s.section} ${s.header}`}>
          <h2 className={`${s.title} ui-heading-2-medium`}>{title}</h2>
          <IconButton type="tertiary" size="sm" icon="cross" aria-label="Закрыть" onClick={onClose} />
        </div>
        <div className={s.body}>{children}</div>
        {footer && <div className={`${s.section} ${s.footer}`}>{footer}</div>}
      </aside>
    </div>
  )
}

export const PANEL_WIDE = 'calc(var(--space-26xl) * 4)'
