// Family state: local first (works offline), synced through Supabase when configured.
// Each device writes only its own profile row, so devices never overwrite each other.
import { CONFIG } from './config.js';

// Real names are not in the code (the site may be public): they live in the synced family row,
// set once in the Atur screen. These are the defaults.
export const MEMBERS = [
  { id: 'ayah', name: 'Ayah', kind: 'adult', color: '#e3002c', avatar: '🧔' },
  { id: 'bunda', name: 'Bunda', kind: 'adult', color: '#0070bd', avatar: '👩' },
  { id: 'kakak', name: 'Kakak', kind: 'kid8', color: '#f8b61c', avatar: '👧' },
  { id: 'adik', name: 'Adik', kind: 'kid6', color: '#008659', avatar: '👦' },
];
function applyNames(names = {}) { for (const m of MEMBERS) if (names[m.id]) m.name = names[m.id]; }

const LS = 'yhnz:';
const ls = {
  get(k, d = null) { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch { /* storage full or blocked */ } },
};

function blankProfile(id) {
  return { id, cards: {}, log: {}, stamps: [], quests: {}, confirms: [], updatedAt: 0 };
}

const state = {
  me: ls.get('me'),
  profiles: {},           // id -> profile
  family: ls.get('family', { weekGoal: 300, updatedAt: 0 }),
  online: false,
  listeners: new Set(),
};
for (const m of MEMBERS) state.profiles[m.id] = ls.get('profile:' + m.id, blankProfile(m.id));
applyNames(state.family.names);

let sb = null;
const configured = () => CONFIG.supabaseUrl && CONFIG.supabaseAnonKey && CONFIG.familyCode;

export function onChange(fn) { state.listeners.add(fn); return () => state.listeners.delete(fn); }
function emit() { for (const fn of state.listeners) fn(state); }

export function getState() { return state; }
export function me() { return state.me ? state.profiles[state.me] : null; }
export function member(id) { return MEMBERS.find(m => m.id === id); }

export function chooseMe(id) { state.me = id; ls.set('me', id); emit(); }
export function forgetMe() { state.me = null; ls.set('me', null); emit(); }

let saveTimer = null;
export function saveMe() {
  const p = me(); if (!p) return;
  p.updatedAt = Date.now();
  ls.set('profile:' + p.id, p);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => push('profile:' + p.id, p), 1500);
  emit();
}

export function saveFamily(patch) {
  Object.assign(state.family, patch, { updatedAt: Date.now() });
  applyNames(state.family.names);
  ls.set('family', state.family);
  push('family', state.family);
  emit();
}

async function push(key, value) {
  if (!sb) return;
  const { error } = await sb.from('family_rows').upsert({ family: CONFIG.familyCode, key, value, updated_at: new Date().toISOString() });
  state.online = !error;
  if (error) console.warn('sync failed', error.message);
}

function apply(key, value) {
  if (!value) return;
  if (key === 'family') {
    if ((value.updatedAt || 0) >= (state.family.updatedAt || 0)) { state.family = value; ls.set('family', value); applyNames(value.names); }
    return;
  }
  const id = key.replace('profile:', '');
  if (!state.profiles[id]) return;
  const local = state.profiles[id];
  // other people's rows: remote wins. My row: newest wins.
  if (id !== state.me || (value.updatedAt || 0) > (local.updatedAt || 0)) {
    state.profiles[id] = { ...blankProfile(id), ...value };
    ls.set(key, state.profiles[id]);
  }
}

export async function pull() {
  if (!sb) return;
  const { data, error } = await sb.from('family_rows').select('key,value').eq('family', CONFIG.familyCode);
  state.online = !error;
  if (error) { console.warn('pull failed', error.message); emit(); return; }
  for (const r of data) apply(r.key, r.value);
  // first run on a new device: make sure my row exists remotely
  const mine = me();
  if (mine && !data.some(r => r.key === 'profile:' + mine.id) && mine.updatedAt) push('profile:' + mine.id, mine);
  emit();
}

export async function startSync() {
  if (!configured() || !window.supabase) return false;
  sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, { auth: { persistSession: false } });
  await pull();
  sb.channel('family-' + CONFIG.familyCode)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'family_rows', filter: 'family=eq.' + CONFIG.familyCode },
      payload => { if (payload.new) { apply(payload.new.key, payload.new.value); emit(); } })
    .subscribe();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pull(); });
  setInterval(pull, 60000);
  return true;
}

export const syncConfigured = configured;
