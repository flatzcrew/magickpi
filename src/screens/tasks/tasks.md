# tasks — SCR-14 Задачи

Адреса кадров — `registry.ts` (плитки индекса), маршруты — `src/App.tsx`.
Из базы: Sidebar (развёрнутый), Button, Switcher, EmployeeGroupHeader, TaskRow, BatchBar, Modal, InputField, ButtonDanger.
Локальные блоки: группа сотрудника (карточка раздела Radius/8xl). `TasksBackdrop` — тот же экран без BatchBar, подложка для панелей SCR-04/05/06/11.
Данные и поведение — `src/data/`, `screens/wire.md` (оживлено 2026-11-29).
Расхождения: «Вернуть» и «Отклонить» — кнопка quaternary из TaskRow (в макете tertiary с рамкой); заголовок окна «Отклонить задачу» слева, в макете по центру; крестик окна — пустой onClose (без него ModalHeader крестик не рисует).
