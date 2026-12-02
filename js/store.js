// 기록 저장소: 이 폰의 브라우저(localStorage)에 저장해요.
const KEY = 'workout-app.v1';
const SCHEMA = 1;

function blank() {
  return {
    schema: SCHEMA,
    routines: [],
    sessions: [],
    custom: [],
    active: null,
    profile: null,
    settings: { rest: 90, lastBackup: null },
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    return normalize(JSON.parse(raw));
  } catch (e) {
    console.error('기록을 읽지 못했어요', e);
    return blank();
  }
}

function normalize(d) {
  const b = blank();
  if (!d || typeof d !== 'object') return b;
  return {
    schema: SCHEMA,
    routines: Array.isArray(d.routines) ? d.routines : [],
    sessions: Array.isArray(d.sessions) ? d.sessions : [],
    custom: Array.isArray(d.custom) ? d.custom : [],
    active: d.active && typeof d.active === 'object' ? d.active : null,
    profile: d.profile && typeof d.profile === 'object' ? d.profile : null,
    settings: { ...b.settings, ...(d.settings || {}) },
  };
}

export function get() {
  return state;
}

export function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function update(fn) {
  fn(state);
  save();
}

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ---- 백업 ----
export function exportJSON() {
  return JSON.stringify({ app: 'workout-app', exportedAt: new Date().toISOString(), data: state }, null, 1);
}

export function importJSON(text) {
  const parsed = JSON.parse(text);
  const data = parsed && parsed.app === 'workout-app' ? parsed.data : parsed;
  if (!data || !Array.isArray(data.sessions) || !Array.isArray(data.routines)) {
    throw new Error('운동 앱 백업 파일이 아니에요');
  }
  state = normalize(data);
  save();
}

export function resetAll() {
  state = blank();
  save();
}
