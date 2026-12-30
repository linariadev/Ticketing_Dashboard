import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, useStore } from './api'
import { t } from './i18n'
import Identity from './Identity'
import { LiveUsage, useLive } from './live'

// File d'attente réelle : le serveur n'admet qu'un nombre limité d'acheteurs à la fois
export default function WaitingRoom({ children }) {
  const { user } = useStore()
  const [state, setState] = useState('WAITING')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  const check = useRef(() => {})
  // Dès que l'occupation change, on revérifie son tour
  useLive(m => { if (m.type === 'usage') check.current() })

  useEffect(() => {
    if (!user.id) return
    let live = true, timer
    const path = `/bookings/admission/${user.id}`
    const handle = status => {
      if (!live) return
      setState(status.state)
      clearTimeout(timer)
      check.current = () => {}
      if (status.state !== 'WAITING') return
      const recheck = () => api(path).then(handle).catch(fail)
      check.current = recheck
      timer = setTimeout(recheck, 5000) // secours si le WebSocket est coupé
    }
    const fail = e => live && setError(e.message)
    setError('')
    setState('WAITING')
    sessionStorage.setItem('admitted', user.id)
    api(path, { method: 'POST' }).then(handle).catch(fail) // la requête reste ouverte tant qu'il n'y a pas de place
    return () => { live = false; clearTimeout(timer); check.current = () => {} }
  }, [user.id, attempt])

  if (!user.id) return <Identity title={t('Identifiez-vous pour réserver')} />
  if (state === 'ACTIVE') return children
  if (error || state === 'NONE') return <div className="queue box">
    <h2>{error || t('Vous avez quitté la file d’attente.')}</h2><br />
    <button className="btn" onClick={() => setAttempt(attempt + 1)}>{t('Réessayer')}</button>
  </div>
  return <div className="queue box">
    <div className="queue-spinner" />
    <h2>{t('Vous êtes dans la file d’attente')}</h2>
    <p>{t('Ne fermez pas cette page, votre tour arrive.')}</p><br />
    <LiveUsage />
    <Link className="ghost" to="/events">{t('Quitter la file')}</Link>
  </div>
}
