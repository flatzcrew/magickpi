import { personDescription } from '../../data/person'
import { PersonAvatar } from '../PersonAvatar'
import { useEffect, useRef, useState } from 'react'
import { Avatar, EmployeeCard, IconButton, InputCell } from '../../components'
import { fmtPct, matrixResult, plural } from '../../data/calc'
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
  const listRef = useRef<HTMLUListElement>(null)
  const toggledBranch = useRef<HTMLLIElement | null>(null)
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
    return ids.size === previous.size ? previous : ids
  }

  const [expanded, setExpanded] = useState(() => {
    const ids = reveal(selected, new Set([me.id]))
    const legacy = query.get('sel')
    if (legacy && people.some(p => p.id === legacy)) ids.add(legacy)
    return ids
  })

  // В том числе при переходе из поиска, по прямой ссылке и кнопке «Назад».
  useEffect(() => {
    if (!selected || term) return
    setExpanded(previous => reveal(selected, previous))
  }, [selected, term, people])

  useEffect(() => {
    const list = listRef.current
    const branch = toggledBranch.current
    toggledBranch.current = null
    if (!list) return
    if (branch && list.contains(branch)) {
      if (!branch.querySelector(':scope > ul')) return
      // Показываем ветку целиком либо её начало вместе с руководителем.
      const bounds = list.getBoundingClientRect()
      const rect = branch.getBoundingClientRect()
      const top = rect.top - bounds.top
      const delta = Math.min(top, Math.max(rect.bottom - bounds.bottom, top * 0.25))
      list.scrollBy({ top: delta, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      return
    }
    if (term) {
      list.scrollTop = 0
      return
    }
    const card = list.querySelector<HTMLElement>('[aria-current="true"]')
    if (!card) return
    const box = list.getBoundingClientRect()
    const item = card.getBoundingClientRect()
    if (item.top < box.top) list.scrollTop += item.top - box.top
    else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom
  }, [selected, expanded, term])

  function select(id: string) {
    const params = new URLSearchParams({ period: period.id })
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
              <span className="matrix-person-compact">{p.name}</span>
              <span className="matrix-person-role">{personDescription(p)}</span>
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
  if (selected !== undefined) {
    const reports = people.filter(p => p.id !== me.id)
    const matches = term ? found.filter(p => p.id !== me.id) : reports.filter(p => p.managerId === me.id)

    function card(p: Person, own = false) {
      const children = own ? [] : reports.filter(child => child.managerId === p.id)
      const open = !term && children.length > 0 && expanded.has(p.id)
      const matrix = matrices.find(m => m.personId === p.id && m.period === period.id)
      const result = matrix && matrixResult(matrix.groups, tasks, p.id, period.id)
      const count = tasks.filter(t => t.ownerId === p.id && t.period === period.id &&
        (t.status === 'on-approval' || t.status === 'in-progress' || t.status === 'done')).length
      const footer = children.length ? [
        plural(children.length, 'подчинённый', 'подчинённых', 'подчинённых'),
        plural(count, 'открытая задача', 'открытые задачи', 'открытых задач'),
      ].join(' · ') : undefined
      return (
        <li key={p.id} className={open ? s.branch : undefined}>
          <EmployeeCard
            data-feedback=""
            className={s.card}
            name={p.name}
            role={p.role}
            company={p.company}
            avatar={<PersonAvatar person={p} size="md" />}
            selected={selected === p.id}
            status={result?.status ?? 'nodata'}
            statusValue={result ? fmtPct(result.result) : undefined}
            footer={footer}
            showExpand={!!children.length && !term}
            expanded={children.length && !term ? open : undefined}
            onExpand={e => {
              e.stopPropagation()
              toggledBranch.current = e.currentTarget.closest('li')
              toggle(p.id)
            }}
            onClick={() => select(p.id)}
            onKeyDown={e => {
              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                select(p.id)
              }
            }}
          />
          {open && <ul>{children.map(child => card(child))}</ul>}
        </li>
      )
    }

    return (
      <aside className={s.panels} data-tour="team-list" aria-label="Все матрицы">
        <section>
          <h2 className="matrix-manrope-32-40-bold">Моя матрица</h2>
          <ul>{card(me, true)}</ul>
        </section>
        <section>
          <header>
            <h2 className="matrix-manrope-32-40-bold">Сотрудники</h2>
            <span className="ui-body-2-normal">{plural(reports.length, 'сотрудник', 'сотрудника', 'сотрудников')}</span>
          </header>
          <InputCell size="lg" leftIcon="search" placeholder="Поиск сотрудника" aria-label="Поиск сотрудника"
            value={search} onChange={e => setQuery({ q: e.target.value || null }, { replace: true })} />
          <ul ref={listRef} className={s.employees}>{matches.map(p => card(p))}</ul>
          {!matches.length && <p className="ui-body-1-normal">Никого не нашли. Проверьте имя или фамилию.</p>}
        </section>
      </aside>
    )
  }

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
