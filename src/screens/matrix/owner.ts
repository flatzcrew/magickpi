/* Чья матрица открыта: /team/:id (и /team/:id/kpi/:gid на телефоне) — сотрудника, /team?emp= — из колонки «Матрица сотрудника», иначе — своя. */
import { useRoute } from '../../router'
import { useSession } from '../shell/session'

export function useMatrixOwner(): string | null {
  const { path, query } = useRoute()
  const { person } = useSession()
  const m = path.match(/^\/team\/([^/]+)(?:\/kpi\/[^/]+)?$/)
  if (m) return m[1]
  if (path === '/team') return query.get('emp') ?? person.id
  if (path === '/matrix') return person.id
  return person.id
}
