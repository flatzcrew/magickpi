/*
 * SCR-13 · Ассистент Кипи (главная) — Screen/Home (95:2136). Меню развёрнуто, чат слева, сводки справа.
 * Статика: реплики и сводки как в макете, Кипи «думает» в последней реплике; ничего не отправляется.
 */
import { Chip, DashboardInfo, InputField, KipiMessage, ResultBanner } from '../../components'
import { AppShell } from '../shell/AppShell'
import { Panel } from '../shell/Panel'
import s from './home.module.css'

const tile = (label: string, value: string, sub: string) => (
  <DashboardInfo
    key={label}
    label={label}
    labelIcon={false}
    value={value}
    change={sub}
    changeIcon={false}
    changeTone="neutral"
    featureIcon={false}
    action={{ 'aria-label': `Открыть: ${label}` }}
  />
)

const SUGGEST = ['Покажи задачи на согласовании', 'Найди сотрудника', 'Кто в команде в красной зоне?', 'Как считается мой результат?']

export function Home() {
  return (
    <AppShell active="kipi" sidebar="expanded" layout="panels" launcher={false}>
      <Panel title="Ассистент Кипи" summary="Ваш личный помощник на портале" width="55%" className={s.chat}>
        <div className={s.feed}>
          <KipiMessage author="kipi" text="Добрый день, Андрей! За ноябрь у команды 8 задач ждут вашего решения. С чего начнём?" />
          <KipiMessage author="user" text="Привет, Кипи! Покажи мне имена сотрудников, которые ждут задачи на согласование." />
          <KipiMessage author="kipi" state="thinking" text="…" />
        </div>
        <div className={s.bottom}>
          <div className={s.chips}>
            {SUGGEST.map((q) => (
              <Chip key={q} size="sm">
                {q}
              </Chip>
            ))}
          </div>
          <InputField type="default-with-button" size="lg" placeholder="Спросите Кипи или найдите сотрудника..." readOnly buttonText="Отправить" />
        </div>
      </Panel>
      <Panel className={s.side}>
        <h2 className={`${s.sideTitle} ui-heading-1-semibold`}>Ждёт вашего решения</h2>
        <div className={s.tiles}>
          {[tile('На согласовании', '5 задач', 'у 3 сотрудников'), tile('Ждут закрытия', '3 задачи', 'у 2 сотрудников'), tile('Команда', '2 сотрудника', 'в красной зоне')]}
        </div>
        <ResultBanner className={s.fill} type="my-matrix" title="Моя матрица — выполнение 74%" status="progress" linkLabel="Ваши задачи не отправлены" />
      </Panel>
    </AppShell>
  )
}
