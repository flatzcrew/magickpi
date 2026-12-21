import { Showcase } from './Showcase'
import { useStore } from './data/store'
import { useRoute } from './router'
import { Home } from './screens/home/Home'
import { Login } from './screens/login/Login'
import { MatrixPage } from './screens/matrix/Matrix'
import { MobileHome } from './screens/mobile/MobileHome'
import { MobileGroup, MobileMatrix } from './screens/mobile/MobileMatrix'
import { MobileProfile } from './screens/mobile/MobileProfile'
import { MobileEmployeeTasks, MobileTasks } from './screens/mobile/MobileTasks'
import { ScreenIndex } from './screens/ScreenIndex'
import { useMobile } from './screens/shell/useMobile'
import { Tasks } from './screens/tasks/Tasks'
import { Team } from './screens/team/Team'
import { Toasts } from './screens/shell/Toasts'

/*
 * Роутинг приложения (directive_wire, Фаза 1). `/` — индекс экранов из реестра, `/showcase` — витрина базы,
 * `/login` — вход; остальное требует сессии (иначе — вход с возвратом). Сотруднику «Сотрудники» и «Задачи» недоступны.
 * Телефон (ширина < 768, партия 1 мобильной версии — mobile/product/MAP.md): те же адреса ведут на мобильные экраны;
 * свои адреса телефона — /profile, /tasks/:id, …/kpi/:gid — на вебе открывают ближайший экран веба.
 */
function App() {
  const { path, href, query } = useRoute()
  const session = useStore((s) => s.session)
  const mobile = useMobile()

  if (path === '/') return (<><ScreenIndex /><Toasts /></>)
  if (path === '/showcase') return <Showcase />
  if (path === '/login') return <Login />
  if (!session) {
    window.history.replaceState({}, '', `/login?next=${encodeURIComponent(href)}`)
    return <Login />
  }

  const me = session.personId
  const team = path.match(/^\/team\/([^/]+)$/)
  const group = path.match(/^\/(?:team\/([^/]+)|matrix)\/kpi\/([^/]+)$/)
  const empTasks = path.match(/^\/tasks\/([^/]+)$/)
  const manager = session.role === 'manager'

  if (mobile) {
    if (path === '/kipi') return <MobileHome />
    if (path === '/matrix') return <MobileMatrix personId={me} />
    if (path === '/profile') return <MobileProfile />
    if (group && (group[1] ? manager : true)) return <MobileGroup personId={group[1] ?? me} groupId={group[2]} />
    if (manager && team) return <MobileMatrix personId={team[1]} />
    if (manager && path === '/tasks') return <MobileTasks />
    if (empTasks && (manager || empTasks[1] === me)) return <MobileEmployeeTasks personId={empTasks[1]} />
    if (manager && path === '/team') return <Team />
    return <MobileHome />
  }

  if (path === '/kipi') return <Home />
  if (path === '/matrix' || (group && !group[1])) return <MatrixPage personId={me} />
  if (manager && path === '/team') return <MatrixPage personId={query.get('emp') ?? me} />
  if (manager && team) return <MatrixPage personId={team[1]} />
  if (manager && group?.[1]) return <MatrixPage personId={group[1]} />
  if (manager && (path === '/tasks' || empTasks)) return <Tasks />
  return <Home />
}

export default App
