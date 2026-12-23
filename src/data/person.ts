import type { Person } from './types'

/** Одинаковая подпись в профиле, матрице, списках и формах задач. */
export function personDescription(person: Pick<Person, 'role' | 'company'>) {
  return [person.role, person.company].filter(Boolean).join(' · ')
}
