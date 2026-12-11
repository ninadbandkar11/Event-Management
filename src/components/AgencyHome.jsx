import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, Layers3 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import '../agency.css';
import FluxLines from './FluxLines.jsx';
import FluxBackdrop from './FluxBackdrop.jsx';
import MorphSlider from './MorphSlider.jsx';
import { api } from '../lib/api.js';
import { formatDate } from '../data/events.js';

const services = [
  { no: '01', name: 'Wedding management', detail: 'A day that feels like you, looked after from the first plan to the last dance.', photo: 'photo-1519741497674-611481863552' },
  { no: '02', name: 'Corporate events', detail: 'Thoughtful gatherings that bring teams, clients, and ideas closer together.', photo: 'photo-1511578314322-379afb476865' },
  { no: '03', name: 'Conferences & MICE', detail: 'Clear planning and considered production for every part of the programme.', photo: 'photo-1505373877841-8d25f7d46678' },
  { no: '04', name: 'Product launches', detail: 'A confident first impression, built around the story you want to tell.', photo: 'photo-1492684223066-81342ee5ff30' },
  { no: '05', name: 'Awards & ceremonies', detail: 'A room, a running order, and a moment that deserves to be remembered.', photo: 'photo-1506157786151-b8491531f063' },
  { no: '06', name: 'Exhibitions & trade fairs', detail: 'Spaces that make it easy to discover, connect, and do business.', photo: 'photo-1540575467063-178a50c2df87' },
];

const capabilities = [
  ['01', 'Creative direction', 'A clear idea and a visual language that carry through the whole experience.'],
  ['02', 'Planning & partners', 'Venue, vendors, schedules, budgets, and the details that make it all work.'],
  ['03', 'Guest experience', 'Thoughtful arrivals, clear communication, and a warm welcome at every turn.'],
  ['04', 'Showtime production', 'On-site coordination that keeps the day moving and lets you be present.'],
];

const transition = { hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: .6, ease: [.2, .7, .2, 1] } } };

export default function AgencyHome() {
  const navigate = useNavigate();
  const [eventItems, setEventItems] = useState([]);
  const [eventError, setEventError] = useState('');
  const [eventsLoading, setEventsLoading] = useState(true);
  useEffect(() => {
    api.events.list().then((data) => {
      const rows = Array.isArray(data) ? data : data?.results ?? [];
      if (rows.length) setEventItems(rows.slice(0, 6));
    }).catch((error) => setEventError(error.message)).finally(() => setEventsLoading(false));
  }, []);
  const carouselEvents = eventItems.slice(0, 6).map((event) => ({
    src: event.image,
    alt: event.title,
    title: event.title,
    subtitle: `${formatDate(event.date)} · ${event.category} · ${event.venue}${event.city ? `, ${event.city}` : ''}`,
    id: event.id,
  }));
  const morphEvents = carouselEvents.map((event) => ({
    image: event.src,
    caption: event.title,
    subtitle: event.subtitle,
    id: event.id,
  }));
  return <main className="agency-home">
    <section className="agency-hero" style={{ '--hero-image': "url('https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=2400&q=90')" }}>
      <div className="agency-hero-shade"/><div className="agency-hero-grid"/>
      <motion.div className="agency-hero-copy" initial="hidden" animate="visible" variants={transition}>
        <span className="agency-eyebrow"><i/> EVENT MANAGEMENT · MUMBAI, INDIA</span>
        <h1>We make<br/>room for<br/><em>remarkable.</em></h1>
        <p>From the first conversation to the final guest departure, we plan and produce events that bring people together beautifully.</p>
        <div className="agency-hero-actions"><Link to="/organizer" className="agency-button agency-button-brick">Let’s plan your event <ArrowRight size={16}/></Link><a href="#services" className="agency-text-button">See what we do <ArrowDown size={15}/></a></div>
      </motion.div>
      <div className="agency-hero-side"><span>IDEA <i/> EXPERIENCE <i/> MEMORY</span><span className="hero-side-rule"/><span>01 / 06</span></div>
      <div className="agency-hero-bottom"><span>WEDDINGS · CORPORATE · CULTURE</span><span>PLANNED WITH PURPOSE. PRODUCED WITH CARE.</span></div>
    </section>

    <div className="forge-marquee" aria-label="Eventora event services"><div className="forge-marquee-track">{Array.from({ length: 2 }).map((_, copy) => <span className="forge-marquee-group" key={copy}><b>EVENT DESIGN</b><i>✳</i><b>LIVE PRODUCTION</b><i>✳</i><b>WEDDINGS</b><i>✳</i><b>CONFERENCES</b><i>✳</i><b>MADE TO BRING US TOGETHER</b><i>✳</i></span>)}</div></div>

    <section className="agency-intro" id="about"><FluxLines className="agency-intro-flux" colors={["#D4FF3F", "#A8E62A", "#D4FF3F"]} speed={0.16} scale={1.35} turbulence={0.55} fluidity={0.12} rimWidth={0.16} shimmer={0.8} glow={1.25} opacity={0.42} lineWidth={0.75} mouseStrength={0.8} mouseRadius={0.28} intro /><div className="agency-intro-label"><span className="agency-eyebrow dark"><i/> A GOOD EVENT IS FELT</span><span className="agency-index">01 — WHO WE ARE</span></div><div className="agency-intro-body"><h2>It’s more than<br/>a date on the <em>calendar.</em></h2><div><p>It’s the people in the room. The details that feel considered. The moment when everything comes together.</p><p>Eventora is your event planning and production partner, bringing creative thinking and steady hands to every gathering.</p><Link to="/about" className="agency-inline-link">A little about Eventora <ArrowUpRight size={15}/></Link></div></div><div className="agency-values"><span><Check size={14}/> One team from brief to close</span><span><Check size={14}/> Clear plans, carefully delivered</span><span><Check size={14}/> Experiences made for your people</span></div></section>

    <section className="agency-services agency-flux-surface" id="services"><FluxBackdrop/><div className="agency-section-heading"><div><span className="agency-eyebrow dark"><i/> WHAT WE DO</span><h2>Good plans.<br/><em>Beautifully brought to life.</em></h2></div><p>From intimate celebrations to ambitious business gatherings, we take care of the moving parts so you can be part of the moment.</p></div><div className="agency-services-list">{services.map((service,index) => <motion.div className="forge-row-reveal" key={service.no} initial={{opacity:0,x:-16}} whileInView={{opacity:1,x:0}} viewport={{once:true,amount:.4}} transition={{duration:.45,delay:index*.055}}><Link to={`/organizer?service=${encodeURIComponent(service.name)}`} className="agency-service-row" key={service.no}><span className="service-row-number">{service.no}</span><span className="service-row-copy"><b>{service.name}</b><small>{service.detail}</small></span><ArrowUpRight size={17}/></Link></motion.div>)}</div><div className="agency-services-foot"><span>HAVE A DIFFERENT IDEA? WE’D LOVE TO HEAR IT.</span><Link to="/organizer">Tell us what you’re planning <ArrowRight size={15}/></Link></div></section>

    <section className="agency-event-showcase agency-flux-surface" id="events"><FluxBackdrop/><div className="event-showcase-copy"><span className="agency-eyebrow light"><i/> SIX EVENTS TO GET TOGETHER</span><h2>Good things<br/>are <em>on the calendar.</em></h2><p>From candlelit celebrations to ideas worth sharing, find an event that brings your people into the same room.</p><Link to="/explore" className="showcase-link">Explore all events <ArrowUpRight size={15}/></Link><span className="drag-hint"><i/> DRAG OR USE ARROW KEYS TO BROWSE</span></div>{eventItems.length ? <div className="event-showcase-carousel"><MorphSlider aria-label="Upcoming event morph carousel" items={morphEvents} transition="ripple" duration={1.15} intensity={.72} scale={2.4} aberration={.18} drift={.32} autoplay autoplayDelay={4.5} pauseOnHover={false} loop radius={0} overlayColor="#0e0f0d" showCaptions showControls showIndicators onItemClick={(item)=>navigate(`/events/${item.id}`)} className="event-morph-slider" /></div> : <div className="event-showcase-empty" role="status">{eventError || (eventsLoading ? 'Loading gatherings…' : 'New gatherings are on the way. Check back soon.')}</div>}</section>

    <section className="agency-work"><div className="agency-work-heading"><div><span className="agency-eyebrow dark"><i/> A FEW DIRECTIONS</span><h2>Made for the<br/><em>moment that matters.</em></h2></div><p>Every event has its own energy. Start with the kind of gathering you have in mind and we’ll shape the details around it.</p></div><div className="work-grid"><Link to="/organizer?service=Wedding%20management" className="work-card work-card-large"><img src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1500&q=85" alt="A warm, candlelit celebration setting" loading="lazy"/><span className="work-shade"/><span className="work-index">01 / CELEBRATIONS</span><span className="work-caption"><b>A day that feels like yours.</b><small>Weddings · Milestones · Gatherings</small></span><span className="work-arrow"><ArrowUpRight size={18}/></span></Link><Link to="/organizer?service=Corporate%20events" className="work-card"><img src="https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1100&q=85" alt="Guests connecting at a business event" loading="lazy"/><span className="work-shade"/><span className="work-index">02 / BUSINESS</span><span className="work-caption"><b>Bring good ideas into the room.</b><small>Conferences · Launches · MICE</small></span><span className="work-arrow"><ArrowUpRight size={18}/></span></Link></div></section>

    <section className="agency-manifesto agency-flux-surface"><FluxBackdrop/><div className="manifesto-image"><img src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1500&q=85" alt="A carefully prepared event setting" loading="lazy"/><span className="manifesto-image-note">THE DETAILS MAKE<br/>THE DIFFERENCE <i>✳</i></span></div><div className="manifesto-copy"><span className="agency-eyebrow light"><i/> HOW WE MAKE IT HAPPEN</span><h2>A thoughtful plan<br/>makes space for<br/><em>the magic.</em></h2><p>Good production doesn’t call attention to itself. It gives every moment the room to land just as it should.</p><Link to="/organizer" className="agency-button agency-button-paper">Meet your event team <ArrowRight size={15}/></Link><span className="manifesto-number">02 <i/> 04</span></div></section>

    <section className="agency-capabilities agency-flux-surface"><FluxBackdrop/><div className="agency-cap-head"><span className="agency-eyebrow dark"><i/> FROM FIRST BRIEF TO FINAL APPLAUSE</span><h2>Every detail,<br/><em>in good hands.</em></h2><p>One connected team keeps the creative, logistics, and guest experience moving in the same direction.</p></div><div className="capability-list">{capabilities.map(([no, title, description]) => <article key={no}><span>{no}</span><div><h3>{title}</h3><p>{description}</p></div><ChevronRight size={18}/></article>)}</div></section>

    <section className="agency-platform"><div className="platform-copy"><span className="agency-eyebrow dark"><i/> THE EVENTORA WORKSPACE</span><h2>Behind every great<br/>event is a <em>good system.</em></h2><p>Keep event details, venues, bookings, teams, suppliers, and sponsors moving together in one place.</p><Link to="/studio" className="agency-inline-link">Explore the event workspace <ArrowUpRight size={15}/></Link></div><div className="platform-preview"><div className="preview-top"><span><i/> EVENTORA / STUDIO</span><span>WORKSPACE PREVIEW</span></div><div className="preview-title">Event operations <small>All the moving parts, in view.</small></div><div className="preview-stats"><div><span>EVENTS</span><b>PLAN</b><small>In one view</small></div><div><span>PEOPLE & PLACES</span><b>TEAM</b><small>Connected</small></div><div><span>PRODUCTION</span><b>FLOW</b><small>Ready to move</small></div></div><div className="preview-event"><span className="preview-event-icon"><Layers3 size={16}/></span><span><b>One connected plan</b><small>People · Places · Production</small></span><ArrowUpRight size={15}/></div></div></section>

    <section className="agency-cta" id="contact"><div className="cta-orbit">✳</div><span className="agency-eyebrow light"><i/> HAVE SOMETHING IN MIND?</span><h2>Let’s make it<br/><em>happen.</em></h2><p>Tell us what you’re bringing people together for. We’ll take it from there.</p><div className="agency-cta-actions"><Link to="/organizer" className="agency-button agency-button-paper">Request a proposal <ArrowRight size={16}/></Link><Link to="/explore" className="agency-text-button light-link">Explore upcoming events <ArrowUpRight size={15}/></Link></div><span className="cta-bottom">EVENTS WITH INTENTION. MOMENTS THAT STAY.</span></section>
  </main>;
}
