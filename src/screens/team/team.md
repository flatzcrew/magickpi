# team — SCR-02 Сотрудники

Роуты: `/screens/team` (107:4496) · `/screens/team-subordinates` (120:3686) · `/screens/team-kpi` (123:4491) · `/screens/team-smart` (131:3849).
Из базы: Sidebar, NavDot, InputCell, EmployeeCard, EmployeeHeader, MonthProgress, Switcher, KpiCard, TaskCard, KipiAvatar.
Локальные блоки: панели из `shell/Panel` (колонки 31% — доля 417/1352, без прибитых px).
Mock: список, статусы и задачи — из макета; выбор карточек не работает.
Расхождения: карточки с подложкой-футером в макете не подсвечены рамкой выбора — `selected` не ставится; на 1024 правая колонка тесная, TaskCard режет текст.
