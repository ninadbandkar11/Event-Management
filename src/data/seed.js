import { events as sampleEvents } from './events.js';
import { seedCategories, seedVenues } from './schema.js';

const customers = [
  { customer_id: 1, first_name: 'Aarav', last_name: 'Mehta', email: 'aarav@example.test', phone: '9000000001', city: 'Mumbai', created_at: '2026-10-03' },
  { customer_id: 2, first_name: 'Mira', last_name: 'Shah', email: 'mira@example.test', phone: '9000000002', city: 'Pune', created_at: '2026-10-08' },
  { customer_id: 3, first_name: 'Kabir', last_name: 'Rao', email: 'kabir@example.test', phone: '9000000003', city: 'Mumbai', created_at: '2026-10-14' },
];
const staff = [
  { staff_id: 1, first_name: 'Riya', last_name: 'Desai', email: 'riya@example.test', phone: '9000000011', job_role: 'Event producer', hire_date: '2025-06-01', salary: 65000 },
  { staff_id: 2, first_name: 'Dev', last_name: 'Kulkarni', email: 'dev@example.test', phone: '9000000012', job_role: 'Guest experience lead', hire_date: '2025-08-15', salary: 52000 },
];
const vendors = [
  { vendor_id: 1, vendor_name: 'Good Light Studio', service_type: 'Lighting', contact_person: 'Neel Joshi', email: 'hello@goodlight.example.test', phone: '9000000021', city: 'Mumbai' },
  { vendor_id: 2, vendor_name: 'Field Notes Catering', service_type: 'Catering', contact_person: 'Anya Bose', email: 'team@fieldnotes.example.test', phone: '9000000022', city: 'Pune' },
];
const sponsors = [
  { sponsor_id: 1, sponsor_name: 'Common Ground Coffee', contact_person: 'Ira Sen', email: 'partners@commonground.example.test', phone: '9000000031', website: 'https://example.test', sponsor_type: 'Hospitality' },
];

const eventRecords = sampleEvents.map((event, index) => ({
  event_id: index + 1,
  category_id: index + 1,
  venue_id: index + 1,
  event_name: event.title,
  start_datetime: event.date,
  end_datetime: new Date(new Date(event.date).getTime() + 3 * 60 * 60 * 1000).toISOString(),
  description: event.description,
  event_status: 'Published',
  category_name: event.category,
  venue_name: event.venue,
  city: event.city,
  image_url: event.image,
  starting_price: event.price,
  tag: event.tag,
}));

const bookings = [
  { booking_id: 1, customer_id: 1, event_id: 1, booking_date: '2026-11-02', number_of_guests: 2, total_amount: 1798, booking_status: 'Confirmed', special_request: '' },
  { booking_id: 2, customer_id: 2, event_id: 2, booking_date: '2026-11-05', number_of_guests: 1, total_amount: 1200, booking_status: 'Pending', special_request: 'Step-free access, please.' },
  { booking_id: 3, customer_id: 3, event_id: 3, booking_date: '2026-11-09', number_of_guests: 2, total_amount: 3300, booking_status: 'Confirmed', special_request: '' },
];

export const seedDatabase = {
  categories: seedCategories.map((row) => ({ ...row, description: `A considered ${row.category_name.toLowerCase()} gathering.`, suitable_for: 'Guests and teams', created_at: '2026-01-01', updated_at: '2026-01-01', category_status: 'Active' })),
  venues: seedVenues.map((venue, index) => ({ ...venue, address: `${venue.city} city centre`, capacity: 120 + index * 30, venue_type: index % 2 ? 'Outdoor' : 'Indoor', contact_person: 'Eventora venue team', contact_phone: '9000000100' })),
  customers,
  staff,
  vendors,
  sponsors,
  events: eventRecords,
  bookings,
  feedback: [
    { feedback_id: 1, customer_id: 1, event_id: 1, rating: 5, comments: 'A wonderful evening from start to finish.', submitted_at: '2026-11-04', recommendation: 'Yes' },
    { feedback_id: 2, customer_id: 2, event_id: 2, rating: 4, comments: 'Thoughtful speakers and a welcoming room.', submitted_at: '2026-11-07', recommendation: 'Yes' },
  ],
  staffAssignments: [
    { assignment_id: 1, staff_id: 1, event_id: 1, assigned_role: 'Producer', assigned_date: '2026-12-18', shift_start: '15:00', shift_end: '23:00' },
    { assignment_id: 2, staff_id: 2, event_id: 2, assigned_role: 'Guest lead', assigned_date: '2026-12-20', shift_start: '08:00', shift_end: '18:00' },
  ],
  vendorAssignments: [
    { event_vendor_id: 1, event_id: 1, vendor_id: 1, service_details: 'Stage wash and room lighting', agreed_cost: 42000, assignment_date: '2026-12-01', assignment_status: 'Confirmed' },
    { event_vendor_id: 2, event_id: 3, vendor_id: 2, service_details: 'Seasonal shared menu', agreed_cost: 68000, assignment_date: '2026-12-04', assignment_status: 'Confirmed' },
  ],
  sponsorAssignments: [
    { event_sponsor_id: 1, event_id: 1, sponsor_id: 1, sponsorship_amount: 25000, sponsorship_level: 'Community partner', agreement_date: '2026-11-15', payment_status: 'Paid' },
  ],
  payments: [
    { payment_id: 1, booking_id: 1, payment_date: '2026-11-02', amount: 1798, payment_method: 'Card', transaction_ref: 'DEMO-0001', payment_status: 'Paid', currency: 'INR' },
  ],
  tickets: [
    { ticket_id: 1, booking_id: 1, ticket_number: 'EVT-0001-A', ticket_type: 'General', issue_date: '2026-11-02', price: 899, ticket_status: 'Issued' },
    { ticket_id: 2, booking_id: 1, ticket_number: 'EVT-0001-B', ticket_type: 'General', issue_date: '2026-11-02', price: 899, ticket_status: 'Issued' },
  ],
};
