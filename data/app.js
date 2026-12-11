/* Trek Fieldbook v2 — app
 * Static, no build step, no framework, no network calls.
 * Data: data/roles.js, data/trek.js, data/gear.js
 * Storage: localStorage "trek-fieldbook-v2" (one-time import from "goechala-fieldbook-v1")
 */
(() => {
'use strict';

const T = window.TF_TREK;
const GEAR = window.TF_GEAR;
const ROLES = window.TF_ROLES;
const ROLE_ORDER = window.TF_ROLE_ORDER;
const KEY = 'trek-fieldbook-v2';
const V1_KEY = 'goechala-fieldbook-v1';
const APP_VERSION = '2.0.0';

const view = document.getElementById('view');
const topbar = document.getElementById('topbar');
const tabs = document.getElementById('tabs');
const dlg = document.getElementById('dlg');
const redDlg = document.getElementById('red');

/* ======================= Utilities ======================= */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return isoOf(d); };
const diffDays = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
const fmt = (s, o) => parseISO(s).toLocaleDateString('en-IN', o);
const fmtShort = s => fmt(s, { day: 'numeric', month: 'short' });
const fmtDay = s => fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
const fmtStamp = s => new Date(s).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const nowStamp = () => new Date().toISOString();
const uid = () => 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const plural = (n, one, many) => `${n} ${n === 1 ? one : (many || one + 's')}`;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Today's date from the device clock. `?date=YYYY-MM-DD` overrides it for testing. */
function today() {
  const q = new URLSearchParams(location.search).get('date');
  if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
  return isoOf(new Date());
}
const PREP_START = T.prep[0].date;
function phase(t) {
  if (t < PREP_START) return 'pre';
  if (t < T.start) return 'prep';
  if (t <= T.end) return 'trek';
  return 'post';
}
const prepIndex = t => T.prep.findIndex(d => d.date === t);
const trekIndex = t => T.days.findIndex(d => d.date === t);

/* ======================= Icons (inline SVG) ======================= */
const ICONS = {
  sun: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  mountain: 'M3 20l6.5-11 4 6.5 2.5-4 5 8.5zM9.5 9l1.8 3',
  backpack: 'M7 9a5 5 0 0 1 10 0v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM10 4.5V3h4v1.5M9 21v-5h6v5M9.5 11h5',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  check: 'M5 12.5l4.2 4.2L19 7',
  chevD: 'M6 9l6 6 6-6',
  chevR: 'M9 6l6 6-6 6',
  chevL: 'M15 6l-6 6 6 6',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  alert: 'M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.5h.01',
  info: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v5.5M12 7.8h.01',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  user: 'M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4.5 21a7.5 7.5 0 0 1 15 0',
  users: 'M9 5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M2.5 20a6.5 6.5 0 0 1 13 0M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  upload: 'M12 16V5M7 10l5-5 5 5M5 20h14',
  share: 'M4 13v6h16v-6M12 3v12M7.5 7.5L12 3l4.5 4.5',
  print: 'M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  clipboard: 'M9 3h6v3H9zM8 4.5H5.5V21h13V4.5H16M8.5 12l2.2 2.2 4.8-4.8',
  link: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  flag: 'M5 21V4h12l-2.5 4L17 12H5',
  camera: 'M4 8h3.5L9 5.5h6L16.5 8H20v12H4zM12 10.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
  edit: 'M4 20h4.5L19 9.5 14.5 5 4 15.5zM13 6.5l4.5 4.5',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  palette: 'M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.8 0-1.3-1-1.6-1-2.7 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4C21 6.5 17 3 12 3M7.5 11h.01M10 7h.01M14.5 7h.01',
  hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7S5 18.5 4 16l-1.2-3a1.5 1.5 0 0 1 2.7-1.2L8 15',
  hotel: 'M4 21V5h10v16M14 10h6v11M7 8h1M10 8h1M7 11h1M10 11h1M7 14h1M10 14h1M3 21h18',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z'
};
function ic(name, size = 22, cls = '') {
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name] || ''}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = ic(el.dataset.icon, 24); });

/* ======================= State ======================= */
function fresh() {
  return {
    schema: 2, activeId: null, theme: 'light', profiles: [], confirmations: {},
    contacts: { leaderName: '', leaderPhone: '', operatorName: '', operatorPhone: '', notes: '' },
    buddies: [], privateNotes: {}, migratedFromV1: false
  };
}
function normProfile(p) {
  p = Object.assign({ id: uid(), name: 'Trekker', role: 'firstTime', base: null, customGoal: '', createdAt: nowStamp() }, p || {});
  if (p.role !== 'custom' && !ROLES[p.role]) p.role = 'firstTime';
  if (p.role === 'custom' && !ROLES[p.base]) p.base = 'firstTime';
  p.decisions = Object.assign({ bag: 'undecided', vp1: 'asFar', fitness: 'moderate', fit: 'unisex' }, p.decisions || {});
  for (const k of ['prep', 'pack', 'morning', 'evening', 'logs']) p[k] = (p[k] && typeof p[k] === 'object') ? p[k] : {};
  p.altitude = Array.isArray(p.altitude) ? p.altitude : [];
  p.decisionLog = Array.isArray(p.decisionLog) ? p.decisionLog : [];
  p.reflection = p.reflection || '';
  return p;
}
function normalize(s) {
  const f = fresh();
  s = Object.assign(f, s || {});
  s.schema = 2;
  s.profiles = (Array.isArray(s.profiles) ? s.profiles : []).map(normProfile);
  s.contacts = Object.assign(fresh().contacts, s.contacts || {});
  s.buddies = Array.isArray(s.buddies) ? s.buddies : [];
  s.privateNotes = s.privateNotes || {};
  s.confirmations = s.confirmations || {};
  if (!['light', 'dark', 'auto'].includes(s.theme)) s.theme = 'light';
  if (!s.profiles.find(p => p.id === s.activeId)) s.activeId = s.profiles[0] ? s.profiles[0].id : null;
  return s;
}

/** v1 → v2. Works for v1 localStorage data and v1 "Export backup" files. */
function migrateV1(v) {
  if (!v || !Array.isArray(v.users)) throw new Error('Not a v1 backup');
  const s = fresh();
  const statusMap = { have: 'have', packed: 'have', buy: 'buy', borrow: 'borrow', skip: 'notNeeded', check: null, confirm: null };
  const appetiteMap = { 'Normal': 5, 'Lower than usual': 3, 'No appetite': 1, 'Nausea / vomiting': 1 };
  const idMap = {};
  s.profiles = v.users.map(u => {
    const role = u.level === 'experienced' ? 'experienced' : u.level === 'beginner' ? 'firstTime' : 'custom';
    const bag = (u.bag === 'offload' || u.offload === true) ? 'offload' : u.bag === 'carry' ? 'carry' : 'undecided';
    const p = normProfile({
      id: uid(), name: String(u.name || 'Trekker').slice(0, 35), role,
      base: role === 'custom' ? 'firstTime' : null,
      customGoal: role === 'custom' ? String(u.goal || '') : '',
      decisions: { bag, vp1: role === 'experienced' ? 'attempt' : 'asFar', fitness: 'moderate', fit: ['women', 'men', 'unisex'].includes(u.fit) ? u.fit : 'unisex' }
    });
    idMap[u.id] = p.id;
    for (const [d, x] of Object.entries((v.prep || {})[u.id] || {})) p.prep[d] = { done: !!(x && x.done), note: (x && x.note) || '' };
    for (const [gid, st] of Object.entries((v.pack || {})[u.id] || {})) {
      p.pack[gid] = { status: statusMap[st] === undefined ? null : statusMap[st], packed: st === 'packed', fitTested: false };
    }
    for (const [k, l] of Object.entries(v.logs || {})) {
      const [date, id] = k.split('__');
      if (id !== u.id || !l) continue;
      const sym = Array.isArray(l.symptoms) ? [...l.symptoms] : [];
      if (l.appetite === 'Nausea / vomiting' && !sym.includes('Nausea')) sym.push('Nausea');
      p.logs[date] = {
        kind: 'trek', sleep: l.sleep === '' || l.sleep == null ? null : Number(l.sleep),
        energy: parseInt(l.energy, 10) || null, appetite: appetiteMap[l.appetite] ?? null,
        status: l.status || 'Planned', symptoms: sym, habits: Object.assign({}, l.habits),
        notes: l.notes || '', photo: l.photo || '', savedAt: l.status && l.status !== 'Planned' ? nowStamp() : null
      };
    }
    if (u.notes) s.privateNotes[p.id] = String(u.notes);
    p.decisionLog.push({ at: nowStamp(), field: 'import', summary: 'Imported from Fieldbook v1' });
    return p;
  });
  s.activeId = idMap[v.activeUser] || (s.profiles[0] && s.profiles[0].id) || null;
  s.confirmations = Object.assign({}, v.confirm || {});
  s.migratedFromV1 = true;
  return s;
}

let bootNotice = null;
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
  if (raw) { try { return normalize(JSON.parse(raw)); } catch (e) { /* fall through */ } }
  let v1 = null;
  try { v1 = localStorage.getItem(V1_KEY); } catch (e) { /* ignore */ }
  if (v1) {
    try {
      const s = normalize(migrateV1(JSON.parse(v1)));
      bootNotice = `Imported ${plural(s.profiles.length, 'profile')} from Fieldbook v1`;
      persist(s);
      return s;
    } catch (e) { /* ignore broken v1 data */ }
  }
  return fresh();
}
function persist(s = state) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); }
  catch (e) { toast('Couldn’t save on this device. Storage may be full or blocked.'); }
}
let state = load();
function save(rerender = true) { persist(); if (rerender) render(); }

/* ======================= Profile helpers ======================= */
const active = () => state.profiles.find(p => p.id === state.activeId) || null;
const baseRoleId = p => p.role === 'custom' ? (p.base || 'firstTime') : p.role;
const roleObj = p => ROLES[baseRoleId(p)] || ROLES.firstTime;
const contentKey = p => roleObj(p).contentKey || roleObj(p).id;
function pick(obj, p) {
  if (!obj) return '';
  const k = contentKey(p);
  return obj[k] ?? obj[roleObj(p).fallback || 'firstTime'] ?? Object.values(obj)[0];
}
const roleLabel = p => p.role === 'custom' ? `Custom (based on ${roleObj(p).label.toLowerCase()})` : roleObj(p).label;
const roleShort = p => p.role === 'custom' ? 'Custom' : roleObj(p).short;
const goalOf = p => (p.role === 'custom' && p.customGoal) ? p.customGoal : roleObj(p).goal;
const explains = p => roleObj(p).tone === 'explain';
const initial = name => esc((name || '?').trim().charAt(0).toUpperCase() || '?');

function prepTask(p, i) {
  const d = T.prep[i];
  const t = pick(d.tasks, p) || { text: '' };
  let dur = null;
  if (t.min != null && t.max != null) {
    const f = p.decisions.fitness;
    const raw = f === 'low' ? t.min : f === 'high' ? t.max : (t.min + t.max) / 2;
    dur = Math.min(t.max, Math.max(t.min, Math.round(raw / 5) * 5));
  }
  return { title: d.title, text: t.text.replace('{dur}', dur ?? ''), why: d.why, dur, date: d.date };
}

/* ======================= Gear and bags ======================= */
const GROUPS = {
  daypack: { title: 'Daypack', icon: 'backpack', sub: '20–25 L · stays with you all day · must be self-sufficient' },
  offload: { title: 'Offloaded bag', icon: 'lock', sub: 'You reach it only at camp. Never rely on it while walking.' },
  reach: { title: 'Within reach', icon: 'hand', sub: 'Rucksack lid, top and hip belt: what you need while walking' },
  rucksack: { title: 'Rucksack', icon: 'backpack', sub: 'Main compartment · you carry it' },
  main: { title: 'Main bag', icon: 'backpack', sub: 'Offload or carry: decide in My plan' },
  hotel: { title: 'Left at Yuksom hotel', icon: 'hotel', sub: 'Not on the trail. Confirm storage with Bikat.' },
  confirm: { title: 'Confirm with Bikat', icon: 'clipboard', sub: 'Don’t buy or assume until the operator confirms.' }
};
const groupOrder = bag => bag === 'offload' ? ['daypack', 'offload', 'hotel', 'confirm']
  : bag === 'carry' ? ['reach', 'rucksack', 'hotel', 'confirm'] : ['daypack', 'main', 'hotel', 'confirm'];
function groupKey(g, bag) {
  if (g.bag === 'hotel' || g.bag === 'confirm') return g.bag;
  const onYou = g.bag === 'day' || g.bag === 'wear';
  if (bag === 'offload') return onYou ? 'daypack' : 'offload';
  if (bag === 'carry') return onYou ? 'reach' : 'rucksack';
  return onYou ? 'daypack' : 'main';
}
function visibleGear(p) {
  const b = p.decisions.bag;
  return GEAR.filter(g => !g.only || g.only.includes(b)).map(g => Object.assign({}, g, (g.byBag && g.byBag[b]) || {}));
}
const itemState = (p, id) => Object.assign({ status: null, packed: false, fitTested: false }, p.pack[id] || {});
function packStats(p) {
  let applicable = 0, packed = 0, buy = 0, unset = 0;
  for (const g of visibleGear(p)) {
    if (g.bag === 'confirm') continue;
    const s = itemState(p, g.id);
    if (s.status === 'notNeeded') continue;
    applicable++;
    if (s.packed) packed++;
    if (s.status === 'buy') buy++;
    if (!s.status) unset++;
  }
  return { applicable, packed, buy, unset, pct: applicable ? Math.round(packed / applicable * 100) : 0 };
}
function gearUrl(g, p) {
  const f = p.decisions.fit;
  if (f === 'women' && g.womenUrl) return g.womenUrl;
  if (f === 'men' && g.menUrl) return g.menUrl;
  return g.url;
}
const countInGroup = (p, key) => visibleGear(p).filter(g => groupKey(g, p.decisions.bag) === key).length;
const morningItems = p => T.morningCheck.filter(x => !x.bags || x.bags.includes(p.decisions.bag));
const eveningList = p => { const d6 = T.days.find(d => d.evening); return d6 ? (p.decisions.vp1 === 'stayCamp' ? d6.evening.stay : d6.evening.go) : []; };
const prepDoneCount = p => T.prep.filter(d => p.prep[d.date] && p.prep[d.date].done).length;
const isRed = s => T.symptoms.red.includes(s);
const isAmber = s => T.symptoms.amber.includes(s);
const confirmedCount = () => T.confirmations.filter((_, i) => state.confirmations[i]).length;

function checkinDone(p, t) {
  const l = p.logs[t];
  if (!l) return false;
  if (l.kind === 'prep') return l.energy != null || l.pain != null || l.sleep != null;
  return !!l.savedAt;
}
function morningState(p, t) {
  const items = morningItems(p); const m = p.morning[t] || {};
  const done = items.filter(x => m[x.id]).length;
  return { done, total: items.length };
}
function todayLevel(p, t) {
  const log = p.logs[t];
  const al = p.altitude.filter(a => a.date === t);
  const syms = new Set([...(log && log.symptoms) || [], ...(al.length ? al[al.length - 1].symptoms : [])]);
  if ([...syms].some(isRed)) return 'red';
  if ([...syms].some(isAmber)) return 'amber';
  return 'none';
}

/* ======================= Decisions ======================= */
const DECISIONS = {
  bag: { label: 'Main bag', help: 'This decides how your packing list is grouped.', options: [
    { v: 'offload', l: 'Offload', d: `Bikat paid add-on, ${T.offloadPrice} (confirm the current price). You carry a self-sufficient daypack.` },
    { v: 'carry', l: 'Carry my own rucksack', d: 'Camp items go in your rucksack, plus a small summit daypack for Day 7.' },
    { v: 'undecided', l: 'Not decided yet', d: 'You’ll see a reminder until you choose.' }] },
  vp1: { label: 'Viewpoint 1 plan (Day 7)', help: 'You can change this at any time, including that morning. The trek leader makes the final call.', options: [
    { v: 'attempt', l: 'Attempt', d: 'Join the early excursion (expected around 1 AM) and follow the leader’s turnaround time.' },
    { v: 'asFar', l: 'As far as my body allows', d: 'Start with the group and turn around when it’s right for you.' },
    { v: 'stayCamp', l: 'Stay at camp', d: 'A planned rest day at Thansing. A valid, safe choice.' }] },
  fitness: { label: 'Fitness baseline', help: 'Scales prep session length within a safe taper range.', options: [
    { v: 'low', l: 'Low', d: 'The shortest version of each session.' },
    { v: 'moderate', l: 'Moderate', d: 'The middle of each session’s range.' },
    { v: 'high', l: 'High', d: 'The longest version, never beyond the taper limit.' }] },
  fit: { label: 'Shopping fit', help: 'Chooses which Decathlon links you see.', options: [
    { v: 'women', l: 'Women’s fit', d: '' }, { v: 'men', l: 'Men’s fit', d: '' }, { v: 'unisex', l: 'Unisex', d: 'Generic links; choose the fit on the shop page.' }] }
};
const decisionLabel = (k, v) => (DECISIONS[k].options.find(o => o.v === v) || {}).l || v;

function decisionSummary(p, field, from, to) {
  const t = today();
  if (field === 'bag') {
    if (to === 'offload') return `${plural(countInGroup(p, 'daypack'), 'item')} now in Daypack · offloaded bag unavailable while walking`;
    if (to === 'carry') return `${plural(countInGroup(p, 'reach'), 'item')} within reach · ${countInGroup(p, 'rucksack')} in Rucksack · summit daypack added`;
    return 'Main bag not decided · Pack shows a reminder';
  }
  if (field === 'vp1') {
    if (to === 'stayCamp') return 'Day 6 evening: camp-day plan · Day 7 briefing updated';
    return `Day 6 evening: repack for the early start · Day 7 briefing updated`;
  }
  if (field === 'fitness') {
    const i = prepIndex(t);
    if (i >= 0) {
      const before = prepTask(Object.assign({}, p, { decisions: Object.assign({}, p.decisions, { fitness: from }) }), i).dur;
      const after = prepTask(p, i).dur;
      if (before != null && after != null && before !== after) return `Prep sessions rescaled · today ${before} → ${after} min`;
    }
    return 'Prep sessions rescaled';
  }
  if (field === 'fit') return `Shopping links switched to ${decisionLabel('fit', to).toLowerCase()}`;
  return 'Plan updated';
}
function setDecision(p, field, value) {
  const from = p.decisions[field];
  if (from === value) return;
  p.decisions[field] = value;
  const summary = decisionSummary(p, field, from, value);
  p.decisionLog.push({ at: nowStamp(), field, from, to: value, summary: `${DECISIONS[field].label}: ${decisionLabel(field, value)} · ${summary}` });
  save();
  toast(summary);
}
function setRole(p, role, base) {
  const before = roleLabel(p);
  p.role = role;
  if (role === 'custom') p.base = base || p.base || 'firstTime';
  const after = roleLabel(p);
  if (before === after) { save(); return; }
  p.decisionLog.push({ at: nowStamp(), field: 'role', summary: `Role: ${after} · guidance and prep tasks updated` });
  save();
  toast(`Guidance switched to ${roleObj(p).label.toLowerCase()}`);
}

/* ======================= UI helpers ======================= */
function ring(frac, { size = 64, stroke = 7, color = 'var(--sky)', label = '' } = {}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(1, frac)));
  const h = size / 2;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="${stroke}"/>
    <circle class="ring-val" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
      stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${h} ${h})"/>
    <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" class="ring-text">${label}</text></svg>`;
}
const CHECK_SVG = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
function tick({ label, sub = '', checked = false, change, attrs = '', cls = '', key = '' }) {
  return `<label class="tick ${cls} ${checked ? 'done' : ''}"><input type="checkbox" ${checked ? 'checked' : ''} data-change="${change}" ${attrs} ${key ? `data-key="${esc(key)}"` : ''}>
    <span class="box" aria-hidden="true">${CHECK_SVG}</span><span class="tick-label">${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
}
function seg(options, value, { act, attrs = '', label = '', cls = '', keyBase = '' }) {
  return `<div class="seg ${cls}" role="group" aria-label="${esc(label)}">${options.map(o =>
    `<button type="button" aria-pressed="${value === o.v}" data-act="${act}" data-val="${esc(o.v)}" ${attrs} data-key="${esc(keyBase + o.v)}">${esc(o.l)}</button>`).join('')}</div>`;
}
function scale(label, value, { act, attrs = '', ends = null, keyBase = '' }) {
  return `<div class="scale" role="group" aria-label="${esc(label)}">${[1, 2, 3, 4, 5].map(n =>
    `<button type="button" aria-pressed="${value === n}" data-act="${act}" data-val="${n}" ${attrs} data-key="${esc(keyBase + n)}" aria-label="${n}${ends ? (n === 1 ? ', ' + ends[0] : n === 5 ? ', ' + ends[1] : '') : ''}">${n}</button>`).join('')}</div>
    ${ends ? `<div class="scale-ends" aria-hidden="true"><span>${esc(ends[0])}</span><span>${esc(ends[1])}</span></div>` : ''}`;
}
function emptyState({ icon = 'sparkle', title, body, action = '' }) {
  return `<div class="empty"><div class="empty-ic">${ic(icon, 28)}</div><h2>${esc(title)}</h2><p>${esc(body)}</p>${action}</div>`;
}
function banner(kind, html, icon = 'info') { return `<div class="banner ${kind}">${ic(icon, 20)}<div>${html}</div></div>`; }
const pageTitle = (text, lead = '') => `<h1 class="page-title" tabindex="-1">${esc(text)}</h1>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}`;
const backLink = (href, label) => `<a class="btn ghost small" href="${href}" style="padding-left:0">${ic('chevL', 20)} ${esc(label)}</a>`;

/* ======================= Toasts and dialogs ======================= */
const toastsEl = document.getElementById('toasts');
function toast(msg, { action = null, timeout = 4500 } = {}) {
  const el = document.createElement('div');
  el.className = 'toast';
  const span = document.createElement('span');
  span.textContent = msg;
  el.appendChild(span);
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = action.label;
    b.addEventListener('click', () => { el.remove(); action.fn(); });
    el.appendChild(b);
  }
  const x = document.createElement('button');
  x.type = 'button'; x.setAttribute('aria-label', 'Dismiss'); x.innerHTML = ic('x', 18);
  x.addEventListener('click', () => el.remove());
  el.appendChild(x);
  toastsEl.appendChild(el);
  while (toastsEl.children.length > 3) toastsEl.firstChild.remove();
  if (timeout) setTimeout(() => el.remove(), timeout);
}
function openSheet(html, onClose) {
  dlg.innerHTML = `<div class="dlg-body">${html}</div>`;
  if (onClose) dlg.addEventListener('close', onClose, { once: true });
  dlg.showModal();
  const f = dlg.querySelector('[autofocus], input, textarea, button, a');
  if (f) f.focus();
}
function confirmDialog({ title, body = '', ok = 'Confirm', cancel = 'Cancel', danger = false }) {
  return new Promise(resolve => {
    dlg.innerHTML = `<form method="dialog" class="dlg-body"><h2 id="dlg-title">${esc(title)}</h2>${body ? `<p>${esc(body)}</p>` : ''}
      <div class="dlg-actions"><button class="btn secondary" value="cancel">${esc(cancel)}</button><button class="btn ${danger ? 'danger' : 'primary'}" value="ok">${esc(ok)}</button></div></form>`;
    dlg.returnValue = '';
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok'), { once: true });
    dlg.showModal();
  });
}
function promptDialog({ title, label, value = '', ok = 'Save', multiline = false, help = '' }) {
  return new Promise(resolve => {
    const input = multiline
      ? `<textarea id="dlg-input" class="input" rows="4" style="min-height:120px">${esc(value)}</textarea>`
      : `<input id="dlg-input" class="input" value="${esc(value)}" maxlength="200">`;
    dlg.innerHTML = `<form method="dialog" class="dlg-body"><h2 id="dlg-title">${esc(title)}</h2>
      <div class="field"><label for="dlg-input">${esc(label)}</label>${input}${help ? `<p class="help">${esc(help)}</p>` : ''}</div>
      <div class="dlg-actions"><button class="btn secondary" value="cancel">Cancel</button><button class="btn primary" value="ok">${esc(ok)}</button></div></form>`;
    dlg.returnValue = '';
    dlg.addEventListener('close', () => resolve(dlg.returnValue === 'ok' ? dlg.querySelector('#dlg-input').value : null), { once: true });
    dlg.showModal();
    dlg.querySelector('#dlg-input').focus();
  });
}
function showRed(signs) {
  const c = state.contacts;
  redDlg.innerHTML = `<div class="red-inner">
    <div class="stop-ic">${ic('alert', 40)}</div>
    <h2 id="red-title">Stop. Tell your trek leader now. Do not go higher.</h2>
    <p>You marked an emergency warning sign:</p>
    <ul>${signs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    <p>These signs need urgent help and descent as the trek team directs. Activate the team’s emergency plan.</p>
    <p style="font-size:15px;opacity:.92">This app can’t diagnose you or clear anyone to continue. Act on the ground; don’t wait to log anything.</p>
    ${c.leaderPhone ? `<a class="btn outline" href="tel:${esc(c.leaderPhone.replace(/[^\d+]/g, ''))}" style="margin-bottom:10px">${ic('phone', 20)} Call ${esc(c.leaderName || 'trek leader')}</a>` : ''}
    <div class="spacer"></div>
    <button type="button" class="btn" data-act="redClose">I’ve told the trek leader</button></div>`;
  if (!redDlg.open) redDlg.showModal();
  redDlg.querySelector('[data-act="redClose"]').focus();
}

/* ======================= Header and nav ======================= */
function renderHeader(r) {
  const p = active();
  const ph = phase(today());
  const onboarding = r.path === 'welcome';
  topbar.innerHTML = `<a class="brand" href="#/today" aria-label="Trek Fieldbook, go to Today"><span class="brand-mark">${ic('mountain', 20)}</span><span>Fieldbook</span></a>
    ${p && ph === 'trek' && !onboarding ? `<a class="top-btn alt" href="#/altitude">${ic('pulse', 18)} Altitude</a>` : ''}
    ${p && !onboarding ? `<button type="button" class="top-btn" data-act="profileSheet" aria-label="Active trekker: ${esc(p.name)}. Switch or add a trekker" aria-haspopup="dialog"><span class="avatar" aria-hidden="true">${initial(p.name)}</span><span>${esc(p.name.length > 10 ? p.name.slice(0, 9) + '…' : p.name)}</span>${ic('chevD', 16)}</button>` : ''}`;
  tabs.classList.toggle('hidden', onboarding || !p);
  tabs.querySelectorAll('a').forEach(a => {
    if (a.dataset.tab === r.path) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', () => topbar.classList.toggle('scrolled', scrollY > 4), { passive: true });

/* ======================= Screens: Today ======================= */
function oneThing(p, t, ph) {
  if (ph === 'trek') {
    const lvl = todayLevel(p, t);
    if (lvl === 'red') return { tone: 'red', eyebrow: 'Warning sign logged today', title: 'Stop. Tell your trek leader now.', body: 'Do not go higher. Follow the trek team’s emergency plan.', actions: `<a class="btn danger block" href="#/altitude">Open altitude check</a>` };
    if (lvl === 'amber') return { tone: 'amber', eyebrow: 'Symptoms logged today', title: 'Tell your trek leader before going higher', body: 'Don’t ascend further while altitude illness is suspected. Follow the leader’s plan.', actions: `<a class="btn secondary block" href="#/altitude">Recheck symptoms</a>` };
  }
  if (p.decisions.bag === 'undecided' && ph !== 'post') {
    return { tone: 'rh', eyebrow: 'Decision needed', title: 'Decide your main bag',
      body: 'Offload, or carry your own rucksack? Your packing list is grouped by this choice.',
      why: explains(p) ? 'Offloading changes what must fit in your daypack, so settle it before you shop.' : '',
      actions: `<a class="btn primary block" href="#/more/plan">Choose now</a>` };
  }
  if (ph === 'trek') {
    const day = T.days[trekIndex(t)];
    const ms = morningState(p, t);
    if (ms.done < ms.total) return { tone: 'rh', eyebrow: 'Before you leave camp', title: 'Morning check', body: `${ms.done} of ${ms.total} done · about 30 seconds.`, actions: `<a class="btn primary block" href="#/checkin/morning">Start morning check</a>` };
    if (day.evening) {
      const ev = eveningList(p); const e = p.evening[t] || {};
      const n = ev.filter(x => e[x.id]).length;
      if (n < ev.length) return { tone: 'rh', eyebrow: 'Tonight', title: p.decisions.vp1 === 'stayCamp' ? 'Plan tomorrow’s camp day' : 'Get ready for the early start', body: `${n} of ${ev.length} done.`, actions: `<a class="btn primary block" href="#/plan/t${day.day}">Open Day ${day.day} checklist</a>` };
    }
    return { tone: 'rh', eyebrow: `Day ${day.day} strategy`, title: day.title, body: day.focus, extra: pick(day.guidance, p), actions: `<a class="btn primary block" href="#/plan/t${day.day}">Open today’s plan</a>` };
  }
  if (ph === 'prep') {
    const task = prepTask(p, prepIndex(t));
    const x = p.prep[t] || {};
    return { tone: 'rh', eyebrow: 'Today’s one thing', title: task.title, body: task.text, why: explains(p) ? task.why : '', note: x.note,
      actions: `<div class="btn-row"><button type="button" class="btn ${x.done ? 'done' : 'primary'}" data-act="prepToggle" data-date="${t}" data-key="prep-${t}" aria-pressed="${!!x.done}">${ic('check', 20)} ${x.done ? 'Done' : 'Mark done'}</button>
        <button type="button" class="btn secondary" data-act="prepNote" data-date="${t}" style="flex:0 0 auto">${x.note ? 'Edit note' : 'Add note'}</button></div>` };
  }
  if (ph === 'pre') return { tone: 'rh', eyebrow: 'Before prep starts', title: 'Get your list sorted', body: `Prep begins on ${fmtDay(PREP_START)}. Mark what you already have, so you know what to buy.`, actions: `<a class="btn primary block" href="#/pack">Open packing list</a>` };
  return null;
}

function heroBlock(p, t, ph) {
  if (ph === 'pre' || ph === 'prep') {
    const days = diffDays(t, T.start);
    const total = diffDays(PREP_START, T.start);
    const i = prepIndex(t);
    const eyebrow = ph === 'pre' ? `${fmtDay(t)} · prep starts ${fmtShort(PREP_START)}` : `${fmtDay(t)} · prep day ${i + 1} of ${T.prep.length}`;
    return `<div class="hero"><div class="hero-text"><div class="eyebrow rh">${esc(eyebrow)}</div>
      <h1 tabindex="-1">Arrive ready, not exhausted.</h1><p class="sub">${esc(T.name)} with ${esc(T.operator)} · starts ${fmtDay(T.start)}</p></div>
      <div class="ring-wrap" role="img" aria-label="${plural(days, 'day')} to departure">${ring(1 - Math.min(days, total) / total, { size: 76, color: 'var(--rhodo)', label: days })}<span class="label">${days === 1 ? 'day to go' : 'days to go'}</span></div></div>`;
  }
  if (ph === 'trek') {
    const day = T.days[trekIndex(t)];
    return `<div class="hero"><div class="hero-text"><div class="eyebrow rh">${esc(fmtDay(t))} · trek day ${day.day} of ${T.days.length}</div>
      <h1 tabindex="-1">${esc(day.title)}</h1><p class="sub">${esc(day.route)}</p>
      <div class="chips gap-top"><span class="chip sky">${esc(day.alt.label)}</span></div></div>
      <div class="ring-wrap" role="img" aria-label="Day ${day.day} of ${T.days.length}">${ring(day.day / T.days.length, { size: 76, color: 'var(--rhodo)', label: day.day })}<span class="label">of ${T.days.length}</span></div></div>`;
  }
  return `<div class="hero"><div class="hero-text"><div class="eyebrow rh">${esc(fmtDay(t))} · trek complete</div>
    <h1 tabindex="-1">Welcome back down.</h1><p class="sub">Write down what you remember while it’s fresh.</p></div></div>`;
}

function quickCheckin(p, t) {
  const l = p.logs[t] && p.logs[t].kind === 'prep' ? p.logs[t] : {};
  return `<div class="card"><div class="row between"><div class="eyebrow sky">Quick check-in</div><span class="label">about 20 sec</span></div>
    <div class="q">How’s your energy today?</div>${scale('Energy', l.energy ?? null, { act: 'quick', attrs: `data-field="energy" data-date="${t}"`, ends: ['Very low', 'Strong'], keyBase: 'qe' })}
    <div class="q" style="margin-top:16px">Any pain or rubbing?</div>${seg([{ v: 'none', l: 'None' }, { v: 'little', l: 'A little' }, { v: 'yes', l: 'Yes' }], l.pain ?? null, { act: 'quick', attrs: `data-field="pain" data-date="${t}"`, label: 'Pain or rubbing', keyBase: 'qp' })}
    <div class="q" style="margin-top:16px">Sleep last night</div>${seg([{ v: 4, l: '≤4 h' }, { v: 5, l: '5' }, { v: 6, l: '6' }, { v: 7, l: '7' }, { v: 8, l: '8+' }].map(o => ({ v: String(o.v), l: o.l })), l.sleep != null ? String(l.sleep) : null, { act: 'quick', attrs: `data-field="sleep" data-date="${t}"`, label: 'Hours of sleep', keyBase: 'qs' })}
    ${l.pain === 'yes' ? banner('plain', 'Ease off today. If pain is sharp or doesn’t settle, get it checked before you travel.', 'info') : ''}</div>`;
}

function statusDots(p, t, ph) {
  let first;
  if (ph === 'trek') { const m = morningState(p, t); first = { k: 'Morning check', s: m.done === m.total ? 'done' : m.done ? 'part' : 'none' }; }
  else if (ph === 'prep') { first = { k: 'Today’s prep', s: p.prep[t] && p.prep[t].done ? 'done' : 'none' }; }
  else { const n = prepDoneCount(p); first = { k: 'Prep plan', s: n === T.prep.length ? 'done' : n ? 'part' : 'none' }; }
  const ps = packStats(p);
  return [first, { k: 'Packing', s: ps.pct >= 100 ? 'done' : ps.pct > 0 ? 'part' : 'none' }, { k: 'Check-in', s: checkinDone(p, t) ? 'done' : 'none' }];
}
const dotWord = s => s === 'done' ? 'done' : s === 'part' ? 'in progress' : 'not yet';
function dotsHtml(dots) {
  return `<span class="dots" aria-hidden="true">${dots.map(d => `<span class="dot ${d.s}"></span>`).join('')}</span>
    <span class="sr-only">${dots.map(d => `${d.k}: ${dotWord(d.s)}`).join('; ')}</span>`;
}
function buddyStrip(t, ph) {
  const rows = state.profiles.map(p => {
    const me = p.id === state.activeId;
    return `<button type="button" class="buddy" data-act="switchProfile" data-id="${p.id}" ${me ? 'aria-current="true"' : ''}>
      <span class="avatar" aria-hidden="true">${initial(p.name)}</span><span class="buddy-name">${esc(p.name)}${me ? ' <span class="muted small">· you</span>' : ''}<small>${esc(roleShort(p))}</small></span>${dotsHtml(statusDots(p, t, ph))}</button>`;
  });
  const shared = state.buddies.map(b => `<div class="buddy"><span class="avatar" aria-hidden="true">${initial(b.name)}</span>
      <span class="buddy-name">${esc(b.name)}<small>Shared ${esc(fmtStamp(b.at))}</small></span>${dotsHtml(b.dots || [])}</div>`);
  const firstLabel = ph === 'trek' ? 'Morning check' : ph === 'prep' ? 'Today’s prep' : 'Prep plan';
  return `<div class="card"><div class="row between"><div class="eyebrow">Buddies</div><a class="link-btn small" href="#/more/backup">Share status</a></div>
    <div>${rows.join('')}${shared.join('')}</div>
    <div class="dot-legend"><span>${firstLabel} · Packing · Check-in</span><span><span class="dot done"></span>done</span><span><span class="dot part"></span>in progress</span></div></div>`;
}

function screenToday() {
  const p = active(); const t = today(); const ph = phase(t);
  const one = oneThing(p, t, ph);
  const ps = packStats(p);
  const prepDone = prepDoneCount(p);
  let html = heroBlock(p, t, ph);

  if (one) {
    html += `<section class="card ${one.tone === 'red' ? '' : one.tone === 'amber' ? '' : 'rh'}" aria-labelledby="one-title" ${one.tone === 'red' ? 'style="background:var(--red-bg);border-color:var(--red)"' : one.tone === 'amber' ? 'style="background:var(--amber-bg);border-color:var(--amber-line)"' : ''}>
      <div class="eyebrow ${one.tone === 'red' || one.tone === 'amber' ? '' : 'rh'}">${esc(one.eyebrow)}</div>
      <h2 id="one-title">${esc(one.title)}</h2><p>${esc(one.body)}</p>
      ${one.extra ? `<p class="why"><b>For you:</b> ${esc(one.extra)}</p>` : ''}
      ${one.why ? `<p class="why"><b>Why:</b> ${esc(one.why)}</p>` : ''}
      ${one.note ? `<p class="why"><b>Your note:</b> ${esc(one.note)}</p>` : ''}
      ${one.actions || ''}</section>`;
  }

  if (ph === 'prep' || ph === 'pre') html += quickCheckin(p, t);
  if (ph === 'trek') {
    const l = p.logs[t];
    html += l && l.savedAt
      ? `<div class="card"><div class="eyebrow sky">Evening check-in</div><p>Logged · energy ${l.energy ?? '–'} of 5 · ${l.symptoms && l.symptoms.length ? esc(l.symptoms.join(', ')) : 'no symptoms ticked'}</p><a class="btn secondary block" href="#/checkin/evening">Edit check-in</a></div>`
      : emptyState({ icon: 'pulse', title: 'No check-in yet today', body: 'At camp, take a minute to log sleep, energy, appetite and how you feel.', action: `<a class="btn primary" href="#/checkin/evening">Start check-in</a>` });
  }
  if (ph === 'post') html += screenPostTrek(p);

  if (ph !== 'post') {
    html += `<div class="stats">
      <a class="stat" href="#/plan">${ring(prepDone / T.prep.length, { size: 52, stroke: 6, color: 'var(--primary)', label: prepDone })}<span><b>Prep</b><small>${prepDone} of ${T.prep.length} sessions</small></span></a>
      <a class="stat" href="#/pack">${ring(ps.pct / 100, { size: 52, stroke: 6, label: ps.pct + '%' })}<span><b>Packing</b><small>${ps.buy ? `${ps.buy} to buy` : 'nothing to buy'}</small></span></a></div>`;
    const pending = T.confirmations.length - confirmedCount();
    html += `<div class="card"><div class="row between"><div class="eyebrow">Your plan</div><a class="link-btn small" href="#/more/plan">Edit</a></div>
      <div class="chips"><span class="chip">${esc(decisionLabel('bag', p.decisions.bag))}</span><span class="chip">Day 7: ${esc(decisionLabel('vp1', p.decisions.vp1).toLowerCase())}</span>${ps.buy ? `<a class="chip rh" href="#/pack?f=buy">${ps.buy} to buy</a>` : ''}</div>
      ${pending ? `<a class="banner rh" href="#/more/confirm" style="text-decoration:none;margin:12px 0 0">${ic('clipboard', 20)}<span>${plural(pending, 'detail')} still to confirm with Bikat</span></a>` : ''}</div>`;
  }
  html += buddyStrip(t, ph);
  html += `<p class="footer-note">A companion, not a substitute for your trek leader, medical advice or decisions on the ground.</p>`;
  return html;
}

function screenPostTrek(p) {
  const days = T.days.filter(d => p.logs[d.date]);
  return `<div class="card"><div class="eyebrow sky">Reflection</div><div class="field"><label for="reflection">What will you remember from this trek?</label>
    <textarea id="reflection" data-input="reflection" placeholder="The moment you’ll still talk about in a year">${esc(p.reflection)}</textarea></div><p class="saved-note" id="reflection-saved"></p></div>
    <h2 class="section-title">Photo captions</h2>
    ${days.length ? `<div class="card">${days.map(d => `<div class="field"><label for="cap-${d.day}">Day ${d.day} · ${esc(d.title)}</label>
      <input id="cap-${d.day}" data-input="caption" data-date="${d.date}" value="${esc(p.logs[d.date].photo || '')}" placeholder="First light on the peaks"></div>`).join('')}</div>`
      : emptyState({ icon: 'camera', title: 'No trek days logged', body: 'Captions come from your daily check-ins. You can still add them for any day.', action: `<a class="btn secondary" href="#/checkin/evening">Open check-in</a>` })}`;
}

/* ======================= Screens: Plan ======================= */
function planItems() {
  return [...T.prep.map((d, i) => ({ id: 'p' + (i + 1), kind: 'prep', i, date: d.date, label: 'P' + (i + 1) })),
          ...T.days.map((d, i) => ({ id: 't' + d.day, kind: 'trek', i, date: d.date, label: 'D' + d.day }))];
}
function screenPlan(sub) {
  const p = active(); const t = today(); const ph = phase(t);
  const items = planItems();
  const todayItem = items.find(x => x.date === t);
  let sel = items.find(x => x.id === sub) || todayItem || (ph === 'post' ? items[items.length - 1] : items[0]);
  const chip = x => {
    const done = x.kind === 'prep' ? (p.prep[x.date] && p.prep[x.date].done) : (p.logs[x.date] && p.logs[x.date].status === 'Completed');
    const isToday = todayItem && x.id === todayItem.id;
    const name = x.kind === 'prep' ? `Prep day ${x.i + 1}` : `Trek day ${x.i + 1}`;
    return `<a class="day-chip ${x.kind} ${isToday ? 'today' : ''}" href="#/plan/${x.id}" data-chip="${x.id}" ${x.id === sel.id ? 'aria-current="true"' : ''}
      aria-label="${name}, ${fmtDay(x.date)}${isToday ? ', today' : ''}${done ? ', done' : ''}"><b>${x.label}</b><small>${fmtShort(x.date)}</small>
      ${done ? `<span class="done-mark">${ic('check', 12)}</span>` : ''}${isToday ? '<span class="today-tag">TODAY</span>' : ''}</a>`;
  };
  const prepChips = items.filter(x => x.kind === 'prep').map(chip).join('');
  const trekChips = items.filter(x => x.kind === 'trek').map(chip).join('');
  return `${pageTitle('Plan', 'Prep from 12 Dec, then ten days on the trail.')}
    <div class="strip-wrap"><div class="strip" id="strip" aria-label="Prep and trek days"><div class="strip-inner" id="strip-inner">${prepChips}<span class="strip-sep" aria-hidden="true"></span>${trekChips}
      <svg class="spark" id="spark" aria-hidden="true"></svg></div></div></div>
    <p class="sr-only">Altitude profile: ${T.days.map(d => `day ${d.day} ${d.alt.m ? d.alt.m + ' metres' : 'to confirm'}`).join(', ')}.</p>
    ${sel.kind === 'prep' ? prepDetail(p, sel.i, t) : trekDetail(p, sel.i, t)}`;
}
function drawSpark() {
  const svg = document.getElementById('spark'); const inner = document.getElementById('strip-inner');
  if (!svg || !inner) return;
  const W = inner.scrollWidth, H = 58, top = 14, bottom = 50;
  svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const xs = id => { const el = inner.querySelector(`[data-chip="${id}"]`); return el ? el.offsetLeft + el.offsetWidth / 2 : 0; };
  const minM = 1500, maxM = 4700;
  const y = m => bottom - (m - minM) / (maxM - minM) * (bottom - top);
  const prepX1 = xs('p1'), prepX2 = xs('p' + T.prep.length);
  let out = `<line class="prep-line" x1="${prepX1}" y1="${bottom}" x2="${prepX2}" y2="${bottom}"/><text class="prep-label" x="${prepX1 - 10}" y="${bottom + 4}" dy="0" text-anchor="start" transform="translate(0,-12)">At home · taper</text>`;
  const pts = T.days.map(d => ({ x: xs('t' + d.day), m: d.alt.m, d }));
  const known = pts.filter(q => q.m != null);
  // solid segments between consecutive known points; dashed across an unknown (Sachen)
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i]; if (a.m == null) continue;
    let j = i + 1; while (j < pts.length && pts[j].m == null) j++;
    if (j >= pts.length) break;
    const b = pts[j];
    out += `<path class="line ${j > i + 1 ? 'dash' : ''}" d="M${a.x},${y(a.m)} L${b.x},${y(b.m)}"/>`;
  }
  if (known.length) out = `<path class="area" d="M${known[0].x},${bottom} ${known.map(q => `L${q.x},${y(q.m)}`).join(' ')} L${known[known.length - 1].x},${bottom}Z"/>` + out;
  pts.forEach((q, i) => {
    if (q.m != null) out += `<circle cx="${q.x}" cy="${y(q.m)}" r="4"/>`;
    else if (q.d.alt.confirm) {
      const a = pts[i - 1], b = pts[i + 1];
      const ym = (y(a.m) + y(b.m)) / 2;
      out += `<circle class="unknown" cx="${q.x}" cy="${ym}" r="5"/><text x="${q.x}" y="${ym - 9}" text-anchor="middle">?</text>`;
    }
  });
  const hp = pts.find(q => q.d.day === T.highPoint.day);
  if (hp) out += `<text x="${hp.x}" y="${y(hp.m) - 8}" text-anchor="middle">${T.highPoint.m.toLocaleString('en-IN')} m</text>`;
  svg.innerHTML = out;
}
function prepDetail(p, i, t) {
  const task = prepTask(p, i); const x = p.prep[task.date] || {};
  const rel = task.date === t ? 'Today' : task.date < t ? 'Past' : 'Coming up';
  return `<section class="card" aria-labelledby="dt">
    <div class="eyebrow rh">${rel} · prep day ${i + 1} · ${fmtDay(task.date)}</div><h2 id="dt">${esc(task.title)}</h2>
    <p>${esc(task.text)}</p>${explains(p) ? `<p class="why"><b>Why:</b> ${esc(task.why)}</p>` : ''}
    ${x.note ? `<p class="why"><b>Your note:</b> ${esc(x.note)}</p>` : ''}
    <div class="btn-row"><button type="button" class="btn ${x.done ? 'done' : 'primary'}" data-act="prepToggle" data-date="${task.date}" data-key="prep-${task.date}" aria-pressed="${!!x.done}">${ic('check', 20)} ${x.done ? 'Done' : 'Mark done'}</button>
      <button type="button" class="btn secondary" data-act="prepNote" data-date="${task.date}" style="flex:0 0 auto">${x.note ? 'Edit note' : 'Add note'}</button></div></section>
    ${banner('info', `<b>The taper rule.</b> ${esc(T.prepIntro)} Stop if you feel pain, illness or anything unusual.`)}`;
}
function trekDetail(p, i, t) {
  const d = T.days[i]; const vp = p.decisions.vp1;
  let extra = '';
  if (d.evening) {
    const list = eveningList(p); const e = p.evening[d.date] || {};
    extra += `<section class="card rh" aria-labelledby="ev"><div class="eyebrow rh">Day 6 evening · your plan: ${esc(decisionLabel('vp1', vp).toLowerCase())}</div>
      <h2 id="ev">${vp === 'stayCamp' ? 'Plan tomorrow’s camp day' : 'Get ready for the early start'}</h2>
      <div class="ticks">${list.map(x => tick({ label: x.label, checked: !!e[x.id], change: 'evening', attrs: `data-date="${d.date}" data-id="${x.id}"`, key: 'ev-' + x.id })).join('')}</div>
      <a class="link-btn small" href="#/more/plan">Change Day 7 plan</a></section>`;
  }
  if (d.briefing) {
    extra += `<section class="card ${vp === 'stayCamp' ? 'sky' : 'rh'}" aria-labelledby="br"><div class="eyebrow ${vp === 'stayCamp' ? 'sky' : 'rh'}">Your Day 7 briefing</div>
      <h2 id="br">${vp === 'attempt' ? 'Attempt, with a turnaround' : vp === 'asFar' ? 'As far as your body allows' : 'A planned camp day'}</h2>
      <p>${esc(d.briefing[vp])}</p><div class="chips"><span class="chip ${vp === 'stayCamp' ? 'sky' : 'rh'}">No summit pressure</span>${vp === 'stayCamp' ? '<span class="chip sky">Valid, planned choice</span>' : ''}</div>
      <a class="link-btn small" href="#/more/plan">Change plan</a></section>`;
  }
  const rel = d.date === t ? 'Today' : d.date < t ? 'Past' : 'Coming up';
  return `<section class="card" aria-labelledby="dt">
    <div class="eyebrow sky">${rel} · trek day ${d.day} · ${fmtDay(d.date)}</div><h2 id="dt">${esc(d.title)}</h2><p class="muted">${esc(d.route)}</p>
    <div class="chips"><span class="chip sky">${esc(d.alt.label)}</span><span class="chip plain">${esc(d.effort)}</span></div>
    ${d.alt.confirm ? banner('plain', `<b>To confirm.</b> ${esc(d.alt.confirmNote || 'Altitude to confirm with your guide.')}`, 'info') : ''}
    <div class="detail-block"><h3>Day strategy</h3><p>${esc(d.focus)}</p></div>
    <div class="detail-block you"><h3>For you · ${esc(roleShort(p).toLowerCase())}</h3><p>${esc(pick(d.guidance, p))}</p></div>
    <div class="detail-block buddyc"><h3>Buddy check</h3><p>${esc(d.buddyCheck)}</p></div>
    <div class="detail-block"><h3>Carry</h3><p>${esc(d.carry)}</p></div>
    <div class="detail-block"><h3>Avoid</h3><p>${esc(d.avoid)}</p></div></section>
    ${extra}
    ${banner('plain', '<b>Confirm with Bikat.</b> Altitudes, camps, timings, snow conditions and turnaround decisions are set by the trek leader on the ground. This is a preparation aid, not a navigation tool.', 'info')}
    <div class="btn-row"><a class="btn secondary" href="#/checkin/evening?d=${d.date}">${ic('pulse', 20)} Day ${d.day} check-in</a></div>`;
}

/* ======================= Screens: Pack ======================= */
let packFilter = 'all';
function screenPack() {
  const p = active(); const bag = p.decisions.bag;
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (q.get('f')) packFilter = q.get('f');
  const gear = visibleGear(p);
  const ps = packStats(p);
  const untested = gear.filter(g => g.test && itemState(p, g.id).status !== 'notNeeded' && !itemState(p, g.id).fitTested).length;
  const notPacked = ps.applicable - ps.packed;
  const filters = [
    { v: 'all', l: 'All' }, { v: 'buy', l: `To buy · ${ps.buy}` }, { v: 'unpacked', l: `Not packed · ${notPacked}` },
    { v: 'untested', l: `Not tested · ${untested}` }, { v: 'unset', l: `No status · ${ps.unset}` }];
  const pass = (g, s) => packFilter === 'buy' ? s.status === 'buy'
    : packFilter === 'unpacked' ? (g.bag !== 'confirm' && s.status !== 'notNeeded' && !s.packed)
    : packFilter === 'untested' ? (g.test && s.status !== 'notNeeded' && !s.fitTested)
    : packFilter === 'unset' ? (!s.status && g.bag !== 'confirm') : true;

  let html = `${pageTitle('Pack')}
    <div class="stats"><div class="stat">${ring(ps.pct / 100, { size: 52, stroke: 6, label: ps.pct + '%' })}<span><b>${ps.packed} of ${ps.applicable}</b><small>packed</small></span></div>
      <div class="stat">${ring(ps.applicable ? ps.buy / ps.applicable : 0, { size: 52, stroke: 6, color: 'var(--rhodo)', label: ps.buy })}<span><b>To buy</b><small>${ps.buy ? 'items marked Buy' : 'nothing to buy'}</small></span></div></div>
    <div class="row between" style="margin-bottom:10px"><span class="chip">${esc(decisionLabel('bag', bag))}</span><a class="link-btn small" href="#/more/plan">Change bag plan</a></div>`;
  if (bag === 'undecided') html += banner('rh', `<b>Decide your main bag.</b> Offload (${esc(T.offloadPrice)}, Bikat add-on) or carry your own rucksack? Items below regroup as soon as you choose. <a href="#/more/plan">Decide now</a>`, 'alert');
  if (bag === 'offload') html += banner('info', '<b>Two-bag rule.</b> The daypack stays with you every walking day. Treat the offloaded bag as unavailable until you reach camp. Essentials, insulation, rain gear, water, headlamp and medicines go in the daypack.', 'info');
  html += `<div class="filters" role="group" aria-label="Filter items">${filters.map(f => `<button type="button" class="filter" aria-pressed="${packFilter === f.v}" data-act="packFilter" data-val="${f.v}">${esc(f.l)}</button>`).join('')}</div>`;

  let shown = 0;
  for (const key of groupOrder(bag)) {
    const G = GROUPS[key];
    const items = gear.filter(g => groupKey(g, bag) === key).filter(g => pass(g, itemState(p, g.id)));
    if (!items.length) continue;
    shown += items.length;
    const worn = items.filter(g => g.bag === 'wear');
    const rest = items.filter(g => g.bag !== 'wear');
    html += `<section class="group ${key}" aria-labelledby="g-${key}"><div class="group-head"><span class="row-ic">${ic(G.icon, 22)}</span><div><h2 id="g-${key}">${G.title} <span class="muted small">· ${items.length}</span></h2><p>${esc(G.sub)}</p>
      ${key === 'offload' ? `<span class="lock">${ic('lock', 14)} Unavailable while walking</span>` : ''}</div></div>
      ${rest.map(g => itemCard(p, g)).join('')}
      ${worn.length ? `<div class="subhead">Worn or in hand</div>${worn.map(g => itemCard(p, g)).join('')}` : ''}</section>`;
  }
  if (!shown) {
    const msg = {
      buy: ['Nothing to buy', 'Every item is marked Have, Borrow, Not needed, or has no status yet.'],
      unpacked: ['Everything is packed', 'Every item you need is ticked as packed.'],
      untested: ['Everything is tested', 'Every wearable and device has been fit-tested or tested.'],
      unset: ['Every item has a status', 'You’ve marked everything as Have, Buy, Borrow or Not needed.']
    }[packFilter] || ['No items', 'Try another filter.'];
    html += emptyState({ icon: 'check', title: msg[0], body: msg[1], action: `<button type="button" class="btn secondary" data-act="packFilter" data-val="all">Show all items</button>` });
  }
  html += `<p class="footer-note">Decathlon India links open a product or category page. Check size, specs and returns before buying. Prices aren’t stored here because they change. Never take brand-new boots onto the trek untested.</p>`;
  return html;
}
function itemCard(p, g) {
  const s = itemState(p, g.id);
  const url = gearUrl(g, p);
  const nn = s.status === 'notNeeded';
  const statusSeg = g.bag === 'confirm' ? '' : seg([{ v: 'have', l: 'Have' }, { v: 'buy', l: 'Buy' }, { v: 'borrow', l: 'Borrow' }, { v: 'notNeeded', l: 'Not needed' }], s.status,
    { act: 'packStatus', attrs: `data-id="${g.id}"`, label: `Status for ${g.name}`, cls: 'status', keyBase: `st-${g.id}-` });
  const ticks = (g.bag === 'confirm' || nn) ? '' : `<div class="item-ticks">
    ${tick({ label: 'Packed', checked: s.packed, change: 'packTick', attrs: `data-id="${g.id}" data-field="packed"`, cls: 'compact', key: `pk-${g.id}` })}
    ${g.test ? tick({ label: g.test === 'fit' ? 'Fit-tested' : 'Tested', checked: s.fitTested, change: 'packTick', attrs: `data-id="${g.id}" data-field="fitTested"`, cls: 'compact', key: `ft-${g.id}` }) : ''}</div>`;
  return `<article class="item ${s.packed ? 'is-packed' : ''}" aria-label="${esc(g.name)}">
    <div class="item-head"><div class="item-name">${esc(g.name)} <span class="item-qty">· ${esc(g.qty)}</span></div></div>
    <details><summary>Tips${url ? ' and shop link' : ''}</summary><p class="item-note">${esc(g.note)}</p>
      ${url ? `<a class="shop" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(g.link || 'Shop')} ${ic('link', 16)}<span class="sr-only"> (opens Decathlon in a new tab)</span></a>` : ''}</details>
    ${statusSeg}${ticks}</article>`;
}

/* ======================= Screens: Check-in ======================= */
function checkinDate(p) {
  const t = today(); const ph = phase(t);
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const d = q.get('d');
  if (d && trekIndex(d) >= 0) return d;
  if (ph === 'trek') return t;
  if (ph === 'post') return T.days[T.days.length - 1].date;
  return null;
}
function screenCheckin(sub) {
  const p = active(); const t = today(); const ph = phase(t);
  const mode = (sub || '').split('?')[0] || (ph === 'trek' && morningState(p, t).done < morningState(p, t).total ? 'morning' : 'evening');
  if (ph === 'pre' || ph === 'prep') {
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    if (!q.get('d')) {
      return `${pageTitle('Check-in', 'A light daily check while you taper.')}${quickCheckin(p, t)}
        ${emptyState({ icon: 'mountain', title: `Trek check-ins open on ${fmtShort(T.start)}`, body: 'From Day 1 you’ll get a 30-second morning check before leaving camp and a short evening check-in.', action: `<a class="btn secondary" href="#/altitude">Preview the altitude check</a>` })}`;
    }
  }
  const date = checkinDate(p) || T.start;
  const day = T.days[trekIndex(date)];
  const sel = `<div class="field" style="margin-bottom:14px"><label for="ci-day">Trek day</label><select id="ci-day" data-change="ciDay">
    ${T.days.map(d => `<option value="${d.date}" ${d.date === date ? 'selected' : ''}>Day ${d.day} · ${fmtShort(d.date)} · ${esc(d.title)}</option>`).join('')}</select></div>`;
  const tabsHtml = `<div class="seg" role="group" aria-label="Check type" style="margin-bottom:14px">
    <a class="btn ${mode === 'morning' ? 'primary' : 'secondary'}" style="flex:1" href="#/checkin/morning?d=${date}" ${mode === 'morning' ? 'aria-current="page"' : ''}>Morning check</a>
    <a class="btn ${mode === 'evening' ? 'primary' : 'secondary'}" style="flex:1" href="#/checkin/evening?d=${date}" ${mode === 'evening' ? 'aria-current="page"' : ''}>Evening check-in</a></div>`;
  return `${pageTitle('Check-in')}${tabsHtml}${sel}${mode === 'morning' ? morningForm(p, date, day) : eveningForm(p, date, day)}
    <a class="btn secondary block" href="#/altitude" style="margin-top:4px">${ic('pulse', 20)} Altitude check</a>`;
}
function morningForm(p, date, day) {
  const items = morningItems(p); const m = p.morning[date] || {};
  const done = items.filter(x => m[x.id]).length;
  return `<section class="card" aria-labelledby="mc"><div class="row between"><div><div class="eyebrow rh">Before leaving camp · Day ${day.day}</div><h2 id="mc">Morning check</h2></div>
    <div role="img" aria-label="${done} of ${items.length} done">${ring(done / items.length, { size: 56, stroke: 6, color: 'var(--rhodo)', label: `${done}/${items.length}` })}</div></div>
    <div class="ticks">${items.map(x => tick({ label: x.label, checked: !!m[x.id], change: 'morning', attrs: `data-date="${date}" data-id="${x.id}"`, key: 'm-' + x.id })).join('')}</div>
    ${p.decisions.bag === 'offload' ? `<p class="help">Once the main bag is handed over, you won’t see it until camp.</p>` : ''}</section>`;
}
function eveningForm(p, date, day) {
  const l = Object.assign({ sleep: null, energy: null, appetite: null, status: 'Planned', symptoms: [], habits: {}, notes: '', photo: '' }, p.logs[date] && p.logs[date].kind !== 'prep' ? p.logs[date] : {});
  const sym = l.symptoms || [];
  const amber = sym.filter(isAmber), red = sym.filter(isRed);
  const habits = [['food', 'Ate meals and snacks regularly'], ['water', 'Drank regularly (without forcing it)'], ['layers', 'Stayed warm, dry and layered'], ['group', 'Stayed with the group and followed guide instructions'], ['feet', 'Checked feet for hot spots and blisters'], ['moment', 'Noticed and enjoyed a moment in nature']];
  const a = `data-date="${date}"`;
  return `${red.length ? banner('red', `<b>Emergency warning sign ticked:</b> ${esc(red.join(', '))}. Tell the trek leader now and activate the team’s emergency response. Do not go higher.`, 'alert') : ''}
    ${amber.length && !red.length ? banner('amber', `<b>Symptoms ticked:</b> ${esc(amber.join(', '))}. Tell the trek leader now. Don’t go higher while altitude illness is suspected; follow the leader’s plan.`, 'alert') : ''}
    <section class="card" aria-labelledby="body"><div class="eyebrow sky">Body check · Day ${day.day}</div><h2 id="body" class="sr-only">Body check</h2>
      <div class="qblock"><div class="q">Sleep last night</div>${seg([{ v: '4', l: '≤4 h' }, { v: '5', l: '5' }, { v: '6', l: '6' }, { v: '7', l: '7' }, { v: '8', l: '8+' }], l.sleep != null ? String(Math.max(4, Math.min(8, Math.round(l.sleep)))) : null, { act: 'log', attrs: `${a} data-field="sleep"`, label: 'Hours of sleep', keyBase: 'ls' })}</div>
      <div class="qblock"><div class="q">Energy</div>${scale('Energy', l.energy, { act: 'log', attrs: `${a} data-field="energy"`, ends: ['Very low', 'Strong'], keyBase: 'le' })}</div>
      <div class="qblock"><div class="q">Appetite</div>${scale('Appetite', l.appetite, { act: 'log', attrs: `${a} data-field="appetite"`, ends: ['None', 'Normal'], keyBase: 'la' })}</div>
      <div class="qblock"><div class="q">How did the day go?</div>${seg(['Completed', 'Modified by guide', 'Turned around', 'Rest / no trek'].map(v => ({ v, l: v })), l.status, { act: 'log', attrs: `${a} data-field="status"`, label: 'Day outcome', cls: 'wrap', keyBase: 'lo' })}</div></section>
    <section class="card" aria-labelledby="sym"><h2 id="sym" style="font-size:18px">Any of these right now?</h2>
      <p class="help">For telling your trek leader clearly. This isn’t a diagnosis. Report symptoms straight away.</p>
      <div class="ticks">${T.symptoms.amber.map(s => tick({ label: s, checked: sym.includes(s), change: 'symptom', attrs: `${a} data-val="${esc(s)}"`, cls: 'amber', key: 'sy-' + s })).join('')}</div>
      <div class="subhead" style="color:var(--red-ink)">Emergency warning signs</div>
      <div class="ticks">${T.symptoms.red.map(s => tick({ label: s, checked: sym.includes(s), change: 'symptom', attrs: `${a} data-val="${esc(s)}"`, cls: 'red', key: 'sy-' + s })).join('')}</div></section>
    <section class="card" aria-labelledby="hab"><h2 id="hab" style="font-size:18px">Daily habits</h2>
      <div class="ticks">${habits.map(([k, lab]) => tick({ label: lab, checked: !!(l.habits || {})[k], change: 'habit', attrs: `${a} data-id="${k}"`, key: 'h-' + k })).join('')}</div>
      <div class="field" style="margin-top:14px"><label for="ci-notes">Notes, highlights and concerns</label><textarea id="ci-notes" data-input="logNotes" ${a} placeholder="Hard sections, small wins, anything to tell the leader">${esc(l.notes)}</textarea></div>
      <div class="field"><label for="ci-photo">Photo caption (optional)</label><input id="ci-photo" data-input="logPhoto" ${a} value="${esc(l.photo)}" placeholder="First view of Pandim at sunrise"></div></section>
    <button type="button" class="btn primary block" data-act="saveLog" data-date="${date}">${ic('check', 20)} ${p.logs[date] && p.logs[date].savedAt ? 'Update check-in' : 'Save check-in'}</button>
    ${p.logs[date] && p.logs[date].savedAt ? `<p class="saved-note" style="text-align:center;margin-top:6px">Saved ${esc(fmtStamp(p.logs[date].savedAt))}</p>` : ''}
    <p class="footer-note">In an emergency, act on the ground. Don’t wait to log it here.</p>`;
}
function ensureLog(p, date) {
  if (!p.logs[date] || p.logs[date].kind === 'prep') p.logs[date] = { kind: 'trek', sleep: null, energy: null, appetite: null, status: 'Planned', symptoms: [], habits: {}, notes: '', photo: '', savedAt: null };
  return p.logs[date];
}

/* ======================= Screens: Altitude check ======================= */
let altSel = new Set(); let altResult = null;
function screenAltitude() {
  const p = active();
  const recent = p.altitude.slice(-4).reverse();
  let result = '';
  if (altResult === 'none') result = banner('plain', '<b>Nothing ticked.</b> Keep listening to your body and check again after ascending or if anything changes. This doesn’t clear you to go higher; the trek leader decides.', 'info');
  if (altResult === 'amber') result = banner('amber', `<b>Tell your trek leader now.</b> ${esc([...altSel].join(', '))} after ascent can be a sign of acute mountain sickness. Don’t go higher while it’s suspected. Follow the leader’s plan.`, 'alert');
  if (altResult === 'red') result = banner('red', '<b>Emergency warning sign.</b> Tell the trek leader now. Do not go higher.', 'alert');
  return `${pageTitle('Altitude check', 'Tick anything you feel right now. It helps you tell your trek leader clearly. It can’t diagnose you or clear you to continue.')}
    <section class="card"><div class="ticks">${T.symptoms.amber.map(s => tick({ label: s, checked: altSel.has(s), change: 'altSym', attrs: `data-val="${esc(s)}"`, cls: 'amber', key: 'a-' + s })).join('')}</div>
      <div class="subhead" style="color:var(--red-ink)">Emergency warning signs</div>
      <div class="ticks">${T.symptoms.red.map(s => tick({ label: s, checked: altSel.has(s), change: 'altSym', attrs: `data-val="${esc(s)}"`, cls: 'red', key: 'a-' + s })).join('')}</div></section>
    ${result}
    <button type="button" class="btn primary block" data-act="altCheck">See what to do</button>
    ${recent.length ? `<h2 class="section-title">Recent checks</h2><div class="card">${recent.map(a => `<div class="log-row"><time>${esc(fmtStamp(a.at))}</time>${a.symptoms.length ? esc(a.symptoms.join(', ')) : 'Nothing ticked'}${a.level !== 'none' ? ` · <b style="color:${a.level === 'red' ? 'var(--red)' : 'var(--amber-ink)'}">${a.level === 'red' ? 'warning sign' : 'told leader?'}</b>` : ''}</div>`).join('')}</div>` : ''}
    ${banner('plain', 'Headache with nausea, dizziness, unusual fatigue or loss of appetite after ascent can indicate acute mountain sickness. Confusion, poor coordination or breathlessness at rest are emergency signs. Source: CDC Yellow Book 2026. A pulse-oximeter reading doesn’t replace the leader’s judgement.', 'info')}`;
}

/* ======================= Screens: More ======================= */
function screenMore(sub) {
  const [page] = (sub || '').split('?');
  if (page === 'plan') return screenMyPlan();
  if (page === 'confirm') return screenConfirm();
  if (page === 'contacts') return screenContacts();
  if (page === 'backup') return screenBackup();
  if (page === 'sources') return screenSources();
  const p = active();
  const row = (href, icon, title, sub2) => `<a class="list-row" href="${href}"><span class="row-ic">${ic(icon, 20)}</span><span class="row-main">${esc(title)}<small>${esc(sub2)}</small></span>${ic('chevR', 20, 'chev')}</a>`;
  return `${pageTitle('More')}
    <div class="list">
      ${row('#/more/plan', 'sliders', 'My plan', `${decisionLabel('bag', p.decisions.bag)} · Day 7: ${decisionLabel('vp1', p.decisions.vp1).toLowerCase()}`)}
      ${row('#/more/confirm', 'clipboard', 'Operator confirmations', `${confirmedCount()} of ${T.confirmations.length} confirmed · shared`)}
      ${row('#/more/contacts', 'phone', 'Contacts', state.contacts.leaderPhone ? 'Trek leader saved' : 'Add trek leader and operator')}
      ${row('#/more/backup', 'download', 'Backup and sharing', 'Export, import, share my status')}
      ${row('#/more/sources', 'book', 'Sources', 'Bikat, CDC, Decathlon')}
      <button type="button" class="list-row" data-act="print"><span class="row-ic">${ic('print', 20)}</span><span class="row-main">Print fieldbook<small>Plan, packing list and safety for ${esc(p.name)}</small></span>${ic('chevR', 20, 'chev')}</button>
    </div>
    <h2 class="section-title">Appearance</h2>
    <div class="card"><div class="q">Theme</div>${seg([{ v: 'light', l: 'Light' }, { v: 'dark', l: 'Dark' }, { v: 'auto', l: 'Match device' }], state.theme, { act: 'theme', label: 'Theme', keyBase: 'th-' })}
      <p class="help">Dark helps with night starts, like the early Day 7 departure.</p></div>
    <h2 class="section-title">Trekkers on this device</h2>
    <div class="list">${state.profiles.map(x => `<button type="button" class="list-row" data-act="switchProfile" data-id="${x.id}" ${x.id === state.activeId ? 'aria-current="true"' : ''}><span class="avatar lg" aria-hidden="true">${initial(x.name)}</span><span class="row-main">${esc(x.name)}${x.id === state.activeId ? ' · active' : ''}<small>${esc(roleLabel(x))}</small></span>${x.id === state.activeId ? ic('check', 20) : ''}</button>`).join('')}
      <button type="button" class="list-row" data-act="addProfile"><span class="row-ic">${ic('plus', 20)}</span><span class="row-main">Add trekker<small>Each person gets separate progress</small></span></button></div>
    <p class="footer-note">Trek Fieldbook ${APP_VERSION} · no analytics, no accounts. Nothing personal leaves this device unless you export it.</p>`;
}
function screenMyPlan() {
  const p = active();
  const log = p.decisionLog.slice().reverse();
  return `${backLink('#/more', 'More')}${pageTitle('My plan', 'Your choices shape your packing list, prep sessions and Day 7 briefing.')}
    <div class="card"><div class="field"><label for="pname">Display name</label><input id="pname" data-input="profileName" value="${esc(p.name)}" maxlength="35" autocomplete="nickname"></div></div>
    <fieldset class="field-set"><legend>Role</legend><p class="help">Changes the tone of guidance and which prep version you see.</p>
      ${[...ROLE_ORDER.map(id => ({ v: id, l: ROLES[id].label, d: ROLES[id].summary })), { v: 'custom', l: 'Custom', d: 'Copies a role and lets you write your own goal.' }].map(o =>
        `<label class="radio-card"><input type="radio" name="role" value="${o.v}" ${p.role === o.v ? 'checked' : ''} data-change="role"><span class="radio-dot" aria-hidden="true"></span><span><b>${esc(o.l)}</b><small>${esc(o.d)}</small></span></label>`).join('')}
      ${p.role === 'custom' ? `<div class="card flat gap-top"><div class="q">Based on</div>${seg(ROLE_ORDER.map(id => ({ v: id, l: ROLES[id].short })), p.base, { act: 'customBase', label: 'Based on role', keyBase: 'cb-' })}
        <div class="field gap-top"><label for="cgoal">Your goal</label><input id="cgoal" data-input="customGoal" value="${esc(p.customGoal)}" maxlength="140" placeholder="${esc(roleObj(p).goal)}"></div></div>` : ''}
      <p class="why gap-top"><b>Goal:</b> ${esc(goalOf(p))}</p></fieldset>
    ${decisionFields(p.decisions, 'decision')}
    <fieldset class="field-set"><legend>Private notes</legend><p class="help">Medicines, diet, anything personal. Stored on this device only, and left out of backups unless you choose to include them.</p>
      <div class="field"><label for="pnotes" class="sr-only">Private notes</label><textarea id="pnotes" data-input="privateNotes" placeholder="Medicines and timings, dietary needs">${esc(state.privateNotes[p.id] || '')}</textarea></div><p class="saved-note" id="pnotes-saved"></p></fieldset>
    <h2 class="section-title">Decision log</h2>
    ${log.length ? `<div class="card">${log.map(x => `<div class="log-row"><time>${esc(fmtStamp(x.at))}</time>${esc(x.summary)}</div>`).join('')}</div>`
      : emptyState({ icon: 'edit', title: 'No changes yet', body: 'When you change a decision, it’s recorded here with the date.' })}
    <button type="button" class="btn secondary block" data-act="removeProfile" style="color:var(--red);margin-top:8px">${ic('trash', 20)} Remove ${esc(p.name)} from this device</button>`;
}
function decisionFields(dec, scope) {
  return Object.entries(DECISIONS).map(([k, f]) => `<fieldset class="field-set"><legend>${esc(f.label)}</legend><p class="help">${esc(f.help)}</p>
    ${f.options.map(o => `<label class="radio-card"><input type="radio" name="${scope}-${k}" value="${o.v}" ${dec[k] === o.v ? 'checked' : ''} data-change="${scope}" data-field="${k}">
      <span class="radio-dot" aria-hidden="true"></span><span><b>${esc(o.l)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</span></label>`).join('')}</fieldset>`).join('');
}
function screenConfirm() {
  const n = confirmedCount();
  return `${backLink('#/more', 'More')}${pageTitle('Operator confirmations', 'Shared by everyone on this device. Tick an item only after Bikat replies.')}
    <div class="card"><div class="row between"><b>${n} of ${T.confirmations.length} confirmed</b>${ring(n / T.confirmations.length, { size: 44, stroke: 5, label: '' })}</div>
    <div class="ticks">${T.confirmations.map((c, i) => tick({ label: c, checked: !!state.confirmations[i], change: 'confirm', attrs: `data-i="${i}"`, key: 'cf-' + i })).join('')}</div></div>
    <a class="btn secondary block" href="${esc(T.itineraryUrl)}" target="_blank" rel="noopener noreferrer">Bikat itinerary ${ic('link', 18)}</a>`;
}
function screenContacts() {
  const c = state.contacts;
  const tel = v => v ? `<a class="btn secondary small" href="tel:${esc(v.replace(/[^\d+]/g, ''))}">${ic('phone', 18)} Call</a>` : '';
  return `${backLink('#/more', 'More')}${pageTitle('Contacts', 'Shared by everyone on this device and included in backups.')}
    <section class="card" aria-labelledby="c1"><h2 id="c1" style="font-size:18px">Trek leader</h2>
      <div class="field"><label for="ln">Name</label><input id="ln" data-input="contact" data-field="leaderName" value="${esc(c.leaderName)}" autocomplete="off"></div>
      <div class="field"><label for="lp">Phone</label><div class="row"><input id="lp" type="tel" inputmode="tel" data-input="contact" data-field="leaderPhone" value="${esc(c.leaderPhone)}" autocomplete="off" placeholder="+91">${tel(c.leaderPhone)}</div></div></section>
    <section class="card" aria-labelledby="c2"><h2 id="c2" style="font-size:18px">Operator (Bikat)</h2>
      <div class="field"><label for="on">Name or desk</label><input id="on" data-input="contact" data-field="operatorName" value="${esc(c.operatorName)}" autocomplete="off"></div>
      <div class="field"><label for="op">Phone</label><div class="row"><input id="op" type="tel" inputmode="tel" data-input="contact" data-field="operatorPhone" value="${esc(c.operatorPhone)}" autocomplete="off" placeholder="+91">${tel(c.operatorPhone)}</div></div></section>
    <div class="card"><div class="field"><label for="cn">Other notes</label><textarea id="cn" data-input="contact" data-field="notes" placeholder="Hotel in Yuksom, meeting point in Siliguri">${esc(c.notes)}</textarea></div></div>
    <p class="help">Phone signal is limited on the trail. The trek team’s own emergency process comes first.</p>`;
}
function screenBackup() {
  const p = active();
  return `${backLink(p ? '#/more' : '#/welcome', p ? 'More' : 'Back')}${pageTitle('Backup and sharing', 'Data lives only in this browser. Nothing syncs between phones.')}
    <section class="card" aria-labelledby="b1"><h2 id="b1">Export a backup</h2><p class="muted">Downloads a JSON file with every profile, checklist and log on this device.</p>
      ${tick({ label: 'Include private notes', sub: 'Off by default. Medicines and diet notes stay out unless ticked.', checked: false, change: 'noop', attrs: 'id="incPrivate"', key: 'incp' })}
      <button type="button" class="btn primary block" data-act="export">${ic('download', 20)} Export backup</button></section>
    <section class="card" aria-labelledby="b2"><h2 id="b2">Import a backup</h2><p class="muted">Replaces everything on this device. Works with v2 backups and Fieldbook v1 backups.</p>
      <label class="btn secondary block" for="importFile">${ic('upload', 20)} Choose backup file</label><input id="importFile" class="sr-only" type="file" accept="application/json,.json" data-change="import"></section>
    ${p ? `<section class="card" aria-labelledby="b3"><h2 id="b3">Share my status</h2><p class="muted">A read-only code with your name, role and status dots: no symptoms, notes or check-in details. Send it to a buddy; they paste it below on their phone.</p>
      <button type="button" class="btn secondary block" data-act="shareCode">${ic('share', 20)} Create my status code</button><div id="share-out"></div></section>
    <section class="card" aria-labelledby="b4"><h2 id="b4">Add a buddy’s code</h2>
      <div class="field"><label for="buddyCode">Paste their status code</label><input id="buddyCode" class="code" placeholder="TF2." autocomplete="off" spellcheck="false"></div><p class="field-error" id="buddy-err" hidden></p>
      <button type="button" class="btn secondary block gap-top" data-act="addBuddy">Add to buddy strip</button>
      ${state.buddies.length ? `<div class="gap-top">${state.buddies.map((b, i) => `<div class="buddy"><span class="avatar" aria-hidden="true">${initial(b.name)}</span><span class="buddy-name">${esc(b.name)}<small>Shared ${esc(fmtStamp(b.at))}</small></span><button type="button" class="btn ghost small" data-act="removeBuddy" data-i="${i}" aria-label="Remove ${esc(b.name)}">${ic('x', 18)}</button></div>`).join('')}</div>` : ''}</section>` : ''}`;
}
function screenSources() {
  return `${backLink('#/more', 'More')}${pageTitle('Sources')}
    <div class="list">${T.sources.map(s => `<a class="list-row" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><span class="row-ic">${ic('book', 20)}</span><span class="row-main">${esc(s.title)}<small>${esc(new URL(s.url).hostname)}</small></span>${ic('link', 18, 'chev')}</a>`).join('')}</div>
    <p class="help">Itinerary details, altitudes and gear requirements can change. Bikat’s trek leader decides on the ground. Medical guidance: CDC Yellow Book 2026.</p>`;
}

/* ======================= Screens: Onboarding ======================= */
let draft = null;
const newDraft = () => ({ name: '', role: 'firstTime', base: 'firstTime', customGoal: '', decisions: null });
function draftDecisions() {
  if (!draft.decisions) {
    const r = ROLES[draft.role === 'custom' ? draft.base : draft.role] || ROLES.firstTime;
    draft.decisions = Object.assign({ bag: 'undecided', vp1: 'asFar', fitness: 'moderate', fit: 'unisex' }, r.defaults || {});
  }
  return draft.decisions;
}
function screenWelcome(sub) {
  if (!draft) draft = newDraft();
  let step = Number(sub) || 1;
  if (step > 1 && !draft.name.trim()) step = 1;
  const first = !state.profiles.length;
  const steps = `<div class="steps" aria-hidden="true">${[1, 2, 3].map(n => `<span class="${n <= step ? 'on' : ''}"></span>`).join('')}</div><p class="label">Step ${step} of 3</p>`;
  if (step === 1) {
    return `${steps}${first ? `<div class="welcome-art">${ic('mountain', 56)}</div>` : ''}
      <h1 class="page-title" tabindex="-1">${first ? `Your ${esc(T.name)} fieldbook` : 'Add a trekker'}</h1>
      <p class="lead">${first ? 'A calm companion for preparing for and walking the trek, with separate progress for each trekker. Everything stays on this device.' : 'Each trekker gets separate prep, packing and check-ins.'}</p>
      <div class="field"><label for="w-name">What should we call you?</label><input id="w-name" data-input="draftName" value="${esc(draft.name)}" maxlength="35" autocomplete="nickname" placeholder="First name or nickname"></div>
      <p class="field-error" id="name-err" hidden>Enter a display name to continue.</p>
      <div class="sticky-actions"><button type="button" class="btn primary block" data-act="wNext" data-step="1">Continue</button>
      ${first ? `<a class="btn ghost block" href="#/more/backup">Restore from a backup</a>` : `<button type="button" class="btn ghost block" data-act="wCancel">Cancel</button>`}</div>`;
  }
  if (step === 2) {
    const opts = [...ROLE_ORDER.map(id => ({ v: id, l: ROLES[id].label, d: ROLES[id].summary + ' ' + ROLES[id].goal })), { v: 'custom', l: 'Custom', d: 'Copy a role and write your own goal.' }];
    return `${steps}<h1 class="page-title" tabindex="-1">How are you coming to the trek?</h1><p class="lead">This sets the tone of guidance and your prep sessions. You can change it later.</p>
      <fieldset class="field-set"><legend class="sr-only">Role</legend>${opts.map(o => `<label class="radio-card"><input type="radio" name="w-role" value="${o.v}" ${draft.role === o.v ? 'checked' : ''} data-change="wRole"><span class="radio-dot" aria-hidden="true"></span><span><b>${esc(o.l)}</b><small>${esc(o.d)}</small></span></label>`).join('')}</fieldset>
      ${draft.role === 'custom' ? `<div class="card flat"><div class="q">Based on</div>${seg(ROLE_ORDER.map(id => ({ v: id, l: ROLES[id].short })), draft.base, { act: 'wBase', label: 'Based on role', keyBase: 'wb-' })}
        <div class="field gap-top"><label for="w-goal">Your goal</label><input id="w-goal" data-input="draftGoal" value="${esc(draft.customGoal)}" maxlength="140" placeholder="${esc(ROLES[draft.base].goal)}"></div></div>` : ''}
      <div class="sticky-actions btn-row"><button type="button" class="btn secondary" data-act="wBack" data-step="2" style="flex:0 0 auto">Back</button><button type="button" class="btn primary" data-act="wNext" data-step="2">Continue</button></div>`;
  }
  return `${steps}<h1 class="page-title" tabindex="-1">Your decisions</h1><p class="lead">These shape your packing list, prep sessions and Day 7 plan. Change them any time in My plan.</p>
    ${decisionFields(draftDecisions(), 'draft')}
    <div class="sticky-actions btn-row"><button type="button" class="btn secondary" data-act="wBack" data-step="3" style="flex:0 0 auto">Back</button><button type="button" class="btn primary" data-act="wCreate">Create profile</button></div>`;
}

/* ======================= Print ======================= */
function buildPrint() {
  const p = active(); const bag = p.decisions.bag; const gear = visibleGear(p);
  const el = document.getElementById('print');
  el.innerHTML = `<h1>${esc(T.name)} fieldbook · ${esc(p.name)}</h1>
    <p>${esc(roleLabel(p))} · ${esc(decisionLabel('bag', bag))} · Day 7: ${esc(decisionLabel('vp1', p.decisions.vp1))} · ${fmtDay(T.start)} – ${fmtDay(T.end)}</p>
    <div class="warn"><b>Altitude safety.</b> Headache with nausea, dizziness, unusual fatigue or loss of appetite after ascent: stop ascending and tell the trek leader. Confusion, poor coordination or breathlessness at rest: emergency. Get help and descend as the trek team directs. Source: CDC Yellow Book 2026.</div>
    <h2>Prep plan</h2><table><tr><th></th><th>Date</th><th>Session</th></tr>${T.prep.map((d, i) => { const k = prepTask(p, i); return `<tr><td><span class="box"></span></td><td>${fmtShort(d.date)}</td><td><b>${esc(k.title)}.</b> ${esc(k.text)}</td></tr>`; }).join('')}</table>
    <h2 class="pagebreak">Trek days</h2>${T.days.map(d => `<div class="pday"><h3>Day ${d.day} · ${fmtDay(d.date)} · ${esc(d.title)}</h3><p>${esc(d.alt.label)} · ${esc(d.effort)}</p>
      <p><b>Strategy:</b> ${esc(d.focus)}</p><p><b>For you:</b> ${esc(pick(d.guidance, p))}</p><p><b>Buddy check:</b> ${esc(d.buddyCheck)}</p>
      <p><b>Carry:</b> ${esc(d.carry)}</p><p><b>Avoid:</b> ${esc(d.avoid)}</p>
      ${d.evening ? `<p><b>Evening checklist:</b></p>${eveningList(p).map(x => `<p><span class="box"></span>${esc(x.label)}</p>`).join('')}` : ''}
      ${d.briefing ? `<p><b>Your Day 7 briefing:</b> ${esc(d.briefing[p.decisions.vp1])}</p>` : ''}</div>`).join('')}
    <h2 class="pagebreak">Packing list</h2>${groupOrder(bag).map(key => { const items = gear.filter(g => groupKey(g, bag) === key); if (!items.length) return '';
      return `<h3>${esc(GROUPS[key].title)}</h3><table>${items.map(g => { const s = itemState(p, g.id); return `<tr><td style="width:16pt"><span class="box"></span></td><td><b>${esc(g.name)}</b> · ${esc(g.qty)}</td><td>${esc(s.status ? { have: 'Have', buy: 'Buy', borrow: 'Borrow', notNeeded: 'Not needed' }[s.status] : '')}</td></tr>`; }).join('')}</table>`; }).join('')}
    <h2>Confirm with Bikat</h2>${T.confirmations.map((c, i) => `<p><span class="box"></span>${state.confirmations[i] ? '✓ ' : ''}${esc(c)}</p>`).join('')}
    <h2>Morning check</h2>${morningItems(p).map(x => `<p><span class="box"></span>${esc(x.label)}</p>`).join('')}`;
}

/* ======================= Share codes ======================= */
function makeShareCode(p) {
  const t = today(); const ph = phase(t);
  const obj = { v: 2, name: p.name, role: roleShort(p), at: nowStamp(), dots: statusDots(p, t, ph) };
  return 'TF2.' + btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}
function readShareCode(code) {
  const c = code.trim();
  if (!c.startsWith('TF2.')) throw new Error('bad');
  const obj = JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));
  if (obj.v !== 2 || !obj.name || !Array.isArray(obj.dots)) throw new Error('bad');
  return { name: String(obj.name).slice(0, 35), role: String(obj.role || '').slice(0, 30), at: obj.at, dots: obj.dots.slice(0, 3).map(d => ({ k: String(d.k).slice(0, 30), s: ['done', 'part', 'none'].includes(d.s) ? d.s : 'none' })) };
}

/* ======================= Router ======================= */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [path, ...rest] = h.split('?')[0].split('/');
  return { path: path || 'today', sub: rest.join('/') + (h.includes('?') ? '?' + h.split('?')[1] : '') };
}
let lastHash = null;
function render() {
  const r = route();
  const p = active();
  if (!p && !(r.path === 'welcome' || (r.path === 'more' && /^(backup|sources)/.test(r.sub)))) { location.replace('#/welcome'); return; }
  if (p && r.path === 'welcome' && !draft) draft = newDraft();
  const focusKey = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.key : null;
  const sameView = lastHash === location.hash;
  const y = scrollY;
  let html;
  switch (r.path) {
    case 'today': html = screenToday(); break;
    case 'plan': html = screenPlan(r.sub.split('?')[0]); break;
    case 'pack': html = screenPack(); break;
    case 'checkin': html = screenCheckin(r.sub); break;
    case 'altitude': html = screenAltitude(); break;
    case 'more': html = screenMore(r.sub); break;
    case 'welcome': html = screenWelcome(r.sub); break;
    default: location.replace('#/today'); return;
  }
  view.innerHTML = html;
  renderHeader(r);
  if (r.path === 'plan') afterPlan(sameView);
  if (sameView) {
    scrollTo(0, y);
    if (focusKey) { const el = view.querySelector(`[data-key="${CSS.escape(focusKey)}"]`); if (el) el.focus({ preventScroll: true }); }
  } else {
    if (lastHash !== null) { scrollTo(0, 0); const h = view.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
    if (r.path !== 'altitude') altResult = null;
  }
  lastHash = location.hash;
  document.title = `${{ today: 'Today', plan: 'Plan', pack: 'Pack', checkin: 'Check-in', altitude: 'Altitude check', more: 'More', welcome: 'Welcome' }[r.path] || 'Fieldbook'} · Trek Fieldbook`;
}
function afterPlan(sameView) {
  drawSpark();
  const strip = document.getElementById('strip');
  const cur = strip && strip.querySelector('[aria-current="true"]');
  if (!cur) return;
  const target = cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2;
  if (!sameView || Math.abs(strip.scrollLeft - target) > strip.clientWidth / 2) {
    strip.scrollTo({ left: target, behavior: (reduceMotion() || lastHash === null || !lastHash.startsWith('#/plan')) ? 'auto' : 'smooth' });
  } else if (stripScroll != null) strip.scrollLeft = stripScroll;
}
let stripScroll = null;
document.addEventListener('scroll', e => { if (e.target && e.target.id === 'strip') stripScroll = e.target.scrollLeft; }, true);
addEventListener('hashchange', render);
addEventListener('resize', () => { if (route().path === 'plan') drawSpark(); });

/* ======================= Theme ======================= */
const mq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const t = state.theme === 'auto' ? (mq.matches ? 'dark' : 'light') : state.theme;
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#121A17' : '#F8F5F2');
}
mq.addEventListener('change', applyTheme);

/* ======================= Actions ======================= */
const ACT = {
  profileSheet() {
    openSheet(`<h2 id="dlg-title">Trekkers on this device</h2><p>Each trekker’s progress is separate.</p>
      <div class="list">${state.profiles.map(x => `<button type="button" class="list-row" data-act="switchProfile" data-id="${x.id}" data-close="1" ${x.id === state.activeId ? 'aria-current="true"' : ''}><span class="avatar lg" aria-hidden="true">${initial(x.name)}</span><span class="row-main">${esc(x.name)}<small>${esc(roleLabel(x))}</small></span>${x.id === state.activeId ? ic('check', 20) : ''}</button>`).join('')}</div>
      <div class="btn-row"><button type="button" class="btn secondary" data-act="addProfile" data-close="1">${ic('plus', 20)} Add trekker</button><a class="btn ghost" href="#/more/plan" data-close="1">My plan</a></div>`);
  },
  switchProfile(el) {
    if (state.activeId === el.dataset.id) return;
    state.activeId = el.dataset.id; altSel = new Set(); altResult = null;
    save();
    toast(`Now showing ${active().name}`);
  },
  addProfile() { draft = newDraft(); location.hash = '#/welcome/1'; },
  wNext(el) {
    const step = Number(el.dataset.step);
    if (step === 1) {
      draft.name = (document.getElementById('w-name').value || '').trim();
      if (!draft.name) { const e = document.getElementById('name-err'); e.hidden = false; document.getElementById('w-name').setAttribute('aria-invalid', 'true'); document.getElementById('w-name').setAttribute('aria-describedby', 'name-err'); document.getElementById('w-name').focus(); return; }
    }
    location.hash = `#/welcome/${step + 1}`;
  },
  wBack(el) { location.hash = `#/welcome/${Number(el.dataset.step) - 1}`; },
  wCancel() { draft = null; location.hash = '#/today'; },
  wBase(el) { draft.base = el.dataset.val; draft.decisions = null; render(); },
  wCreate() {
    const p = normProfile({ id: uid(), name: draft.name.slice(0, 35), role: draft.role, base: draft.role === 'custom' ? draft.base : null, customGoal: draft.role === 'custom' ? draft.customGoal.trim() : '', decisions: Object.assign({}, draftDecisions()) });
    p.decisionLog.push({ at: nowStamp(), field: 'create', summary: `Profile created · ${roleLabel(p)} · ${decisionLabel('bag', p.decisions.bag)} · Day 7: ${decisionLabel('vp1', p.decisions.vp1).toLowerCase()}` });
    state.profiles.push(p); state.activeId = p.id; draft = null;
    persist();
    location.hash = '#/today';
    toast(`Welcome, ${p.name}. Your plan is ready.`);
  },
  prepToggle(el) {
    const p = active(); const d = el.dataset.date;
    const x = p.prep[d] || { done: false, note: '' };
    p.prep[d] = Object.assign({}, x, { done: !x.done });
    save();
    if (!x.done) toast('Session marked done');
  },
  async prepNote(el) {
    const p = active(); const d = el.dataset.date;
    const x = p.prep[d] || { done: false, note: '' };
    const v = await promptDialog({ title: 'Note for this session', label: 'How did it go?', value: x.note, multiline: true });
    if (v === null) return;
    p.prep[d] = Object.assign({}, x, { note: v.trim() });
    save();
  },
  quick(el) {
    const p = active(); const d = el.dataset.date; const f = el.dataset.field;
    const l = p.logs[d] && p.logs[d].kind === 'prep' ? p.logs[d] : (p.logs[d] = { kind: 'prep' });
    let v = el.dataset.val;
    if (f === 'energy' || f === 'sleep') v = Number(v);
    l[f] = l[f] === v ? null : v;
    l.at = nowStamp();
    save();
  },
  log(el) {
    const p = active(); const l = ensureLog(p, el.dataset.date); const f = el.dataset.field;
    let v = el.dataset.val;
    if (f !== 'status') v = Number(v);
    l[f] = (l[f] === v && f !== 'status') ? null : v;
    save();
  },
  saveLog(el) {
    const p = active(); const l = ensureLog(p, el.dataset.date);
    const n = document.getElementById('ci-notes'); if (n) l.notes = n.value;
    const ph2 = document.getElementById('ci-photo'); if (ph2) l.photo = ph2.value;
    l.savedAt = nowStamp();
    save();
    toast('Check-in saved');
    if ((l.symptoms || []).some(isRed)) showRed(l.symptoms.filter(isRed));
  },
  packFilter(el) { packFilter = el.dataset.val; if (location.hash.includes('?')) location.hash = '#/pack'; else render(); },
  packStatus(el) {
    const p = active(); const s = itemState(p, el.dataset.id);
    const v = el.dataset.val;
    s.status = s.status === v ? null : v;
    if (s.status === 'notNeeded') { s.packed = false; }
    p.pack[el.dataset.id] = s;
    save();
  },
  altCheck() {
    const p = active(); const syms = [...altSel];
    const level = syms.some(isRed) ? 'red' : syms.some(isAmber) ? 'amber' : 'none';
    p.altitude.push({ at: nowStamp(), date: today(), symptoms: syms, level });
    if (p.altitude.length > 60) p.altitude = p.altitude.slice(-60);
    altResult = level;
    save();
    if (level === 'red') showRed(syms.filter(isRed));
  },
  redClose() { redDlg.close(); },
  theme(el) { state.theme = el.dataset.val; applyTheme(); save(); },
  print() { buildPrint(); window.print(); },
  async removeProfile() {
    const p = active();
    const ok = await confirmDialog({ title: `Remove ${p.name}?`, body: 'This deletes their prep, packing, check-ins and decision log from this device. Export a backup first if you might need it.', ok: 'Remove', danger: true });
    if (!ok) return;
    state.profiles = state.profiles.filter(x => x.id !== p.id);
    delete state.privateNotes[p.id];
    state.activeId = state.profiles[0] ? state.profiles[0].id : null;
    persist();
    location.hash = state.activeId ? '#/today' : '#/welcome';
    toast(`${p.name} removed`);
  },
  export() {
    const inc = document.getElementById('incPrivate');
    const copy = JSON.parse(JSON.stringify(state));
    if (!inc || !inc.checked) copy.privateNotes = {};
    copy.exportedAt = nowStamp(); copy.appVersion = APP_VERSION;
    const blob = new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `trek-fieldbook-backup-${today()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(inc && inc.checked ? 'Backup exported, including private notes' : 'Backup exported, private notes left out');
  },
  async shareCode() {
    const code = makeShareCode(active());
    const out = document.getElementById('share-out');
    out.innerHTML = `<div class="field gap-top"><label for="mycode">Your status code</label><textarea id="mycode" class="code" readonly style="min-height:90px">${esc(code)}</textarea></div>
      <button type="button" class="btn secondary block gap-top" data-act="copyCode">Copy code</button>`;
  },
  async copyCode() {
    const ta = document.getElementById('mycode');
    try { await navigator.clipboard.writeText(ta.value); toast('Code copied'); }
    catch (e) { ta.select(); toast('Select the code and copy it'); }
  },
  addBuddy() {
    const input = document.getElementById('buddyCode'); const err = document.getElementById('buddy-err');
    try {
      const b = readShareCode(input.value);
      state.buddies = state.buddies.filter(x => x.name !== b.name);
      state.buddies.push(b);
      save();
      toast(`${b.name} added to your buddy strip`);
    } catch (e) {
      err.hidden = false; err.textContent = 'That code doesn’t look right. Ask your buddy to create it again and paste the whole thing.';
      input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', 'buddy-err'); input.focus();
    }
  },
  removeBuddy(el) { const b = state.buddies.splice(Number(el.dataset.i), 1)[0]; save(); if (b) toast(`${b.name} removed`); },
  customBase(el) { const p = active(); setRole(p, 'custom', el.dataset.val); }
};

const CHANGE = {
  noop() {},
  evening(el) { const p = active(); const d = el.dataset.date; p.evening[d] = Object.assign({}, p.evening[d], { [el.dataset.id]: el.checked }); save(); },
  morning(el) {
    const p = active(); const d = el.dataset.date;
    p.morning[d] = Object.assign({}, p.morning[d], { [el.dataset.id]: el.checked });
    save();
    const ms = morningState(p, d);
    if (el.checked && ms.done === ms.total) toast('Morning check complete. Walk well.');
  },
  symptom(el) {
    const p = active(); const l = ensureLog(p, el.dataset.date); const s = el.dataset.val;
    const set = new Set(l.symptoms || []);
    if (el.checked) set.add(s); else set.delete(s);
    l.symptoms = [...set];
    save();
    if (el.checked && isRed(s)) showRed(l.symptoms.filter(isRed));
  },
  habit(el) { const p = active(); const l = ensureLog(p, el.dataset.date); l.habits = Object.assign({}, l.habits, { [el.dataset.id]: el.checked }); save(); },
  altSym(el) { if (el.checked) altSel.add(el.dataset.val); else altSel.delete(el.dataset.val); altResult = null; render(); },
  packTick(el) {
    const p = active(); const s = itemState(p, el.dataset.id);
    s[el.dataset.field] = el.checked;
    if (el.dataset.field === 'packed' && el.checked && !s.status) s.status = 'have';
    p.pack[el.dataset.id] = s;
    save();
  },
  confirm(el) { state.confirmations[el.dataset.i] = el.checked; save(); },
  decision(el) { setDecision(active(), el.dataset.field, el.value); },
  draft(el) { draftDecisions()[el.dataset.field] = el.value; },
  role(el) { const p = active(); setRole(p, el.value, p.base || 'firstTime'); },
  wRole(el) { draft.role = el.value; if (el.value === 'custom' && !draft.base) draft.base = 'firstTime'; draft.decisions = null; render(); },
  ciDay(el) { const mode = route().sub.split('?')[0] || 'evening'; location.hash = `#/checkin/${mode}?d=${el.value}`; },
  import(el) {
    const file = el.files && el.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let next;
      try {
        const v = JSON.parse(reader.result);
        next = (v && v.schema === 2 && Array.isArray(v.profiles)) ? normalize(v) : normalize(migrateV1(v));
      } catch (e) { toast('Couldn’t read that file. Choose a Fieldbook backup (.json).'); return; }
      const ok = await confirmDialog({ title: 'Replace data on this device?', body: `The backup has ${plural(next.profiles.length, 'profile')}. Everything currently on this device will be replaced.`, ok: 'Replace', danger: true });
      if (!ok) return;
      delete next.exportedAt; delete next.appVersion;
      next.theme = state.theme;
      state = next; persist(); applyTheme();
      location.hash = state.activeId ? '#/today' : '#/welcome';
      render();
      toast(`Backup imported · ${plural(state.profiles.length, 'profile')}`);
    };
    reader.readAsText(file);
    el.value = '';
  }
};

let inputTimer = null;
const INPUT = {
  draftName(el) { draft.name = el.value; const e = document.getElementById('name-err'); if (e && el.value.trim()) { e.hidden = true; el.removeAttribute('aria-invalid'); } },
  draftGoal(el) { draft.customGoal = el.value; },
  profileName(el) { const v = el.value.trim(); if (v) { active().name = v.slice(0, 35); persist(); renderHeader(route()); } },
  customGoal(el) { active().customGoal = el.value; persist(); },
  privateNotes(el) { state.privateNotes[active().id] = el.value; persist(); flashSaved('pnotes-saved'); },
  reflection(el) { active().reflection = el.value; persist(); flashSaved('reflection-saved'); },
  caption(el) { const l = ensureLog(active(), el.dataset.date); l.photo = el.value; persist(); },
  logNotes(el) { ensureLog(active(), el.dataset.date).notes = el.value; persist(); },
  logPhoto(el) { ensureLog(active(), el.dataset.date).photo = el.value; persist(); },
  contact(el) { state.contacts[el.dataset.field] = el.value; persist(); }
};
function flashSaved(id) { const el = document.getElementById(id); if (!el) return; el.textContent = 'Saved on this device'; clearTimeout(inputTimer); inputTimer = setTimeout(() => { el.textContent = ''; }, 1500); }

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) {
    const c = e.target.closest('[data-close]');
    if (c && dlg.open) dlg.close();
    return;
  }
  const fn = ACT[el.dataset.act];
  if (!fn) return;
  if (el.dataset.close && dlg.open) dlg.close();
  e.preventDefault();
  fn(el, e);
});
document.addEventListener('change', e => { const el = e.target.closest('[data-change]'); if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-input]'); if (el && INPUT[el.dataset.input]) INPUT[el.dataset.input](el, e); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
redDlg.addEventListener('cancel', e => { /* allow Esc to close */ });

/* ======================= Service worker and updates ======================= */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  let userAskedReload = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (userAskedReload) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => toast('Update available', { timeout: 0, action: { label: 'Reload', fn: () => { userAskedReload = true; w.postMessage({ type: 'SKIP_WAITING' }); } } });
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      if (!w) return;
      w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
    });
    setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
  }).catch(() => { /* offline-first is a bonus; the app still works */ });
}

/* ======================= Boot ======================= */
applyTheme();
if (!location.hash) location.replace(state.profiles.length ? '#/today' : '#/welcome');
render();
if (bootNotice) toast(bootNotice);
// Re-render at midnight so Today follows the real date.
(function scheduleMidnight() {
  const n = new Date(); const next = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1, 0, 0, 5);
  setTimeout(() => { render(); scheduleMidnight(); }, next - n);
})();

window.__TF = { get state() { return state; }, migrateV1, today, phase };
})();
