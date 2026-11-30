# PROJECT

Запись для следующих директив (деплой и обновления).

- Репозиторий: https://github.com/flatzcrew/magickpi (приватный)
- Ветка: `main`
- Что залито: React-база из `projects/kpi-redesign/react` рабочей среды — токены, 92 компонента, иконки, Storybook, песочницы. Без `node_modules`, `dist`, `.env`.
- Первая заливка: 2026-11-26, `directive_handoff.md`.
- Обновления: правки в основную линию — коммит в `main`; незаконченная итерация — отдельная ветка.
- Запуск каталога: `npm install` → `npm run storybook`.

## Прототип экранов (ветка `screens`)

- **Основной адрес (свой сервер, с 2026-11-30):** http://213.155.13.218/ — прототип, Storybook на `/storybook/`, дашборд юзер-тестов на `/dashboard/`. nginx на сервере отдаёт `/var/www/magickpi`, SPA-fallback на `index.html`, прошлая версия — `/var/www/magickpi.old`.
- Обновить свой сервер: из папки `screens` — `deployps.cmd` (сборка `build:all` → архив → `scp` → `deploy/vps.sh` на сервере). Вход по SSH-ключу агента, пароли в файлах не хранятся. Открывается по `http` (без домена и сертификата): браузер пишет «не защищено» — для теста это нормально.
- Vercel ниже оставлен как запасной адрес и тоже обновляется пушем в `screens`.

- Живая ссылка: https://magickpi-screens.vercel.app/ — постоянный адрес проекта, обновляется сам.
- Путь деплоя: сервис Vercel, проект `magickpi-screens`, Production Branch — `screens` (Settings → Environments → Production → Branch Tracking). Пересборка — на каждый пуш в `screens`, 1–3 минуты.
- Storybook: https://magickpi-screens.vercel.app/storybook/ — собирается в той же сборке, что и экраны, поэтому всегда одной версии с ними.
- Сборка: `vercel.json` в ветке — `npm run build:all` (приложение → `dist`, Storybook → `dist/storybook`); все пути, кроме `/storybook/`, отдают `index.html` (SPA: прямые ссылки на экраны и окна не дают 404). kpi-bro.vercel.app сейчас тоже собирается из `screens` и показывает то же самое.
- Доступ публичный: Vercel Authentication выключен (Deployment Protection).
- Вход: `/` — индекс экранов с входом по роли; тестовые учётки — `src/data/mock.ts`.
- Локально: `npm install` → `npm run dev`.

## Дашборд юзер-тестов (`directive_dashboard`, 2026-11-30)

- Путь: прототип на Vercel (https) → сбор на своём сервере через туннель ngrok (https).
- Сбор: https://sulfide-studied-trio.ngrok-free.dev (`/health` → `{"ok":true}`). На сервере — служба `ut-collect` (Node, порт 8787, данные `/opt/ut-dashboard/data/events.jsonl`) и служба `ut-tunnel` (ngrok с постоянным адресом); обе поднимаются после перезагрузки.
- Дашборд: http://213.155.13.218/dashboard/ (nginx на сервере, статика `/opt/ut-dashboard/app`). Источник конфига — `dashboard/app/config.js` в рабочей среде, гипотезы — `dashboard/hypotheses.json`.
- Трекер: `public/track.js`, подключён в `index.html` (`data-endpoint` → адрес сбора). Метки кликов `data-track`: `home.pending`, `home.toclose`, `home.redzone`, `redzone.open-matrix`.
- Сценарии (руководитель, вход `smirnov.a` / пароль из `src/data/mock.ts`): `approve-tasks` — найти задачи на согласовании; `red-zone` — разобрать сотрудника в красной зоне; `own-result` — понять свой результат. Ссылка U-теста: `http://213.155.13.218/login?ut_task=<id>` (запасная — `https://magickpi-screens.vercel.app/login?ut_task=<id>`).
- Гипотезы h1–h4 с порогами (из PRD, O1/O2) — на сервере в `data/hypotheses.json`.
- Доступ к серверу — по SSH-ключу агента; пароль сервера и токен ngrok в файлах не хранятся.
- Обновить сценарии/гипотезы: поправить `dashboard/app/config.js` / `hypotheses.json` и залить на сервер в `/opt/ut-dashboard/app/` и `/opt/ut-dashboard/data/`.
