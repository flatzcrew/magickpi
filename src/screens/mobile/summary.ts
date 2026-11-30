/* Сводка «Ждёт вашего решения» — одни и те же числа для сообщения Кипи (N2) и плиток «Профиля» (N9). */
import { matrixResult } from '../../data/calc'
import { TODAY } from '../../data/mock'
import { useStore } from '../../data/store'
import { useSession } from '../shell/session'

export function useDecisions() {
  const { person, role } = useSession()
  const tasks = useStore((st) => st.tasks)
  const people = useStore((st) => st.people)
  const matrices = useStore((st) => st.matrices)
  const mine = role === 'manager' ? people.filter((p) => p.managerId === person.id) : []
  const result = (id: string) => {
    const m = matrices.find((x) => x.personId === id && x.period === TODAY.open)
    return m ? matrixResult(m.groups, tasks, id, TODAY.open) : null
  }
  const own = (st: string) => tasks.filter((t) => t.period === TODAY.open && t.status === st && mine.some((p) => p.id === t.ownerId))
  const pending = own('on-approval')
  const toClose = own('done')
  const red = mine.filter((p) => result(p.id)?.status === 'fail')
  return {
    pending: pending.length,
    pendingPeople: new Set(pending.map((t) => t.ownerId)).size,
    toClose: toClose.length,
    toClosePeople: new Set(toClose.map((t) => t.ownerId)).size,
    red: red.length,
    me: result(person.id),
    any: pending.length + toClose.length + red.length > 0,
  }
}
