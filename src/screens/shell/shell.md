# shell — общий каркас экранов (локальные композиции, не ДС)

- `AppShell` — Sidebar (свёрнутый 64 «как в макете» 83:730 или развёрнутый 240 по 91:969), белая панель контента Radius/8xl на Surface/s1, KipiLauncher в углу. Режим `panels` — экран сам кладёт панели (Сотрудники, Кипи).
- `Panel`, `PanelEmpty`, `PanelList` — колонка-панель с заголовком UI/heading-3/bold (TeamPanel 107:4516), пустое состояние с Кипи 96.
- `OverlayPanel` — панель справа поверх экрана (TaskCreatePanel): разметка и CSS — `src/sandboxes/screens/ScreenPanel` (не копия), без Esc и состояния. Ширина 480 по умолчанию, 640 = Space/26xl × 4.
- Кандидаты на вынос в базу: AppShell (на всех экранах), Panel, OverlayPanel (на 9 экранах).
