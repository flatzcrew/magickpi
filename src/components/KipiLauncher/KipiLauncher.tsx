import { useEffect, useState } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { KipiAvatar } from '../KipiAvatar'
import styles from './KipiLauncher.module.css'

/**
 * KipiLauncher — плавающая кнопка вызова Кипи. Figma: kpi-bro · web, ext `KipiLauncher` `165:897` (State 4 ячейки), сверено 2026-11-26.
 * Круг 56 + KipiAvatar 36 того же State. На экране — absolute в правом нижнем углу (позиция у родителя).
 */
export type KipiLauncherState = 'idle' | 'thinking' | 'error' | 'success'

const LABEL: Record<KipiLauncherState, string> = {
  idle: 'Открыть Кипи',
  thinking: 'Кипи думает',
  error: 'Кипи: ошибка',
  success: 'Кипи: готово',
}

export interface KipiLauncherProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> {
  /** State: idle · thinking · error · success — передаётся во вложенный KipiAvatar. */
  state?: KipiLauncherState
  /** Привлекать внимание, пока виджет закрыт. */
  attention?: boolean
  /** HTML-атрибут type. */
  htmlType?: 'button' | 'submit' | 'reset'
}

export function KipiLauncher({ state = 'idle', attention = false, htmlType = 'button', className, onClick, ...rest }: KipiLauncherProps) {
  const [jumps, setJumps] = useState(0)
  const active = attention && state === 'idle' && !rest['aria-expanded']
  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(() => setJumps(n => n + 1), 10000 + Math.random() * 5000)
    return () => clearTimeout(timer)
  }, [active, jumps])
  return (
    <button
      {...rest}
      type={htmlType}
      aria-label={rest['aria-label'] ?? LABEL[state]}
      data-state={state}
      data-attention={active || undefined}
      onMouseEnter={e => {
        rest.onMouseEnter?.(e)
        if (active) setJumps(n => n + 1)
      }}
      className={[styles.root, className].filter(Boolean).join(' ')}
      onClick={(e) => {
        if (!attention) setJumps(n => n + 1)
        onClick?.(e)
      }}
    >
      <KipiAvatar state={state} size={36} bounceKey={jumps} />
    </button>
  )
}
