import type { Role } from '../data/types'

/**
 * Запись реестра экранов — единый источник для страницы-индекса (directive_screens, Фаза 5).
 * После оживления (directive_wire) плитка открывает живое приложение сразу в состоянии кадра из Figma.
 */
export interface ScreenEntry {
  /** Уникальный id, латиница: scr-03-matrix. */
  id: string
  /** Название экрана для плитки. */
  name: string
  /** Одна строка: что на экране, ключевые блоки. */
  description: string
  /** Адрес живого экрана в нужном состоянии: /tasks?reject=t1. */
  route: string
  /** Под какой ролью открыть (вход тестовой учёткой); без роли — выход из сессии. */
  role?: Role
  /** Группа на индексе: SCR-xx из prototype/INDEX.md. */
  scr: string
  /** Кадр в Figma (kpi-bro · web), node-id. */
  figmaNode: string
}
