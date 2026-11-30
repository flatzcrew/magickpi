/*
 * Шторка снизу — композиция по выжимке ДС (мобильного Modal в ките нет): Modal-overlay + корпус
 * (ширина 100%, Radius/big-component/md только сверху, Surface/s0, отступы Space/3xl) + Modal-dragger + Modal-header compact
 * + кнопки парой одной ширины. Закрытие: подложка, Esc, смахивание ручки вниз.
 * Решения доски: n3-d1, n5-d1, n6-d1, r2-n10-a (шторка с ручкой, закрывается смахиванием).
 */
import { useRef } from 'react'
import type { ReactNode, PointerEvent } from 'react'
import { ModalDragger, ModalHeader, ModalOverlay } from '../../components'
import { useEscape } from '../shell/OverlayPanel'
import s from './sheet.module.css'

export function Sheet({ heading, description, onClose, actions, children }: { heading: ReactNode; description?: ReactNode; onClose: () => void; actions?: ReactNode; children?: ReactNode }) {
  useEscape(onClose)
  const start = useRef<number | null>(null)
  const down = (e: PointerEvent) => {
    start.current = e.clientY
  }
  const up = (e: PointerEvent) => {
    if (start.current != null && e.clientY - start.current > 40) onClose()
    start.current = null
  }
  return (
    <div className={s.layer}>
      <ModalOverlay onClick={onClose} />
      <section className={s.sheet} role="dialog" aria-modal="true" aria-label={typeof heading === 'string' ? heading : undefined}>
        <div className={s.grip} onPointerDown={down} onPointerUp={up} aria-label="Смахните вниз, чтобы закрыть">
          <ModalDragger />
        </div>
        <ModalHeader spacing="compact" headingSize="md" align="center" heading={heading} description={description} className={s.header} />
        {children && <div className={s.body}>{children}</div>}
        {actions && <div className={s.actions}>{actions}</div>}
      </section>
    </div>
  )
}
