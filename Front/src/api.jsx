import { createContext, useContext, useEffect, useState } from 'react'

import { dateLocale, t } from './i18n'
import { useLive } from './live'

export const categories = { football: 'Football', basket: 'Basket', concert: 'Concerts' }
export const formatDate = d => new Date(d).toLocaleString(dateLocale(), { dateStyle: 'long', timeStyle: 'short' })

export async function api(path, { method = 'GET', body, ...options } = {}) {
  const response = await fetch(`/api${path}`, { method, ...options, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body && JSON.stringify(body) })
  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) throw Object.assign(new Error(data?.message || t('Le serveur ne répond pas. Réessayez.')), { status: response.status })
  return data
}

const toEvent = e => ({
  id: e.id, title: e.title, date: e.startDateTime, venue: e.roomName, city: e.city || '', category: categories[e.category] ? e.category : 'concert', photo: e.photo,
  price: Number(e.price || 0), layout: e.layout,
  teams: e.teams?.split(',').map(t => { const [name, flag] = t.split(':'); return { name, flag } }),
  wiki: e.wiki?.split('|'),
})

function useStored(key, initial) {
  const [value, set] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) ?? initial } catch { return initial } })
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value])
  return [value, set]
}
const Store = createContext()
export const useStore = () => useContext(Store)
export function StoreProvider({ children }) {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState(false)
  const [favorites, setFavorites] = useStored('favorites', [])
  const [user, setUser] = useStored('account', { name: '', email: '', city: '' })

  // Un échec de rechargement garde la liste déjà affichée
  const loadEvents = () => api('/events?status=PUBLISHED').then(list => { setEvents(list.map(toEvent).sort((a, b) => a.id - b.id)); setError(false) })
    .catch(() => setEvents(current => { if (!current) setError(true); return current }))
  useEffect(() => { loadEvents() }, [])
  // Liste relue quand le serveur signale un changement, et après une reconnexion
  useLive(m => { if (m.type === 'events' || m.type === 'open') loadEvents() })
  // Le compte enregistré n'existe peut-être plus dans la base
  useEffect(() => {
    if (!user.id) return
    api(`/users/${user.id}`).then(u => { if (u.email !== user.email) setUser({ ...user, id: undefined }) })
      .catch(e => { if (e.status === 404) setUser({ ...user, id: undefined }) })
  }, [])

  // Retrouve le compte par e-mail, sinon le crée
  const login = async (name, email) => {
    const found = await api(`/users/by-email?email=${encodeURIComponent(email)}`).catch(e => { if (e.status === 404) return null; throw e })
    const account = found || await api('/users', { method: 'POST', body: { name, email } })
    setUser(u => ({ ...u, id: account.id, name: account.name, email: account.email }))
  }

  if (error) return <main>{t('Impossible de charger les événements. Rechargez la page.')}</main>
  if (!events) return <main>{t('Chargement…')}</main>
  const flip = set => id => set(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id])
  return <Store.Provider value={{ events, favorites, toggleFavorite: flip(setFavorites), user, setUser, login }}>{children}</Store.Provider>
}

// Réservations confirmées de l'utilisateur, lues dans la base
export function useBookings() {
  const { user } = useStore()
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const load = () => {
    if (!user.id) return setList([])
    api(`/bookings/user/${user.id}`)
      .then(all => setList(all.filter(r => r.status === 'CONFIRMED').map(toBooking)))
      .catch(e => setError(e.message))
  }
  useEffect(load, [user.id])
  return { bookings: list, error, reload: load }
}

// Tous les billets mis en revente (visible par tous les utilisateurs)
export function useResaleListings() {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const load = () => {
    api('/bookings/resale')
      .then(all => setList(all.map(toBooking)))
      .catch(e => setError(e.message))
  }
  useEffect(load, [])
  return { listings: list, error, reload: load }
}

export const toBooking = r => ({
  id: r.id, userId: r.userId, eventId: r.eventId, count: r.items.length, total: Number(r.totalAmount),
  resale: Boolean(r.forResale),
  seats: r.items.map(i => i.seatLabel), codes: r.items.map(i => i.ticketCode).filter(Boolean),
})
