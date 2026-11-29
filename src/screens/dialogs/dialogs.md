# dialogs — окна поверх экранов

Роуты: `/screens/batch-status` SCR-08 (216:5413) · `/screens/assessment` SCR-09 (234:7169) · `/screens/period-picker` SCR-10 (238:7803) · `/screens/notifications` SCR-11 (239:8383).
Из базы: Modal, Button, InfoNote, InputField, Radio, RadioLabel, TaskStatus, Icon, Datepicker, NotificationItem.
Локальные блоки: `ReadField` (поле только для чтения: иконка, подпись, значение на Surface/s2), `StatusOption` (Radio + TaskStatus + пояснение).
Mock: всё из макета; радио — `defaultChecked`, без обработчиков.
Расхождения: Datepicker single-sm не подсвечивает диапазон 7–12 (в макете — диапазон дней, решение 2026-11-25), неделя с понедельника; заголовки окон слева, в макете по центру.
