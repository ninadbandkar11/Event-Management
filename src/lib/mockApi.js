const PRIMARY_KEYS = {
  categories: 'category_id', venues: 'venue_id', customers: 'customer_id', staff: 'staff_id',
  vendors: 'vendor_id', sponsors: 'sponsor_id', events: 'event_id', bookings: 'booking_id',
  feedback: 'feedback_id', staffAssignments: 'assignment_id', vendorAssignments: 'event_vendor_id',
  sponsorAssignments: 'event_sponsor_id', payments: 'payment_id', tickets: 'ticket_id',
};

const clone = (value) => value == null ? value : JSON.parse(JSON.stringify(value));

export function createMockApi(initialData, { storage = null, storageKey = 'eventora:seed:v1' } = {}) {
  let state = clone(initialData);
  if (storage) {
    try {
      const saved = JSON.parse(storage.getItem(storageKey) || 'null');
      if (saved && typeof saved === 'object') {
        state = Object.fromEntries(Object.keys(state).map((key) => [key, Array.isArray(saved[key]) ? saved[key] : state[key]]));
      }
    } catch { /* Invalid or unavailable browser storage falls back to the bundled seed records. */ }
  }

  const persist = () => {
    try { storage?.setItem(storageKey, JSON.stringify(state)); } catch { /* In-memory CRUD remains available when storage is blocked. */ }
  };

  const resources = Object.fromEntries(Object.entries(PRIMARY_KEYS).map(([resource, primaryKey]) => {
    const collection = () => state[resource];
    const locate = (id) => collection().findIndex((row) => String(row[primaryKey] ?? row.id) === String(id));
    return [resource, {
      list: async () => ({ count: collection().length, results: clone(collection()) }),
      get: async (id) => {
        const row = collection()[locate(id)];
        if (!row) throw Object.assign(new Error(`${resource} record not found.`), { status: 404 });
        return clone(row);
      },
      create: async (data) => {
        const nextId = Math.max(0, ...collection().map((row) => Number(row[primaryKey]) || 0)) + 1;
        const created = { ...clone(data), [primaryKey]: data?.[primaryKey] ?? nextId };
        state[resource] = [...collection(), created];
        persist();
        return clone(created);
      },
      update: async (id, data) => {
        const index = locate(id);
        if (index < 0) throw Object.assign(new Error(`${resource} record not found.`), { status: 404 });
        const updated = { ...collection()[index], ...clone(data), [primaryKey]: collection()[index][primaryKey] };
        state[resource] = collection().map((row, rowIndex) => rowIndex === index ? updated : row);
        persist();
        return clone(updated);
      },
      replace: async (id, data) => {
        const index = locate(id);
        if (index < 0) throw Object.assign(new Error(`${resource} record not found.`), { status: 404 });
        const updated = { ...clone(data), [primaryKey]: collection()[index][primaryKey] };
        state[resource] = collection().map((row, rowIndex) => rowIndex === index ? updated : row);
        persist();
        return clone(updated);
      },
      remove: async (id) => {
        const index = locate(id);
        if (index < 0) throw Object.assign(new Error(`${resource} record not found.`), { status: 404 });
        state[resource] = collection().filter((_, rowIndex) => rowIndex !== index);
        persist();
        return null;
      },
    }];
  }));

  return {
    resources,
    reset() { state = clone(initialData); persist(); },
    snapshot() { return clone(state); },
  };
}
