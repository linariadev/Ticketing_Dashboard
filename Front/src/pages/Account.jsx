import { useState } from 'react'
import { money, t } from '../i18n'
import { Link, Navigate, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { api, useStore, useBookings, formatDate } from '../api'
import { EventList } from '../components'
import Poster from '../Poster'

export function Confirmation() {
  const booking = useLocation().state
  const e = useStore().events.find(x => x.id === booking?.eventId)
  if (!e) return <p>{t('Aucune réservation récente.')} <Link to="/events">{t('Voir les événements')}</Link></p>
  return <div className="center" style={{ margin: 'auto' }}><div className="check">✓</div><h2>{t('Réservation confirmée !')}</h2>
    <div className="box"><b>{e.title}</b><br />{formatDate(e.date)}<br />{t('seats_count', { count: booking.count })}, {money(booking.total)}</div><br />
    <Link className="btn" to="/account/reservations">{t('Voir mes réservations')}</Link></div>
}

function Profile() {
  const { user, logout, saveProfile } = useStore()
  const [name, setName] = useState(user.name)
  const [city, setCity] = useState(user.city)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  if (!user.id) return <Navigate to="/login" replace state={{ from: '/account/profile' }} />
  const save = e => {
    e.preventDefault(); setMessage(''); setError('')
    saveProfile(name.trim(), city.trim()).then(() => setMessage(t('Profil enregistré.'))).catch(x => setError(x.message))
  }
  const change = () => logout().then(() => navigate('/login')).catch(x => setError(x.message))
  return <form className="box col checkout" onSubmit={save}>
    <h2>{t('Compte connecté')}</h2><p>{user.email}</p>
    <label>{t('Nom')}<input required maxLength={255} value={name} onChange={e => { setName(e.target.value); setMessage('') }} /></label>
    <label>{t('Ville')}<input maxLength={255} value={city} onChange={e => { setCity(e.target.value); setMessage('') }} /></label>
    {error && <p className="hold urgent" role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    <button className="btn">{t('Enregistrer')}</button>
    <button type="button" className="ghost" onClick={change}>{t('Changer de compte')}</button>
  </form>
}

export default function Account({ tab }) {
  const { events, favorites, user, logout } = useStore()
  const navigate = useNavigate()
  const { bookings, error, reload } = useBookings()
  const [failure, setFailure] = useState('')
  const toggleResale = id => {
    setFailure('')
    api(`/bookings/${id}/resale`, { method: 'POST' }).then(reload).catch(e => setFailure(e.message))
  }
  const cancel = id => {
    if (!window.confirm(t('Annuler cette réservation et ses billets ?'))) return
    api(`/bookings/${id}/cancel`, { method: 'POST' }).then(reload).catch(e => setFailure(e.message))
  }
  return <div className="account">
    <nav>{[['reservations', 'Mes réservations'], ['profile', 'Mon profil'], ['favorites', 'Mes favoris'], ['settings', 'Paramètres']].map(([to, l]) =>
      <NavLink key={to} to={`/account/${to}`} className={({ isActive }) => isActive ? 'on' : ''}>{t(l)}</NavLink>)}</nav>
    <section>
      {tab === 'reservations' && <><h2>{t('Mes réservations')}</h2>
        {(error || failure) && <p className="hold urgent" role="alert">{error || failure}</p>}
        {!bookings ? <p>{t('Chargement…')}</p> : !bookings.length && <p>{t('Aucune réservation.')} <Link to="/events">{t('Voir les événements')}</Link></p>}
        {bookings?.map(b => { const e = events.find(x => x.id === b.eventId); return e && <div key={b.id} className="box item"><div className="mini"><Poster e={e} /></div>
          <div><b>{e.title}</b><br />{formatDate(e.date)}<br />{t('seats_count', { count: b.count })}, {money(b.total)}{b.seats.map((s, i) => <small key={s} style={{ display: 'block' }}>{s} · {b.codes[i]}</small>)}</div>
          {b.codes.map((code, i) => {
            const seat = b.seats[i] || ''
            const qs = new URLSearchParams({
              code,
              event: String(e.id),
              seat,
              holder: user.name || '',
              order: String(b.id),
              price: String(b.count ? (b.total / b.count).toFixed(2) : e.price),
            }).toString()
            const ticketUrl = `${window.location.origin}/ticket?${qs}`
            return <Link key={code} to={`/ticket?${qs}`} title={t('Ouvrir le billet')}>
              <img className="qr" alt={`${t('Billet QR')} ${code}`} src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(ticketUrl)}`} />
            </Link>
          })}
          <button className="ghost" onClick={() => toggleResale(b.id)}>{t(b.resale ? 'Retirer de la revente' : 'Revendre')}</button>
          <button className="ghost" onClick={() => cancel(b.id)}>{t('Annuler')}</button></div> })}</>}
      {tab === 'profile' && <div className="col"><h2>{t('Mon profil')}</h2><Profile key={user.id} /></div>}
      {tab === 'favorites' && <><h2>{t('Mes favoris')}</h2><EventList items={events.filter(e => favorites.includes(e.id))} empty={t('Aucun favori pour le moment.')} /></>}
      {tab === 'settings' && <div className="col"><h2>{t('Paramètres')}</h2><button className="ghost" onClick={() => logout().catch(() => {}).then(() => { localStorage.clear(); sessionStorage.clear(); navigate('/login'); location.reload() })}>{t('Me déconnecter et effacer mes données locales')}</button></div>}
    </section>
  </div>
}
