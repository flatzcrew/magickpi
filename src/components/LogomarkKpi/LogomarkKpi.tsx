import type { HTMLAttributes } from 'react'
import defaultLogo from '../../assets/logomark-kpi/default.svg'
import linearLogo from '../../assets/logomark-kpi/linear.svg'
import styles from './LogomarkKpi.module.css'

/** Logomark-Matrix, Pitonize 58119:45. */
export type LogomarkKpiType = 'default' | 'linear'
export type LogomarkKpiSize = 28 | 32 | 36

export interface LogomarkKpiProps extends HTMLAttributes<HTMLSpanElement> {
  type?: LogomarkKpiType
  size?: LogomarkKpiSize
  /** Доступное имя. */
  label?: string
}

export function LogomarkKpi({ type = 'default', size = 36, label = 'Моя матрица', children, className, ...rest }: LogomarkKpiProps) {
  return (
    <span
      {...rest}
      role="img"
      aria-label={label}
      data-type={type}
      className={[styles.root, styles[`size-${size}`], className].filter(Boolean).join(' ')}
    >
      {children ?? <img src={type === 'linear' ? linearLogo : defaultLogo} alt="" />}
    </span>
  )
}
