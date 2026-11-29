/*
 * SCR-01 · Вход — Screen/Login (96:1923). Две карточки: приветствие Кипи слева, форма справа.
 * Статика: логин из макета, пароль скрыт точками, кнопка не отправляет.
 */
import { Button, InputField, KipiAvatar, Link, LogomarkKpi } from '../../components'
import s from './login.module.css'

export function Login() {
  return (
    <div className={s.page}>
      <section className={s.card}>
        <div className={s.hello}>
          <KipiAvatar size={96} state="welcome" />
          <h1 className={`${s.title} ui-display-1-medium`}>Привет, я Кипи!</h1>
          <p className={`${s.muted} ui-title-1-normal`}>Войди рабочей учёткой — и я покажу, что умею</p>
        </div>
      </section>
      <section className={s.card}>
        <form className={s.form}>
          <div className={s.formHead}>
            <LogomarkKpi />
            <h2 className={`${s.title} ui-heading-2-medium`}>Авторизация</h2>
          </div>
          <InputField inputLabel="Логин" placeholder="ivanov.i" readOnly />
          <InputField inputLabel="Пароль" htmlType="password" value="password" rightIcon="eye-filled" readOnly />
          <Button type="primary-gradient" size="lg" className={s.submit}>
            Войти
          </Button>
          <Link type="secondary" size="md" className={s.forgot}>
            Забыли пароль?
          </Link>
        </form>
      </section>
    </div>
  )
}
