/* Тосты действий: успех, ошибка 1С с «Повторить». Toast базы, стопка внизу по центру (Toast сам не позиционируется). */
import { Toast } from '../../components'
import { dismissToast, useStore } from '../../data/store'
import s from './AppShell.module.css'

export function Toasts() {
  const toasts = useStore((st) => st.toasts)
  if (!toasts.length) return null
  return (
    <div className={s.toasts} role="status" aria-live="polite">
      {toasts.map((t) => (
        <Toast
          key={t.id}
          state={t.state}
          title={t.title}
          description={t.description}
          primaryAction={t.retry ? { label: 'Повторить', onClick: () => (dismissToast(t.id), t.retry?.()) } : undefined}
          onClose={() => dismissToast(t.id)}
        />
      ))}
    </div>
  )
}
