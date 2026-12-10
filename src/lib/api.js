import { seedDatabase } from '../data/seed.js';
import { createMockApi } from './mockApi.js';

const env = import.meta.env;
const API_BASE_URL = (env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const configuredSeedFlag = String(env.VITE_ENABLE_SEED_DATA ?? '').trim().toLowerCase();
// Local development remains useful without an .env file; production defaults to no fake records.
export const seedEnabled = configuredSeedFlag ? configuredSeedFlag === 'true' : Boolean(env.DEV);
const timeoutValue = Number(env.VITE_API_TIMEOUT_MS);
const API_TIMEOUT_MS = Number.isFinite(timeoutValue) && timeoutValue >= 1000 ? timeoutValue : 15000;

export const API_RESOURCES = Object.freeze({
  categories: 'event-categories',
  venues: 'event-venues',
  customers: 'event-customers',
  staff: 'event-staff',
  vendors: 'event-vendors',
  sponsors: 'event-sponsors',
  events: 'events',
  bookings: 'bookings',
  feedback: 'feedback',
  staffAssignments: 'staff-assignments',
  vendorAssignments: 'vendor-assignments',
  sponsorAssignments: 'sponsor-assignments',
  payments: 'payments',
  tickets: 'tickets',
});

let accessToken = null;
const safeStorage = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
const mock = createMockApi(seedDatabase, { storage: safeStorage() });
const mode = seedEnabled ? 'seed' : API_BASE_URL ? 'backend' : 'offline';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', cause } = {}) {
    super(message, { cause });
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request(path, options = {}) {
  if (!API_BASE_URL) throw new ApiError('Backend is not configured. Set VITE_API_BASE_URL in the environment.', { code: 'NOT_CONFIGURED' });
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const headers = new Headers({ Accept: 'application/json', ...options.headers });
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  if (options.body != null && !isFormData && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (accessToken && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${accessToken}`);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers, signal: controller.signal });
    const contentType = response.headers.get('content-type') || '';
    const payload = response.status === 204 ? null : contentType.includes('json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => '');
    if (!response.ok) {
      const detail = typeof payload === 'string' ? payload : payload?.detail || payload?.message || payload?.error;
      if (response.status === 401) accessToken = null;
      const message = response.status === 401
        ? 'Your session has expired or you need to sign in again.'
        : response.status === 403
          ? 'You do not have permission to perform this action.'
          : detail || `The server returned ${response.status}.`;
      throw new ApiError(message, { status: response.status, code: response.status === 401 ? 'UNAUTHORIZED' : 'HTTP_ERROR' });
    }
    clearTimeout(timeoutId);
    return payload;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof ApiError) throw error;
    if (error?.name === 'AbortError') throw new ApiError(`The request timed out after ${Math.round(API_TIMEOUT_MS / 1000)} seconds.`, { code: 'TIMEOUT', cause: error });
    throw new ApiError('Could not reach the backend. Check your connection and the Django CORS settings for this site.', { code: 'NETWORK_ERROR', cause: error });
  }
}

function crud(resource) {
  const base = `/${resource}/`;
  const body = (data) => typeof FormData !== 'undefined' && data instanceof FormData ? data : JSON.stringify(data);
  return {
    list: (query = '') => request(`${base}${query}`),
    get: (id) => request(`${base}${encodeURIComponent(id)}/`),
    create: (data, options = {}) => request(base, { ...options, method: 'POST', body: body(data) }),
    update: (id, data) => request(`${base}${encodeURIComponent(id)}/`, { method: 'PATCH', body: body(data) }),
    replace: (id, data) => request(`${base}${encodeURIComponent(id)}/`, { method: 'PUT', body: body(data) }),
    remove: (id) => request(`${base}${encodeURIComponent(id)}/`, { method: 'DELETE' }),
  };
}

function rows(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  return [];
}

export function toFrontendEvent(row) {
  const category = row.category_name ?? row.category_detail?.category_name ?? row.category?.category_name ?? row.category?.name ?? row.category;
  const venue = row.venue_name ?? row.venue_detail?.venue_name ?? row.venue?.venue_name ?? row.venue?.name ?? row.venue;
  return {
    ...row,
    id: row.id ?? row.event_id,
    title: row.title ?? row.event_name ?? 'Untitled gathering',
    category: typeof category === 'string' ? category : `Event ${row.category_id ?? ''}`.trim(),
    date: row.date ?? row.start_datetime,
    venue: typeof venue === 'string' ? venue : 'Venue details to come',
    city: row.city ?? row.venue_city ?? row.venue_detail?.city ?? row.venue?.city ?? '',
    price: row.price ?? row.starting_price ?? row.minimum_ticket_price ?? null,
    image: row.image ?? row.image_url ?? '/event-placeholder.svg',
    description: row.description ?? '',
  };
}

function withSeedRelations(row) {
  if (!seedEnabled || !row) return row;
  const category = seedDatabase.categories.find((item) => String(item.category_id) === String(row.category_id));
  const venue = seedDatabase.venues.find((item) => String(item.venue_id) === String(row.venue_id));
  return { ...row, category_name: row.category_name ?? category?.category_name, venue_name: row.venue_name ?? venue?.venue_name, city: row.city ?? venue?.city };
}

const rawResources = Object.fromEntries(Object.entries(API_RESOURCES).map(([key, path]) => [key, seedEnabled ? mock.resources[key] : crud(path)]));
const eventResource = rawResources.events;
const eventApi = {
  ...eventResource,
  list: async (query = '') => {
    const payload = await eventResource.list(query);
    const results = rows(payload).map((row) => toFrontendEvent(withSeedRelations(row)));
    return Array.isArray(payload) ? results : { ...payload, results };
  },
  get: async (id) => {
    const row = await eventResource.get(id);
    return row ? toFrontendEvent(withSeedRelations(row)) : null;
  },
  create: async (data) => toFrontendEvent(withSeedRelations(await eventResource.create(data))),
  update: async (id, data) => toFrontendEvent(withSeedRelations(await eventResource.update(id, data))),
  replace: async (id, data) => toFrontendEvent(withSeedRelations(await eventResource.replace(id, data))),
};

export const api = {
  mode,
  configured: Boolean(API_BASE_URL),
  seedEnabled,
  resources: rawResources,
  events: eventApi,
  bookings: rawResources.bookings,
  setAccessToken(token) { accessToken = typeof token === 'string' && token.trim() ? token.trim() : null; },
  clearAccessToken() { accessToken = null; },
  resetSeedData() { mock.reset(); },
};

export function responseRows(payload) { return rows(payload); }
