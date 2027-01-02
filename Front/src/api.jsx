import { createContext, useContext, useEffect, useRef, useState } from 'react'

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
// Plusieurs lectures peuvent se croiser : une réponse partie avant celle déjà affichée est ignorée.
export function useLatest() {
  const order = useRef({ sent: 0, shown: 0 })
  return useRef(() => {
    const id = ++order.current.sent
    return () => id > order.current.shown && (order.current.shown = id, true)
  }).current
}

const GUEST = { name: '', email: '', city: '' }
const toUser = u => u ? { id: u.id, name: u.name, email: u.email, city: u.city || '' } : GUEST

const Store = createContext()
export const useStore = () => useContext(Store)
export function StoreProvider({ children }) {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState(false)
  const [favorites, setFavorites] = useStored('favorites', [])
  // Le compte connecté vient de la session du serveur ; null tant qu'elle n'est pas lue
  const [user, setUser] = useState(null)
  const latestEvents = useLatest()

  // Un échec de rechargement garde la liste déjà affichée
  const loadEvents = () => {
    const current = latestEvents()
    return api('/events?status=PUBLISHED').then(list => { if (current()) { setEvents(list.map(toEvent).sort((a, b) => a.id - b.id)); setError(false) } })
      .catch(() => setEvents(shown => { if (!shown) setError(true); return shown }))
  }
  useEffect(() => { loadEvents() }, [])
  // Liste relue quand le serveur signale un changement, et après une reconnexion
  useLive(m => { if (m.type === 'events' || m.type === 'open') loadEvents() })
  useEffect(() => {
    localStorage.removeItem('account') // ancien compte gardé dans le navigateur
    api('/session').then(u => setUser(toUser(u))).catch(() => setUser(GUEST))
  }, [])

  // Retrouve le compte par e-mail (sinon le crée) et ouvre la session
  const login = async (name, email) => setUser(toUser(await api('/session', { method: 'POST', body: { name, email } })))
  const logout = async () => { await api('/session', { method: 'DELETE' }); setUser(GUEST) }
  const saveProfile = async (name, city) => {
    try { setUser(toUser(await api('/session', { method: 'PUT', body: { name, city } }))) }
    catch (x) { if (x.status === 401) setUser(GUEST); throw x }
  }

  if (error) return <main>{t('Impossible de charger les événements. Rechargez la page.')}</main>
  if (!events || !user) return <main>{t('Chargement…')}</main>
  const flip = set => id => set(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id])
  return <Store.Provider value={{ events, favorites, toggleFavorite: flip(setFavorites), user, login, logout, saveProfile }}>{children}</Store.Provider>
}

// Réservations confirmées de l'utilisateur, lues dans la base
export function useBookings() {
  const { user } = useStore()
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const latest = useLatest()
  const load = () => {
    const current = latest()
    if (!user.id) return current() && setList([])
    api(`/bookings/user/${user.id}`)
      .then(all => current() && setList(all.filter(r => r.status === 'CONFIRMED').map(toBooking)))
      .catch(e => current() && setError(e.message))
  }
  useEffect(load, [user.id])
  return { bookings: list, error, reload: load }
}

// Tous les billets mis en revente (visible par tous les utilisateurs)
export function useResaleListings() {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const latest = useLatest()
  const load = () => {
    const current = latest()
    api('/bookings/resale')
      .then(all => current() && setList(all.map(toBooking)))
      .catch(e => current() && setError(e.message))
  }
  useEffect(load, [])
  return { listings: list, error, reload: load }
}

export const toBooking = r => ({
  id: r.id, userId: r.userId, eventId: r.eventId, count: r.items.length, total: Number(r.totalAmount),
  resale: Boolean(r.forResale),
  seats: r.items.map(i => i.seatLabel), codes: r.items.map(i => i.ticketCode).filter(Boolean),
})
