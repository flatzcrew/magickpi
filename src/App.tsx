import { Showcase } from './Showcase'
import { useStore } from './data/store'
import { useRoute } from './router'
import { Home } from './screens/home/Home'
import { Login } from './screens/login/Login'
import { Matrix, MatrixPage } from './screens/matrix/Matrix'
import { ScreenIndex } from './screens/ScreenIndex'
import { Tasks } from './screens/tasks/Tasks'
import { Team } from './screens/team/Team'
import { Toasts } from './screens/shell/Toasts'

/*
 * Роутинг приложения (directive_wire, Фаза 1). `/` — индекс экранов из реестра, `/showcase` — витрина базы,
 * `/login` — вход; остальное требует сессии (иначе — вход с возвратом). Сотруднику «Сотрудники» и «Задачи» недоступны.
 */
function App() {
  const { path, href } = useRoute()
  const session = useStore((s) => s.session)

  if (path === '/') return (<><ScreenIndex /><Toasts /></>)
  if (path === '/showcase') return <Showcase />
  if (path === '/login') return <Login />
  if (!session) {
    window.history.replaceState({}, '', `/login?next=${encodeURIComponent(href)}`)
    return <Login />
  }

  const team = path.match(/^\/team\/([^/]+)$/)
  const manager = session.role === 'manager'
  if (path === '/kipi') return <Home />
  if (path === '/matrix') return <Matrix />
  if (manager && path === '/team') return <Team />
  if (manager && team) return <MatrixPage personId={team[1]} />
  if (manager && path === '/tasks') return <Tasks />
  return <Home />
}

export default App
