# dialogs — окна поверх экранов

Адреса кадров — `registry.ts` (плитки индекса), маршруты — `src/App.tsx`.
Из базы: Modal, Button, InfoNote, InputField, Radio, RadioLabel, TaskStatus, Icon, Datepicker, NotificationItem.
Локальные блоки: `ReadField` (поле только для чтения: иконка, подпись, значение на Surface/s2), `StatusOption` (Radio + TaskStatus + пояснение).
Данные и поведение — `src/data/`, `screens/wire.md` (оживлено 2026-11-29).
Расхождения: Datepicker single-sm не подсвечивает диапазон 7–12 (в макете — диапазон дней, решение 2026-11-25), неделя с понедельника; заголовки окон слева, в макете по центру.
