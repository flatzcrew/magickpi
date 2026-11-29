/* Текущий пользователь и выбранный период из мок-слоя и адреса. */
import { PERIODS, TODAY } from '../../data/mock'
import { useStore } from '../../data/store'
import type { PeriodId, Person, Role } from '../../data/types'
import { useRoute } from '../../router'

export function useSession(): { person: Person; role: Role } {
  const session = useStore((s) => s.session)
  const people = useStore((s) => s.people)
  const person = people.find((p) => p.id === session?.personId) ?? people[0]
  return { person, role: session?.role ?? 'manager' }
}

/** Период из ?period=; по умолчанию — открытый месяц. */
export function usePeriod() {
  const { query } = useRoute()
  const id = (PERIODS.find((p) => p.id === query.get('period'))?.id ?? TODAY.open) as PeriodId
  return PERIODS.find((p) => p.id === id)!
}
