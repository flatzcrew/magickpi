/*
 * Роутер без зависимостей (directive_wire, Фаза 1): history.pushState + событие popstate.
 * Окна и панели поверх экрана — параметры адреса (?task=t1), поэтому «назад» их закрывает.
 */
import { useSyncExternalStore } from 'react'

const subscribe = (l: () => void) => {
  window.addEventListener('popstate', l)
  return () => window.removeEventListener('popstate', l)
}
const snapshot = () => window.location.pathname + window.location.search

export function useRoute() {
  const href = useSyncExternalStore(subscribe, snapshot)
  const url = new URL(href, window.location.origin)
  const path = url.pathname.replace(/\/+$/, '') || '/'
  return { path, query: url.searchParams, href }
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  if (to === snapshot()) return
  const samePage = new URL(to, window.location.origin).pathname === window.location.pathname
  if (opts.replace) window.history.replaceState({}, '', to)
  else window.history.pushState({}, '', to)
  window.dispatchEvent(new PopStateEvent('popstate'))
  if (!samePage) window.scrollTo({ top: 0 })
}

/** Поменять параметры адреса на текущем экране: null — убрать параметр. */
export function setQuery(patch: Record<string, string | null>, opts: { replace?: boolean } = {}) {
  const url = new URL(window.location.href)
  Object.entries(patch).forEach(([k, v]) => (v == null ? url.searchParams.delete(k) : url.searchParams.set(k, v)))
  navigate(url.pathname + (url.search ? url.search : ''), opts)
}

/** Закрыть окно/панель: убрать её параметры (и всё, что открыто поверх). */
export const closeOverlay = (...keys: string[]) => setQuery(Object.fromEntries(keys.map((k) => [k, null])))
