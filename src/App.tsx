import { Showcase } from './Showcase'
import { ScreenIndex } from './screens/ScreenIndex'
import { screens } from './screens/registry'

/*
 * Роутинг без зависимостей: путь читается при загрузке, переходы — обычные ссылки (SPA fallback у Vite).
 * `/` — индекс экранов из реестра, `/showcase` — тестовая страница базы, `/screens/*` — экраны из реестра.
 */
function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === '/showcase') return <Showcase />
  const screen = screens.find((entry) => entry.route === path)
  if (screen) {
    const Screen = screen.component
    return <Screen />
  }
  return <ScreenIndex />
}

export default App
