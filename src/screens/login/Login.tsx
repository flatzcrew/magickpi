/*
 * SCR-01 · Вход — Screen/Login (96:1923). Две карточки: приветствие Кипи слева, форма справа.
 * Живой (FLOW-01): обязательные поля, ошибка «Неверный логин или пароль», загрузка, показ пароля (глаз в поле),
 * «Забыли пароль?» — подсказка (пароль сбрасывает отдел, REQ-51). Роль — по учётке (data/mock.ts → ACCOUNTS).
 */
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, InfoNote, InputField, KipiAvatar, Link, LogomarkKpi } from '../../components'
import { login } from '../../data/store'
import { navigate, useRoute } from '../../router'
import s from './login.module.css'

export function Login() {
  const { query } = useRoute()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [touched, setTouched] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  // Кипи подпрыгивает раз в 3 секунды (прыжок — анимация KipiAvatar по смене bounceKey; reduced-motion гасит её в базе)
  const [hop, setHop] = useState(0)
  useEffect(() => {
    const t = window.setInterval(() => setHop((n) => n + 1), 3_000)
    return () => window.clearInterval(t)
  }, [])

  const nameErr = touched && !name.trim() ? 'Введите логин' : undefined
  const passErr = touched && !password ? 'Введите пароль' : undefined

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    setError(null)
    if (!name.trim() || !password) return
    setBusy(true)
    const err = await login(name, password)
    setBusy(false)
    if (err) return setError(err)
    navigate(query.get('next') ?? '/kipi', { replace: true })
  }

  return (
    <div className={s.page}>
      <section className={s.card}>
        <div className={s.hello}>
          <KipiAvatar size={96} state={error ? 'error' : busy ? 'thinking' : 'welcome'} bounceKey={hop} />
          <h1 className={`${s.title} ui-display-1-medium`}>Привет, я Кипи!</h1>
          <p className={`${s.muted} ui-title-1-normal`}>Войди рабочей учёткой — и я покажу, что умею</p>
        </div>
      </section>
      <section className={s.card}>
        <form className={s.form} onSubmit={submit} noValidate>
          <div className={s.formHead}>
            <LogomarkKpi type="atomize-mark-plus" />
            <h2 className={`${s.title} ui-heading-2-medium`}>Авторизация</h2>
          </div>
          <InputField
            size="lg"
            inputLabel="Логин"
            placeholder="ivanov.i"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={name}
            onChange={(e) => (setName(e.target.value), setError(null))}
            state={nameErr || error ? 'danger' : undefined}
            inputHint={nameErr}
            autoFocus
          />
          <InputField
            size="lg"
            inputLabel="Пароль"
            htmlType={show ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => (setPassword(e.target.value), setError(null))}
            rightIcon={show ? 'eye-filled' : 'eye'}
            onRightIconClick={() => setShow((x) => !x)}
            rightIconLabel={show ? 'Скрыть пароль' : 'Показать пароль'}
            state={passErr || error ? 'danger' : undefined}
            inputHint={passErr ?? error ?? undefined}
          />
          <Button type="primary-gradient" size="lg" className={s.submit} htmlType="submit" disabled={busy}>
            {busy ? 'Входим…' : 'Войти'}
          </Button>
          <Link type="secondary" size="md" className={s.forgot} href="#" onClick={(e) => (e.preventDefault(), setForgot((x) => !x))}>
            Забыли пароль?
          </Link>
          {forgot && (
            <InfoNote size="md">Пароль от доменной учётки сбрасывает ИТ-отдел вашей компании — напишите им, и вход восстановят</InfoNote>
          )}
        </form>
      </section>
    </div>
  )
}
