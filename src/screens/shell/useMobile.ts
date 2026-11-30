/*
 * Мобильная раскладка (партия 1 мобильной версии, mobile/product/DECISIONS.md): ширина меньше 768 —
 * тот же прототип, те же данные и адреса, но экраны собираются по доске решений мобильной версии.
 */
import { useSyncExternalStore } from 'react'

const QUERY = '(max-width: 767px)'

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}
const snapshot = () => window.matchMedia(QUERY).matches

export const useMobile = () => useSyncExternalStore(subscribe, snapshot, () => false)
