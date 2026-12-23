import { Avatar } from '../components'
import type { AvatarSize } from '../components/Avatar'
import type { Person } from '../data/types'
import frog from '../assets/people/frog.jpg'
import bunny from '../assets/people/bunny.jpg'
import panda from '../assets/people/panda.jpg'
import penguin from '../assets/people/penguin.jpg'
import s from './person-avatar.module.css'

// Привязка к ID сохраняется при поиске, смене месяца и восстановлении сессии.
const portraits: Record<string, string> = { smirnov: frog, chipinkosova: bunny, belova: panda, orlov: penguin }
const colors: Record<string, string> = {
  bezumnov: s.green,
  osidorova: s.teal,
  bezurokova: s.amber,
  mongolov: s.coral,
  zubenko: s.blue,
  zakharov: s.coral,
  velikoborets: s.teal,
  chiknikova: s.amber,
}

export function portraitFor(person: Person) {
  return portraits[person.id]
}

export function PersonAvatar({ person, size }: { person: Person; size: AvatarSize }) {
  const src = portraitFor(person)
  return (
    <Avatar
      data-person={person.id}
      type={src ? 'image' : 'text'}
      size={size}
      src={src}
      initials={person.initials}
      className={colors[person.id]}
    />
  )
}
