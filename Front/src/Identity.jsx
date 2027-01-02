import { useState } from 'react'
import { useStore } from './api'
import { t } from './i18n'

export default function Identity({ title = t('Vos informations'), action = t('Continuer'), onDone }) {
  const { user, login } = useStore()
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [error, setError] = useState('')
  const submit = e => {
    e.preventDefault()
    setError('')
    login(name.trim(), email.trim().toLowerCase()).then(onDone).catch(x => setError(x.message))
  }
  return <form className="box col checkout" onSubmit={submit}>
    <h2>{title}</h2>
    <label>{t('Nom')}<input required value={name} onChange={e => setName(e.target.value)} /></label>
    <label>{t('E-mail')}<input required type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>
    {error && <p className="hold urgent" role="alert">{error}</p>}
    <button className="btn">{action}</button>
  </form>
}
