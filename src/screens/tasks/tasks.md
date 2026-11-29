# tasks — SCR-14 Задачи

Роуты: `/screens/tasks` (91:968) · `/screens/tasks-to-close` (244:11396) · `/screens/tasks-reason` (245:11508).
Из базы: Sidebar (развёрнутый), Button, Switcher, EmployeeGroupHeader, TaskRow, BatchBar, Modal, InputField, ButtonDanger.
Локальные блоки: группа сотрудника (карточка раздела Radius/8xl). `TasksBackdrop` — тот же экран без BatchBar, подложка для панелей SCR-04/05/06/11.
Mock: очереди и группы — из макета.
Расхождения: «Вернуть» и «Отклонить» — кнопка quaternary из TaskRow (в макете tertiary с рамкой); заголовок окна «Отклонить задачу» слева, в макете по центру; крестик окна — пустой onClose (без него ModalHeader крестик не рисует).
