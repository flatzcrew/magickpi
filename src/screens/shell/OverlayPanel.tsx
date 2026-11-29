/*
 * Панель справа поверх экрана (локальный TaskCreatePanel kpi-bro · web: 272:17874, 276:19771, 290:14897).
 * Статичная обёртка: разметка и стили — те же, что у ScreenPanel песочниц (src/sandboxes/screens), без Esc и состояния.
 * Секции и пары значений берутся оттуда же (PanelSection, PanelValues…), чтобы не держать вторую копию.
 */
import type { CSSProperties, ReactNode } from 'react'
import { IconButton, ModalOverlay } from '../../components'
import s from '../../sandboxes/screens/ScreenPanel.module.css'

export { PanelList, PanelPerson, PanelRow, PanelSection, PanelStack, PanelText, PanelValues } from '../../sandboxes/screens/ScreenPanel'

export interface OverlayPanelProps {
  title: ReactNode
  /** Ширина панели: 640 (карточка показателя) = Space/26xl × 4; по умолчанию 480 из ScreenPanel. */
  width?: string
  footer?: ReactNode
  children: ReactNode
}

export function OverlayPanel({ title, width, footer, children }: OverlayPanelProps) {
  return (
    <div className={s.layer}>
      <ModalOverlay />
      <aside className={s.panel} style={width ? ({ '--screen-panel-width': width } as CSSProperties) : undefined} aria-label={typeof title === 'string' ? title : undefined}>
        <div className={`${s.section} ${s.header}`}>
          <h2 className={`${s.title} ui-heading-2-medium`}>{title}</h2>
          <IconButton type="tertiary" size="sm" icon="cross" aria-label="Закрыть" />
        </div>
        <div className={s.body}>{children}</div>
        {footer && <div className={`${s.section} ${s.footer}`}>{footer}</div>}
      </aside>
    </div>
  )
}

export const PANEL_WIDE = 'calc(var(--space-26xl) * 4)'
