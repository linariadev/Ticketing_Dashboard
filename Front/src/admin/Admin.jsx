import { useEffect, useState } from 'react'
import { NavLink, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { LayoutDashboard, CalendarDays, Ticket, LogOut, Eye, Pencil, Trash2 } from 'lucide-react'
import Poster from '../Poster'
import { useLive } from '../live'
import './admin.css'

async function call(path, method = 'GET', body) {
  const r = await fetch('/api' + path, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'X-Admin-Token': sessionStorage.getItem('adminToken') || '' } })
  if (r.status === 401 && path !== '/admin/login') { sessionStorage.removeItem('adminToken'); location.assign('/admin') }
  const data = await r.json().catch(() => null)
  if (!r.ok) throw new Error(r.status === 409 ? 'This event has reservations and cannot be deleted.' : data?.message || `Request failed (${r.status})`)
  return data
}
function useData(path) {
  const [data, setData] = useState(), [error, setError] = useState('')
  const load = () => call(path).then(setData, e => setError(e.message))
  useEffect(() => { load() }, [path])
  // Recharge après chaque achat ou changement d'événement, et à la reconnexion
  useLive(m => { if (['seats', 'events', 'open'].includes(m.type)) load() })
  return [data, load, error]
}
const Pic = ({ e }) => <Poster e={{ ...e, teams: e.teams?.split(',').map(t => { const [name, flag] = t.split(':'); return { name, flag } }), wiki: e.wiki?.split('|') }} />
const shrink = file => createImageBitmap(file).then(img => {
  const k = Math.min(1, 900 / img.width), c = Object.assign(document.createElement('canvas'), { width: img.width * k, height: img.height * k })
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', 0.8)
})
const date = d => new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
const Badge = ({ s }) => <span className={'badge ' + s.toLowerCase()}>{s}</span>
const Modal = ({ children, close }) => <div className="veil" onClick={close}><div className="box" onClick={e => e.stopPropagation()}>{children}<button onClick={close}>Close</button></div></div>

export default function Admin() {
  const [token, setToken] = useState(sessionStorage.getItem('adminToken'))
  const [leaving, setLeaving] = useState(false)
  const { pathname } = useLocation()
  if (!token) return <Login done={t => { sessionStorage.setItem('adminToken', t); setToken(t) }} />
  return <div className="adm">
    <aside>
      <h2>ArenaPass Maroc</h2>
      <NavLink to="/admin" end><LayoutDashboard size={18} />Dashboard</NavLink>
      <NavLink to="/admin/events"><CalendarDays size={18} />Events Management</NavLink>
      <NavLink to="/admin/reservations"><Ticket size={18} />Reservations Management</NavLink>
      <button onClick={() => setLeaving(true)}><LogOut size={18} />Logout</button>
    </aside>
    <main>{pathname.endsWith('events') ? <Events /> : pathname.endsWith('reservations') ? <Reservations /> : <Dashboard />}</main>
    {leaving && <Modal close={() => setLeaving(false)}><h3>Confirm Logout</h3><p>Are you sure you want to logout from the Admin Panel?</p>
      <button className="main" onClick={() => { sessionStorage.removeItem('adminToken'); setToken(null); setLeaving(false) }}>Logout</button></Modal>}
  </div>
}

function Login({ done }) {
  const [error, setError] = useState('')
  const submit = e => { e.preventDefault(); call('/admin/login', 'POST', Object.fromEntries(new FormData(e.target))).then(d => done(d.token), () => setError('Wrong email or password.')) }
  return <div className="adm login"><form className="card" onSubmit={submit}>
    <h2>ArenaPass Maroc</h2><h3>Welcome Back!</h3><p>Sign in to manage your platform</p>
    <input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
    {error && <p role="alert">{error}</p>}<button className="main">Login</button>
  </form></div>
}

function Donut({ title, data = {}, onClick }) {
  const rows = Object.entries(data), total = rows.reduce((s, r) => s + r[1], 0), colors = ['#9b1c2e', '#f6a04d', '#f98080', '#888']
  let a = 0
  const stops = rows.map(([, v], i) => `${colors[i % 4]} ${a}% ${a += v * 100 / (total || 1)}%`).join()
  return <section className="card" onClick={onClick}><h3>{title}</h3><div className="row">
    <div className="donut" style={{ background: total ? `conic-gradient(${stops})` : '#ddd' }}><b>{total}</b></div>
    <ul>{rows.map(([k, v], i) => <li key={k} style={{ color: colors[i % 4] }}>{k} {Math.round(v * 100 / (total || 1))}%</li>)}</ul></div></section>
}

function Dashboard() {
  const [d, , error] = useData('/admin/dashboard'), go = useNavigate()
  if (!d) return <p>{error || 'Loading…'}</p>
  return <>
    <h1>Admin Dashboard</h1>
    <div className="grid">{[['Tickets Sold', d.tickets], ['Active Events', d.activeEvents], ['Users', d.users], ['Revenue', d.revenue.toLocaleString() + ' DH']].map(([k, v]) => <div className="card" key={k}><h2>{v}</h2>{k}</div>)}</div>
    <div className="grid two">
      <section className="card"><h3>Top-Selling Events</h3><button onClick={() => go('/admin/events?sort=sold')}>View all</button>
        {d.top.map(e => <div className="row" key={e.id}><div className="thumb"><Pic e={e} /></div><span>{e.title}<br />{e.sold} tickets sold</span><b>{Math.round(e.sold * 100 / (d.tickets || 1))}%</b></div>)}</section>
      <Donut title="Ticket by Event Type %" data={d.byCategory} />
      <section className="card"><h3>Upcoming Events</h3><button onClick={() => go('/admin/events?status=Upcoming')}>View all</button>
        <div className="grid">{d.upcoming.map(e => <div key={e.id}><div className="poster"><Pic e={e} /></div><b>{e.title}</b><br />{date(e.startDateTime)}</div>)}</div></section>
      <Donut title="Reservation Status" data={d.byStatus} onClick={() => go('/admin/reservations')} />
    </div>
  </>
}

function Events() {
  const [list, load, error] = useData('/admin/events'), [rooms] = useData('/rooms'), [params] = useSearchParams()
  const [q, setQ] = useState(''), [cat, setCat] = useState(''), [status, setStatus] = useState(params.get('status') || '')
  const [modal, setModal] = useState(null), [msg, setMsg] = useState('')
  if (!list) return <p>{error || 'Loading…'}</p>
  const shown = list.filter(e => e.title.toLowerCase().includes(q.toLowerCase()) && (!cat || e.category === cat) && (!status || e.status === status))
  if (params.get('sort') === 'sold') shown.sort((a, b) => b.sold - a.sold)
  const view = e => call(`/admin/events/${e.id}/prices`).then(prices => setModal({ e, prices }), x => setMsg(x.message))
  const remove = e => call(`/admin/events/${e.id}`, 'DELETE').then(() => { setModal(null); load() }, x => { setModal(null); setMsg(x.message) })
  const save = async ev => {
    ev.preventDefault()
    const { file, ...f } = Object.fromEntries(new FormData(ev.target)), id = modal.form.id
    if (file.size) f.photo = await shrink(file)
    call('/admin/events' + (id ? '/' + id : ''), id ? 'PUT' : 'POST', f).then(() => { setModal(null); load() }, x => setMsg(x.message))
  }
  const f = modal?.form
  return <>
    <h1>Events Management</h1><button className="main" onClick={() => setModal({ form: {} })}>+ Add Event</button>
    <div className="grid">{[['Total Events', list.length], ['Upcoming', list.filter(e => e.status === 'Upcoming').length], ['Completed', list.filter(e => e.status === 'Completed').length]].map(([k, v]) => <div className="card" key={k}><h2>{v}</h2>{k}</div>)}</div>
    <div className="bar"><input placeholder="Search events…" value={q} onChange={e => setQ(e.target.value)} />
      <select value={cat} onChange={e => setCat(e.target.value)}><option value="">All Categories</option>{[...new Set(list.map(e => e.category))].map(c => <option key={c}>{c}</option>)}</select>
      <select value={status} onChange={e => setStatus(e.target.value)}><option value="">All Statuses</option>{['Upcoming', 'Ongoing', 'Completed', 'Cancelled', 'Draft'].map(s => <option key={s}>{s}</option>)}</select></div>
    {msg && <p role="alert">{msg}</p>}
    <div className="card scroll"><table><thead><tr>{['Poster', 'Event', 'Category', 'Date & Time', 'Venue', 'Tickets Sold', 'Capacity', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{shown.map(e => <tr key={e.id}><td><div className="thumb"><Pic e={e} /></div></td><td>{e.title}</td><td>{e.category}</td><td>{date(e.startDateTime)}</td><td>{e.venue}</td><td>{e.sold}</td><td>{e.capacity}</td><td><Badge s={e.status} /></td>
        <td className="row"><button title="View" onClick={() => view(e)}><Eye size={16} /></button><button title="Edit" onClick={() => setModal({ form: e })}><Pencil size={16} /></button><button title="Delete" onClick={() => setModal({ del: e })}><Trash2 size={16} /></button></td></tr>)}</tbody></table></div>
    {modal && <Modal close={() => setModal(null)}>
      {modal.e && <><h3>{modal.e.title}</h3><div className="poster"><Pic e={modal.e} /></div><p>{modal.e.description}</p><p>{modal.e.venue}, {date(modal.e.startDateTime)}</p><p>{modal.e.sold} / {modal.e.capacity} tickets sold</p>{modal.prices.map(p => <p key={p.price}>{p.price} DH: {p.seats} seats</p>)}</>}
      {modal.del && <><h3>Delete {modal.del.title}?</h3><button className="main" onClick={() => remove(modal.del)}>Delete</button></>}
      {f && <form onSubmit={save}>
        <input name="title" placeholder="Title" defaultValue={f.title} required /><textarea name="description" placeholder="Description" defaultValue={f.description} />
        <select name="category" defaultValue={f.category}>{[...new Set([f.category, 'football', 'basket', 'concert'].filter(Boolean))].map(c => <option key={c}>{c}</option>)}</select>
        <select name="city" defaultValue={f.city || 'Casablanca'}>{['Casablanca', 'Rabat', 'Tanger', 'Marrakech', 'Agadir', 'Fès', 'Benslimane'].map(c => <option key={c}>{c}</option>)}</select>
        <label>Poster <input name="file" type="file" accept="image/*" /></label>
        <input name="startDateTime" type="datetime-local" defaultValue={f.startDateTime?.slice(0, 16)} required />
        {!f.id && <><select name="roomId" required>{rooms?.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select><input name="price" type="number" min="0" placeholder="Price (DH)" required /></>}
        <button className="main">Save event</button></form>}
    </Modal>}
  </>
}

function Reservations() {
  const [list, , error] = useData('/admin/reservations'), [f, setF] = useState({}), [open, setOpen] = useState(null)
  if (!list) return <p>{error || 'Loading…'}</p>
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const shown = list.filter(r => (!f.id || String(r.id).includes(f.id.replace(/\D/g, ''))) && (!f.user || r.user.toLowerCase().includes(f.user.toLowerCase()))
    && (!f.event || r.event === f.event) && (!f.status || r.status === f.status) && (!f.from || r.date.slice(0, 10) >= f.from) && (!f.to || r.date.slice(0, 10) <= f.to))
  const exportCsv = () => {
    const rows = [['ID', 'User', 'Event', 'Tickets', 'Seats', 'Total', 'Date', 'Status'], ...shown.map(r => [r.id, r.user, r.event, r.tickets, r.seats.join(' / '), r.total, r.date, r.status])]
    const csv = rows.map(x => x.map(v => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`).join()).join('\n')
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'reservations.csv' }).click()
  }
  return <>
    <h1>Reservations Management</h1><button onClick={exportCsv}>Export CSV</button>
    <div className="bar"><input placeholder="Reservation ID" onChange={set('id')} /><input placeholder="User" onChange={set('user')} />
      <select onChange={set('event')}><option value="">All Events</option>{[...new Set(list.map(r => r.event))].map(x => <option key={x}>{x}</option>)}</select>
      <select onChange={set('status')}><option value="">All Statuses</option>{['PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED'].map(x => <option key={x}>{x}</option>)}</select>
      <input type="date" aria-label="From" onChange={set('from')} /><input type="date" aria-label="To" onChange={set('to')} /></div>
    <div className="card scroll"><table><thead><tr>{['Reservation ID', 'User', 'Event', 'Tickets', 'Seats', 'Total Price', 'Date', 'Status', 'Actions'].map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{shown.map(r => <tr key={r.id}><td>#RES{r.id}</td><td>{r.user}</td><td>{r.event}</td><td>{r.tickets}</td><td>{r.seats.join(', ')}</td><td>{r.total} DH</td><td>{date(r.date)}</td><td><Badge s={r.status} /></td><td><button title="View Details" onClick={() => setOpen(r)}><Eye size={16} /></button></td></tr>)}</tbody></table></div>
    {open && <Modal close={() => setOpen(null)}><h3>#RES{open.id}</h3><p>{open.user}, {open.email}</p><p>{open.event}, {date(open.date)}</p><p>{open.total} DH <Badge s={open.status} /></p>
      {open.items.map(i => <div className="row" key={i.seat}><span>{i.seat}, {i.price} DH</span>{i.code && <img alt={'QR ' + i.code} width="90" src={'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(location.origin + '/api/tickets/' + i.code + '/verify')} />}</div>)}</Modal>}
  </>
}
