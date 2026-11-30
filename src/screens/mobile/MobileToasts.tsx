/*
 * Тосты на телефоне. «Готово» — тостом над навигацией; сбой 1С и частичный успех — шторкой N10
 * «Изменено N из M»: какие задачи не изменились и «Закрыть · Повторить» (решения r2-n10-a, r2-n10-b).
 */
import { Button, Toast } from '../../components'
import { dismissToast, useStore } from '../../data/store'
import { Sheet } from './Sheet'
import s from './sheet.module.css'
import m from './mobile.module.css'

export function MobileToasts() {
  const toasts = useStore((st) => st.toasts)
  const failure = toasts.find((t) => t.state === 'danger' && t.retry)
  const rest = toasts.filter((t) => t !== failure)
  return (
    <>
      {rest.length > 0 && (
        <div className={m.toasts} role="status" aria-live="polite">
          {rest.map((t) => (
            <Toast key={t.id} state={t.state} title={t.title} description={t.description} onClose={() => dismissToast(t.id)} />
          ))}
        </div>
      )}
      {failure && (
        <Sheet
          heading={failure.title}
          description={failure.description}
          onClose={() => dismissToast(failure.id)}
          actions={
            <>
              <Button type="secondary" size="lg" onClick={() => dismissToast(failure.id)}>
                Закрыть
              </Button>
              <Button type="primary-gradient" size="lg" onClick={() => (dismissToast(failure.id), failure.retry?.())}>
                Повторить
              </Button>
            </>
          }
        >
          {failure.items?.map((title) => (
            <div key={title} className={s.plate}>
              <span className="ui-caption-2-normal" style={{ color: 'var(--text-low-em)' }}>
                Не изменилась
              </span>
              <span className="ui-body-2-semibold">{title}</span>
            </div>
          ))}
        </Sheet>
      )}
    </>
  )
}
