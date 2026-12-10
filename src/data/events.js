const photo = (id, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const events = [
  { id: 'monsoon-sessions', title: 'Monsoon Sessions: The Listening Room', category: 'Music', date: '2026-12-19T19:30:00+05:30', venue: 'The Conservatory', city: 'Mumbai', price: 899, image: photo('photo-1506157786151-b8491531f063'), accent: '#c97c56', tag: 'A little different', description: 'An intimate, candlelit set where independent artists play the songs behind their songs. Come for the music, stay for the stories between it.' },
  { id: 'designing-tomorrow', title: 'Designing Tomorrow, Together', category: 'Talks & ideas', date: '2026-12-21T10:00:00+05:30', venue: 'The Works', city: 'Pune', price: 1200, image: photo('photo-1515187029135-18ee286d815b'), accent: '#657b69', tag: 'Limited seats', description: 'A practical, curious day for people shaping what comes next. Hear from independent designers, founders, and makers about building things that matter.' },
  { id: 'after-hours-table', title: 'The After Hours Table', category: 'Food & drink', date: '2026-12-23T20:00:00+05:30', venue: 'Mise en Place', city: 'Mumbai', price: 1650, image: photo('photo-1517248135467-4c7edcad34c4'), accent: '#b68549', tag: 'Good company', description: 'A long-table dinner with a seasonal menu, thoughtful pours, and a few strangers who may not stay strangers for long.' },
  { id: 'slow-sunday', title: 'Slow Sunday: A Garden Gathering', category: 'Arts & culture', date: '2026-12-27T08:30:00+05:30', venue: 'Sanjay Gandhi National Park', city: 'Mumbai', price: 450, image: photo('photo-1470252649378-9c29740c9fa8'), accent: '#6d8164', tag: 'Outside, please', description: 'Leave the rush at the gate. A gentle morning of sketching, coffee, and unhurried conversation in the garden.' },
  { id: 'small-press-fair', title: 'Small Press, Big Feelings', category: 'Arts & culture', date: '2027-01-04T11:00:00+05:30', venue: 'Method Kala Ghoda', city: 'Mumbai', price: 300, image: photo('photo-1455390582262-044cdead277a'), accent: '#bb7557', tag: 'Free to wander', description: 'Meet the independent publishers, illustrators, and writers making the books you will want to keep close.' },
  { id: 'night-market', title: 'The Neighbourhood Night Market', category: 'Markets', date: '2027-01-09T17:00:00+05:30', venue: 'Koregaon Park', city: 'Pune', price: 0, image: photo('photo-1514525253161-7a46d19cd819'), accent: '#806c9a', tag: 'Bring a friend', description: 'Local makers, plates worth sharing, and a soundtrack from the neighbourhood. Come as you are and stay awhile.' },
];

export const categories = ['All gatherings', 'Music', 'Arts & culture', 'Food & drink', 'Talks & ideas', 'Markets'];

export function formatDate(value, options = { weekday: 'short', month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'Asia/Kolkata' }).format(new Date(value));
}

export function formatTime(value) {
  return new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date(value));
}
