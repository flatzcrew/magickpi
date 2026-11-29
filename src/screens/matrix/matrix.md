# matrix — SCR-03 Матрица

Адреса кадров — `registry.ts` (плитки индекса), маршруты — `src/App.tsx`.
Из базы: Sidebar, KipiLauncher, NavDot, Button, IconButton, InputCell, Avatar, ResultBanner, TableCell, MatrixRow, Tag, InfoNote, TaskRow.
Локальные блоки (`parts/`): `Section` (карточка раздела, patterns.md «Тени»), `MatrixColumns` (шапка таблицы на Table-cell header), `MatrixGroup` (рамка группы Radius/5xl), `AssessmentRow` (строка «Оценка руководителя» — композиция, вариант MatrixRow не создаётся, решение 2026-11-25), `MatrixHeader` / `PersonTitle` / `PeriodSwitch` (шапка; `periodPopover` — слот для SCR-10).
Кандидаты на вынос: Section, AssessmentRow, PeriodSwitch — встречаются на SCR-03 и SCR-09/10.
Данные и поведение — `src/data/`, `screens/wire.md` (оживлено 2026-11-29).
Расхождения с макетом (база не правилась):
- TaskRow: тип кнопок задан слотом (primary-gradient / quaternary) — «Закрыть» (secondary) и «Подробнее»/«Закрыть задачу» (tertiary) рисуются по-другому; колонка контента не держит 606, статус встаёт сразу за текстом.
- MatrixRow item: у названия отступ Space/14xl из мастера, в инстансах макета — Space/xl.
- Заголовок колонки «Выполнение» в 96 режется многоточием (TableCell).
На узком экране таблица KPI не уже 960 и прокручивается вбок.
