/*
 * Прикрепление файлов — общая композиция для закрытия и изменения задачи и ручного ввода KPI (правки 2026-11-29).
 * Button secondary «Прикрепить файлы» + FileItem на каждый файл. Excel, PDF, фото и сканы, до 20 МБ каждый;
 * больше или не тот формат — ошибка на файле, его можно убрать (отправка заблокирована, пока есть ошибки).
 */
import { useRef } from 'react'
import { Button, FileItem } from '../../components'
import type { TaskFile } from '../../data/types'
import { PanelRow, PanelSection, PanelStack, PanelText } from './OverlayPanel'

const MAX = 20 * 1024 * 1024
const ACCEPT = '.xlsx,.xls,.csv,.pdf,.jpg,.jpeg,.png,.heic'
const ACCEPT_RE = new RegExp(`(${ACCEPT.replace(/\./g, '\.').replace(/,/g, '|')})$`, 'i')

export interface PickedFile extends TaskFile {
  error?: string
}

const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} МБ` : `${Math.max(1, Math.round(b / 1024))} КБ`)
export const fileIcon = (name: string) => (/\.(jpe?g|png|heic)$/i.test(name) ? 'image' : 'doc')
/** Файлы без ошибок — то, что уходит в мок-слой. */
export const goodFiles = (files: PickedFile[]): TaskFile[] => files.filter((f) => !f.error).map(({ name, size }) => ({ name, size }))
export const hasBadFiles = (files: PickedFile[]) => files.some((f) => f.error)

export function FilesSection({
  files,
  onChange,
  title = 'Файлы',
  text = 'Подтвердите файлами Excel, PDF, фото и сканы, до 20 МБ каждый',
}: {
  files: PickedFile[]
  onChange: (files: PickedFile[]) => void
  title?: string
  text?: string
}) {
  const input = useRef<HTMLInputElement>(null)
  const add = (list: FileList | null) => {
    if (!list) return
    onChange([
      ...files,
      ...Array.from(list).map((f) => ({
        name: f.name,
        size: fmtSize(f.size),
        error: f.size > MAX ? 'Файл больше 20 МБ — прикрепите поменьше' : !ACCEPT_RE.test(f.name) ? 'Такой формат не подходит' : undefined,
      })),
    ])
  }
  return (
    <PanelSection title={title}>
      <PanelText>{text}</PanelText>
      <PanelRow>
        <Button type="secondary" size="sm" leftIcon="attachement" onClick={() => input.current?.click()}>
          Прикрепить файлы
        </Button>
        <input ref={input} type="file" multiple accept={ACCEPT} hidden onChange={(e) => (add(e.target.files), (e.target.value = ''))} />
      </PanelRow>
      {files.length > 0 && (
        <PanelStack>
          {files.map((f, i) => (
            <FileItem
              key={`${f.name}${i}`}
              state={f.error ? 'error' : 'done'}
              icon={fileIcon(f.name)}
              name={f.name}
              size={f.size}
              errorText={f.error}
              onRemove={() => onChange(files.filter((_, j) => j !== i))}
            />
          ))}
        </PanelStack>
      )}
    </PanelSection>
  )
}
