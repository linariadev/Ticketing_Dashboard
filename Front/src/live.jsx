import { useEffect, useRef, useState } from 'react'
import { t } from './i18n'

// Une seule connexion WebSocket partagée, rouverte automatiquement
const listeners = new Set()
let socket, usage = null

function emit(message) { listeners.forEach(f => f(message)) }

function connect() {
  socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws`)
  socket.onopen = () => emit({ type: 'open' })
  socket.onmessage = e => {
    const message = JSON.parse(e.data)
    if (message.type === 'usage') usage = message
    emit(message)
  }
  socket.onclose = () => {
    socket = null
    usage = null
    emit({ type: 'close' })
    if (listeners.size) setTimeout(() => { if (!socket && listeners.size) connect() }, 1000)
  }
}

export function useLive(onMessage) {
  const handler = useRef(onMessage)
  handler.current = onMessage
  useEffect(() => {
    const listener = m => handler.current(m)
    listeners.add(listener)
    if (!socket) connect()
    else if (usage) listener(usage)
    return () => { listeners.delete(listener) }
  }, [])
}

// Occupation en direct : qui réserve, combien de places libres dans la file
export function LiveUsage() {
  const [state, setState] = useState(usage)
  useLive(m => { if (m.type === 'usage') setState(m); if (m.type === 'close') setState(null) })
  if (!state) return <div className="usage box">{t('Connexion en direct…')}</div>
  const { active, waiting, capacity } = state
  return <div className="usage box" role="status">
    <div className="row"><b>{t('{active} / {capacity} personnes en réservation', { active, capacity })}</b><span className="live">{t('En direct')}</span></div>
    <div className="usage-slots" aria-hidden="true">{Array.from({ length: capacity }, (_, i) => <i key={i} className={i < active ? 'on' : ''} />)}</div>
    <small>{t('{free} place(s) libre(s) · {waiting} en attente', { free: Math.max(0, capacity - active), waiting })}</small>
  </div>
}
