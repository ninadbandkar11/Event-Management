// Lookup values supplied by the planned SQL seed data. Replace with DRF list responses once connected.
export const seedCategories = [
  'Wedding', 'Birthday', 'Corporate', 'Concert', 'Workshop', 'Seminar', 'Sports', 'Cultural', 'Exhibition', 'College Fest',
].map((category_name, index) => ({ category_id: index + 1, category_name }));

export const seedVenues = [
  ['Grand Palace Hall', 'Mumbai'], ['Sunshine Party Lawn', 'Pune'], ['Business Convention Center', 'Delhi'],
  ['City Music Arena', 'Mumbai'], ['Innovation Lab', 'Pune'], ['Knowledge Auditorium', 'Nashik'],
  ['Sports Ground', 'Thane'], ['Cultural Center', 'Mumbai'], ['Art Gallery Hall', 'Pune'],
  ['College Festival Ground', 'Navi Mumbai'],
].map(([venue_name, city], index) => ({ venue_id: index + 1, venue_name, city }));
