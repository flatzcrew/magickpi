# dialogs — окна поверх экранов

Адреса кадров — `registry.ts` (плитки индекса), маршруты — `src/App.tsx`.
Из базы: Modal, Button, InfoNote, InputField, Radio, RadioLabel, TaskStatus, Icon, NotificationItem.
Локальные блоки: `ReadField` (поле только для чтения: иконка, подпись, значение на Surface/s2), `StatusOption` (Radio + TaskStatus + пояснение).
Данные и поведение — `src/data/`, `screens/wire.md` (оживлено 2026-11-29).
Расхождения: календарь месяца (SCR-10) с 2026-11-29 — сетка MonthCell вместо Datepicker, см. `matrix/parts/Header.tsx`; заголовки окон слева, в макете по центру.
