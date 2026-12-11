import { Component, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Heart, MapPin, Menu, Search, Sparkles, X } from 'lucide-react';
import { api, responseRows } from './lib/api.js';
import { formatDate, formatTime } from './data/events.js';
import FluxBackdrop from './components/FluxBackdrop.jsx';

const DashboardPage = lazy(() => import('./components/Dashboard.jsx'));
const AgencyHome = lazy(() => import('./components/AgencyHome.jsx'));

const fadeUp = { hidden: { opacity: 0, y: 22 }, show: { opacity: 1, y: 0, transition: { duration: .55, ease: [.2, .7, .2, 1] } } };
function reveal(delay = 0) { return { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount: .14 }, variants: { ...fadeUp, show: { ...fadeUp.show, transition: { ...fadeUp.show.transition, delay } } } }; }

function Header() {
  const [open, setOpen] = useState(false);
  return <header className="header"><Link className="wordmark" to="/" aria-label="Eventora home"><span className="brand-icon"><b>E</b><Sparkles size={10}/></span>eventora<span className="wordmark-dot">.</span></Link>
    <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation' : 'Open navigation'}>{open ? <X /> : <Menu />}</button>
    <nav className={open ? 'navigation open' : 'navigation'} onClick={() => setOpen(false)}><NavLink to="/">Home</NavLink><NavLink to="/explore">Explore</NavLink><NavLink to="/studio">Workspace</NavLink><NavLink to="/about">Our story</NavLink></nav>
    <div className="header-actions"><Link className="signin" to="/login">Sign in</Link><Link className="button button-ink header-cta" to="/organizer">Request a quote <ArrowUpRight size={15} /></Link></div>
  </header>;
}

function Footer() {
  return <footer className="footer"><div className="footer-top"><div className="footer-brand"><Link className="wordmark" to="/"><span className="brand-icon"><b>E</b><Sparkles size={10}/></span>eventora<span className="wordmark-dot">.</span></Link><p>Good things happen<br />when we get together.</p></div><div><span className="footer-label">FIND YOUR PEOPLE</span><Link to="/explore">Explore gatherings</Link><Link to="/explore?category=Music">Music & sound</Link><Link to="/explore?category=Arts%20%26%20culture">Arts & culture</Link></div><div><span className="footer-label">MAKE IT HAPPEN</span><Link to="/organizer">Host an event</Link><Link to="/login">Your account</Link><Link to="/about">About Eventora</Link></div><div className="footer-note"><span className="footer-label">A NOTE FROM US</span><p>Here’s to making a little more room for the unexpected.</p><span className="signature">Made with care in Mumbai <span>✳</span></span></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Eventora</span><span>Designed & developed by <strong>Ninad Bandkar</strong></span><a href="mailto:hello@eventora.in">Say hello <ArrowUpRight size={13} /></a></div></footer>;
}

function EventCard({ event, index = 0 }) {
  const [saved, setSaved] = useState(() => { try { return JSON.parse(localStorage.getItem('eventora:saved') || '[]').includes(String(event.id)); } catch { return false; } });
  const toggleSaved = (e) => {
    e.preventDefault(); e.stopPropagation();
    try {
      const ids = JSON.parse(localStorage.getItem('eventora:saved') || '[]');
      const next = saved ? ids.filter((id) => id !== String(event.id)) : [...ids, String(event.id)];
      localStorage.setItem('eventora:saved', JSON.stringify(next)); setSaved(!saved);
    } catch { setSaved(false); }
  };
  return <motion.article className="event-card" {...reveal(index * .055)}><Link to={`/events/${event.id}`} className="event-image-wrap"><img src={event.image || '/event-placeholder.svg'} alt={event.title} className="event-image" loading="lazy"/><span className="image-wash"/><span className="event-tag">{event.tag || event.category}</span><button className={`heart-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? 'Remove saved event' : 'Save event'} onClick={toggleSaved}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button><span className="card-arrow"><ArrowUpRight size={17} /></span></Link><div className="event-meta"><span>{formatDate(event.date)}</span><span className="meta-dot"/><span>{event.category}</span></div><Link to={`/events/${event.id}`} className="event-title">{event.title}</Link><div className="event-bottom"><span><MapPin size={14}/>{event.city}</span><span>{event.price == null ? 'See event details' : Number(event.price) === 0 ? 'Free' : `From ₹${event.price}`}</span></div></motion.article>;
}
function Explore() {
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  const q = params.get('q') || '';
  const category = params.get('category') || 'All gatherings';
  useEffect(() => {
    let current = true;
    setLoading(true); setError('');
    api.events.list().then((data) => { if (current) setList(responseRows(data)); })
      .catch((requestError) => { if (current) setError(requestError.message); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [reload]);
  const filterCategories = useMemo(() => ['All gatherings', ...new Set(list.map((event) => event.category).filter(Boolean))], [list]);
  const filtered = useMemo(() => list.filter((event) => (category === 'All gatherings' || event.category === category) && `${event.title} ${event.city} ${event.venue} ${event.category}`.toLowerCase().includes(q.toLowerCase())), [list, category, q]);
  return <main className="page-shell agency-flux-surface"><FluxBackdrop/><div className="page-heading"><span className="section-kicker">GOOD THINGS ARE HAPPENING</span><h1>Find your <em>kind of thing.</em></h1><p>There’s always something worth stepping out for.</p></div><div className="explore-tools"><label className="explore-search"><Search size={18}/><input value={q} onChange={(e) => setParams({ ...(category !== 'All gatherings' ? { category } : {}), ...(e.target.value ? { q: e.target.value } : {}) })} placeholder="Try a city, a feeling, a favourite artist…"/></label><div className="filter-chips">{filterCategories.map((name) => <button key={name} className={category === name ? 'filter-chip active' : 'filter-chip'} onClick={() => setParams({ ...(name !== 'All gatherings' ? { category: name } : {}), ...(q ? { q } : {}) })}>{name}</button>)}</div></div>{error && <p className="api-error" role="alert">Gatherings could not load: {error} <button type="button" onClick={() => setReload((value) => value + 1)}>Try again</button></p>}<div className="event-grid explore-grid">{loading ? <p className="api-loading" role="status">Finding gatherings…</p> : filtered.map((event, index) => <EventCard key={event.id} event={event} index={index}/>)}</div>{!loading && filtered.length === 0 && <div className="empty-state"><span>✳</span><h2>{list.length ? 'Nothing on this wavelength.' : 'No gatherings yet.'}</h2><p>{list.length ? 'Try another search or give a different category a look.' : 'New events will appear here when they are published.'}</p>{list.length > 0 && <button className="under-link" onClick={() => setParams({})}>Clear filters <ArrowRight size={15}/></button>}</div>}</main>;
}
function EventDetail() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let current = true;
    setLoading(true); setError(''); setEvent(null);
    api.events.get(id).then((record) => { if (current) setEvent(record); })
      .catch((requestError) => { if (current) setError(requestError.message); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [id, reload]);
  if (loading) return <main className="page-shell agency-flux-surface"><FluxBackdrop/><p className="api-loading" role="status">Loading event details…</p></main>;
  if (error) return <main className="page-shell agency-flux-surface"><FluxBackdrop/><div className="api-error-panel" role="alert"><span className="section-kicker">EVENT DETAILS UNAVAILABLE</span><h1>We could not reach<br/><em>this gathering.</em></h1><p>{error}</p><button className="button button-ink" onClick={() => setReload((value) => value + 1)}>Try again <ArrowRight size={16}/></button><Link className="not-found-explore" to="/explore">Back to all gatherings <ArrowUpRight size={14}/></Link></div></main>;
  if (!event) return <NotFound/>;
  return <main className="detail-page agency-flux-surface"><FluxBackdrop/><Link to="/explore" className="back-link"><ArrowLeft size={15}/> All gatherings</Link><div className="detail-hero"><img src={event.image || '/event-placeholder.svg'} alt={event.title}/><span className="detail-overlay"/><span className="detail-tag">{event.category}</span><div className="detail-title"><span className="section-kicker light-kicker">MAKE AN EVENING OF IT</span><h1>{event.title}</h1></div></div><div className="detail-layout"><article className="detail-copy"><div className="detail-facts"><span><CalendarDays/>{formatDate(event.date, { weekday: 'long', month: 'long', day: 'numeric' })}</span><span><Clock3/>{formatTime(event.date)} IST</span><span><MapPin/>{event.venue}, {event.city}</span></div><span className="section-kicker">A GOOD ONE TO LOOK FORWARD TO</span><h2>A little more about it.</h2><p>{event.description}</p><p>Come as you are. Bring someone you like, or arrive solo and let the evening unfold. The best bits tend to happen between the plans.</p><div className="detail-footnote"><span>✳</span><p>Thoughtfully put together by local people who care about a good gathering.</p></div></article><aside className="booking-card"><span className="booking-label">SAVE YOUR PLACE</span><h3>{event.price == null ? 'Ticket details' : Number(event.price) === 0 ? 'Come on in.' : `₹${event.price}`}<small>{event.price != null && Number(event.price) > 0 ? ' / person' : ''}</small></h3><p><CalendarDays size={15}/>{formatDate(event.date, { month: 'long', day: 'numeric' })} · {formatTime(event.date)}</p><p><MapPin size={15}/>{event.venue}, {event.city}</p><div className="quantity-row"><span>People</span><div><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Remove one">−</button><b>{quantity}</b><button onClick={() => setQuantity(Math.min(8, quantity + 1))} aria-label="Add one">+</button></div></div><button className="button button-ink book-button" onClick={() => setNotice('The booking flow will be enabled when the backend booking endpoint is connected.')}>Ask about tickets <ArrowRight size={16}/></button>{notice && <p className="booking-notice" role="status">{notice}</p>}<span className="booking-small">No awkward commitments. Just good plans.</span></aside></div></main>;
}
function About() { return <main className="page-shell about-page agency-flux-surface"><FluxBackdrop/><span className="section-kicker">A NOTE ABOUT US</span><h1>Life happens<br/>between the <em>plans.</em></h1><p>Eventora is a home for the gatherings that make a city feel like yours. Live music in unexpected rooms, ideas worth arguing about, food best shared at a long table.</p><p>We believe the best experiences aren’t always the biggest. They’re the ones that leave you with a new favourite song, a new perspective, or a new friend.</p><Link className="button button-ink" to="/explore">See what’s happening <ArrowRight size={16}/></Link></main>; }

function Organizer() { const [sent, setSent] = useState(false); const [params] = useSearchParams(); const service = params.get('service') || ''; return <main className="page-shell organizer-page agency-flux-surface"><FluxBackdrop/><div className="page-heading"><span className="section-kicker">LET’S PLAN SOMETHING MEANINGFUL</span><h1>{service ? <>Tell us about your <em>event.</em></> : <>Make something <em>happen.</em></>}</h1><p>Share a few details. Our event team will be in touch to talk through your plans.</p></div><form className="organizer-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><label>What should we call you?<input required placeholder="Your name"/></label><label>Email address<input required type="email" placeholder="you@example.com"/></label><label>Tell us a little about your event<textarea required rows="4" defaultValue={service ? `I’m interested in ${service}. ` : ''} placeholder="The idea, the place, the feeling…"/></label><button className="button button-ink">Request a conversation <ArrowRight size={16}/></button>{sent && <p className="form-note" role="status">Proposal intake is a preview and will be enabled when a backend endpoint is connected.</p>}<p className="organizer-studio-link">Already planning? <Link to="/studio">Open your event studio <ArrowUpRight size={14}/></Link></p></form></main>; }

function Account({ register = false }) { const [sent, setSent] = useState(false); const navigate = useNavigate(); return <main className="account-page agency-flux-surface"><FluxBackdrop/><div className="account-art"><span>✳</span><p>A city is only<br/>as good as its<br/><em>stories.</em></p><small>EVENTORA · FOR THE CURIOUS</small></div><form className="account-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><span className="section-kicker">{register ? 'COME ON IN' : 'GOOD TO SEE YOU'}</span><h1>{register ? 'Make yourself at home.' : 'Pick up where you left off.'}</h1><p>{register ? 'Create an account and keep your good plans close.' : 'Sign in to keep your plans and saved gatherings together.'}</p>{register && <label>Your name<input required autoComplete="name" placeholder="How should we call you?"/></label>}<label>Email address<input required type="email" autoComplete="email" placeholder="you@example.com"/></label><label>Password<input required type="password" minLength="8" autoComplete={register ? 'new-password' : 'current-password'} placeholder="At least 8 characters"/></label><button className="button button-ink account-submit">{register ? 'Create account' : 'Sign in'} <ArrowRight size={16}/></button>{sent && <p className="form-note" role="status">Authentication is a preview until sign-in endpoints are connected.</p>}<div className="account-switch">{register ? 'Already have an account?' : 'New around here?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></div><button type="button" className="account-back" onClick={() => navigate('/')}><ArrowLeft size={14}/> Back to Eventora</button></form></main>; }

function Dashboard() { return <DashboardPage/>; }

function NotFound() {
  const navigate = useNavigate();
  return <main className="not-found agency-flux-surface"><FluxBackdrop/><span className="not-found-mark">4<span>✳</span>4</span><span className="section-kicker">WE TOOK A WRONG TURN</span><h1>This isn’t the<br/><em>gathering.</em></h1><p>The page you’re looking for has wandered off. Let’s get you back to the good stuff.</p><Link className="button button-ink" to="/">Back to the good stuff <ArrowRight size={16}/></Link><button type="button" className="not-found-explore" onClick={() => navigate(-1)}><ArrowLeft size={14}/> Go back</button><Link className="not-found-explore" to="/explore">Or explore what’s on <ArrowUpRight size={14}/></Link></main>;
}

class AppErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main className="not-found"><span className="section-kicker">A SMALL INTERRUPTION</span><h1>We’re getting<br/><em>things back.</em></h1><p>This page encountered an unexpected error.</p><button className="button button-ink" onClick={() => window.location.reload()}>Reload page <ArrowRight size={16}/></button><Link className="not-found-explore" to="/">Return home <ArrowUpRight size={14}/></Link></main>;
    return this.props.children;
  }
}
export default function App() {
  return <><Header/><AppErrorBoundary><AnimatePresence mode="wait"><Suspense fallback={<main className="route-loading" role="status">Preparing your next gathering…</main>}><Routes><Route path="/" element={<AgencyHome/>}/><Route path="/Event-Management" element={<Navigate to="/" replace/>}/><Route path="/explore" element={<Explore/>}/><Route path="/events/:id" element={<EventDetail/>}/><Route path="/about" element={<About/>}/><Route path="/organizer" element={<Organizer/>}/><Route path="/login" element={<Account/>}/><Route path="/register" element={<Account register/>}/><Route path="/studio" element={<Dashboard/>}/><Route path="*" element={<NotFound/>}/></Routes></Suspense></AnimatePresence></AppErrorBoundary><Footer/></>;
}
