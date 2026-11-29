import type { ComponentType } from 'react'

/** Запись реестра экранов — единый источник для роутинга и страницы-индекса (directive_screens, Фаза 5). */
export interface ScreenEntry {
  /** Уникальный id, латиница: scr-03-matrix. */
  id: string
  /** Название экрана для плитки. */
  name: string
  /** Одна строка: что на экране, ключевые блоки. */
  description: string
  /** Путь: /screens/<name>. */
  route: string
  /** Экран целиком, статичный. */
  component: ComponentType
  /** Группа на индексе: SCR-xx из prototype/INDEX.md. */
  scr: string
  /** Кадр в Figma (kpi-bro · web), node-id. */
  figmaNode: string
}
