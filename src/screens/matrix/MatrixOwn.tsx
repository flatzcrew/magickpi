/*
 * SCR-03 · Своя матрица — Screen/Matrix.Own (228:6050), ракурс сотрудника.
 * Отличия от матрицы руководителя: без «назад», в меню только Кипи и «Моя матрица», строки задач без выбора.
 */
import { ResultBanner } from '../../components'
import { AppShell } from '../shell/AppShell'
import { MatrixKpi, MatrixSmart } from './Matrix'
import { MatrixHeader, PersonTitle } from './parts/Header'
import p from './parts/parts.module.css'
import s from './matrix.module.css'

export function MatrixOwn() {
  return (
    <AppShell active="matrix" role="employee" tasksDot={false} initials="ПС">
      <div className={s.page}>
        <MatrixHeader person={<PersonTitle initials="ПС" name="Пётр Сидоров" role="торговый представитель" />} />
        <div className={s.content}>
          <ResultBanner className={p.fill} type="month-result" title="Результат за ноябрь: 79%" status="progress" />
          <MatrixKpi />
          <MatrixSmart own />
        </div>
      </div>
    </AppShell>
  )
}
