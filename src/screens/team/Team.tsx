import { useState } from 'react'
import { Avatar, IconButton, InputCell } from '../../components'
import { fmtPct, matrixResult } from '../../data/calc'
import { useStore } from '../../data/store'
import type { Person } from '../../data/types'
import { navigate, setQuery, useRoute } from '../../router'
import { AppShell } from '../shell/AppShell'
import { usePeriod, useSession } from '../shell/session'
import s from './team.module.css'

export function TeamTree({ selected }: { selected?: string }) {
  const { person: me } = useSession()
  const { query } = useRoute()
  const period = usePeriod()
  const people = useStore(st => st.people)
  const matrices = useStore(st => st.matrices)
  const tasks = useStore(st => st.tasks)
  const search = query.get('q') ?? ''
  const term = search.trim().toLowerCase().replaceAll('ё', 'е')
  function reveal(id: string | undefined, previous: Set<string>) {
    const ids = new Set(previous)
    let current = people.find(p => p.id === id)
    while (current?.managerId && !ids.has(current.managerId)) {
      const parent = current.managerId
      ids.add(parent)
      current = people.find(p => p.id === parent)
    }
    return ids
  }

  const [expanded, setExpanded] = useState(() => {
    const ids = reveal(selected, new Set([me.id]))
    const legacy = query.get('sel')
    if (legacy && people.some(p => p.id === legacy)) ids.add(legacy)
    return ids
  })

  function select(id: string) {
    const params = new URLSearchParams({ period: period.id })
    if (search) setExpanded(reveal(id, expanded))
    navigate((id === me.id ? '/matrix' : '/team/' + id) + '?' + params)
  }

  function toggle(id: string) {
    const next = new Set(expanded)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setExpanded(next)
  }

  function row(p: Person) {
    const children = term ? [] : people.filter(child => child.managerId === p.id)
    const open = expanded.has(p.id)
    const matrix = matrices.find(m => m.personId === p.id && m.period === period.id)
    const result = matrix && matrixResult(matrix.groups, tasks, p.id, period.id)
    return (
      <li key={p.id}>
        <div className={s.row} data-selected={p.id === selected}>
          <div className={s.toggle}>
            {children.length > 0 && (
              <IconButton type="tertiary" size="xs" icon={open ? 'chevron-down' : 'chevron-right'}
                aria-expanded={open} aria-label={(open ? 'Свернуть ' : 'Раскрыть ') + p.name} onClick={() => toggle(p.id)} />
            )}
          </div>
          <button type="button" className={s.person} aria-current={p.id === selected ? 'true' : undefined} onClick={() => select(p.id)}>
            <Avatar type="text" size="xs" initials={p.initials} />
            <span className={s.identity}>
              <span className="ui-para-medium">{p.name}</span>
              <span className="ui-caption-2-normal">{p.role}</span>
            </span>
            <span className="ui-caption-2-medium">{fmtPct(result?.result)}</span>
          </button>
        </div>
        {open && children.length > 0 && <ul>{children.map(row)}</ul>}
      </li>
    )
  }

  const found = term ? people.filter(p => {
    const name = p.name.toLowerCase().replaceAll('ё', 'е')
    return term.split(/\s+/).every(word => name.includes(word))
  }) : [me]
  return (
    <aside className={s.tree} data-tour="team-list" aria-label="Структура сотрудников">
      <h2 className="ui-title-1-semibold">Сотрудники</h2>
      <InputCell size="md" leftIcon="search" placeholder="Поиск сотрудника" aria-label="Поиск сотрудника"
        value={search} onChange={e => setQuery({ q: e.target.value || null }, { replace: true })} />
      <ul>{found.map(row)}</ul>
      {!found.length && <p className="ui-body-1-normal">Никого не нашли. Проверьте имя или фамилию.</p>}
    </aside>
  )
}

export function Team() {
  return <AppShell active="team"><TeamTree /></AppShell>
}
