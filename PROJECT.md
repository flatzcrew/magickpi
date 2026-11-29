# PROJECT

Запись для следующих директив (деплой и обновления).

- Репозиторий: https://github.com/flatzcrew/magickpi (приватный)
- Ветка: `main`
- Что залито: React-база из `projects/kpi-redesign/react` рабочей среды — токены, 92 компонента, иконки, Storybook, песочницы. Без `node_modules`, `dist`, `.env`.
- Первая заливка: 2026-11-26, `directive_handoff.md`.
- Обновления: правки в основную линию — коммит в `main`; незаконченная итерация — отдельная ветка.
- Запуск каталога: `npm install` → `npm run storybook`.

## Прототип экранов (ветка `screens`)

- Живая ссылка: https://magickpi-screens.vercel.app/ — постоянный адрес проекта, обновляется сам.
- Путь деплоя: сервис Vercel, проект `magickpi-screens`, Production Branch — `screens` (Settings → Environments → Production → Branch Tracking). Пересборка — на каждый пуш в `screens`, 1–3 минуты.
- Storybook: https://magickpi-screens.vercel.app/storybook/ — собирается в той же сборке, что и экраны, поэтому всегда одной версии с ними.
- Сборка: `vercel.json` в ветке — `npm run build:all` (приложение → `dist`, Storybook → `dist/storybook`); все пути, кроме `/storybook/`, отдают `index.html` (SPA: прямые ссылки на экраны и окна не дают 404). kpi-bro.vercel.app сейчас тоже собирается из `screens` и показывает то же самое.
- Доступ публичный: Vercel Authentication выключен (Deployment Protection).
- Вход: `/` — индекс экранов с входом по роли; тестовые учётки — `src/data/mock.ts`.
- Локально: `npm install` → `npm run dev`.
