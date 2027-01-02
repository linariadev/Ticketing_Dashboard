import { money, t } from '../i18n'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, useStore, useLatest, formatDate } from '../api'
import Arena, { stadiumSeats, courtSeats } from '../Arena'
import TangerStadium from '../TangerStadium'
import HoldTimer from '../HoldTimer'
import { LiveUsage, useLive } from '../live'

const MAX = 4 // même limite que le serveur
const SEAT_HOLD_MS = 90 * 1000 // 1 min 30 sec pour choisir ses places

export default function Seats() {
  const { events, user } = useStore()
  const e = events.find(x => x.id === Number(useParams().id))
  const [seats, setSeats] = useState(null)
  const [selected, setSelected] = useState([]) // identifiants des places
  const [picked, setPicked] = useState([])     // places choisies dans le stade 3D
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [seatDeadline] = useState(() => Date.now() + SEAT_HOLD_MS)
  const navigate = useNavigate()
  const is3d = e?.layout === 'tanger3d'

  const latest = useLatest()
  const load = () => {
    const current = latest()
    return api(`/events/${e.id}/seats`).then(list => {
      if (!current()) return
      // les places 3D ont des codes longs ; les autres plans n'utilisent que les rangées A, B, C…
      setSeats(is3d ? list : list.filter(s => s.rowLabel.length === 1))
      setSelected(ids => ids.filter(id => list.some(s => s.id === id && s.status === 'AVAILABLE')))
    }).catch(x => current() && setError(x.message))
  }

  // Plan rechargé dès qu'une place change, et après une reconnexion
  useLive(m => { if (e && (m.type === 'open' || (m.type === 'seats' && m.eventId === e.id))) load() })

  useEffect(() => {
    if (!e) return
    let timer
    // Une réservation non payée pour cet événement est annulée avant d'en refaire une
    api(`/bookings/user/${user.id}`)
      .then(all => Promise.all(all.filter(r => r.eventId === e.id && r.status === 'PENDING')
        .map(r => api(`/bookings/${r.id}/cancel`, { method: 'POST' }))))
      .catch(() => {})
      .finally(() => { load(); timer = setInterval(load, 15000) }) // secours si le WebSocket est coupé
    return () => clearInterval(timer)
  }, [e?.id])

  const taken = useMemo(() => (seats || []).filter(s => s.status !== 'AVAILABLE').map(s => ({ label: s.label, status: s.status })), [seats])
  if (!e) return <p>{t('Événement introuvable.')}</p>
  if (!seats) return <p>{error || t('Chargement du plan de salle…')}</p>

  const visual = e.layout === 'court' ? courtSeats : e.layout === 'stadium' ? stadiumSeats : null
  const shown = visual?.slice(0, seats.length).map((s, i) => ({ ...s, id: seats[i].id, busy: seats[i].status !== 'AVAILABLE' }))
  const price3d = seat => e.price * (seat.tier === 'Bas' ? 2 : 1)
  const chosen = seats.filter(s => selected.includes(s.id))
  const count = is3d ? picked.length : chosen.length
  const total = is3d ? picked.reduce((sum, p) => sum + price3d(p), 0) : chosen.reduce((sum, s) => sum + Number(s.price), 0)
  const prices = [...new Set(seats.map(s => Number(s.price)))].sort((a, b) => b - a)
  const zone = price => `z${[0, 96, 216][prices.indexOf(price)] ?? 216}`
  const zoneName = price => t(['Or', 'Argent', 'Normal'][prices.indexOf(price)] || 'Normal')
  const toggle = id => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : s.length < MAX ? [...s, id] : s)

  const confirm = async () => {
    setBusy(true); setError('')
    try {
      const ids = is3d ? await api(`/events/${e.id}/seats/resolve`, { method: 'POST', body: picked.map(p => p.label) }) : selected
      const r = await api('/bookings', { method: 'POST', body: { userId: user.id, eventId: e.id, eventSeatIds: ids } })
      const duration = new Date(r.expiresAt) - new Date(r.createdAt)
      navigate('/checkout', { state: { reservationId: r.id, eventId: e.id, duration, deadline: Date.now() + duration } })
    } catch (x) {
      if (x.status === 403) return location.reload() // admission expirée : retour dans la file
      setError(x.message); setBusy(false); load()
    }
  }

  return <>
    <Link to={`/events/${e.id}`}>{t('← Retour')}</Link>
    <HoldTimer deadline={seatDeadline} duration={SEAT_HOLD_MS} label={t('Temps restant pour choisir vos places')} onExpire={() => navigate(`/events/${e.id}`, { replace: true, state: { expired: true } })} />
    <LiveUsage />
    <div className={`seats-layout ${is3d ? 'wide' : ''}`}>
      <div><h2>{t('Sélection de vos sièges')}</h2><p><b>{e.title}</b> · {e.venue}, {e.city} · {formatDate(e.date)}</p>
        {is3d ? <TangerStadium taken={taken} onChange={setPicked} />
          : shown ? <Arena basket={e.layout === 'court'} seats={shown} selected={selected} toggle={toggle} price={e.price} />
          : <><div className="stage">{t(e.category === 'concert' ? 'SCÈNE' : 'TERRAIN')}</div>
            <div id="map">{seats.map(s => <button key={s.id} disabled={s.status !== 'AVAILABLE'} aria-label={t('Siège {label}', { label: s.label })} title={`${s.label}, ${zoneName(Number(s.price))} : ${money(s.price)}`}
              className={`seat ${zone(Number(s.price))} ${s.status !== 'AVAILABLE' ? 'busy' : ''} ${selected.includes(s.id) ? 'sel' : ''}`} onClick={() => toggle(s.id)} />)}</div></>}
        <p><i className="dot" />{t('Disponible')} <i className="dot sel" />{t('Sélectionné')} <i className="dot busy" />{t('Occupé')}</p></div>
      <div className="box summary"><h3>{e.title}</h3><p className="row"><span>{t('seats_count_max', { count, max: MAX })}</span><b>{money(total)}</b></p>
        {is3d ? <>
          <p className="legend z0">{t('Tribune basse : {price}', { price: money(e.price * 2) })}</p><p className="legend z96">{t('Tribune haute : {price}', { price: money(e.price) })}</p>
          <ul>{picked.map(p => <li key={p.id}>{p.label}, {money(price3d(p))}</li>)}</ul>
        </> : <>{prices.map(p => <p key={p} className={`legend ${zone(p)}`}>{zoneName(p)} : {money(p)}</p>)}
          <ul>{chosen.map(s => <li key={s.id}>{s.label}, {money(s.price)}</li>)}</ul></>}
        {error && <p className="hold urgent" role="alert">{error}</p>}
        <button className="btn" disabled={!count || busy} onClick={confirm}>{t('Passer au paiement')}</button></div>
    </div>
  </>
}
