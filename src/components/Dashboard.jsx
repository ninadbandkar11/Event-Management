import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarDays, Check, CircleDashed, Clock3, MapPin, Plus, Ticket, Users, WalletCards } from 'lucide-react';
import { api } from '../lib/api.js';
import { formatDate } from '../data/events.js';
import FluxBackdrop from './FluxBackdrop.jsx';

const rows = (value) => Array.isArray(value) ? value : value?.results ?? value?.data ?? [];
const count = (value) => Number.isFinite(value?.count) ? value.count : rows(value).length;

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [counts, setCounts] = useState({ bookings: 0, tickets: 0, vendors: 0, sponsors: 0 });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);
  const [form, setForm] = useState({ event_name: '', category_id: '1', venue_id: '1', start_datetime: '', end_datetime: '', description: '', event_status: 'Planned' });

  useEffect(() => {
    Promise.all([
      api.events.list().then((data) => setItems(rows(data))).catch((requestError) => setLoadError(requestError.message)),
      api.resources.categories.list().then((data) => setCategories(rows(data))).catch((requestError) => setLoadError(requestError.message)),
      api.resources.venues.list().then((data) => setVenues(rows(data))).catch((requestError) => setLoadError(requestError.message)),
      Promise.allSettled([api.resources.bookings.list(), api.resources.tickets.list(), api.resources.vendors.list(), api.resources.sponsors.list()]).then((results) => {
      const values = results.map((result) => result.status === 'fulfilled' ? count(result.value) : 0);
      setCounts({ bookings: values[0], tickets: values[1], vendors: values[2], sponsors: values[3] });
      }),
    ]).finally(() => setLoading(false));
  }, [refresh]);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const saveEvent = async (event) => {
    event.preventDefault(); setSaved(false); setError('');
    if (api.mode === 'offline') { setError('Configure VITE_API_BASE_URL or enable seed data to save events.'); return; }
    try {
      const payload = { ...form, category_id: Number(form.category_id), venue_id: Number(form.venue_id), start_datetime: new Date(form.start_datetime).toISOString(), end_datetime: new Date(form.end_datetime).toISOString() };
      const created = await api.events.create(payload);
      setItems((current) => [created, ...current]); setSaved(true);
    } catch (requestError) { setError(requestError.message); }
  };

  const metrics = [
    { label: 'Events in workspace', value: items.length, hint: api.mode === 'backend' ? 'Synced from your API' : api.mode === 'seed' ? 'Local preview records' : 'Configure the backend', icon: CalendarDays, tone: 'green' },
    { label: 'Bookings', value: counts.bookings, hint: api.mode === 'backend' ? 'Across all events' : api.mode === 'seed' ? 'Local preview records' : 'Configure the backend', icon: Ticket, tone: 'orange' },
    { label: 'Tickets issued', value: counts.tickets, hint: api.mode === 'backend' ? 'Issued to date' : api.mode === 'seed' ? 'Local preview records' : 'Configure the backend', icon: WalletCards, tone: 'blue' },
    { label: 'Event partners', value: counts.vendors + counts.sponsors, hint: `${counts.vendors} vendors · ${counts.sponsors} sponsors`, icon: Users, tone: 'violet' },
  ];

  return <main className="studio-page agency-flux-surface"><FluxBackdrop/>
    <aside className="studio-rail"><Link to="/studio" className="studio-rail-brand"><span>e</span><b>EVENTORA<br/>STUDIO</b></Link><span className="rail-label">WORKSPACE</span><Link to="/studio" className="rail-item selected"><CircleDashed size={17}/> Overview</Link><a href="#event-list" className="rail-item"><CalendarDays size={17}/> Events</a><a href="#overview-metrics" className="rail-item"><Ticket size={17}/> Bookings</a><a href="#event-create" className="rail-item"><Plus size={17}/> Create event</a><span className="rail-label rail-bottom-label">DISCOVER</span><Link to="/explore" className="rail-item"><ArrowUpRight size={17}/> Explore events</Link><Link to="/organizer" className="rail-item"><Users size={17}/> Host with us</Link><div className="rail-profile"><span>NB</span><div><b>Ninad Bandkar</b><small>Workspace owner</small></div><span className="rail-online"/></div></aside>
    <div className="studio-main"><header className="studio-topbar"><div><span className="studio-breadcrumb">WORKSPACE <i>/</i> OVERVIEW</span><span className="studio-date"><CalendarDays size={14}/> {new Intl.DateTimeFormat('en-IN', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</span></div><div className="studio-top-actions"><span className={api.mode === 'backend' ? 'connection-pill connected' : 'connection-pill'}><i/>{api.mode === 'backend' ? 'API connected' : api.mode === 'seed' ? 'Seed data' : 'Backend offline'}</span><a href="#event-create" className="button button-ink"><Plus size={16}/> Create event</a></div></header>
      <section className="studio-welcome"><div><span className="section-kicker">YOUR EVENT OPERATIONS, AT A GLANCE</span><h1>Good morning, Ninad<span>.</span></h1><p>Here’s what’s happening across your event workspace.</p></div><div className="welcome-mark">✳</div></section>
      <section className="metric-grid" id="overview-metrics">{metrics.map(({ label, value, hint, icon: Icon, tone }) => <article className="metric-card" key={label}><div className={`metric-icon ${tone}`}><Icon size={18}/></div><span className="metric-label">{label}</span><strong>{value.toLocaleString('en-IN')}</strong><small>{hint}</small></article>)}</section>
      <div className="studio-content-grid"><section className="studio-panel event-list-panel" id="event-list"><div className="panel-heading"><div><span className="section-kicker">THE FULL PICTURE</span><h2>Events overview</h2></div><Link to="/explore" className="panel-link">Browse all <ArrowUpRight size={15}/></Link></div><div className="table-wrap">{loading && <p className="table-empty" role="status">Loading workspace data…</p>}<table className="event-table"><thead><tr><th>EVENT</th><th>DATE</th><th>VENUE</th><th>STATUS</th><th/></tr></thead><tbody>{items.slice(0, 6).map((item, index) => <tr key={item.id ?? index}><td><span className="table-event"><img src={item.image || '/event-placeholder.svg'} alt=""/><span><b>{item.title}</b><small>{item.category}</small></span></span></td><td>{formatDate(item.date)}</td><td><span className="table-venue"><MapPin size={13}/>{item.city || item.venue || 'Venue pending'}</span></td><td><span className={`status-badge ${(item.event_status || 'scheduled').toLowerCase()}`}>{item.event_status || 'Scheduled'}</span></td><td><Link to={`/events/${item.id}`} className="table-open" aria-label={`Open ${item.title}`}><ArrowUpRight size={16}/></Link></td></tr>)}</tbody></table>{!loading && items.length === 0 && <p className="table-empty">No events yet. Create your first event to get started.</p>}</div></section>
        <aside className="studio-side-column"><section className="studio-panel schedule-panel"><div className="panel-heading"><div><span className="section-kicker">UP NEXT</span><h2>On the horizon</h2></div><Clock3 size={17}/></div>{items.slice(0, 3).map((item, index) => <Link to={`/events/${item.id}`} className="schedule-item" key={item.id ?? index}><span className="schedule-date"><b>{new Date(item.date).getDate()}</b><small>{new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(new Date(item.date)).toUpperCase()}</small></span><span className="schedule-copy"><b>{item.title}</b><small>{item.city || item.venue || 'Venue to be announced'}</small></span><ArrowUpRight size={14}/></Link>)}</section><section className="studio-prompt"><span className="prompt-icon">✳</span><span className="section-kicker">KEEP THINGS MOVING</span><h3>A good event starts with a good plan.</h3><p>Keep your venue, crew, partners, and guests moving in the same direction.</p><Link to="/organizer">Planning resources <ArrowRight size={14}/></Link></section></aside>
      </div>
      <section className="studio-panel create-panel" id="event-create"><div className="panel-heading"><div><span className="section-kicker">START WITH THE DETAILS</span><h2>Create an event</h2></div><span className="form-table-hint">Saves to <code>Event_Details</code></span></div><form className="studio-event-form" onSubmit={saveEvent}><label>Event name<input required name="event_name" value={form.event_name} onChange={update} placeholder="Give your event a name"/></label><label>Category<select name="category_id" value={form.category_id} onChange={update}>{categories.map((item) => <option key={item.category_id ?? item.id} value={item.category_id ?? item.id}>{item.category_name ?? item.name}</option>)}</select></label><label>Venue<select name="venue_id" value={form.venue_id} onChange={update}>{venues.map((item) => <option key={item.venue_id ?? item.id} value={item.venue_id ?? item.id}>{item.venue_name ?? item.name}{item.city ? ` · ${item.city}` : ''}</option>)}</select></label><label>Starts<input required type="datetime-local" name="start_datetime" value={form.start_datetime} onChange={update}/></label><label>Ends<input required type="datetime-local" name="end_datetime" value={form.end_datetime} onChange={update}/></label><label>Status<select name="event_status" value={form.event_status} onChange={update}><option>Planned</option><option>Published</option><option>Cancelled</option><option>Completed</option></select></label><label className="studio-description-field">Description<textarea name="description" rows="3" value={form.description} onChange={update} placeholder="What should guests know?"/></label><div className="studio-form-submit"><button className="button button-ink"><Plus size={15}/> Save event</button>{saved && <span className="form-success"><Check size={15}/>{api.mode === 'seed' ? 'Saved locally in seed data.' : 'Event created in the backend.'}</span>}{error && <span className="inline-error">{error}</span>}</div></form></section>
    </div>
  </main>;
}
