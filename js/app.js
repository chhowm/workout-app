import { EXERCISES, PARTS, EQUIPS, TIME_BASED } from './exercises.js';
import * as store from './store.js';

const APP_VERSION = '0.5.0';
const $app = document.getElementById('app');
const $nav = document.getElementById('nav');
const $rest = document.getElementById('rest');
const $toast = document.getElementById('toast');

// ---------- 공통 도우미 ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const fmtNum = (n) => Math.round(n).toLocaleString('ko-KR');
const fmtKg = (n) => (n === '' || n == null ? '' : String(Math.round(Number(n) * 100) / 100));
const mmss = (sec) => `${Math.floor(sec / 60)}:${pad(Math.max(0, Math.floor(sec % 60)))}`;
const partOf = (id) => PARTS.find((p) => p.id === id) || PARTS[6];
const equipName = (id) => (EQUIPS.find((e) => e.id === id) || {}).name || '';

function allExercises() {
  return [...EXERCISES, ...store.get().custom];
}
function exById(id) {
  return allExercises().find((e) => e.id === id) || { id, name: '삭제된 운동', part: 'full', equip: 'body', muscles: '' };
}
const isTime = (id) => TIME_BASED.has(id);
const unitLabel = (id) => (isTime(id) ? '초' : '회');

function setVolume(exId, s) {
  if (!s.done) return 0;
  const reps = Number(s.reps) || 0;
  const kg = Number(s.kg) || 0;
  if (isTime(exId)) return 0;
  return kg > 0 ? kg * reps : 0;
}
function hhmm(ts) {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
// 예: 27분 (18:40~19:07)
function durationText(sess) {
  const m = sess.end && sess.start ? Math.max(1, Math.round((sess.end - sess.start) / 60000)) : 0;
  return sess.start && sess.end ? `${m}분 (${hhmm(sess.start)}~${hhmm(sess.end)})` : `${m}분`;
}
function sessionStats(sess) {
  let sets = 0, volume = 0;
  const parts = new Set();
  for (const it of sess.items) {
    for (const s of it.sets) if (s.done) { sets++; volume += setVolume(it.exId, s); }
    if (it.sets.some((s) => s.done)) parts.add(exById(it.exId).part);
  }
  const minutes = sess.end && sess.start ? Math.max(1, Math.round((sess.end - sess.start) / 60000)) : 0;
  return { sets, volume, parts: [...parts], minutes };
}
function lastSetsFor(exId, beforeTs = Infinity) {
  const list = store.get().sessions.filter((s) => s.start < beforeTs).sort((a, b) => b.start - a.start);
  for (const s of list) {
    const it = s.items.find((i) => i.exId === exId);
    if (it && it.sets.some((x) => x.done)) return { date: s.date, sets: it.sets.filter((x) => x.done) };
  }
  return null;
}
function bestKg(exId, beforeTs = Infinity) {
  let best = 0;
  for (const s of store.get().sessions) {
    if (s.start >= beforeTs) continue;
    const it = s.items.find((i) => i.exId === exId);
    if (it) for (const x of it.sets) if (x.done) best = Math.max(best, Number(x.kg) || 0);
  }
  return best;
}

function toast(msg) {
  $toast.textContent = msg;
  $toast.classList.add('on');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => $toast.classList.remove('on'), 2200);
}

const ICON = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
};
const icon = (n, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

// ---------- 라우터 ----------
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [name, arg] = h.split('/');
  return { name: name || 'home', arg: arg ? decodeURIComponent(arg) : '' };
}
function go(path) {
  location.hash = '#/' + path;
}

const VIEWS = {};
let lastRoute = '';

function render(keepScroll = false) {
  const r = route();
  const key = r.name + '/' + r.arg;
  const y = window.scrollY;
  if (r.name === 'calendar' && !lastRoute.startsWith('calendar/')) calMonth = null;
  // 처음 시작할 때는 프로필부터 만들어요
  if (!store.get().profile && r.name !== 'profile') { go('profile'); return; }
  const view = VIEWS[r.name] || VIEWS.home;
  const prevTabs = document.querySelector('.ex-tabs');
  const tabsLeft = prevTabs ? prevTabs.scrollLeft : 0;
  const prevPartTabs = document.querySelector('.tabs');
  const partLeft = prevPartTabs ? prevPartTabs.scrollLeft : 0;
  const alignTabs = key !== lastRoute; // 화면에 처음 들어올 때만 맞추고, 운동을 바꿀 때는 위치 그대로
  $app.innerHTML = view(r.arg);
  const tab = r.name === 'profile' && !store.get().profile ? null : { home: 'home', calendar: 'calendar', routines: 'routines', routine: 'routines', settings: 'settings' }[r.name];
  $nav.hidden = !tab;
  $nav.querySelectorAll('a').forEach((a) => a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false'));
  if (keepScroll && key === lastRoute) window.scrollTo(0, y);
  else if (key !== lastRoute) window.scrollTo(0, 0);
  lastRoute = key;
  if (r.name === 'pick') renderPickList();
  keepTabsInView(alignTabs, tabsLeft);
  const partTabs = document.querySelector('.tabs');
  if (partTabs && !alignTabs) partTabs.scrollLeft = partLeft;
  renderRest();
  manageWakeLock(r.name === 'workout');
}

window.addEventListener('hashchange', () => render());

// ---------- 홈 ----------
VIEWS.home = () => {
  const st = store.get();
  const now = new Date();
  const today = ymd(now);
  const wd = now.getDay();
  const parts = [];

  parts.push(`<header class="top"><div><p class="muted sm">${now.getMonth() + 1}월 ${now.getDate()}일 ${WEEK[wd]}요일</p><h1>${st.profile ? esc(st.profile.name) + '님, ' : ''}오늘의 운동</h1></div></header>`);

  if (st.active) {
    const done = st.active.items.reduce((n, it) => n + it.sets.filter((s) => s.done).length, 0);
    parts.push(`<section class="hero"><p class="eyebrow">운동 중</p><h2>${esc(st.active.routineName)}</h2><p class="hero-sub">${done}세트 완료 · ${mmss((Date.now() - st.active.start) / 1000)} 경과</p><a class="btn primary big" href="#/workout">${icon('play', 18)} 이어서 하기</a></section>`);
  } else if (st.routines.length) {
    const todays = st.routines.filter((r) => (r.days || []).includes(wd));
    const pick = todays[0] || null;
    if (pick) {
      parts.push(`<section class="hero"><p class="eyebrow">오늘의 루틴</p><h2>${esc(pick.name)}</h2><p class="hero-sub">운동 ${pick.items.length}개 · ${pick.items.reduce((n, i) => n + i.sets, 0)}세트</p><div class="chips dark">${pick.items.map((i) => `<span>${esc(exById(i.exId).name)}</span>`).join('')}</div><button class="btn primary big" data-act="start" data-id="${pick.id}">${icon('play', 18)} 운동 시작</button></section>`);
    }
    const others = st.routines.filter((r) => r !== pick);
    if (others.length) {
      parts.push(`<section class="card"><h3>${pick ? '다른 루틴으로 하기' : '루틴 골라서 시작'}</h3>${others.map((r) => `<div class="row"><div class="grow"><b>${esc(r.name)}</b><p class="muted sm">${daysText(r.days)} · 운동 ${r.items.length}개</p></div><button class="btn small dark" data-act="start" data-id="${r.id}">시작</button></div>`).join('')}</section>`);
    }
  } else {
    parts.push(`<section class="hero"><p class="eyebrow">처음 오셨네요</p><h2>루틴부터 만들어 볼까요?</h2><p class="hero-sub">요일별로 할 운동을 정해두면 홈에서 바로 시작할 수 있어요.</p><button class="btn primary big" data-act="new-routine">+ 새 루틴 만들기</button></section>`);
  }
  if (!st.active) parts.push(`<button class="btn ghost full" data-act="start-free">루틴 없이 바로 운동 시작</button>`);

  // 이번 주
  const monday = new Date(now); monday.setDate(now.getDate() - ((wd + 6) % 7));
  const daysHtml = DAY_ORDER.map((d, i) => {
    const dt = new Date(monday); dt.setDate(monday.getDate() + i);
    const key = ymd(dt);
    const has = st.sessions.some((s) => s.date === key);
    const cls = has ? 'done' : key === today ? 'today' : '';
    return `<div class="wday"><span class="muted sm">${WEEK[d]}</span><span class="dot ${cls}">${has ? icon('check', 16) : dt.getDate()}</span></div>`;
  }).join('');
  const weekCount = DAY_ORDER.filter((_, i) => { const dt = new Date(monday); dt.setDate(monday.getDate() + i); return st.sessions.some((s) => s.date === ymd(dt)); }).length;
  parts.push(`<section class="card"><div class="row between"><h3>이번 주</h3><span class="muted sm">${weekCount}일 운동</span></div><div class="week">${daysHtml}</div></section>`);

  const last = [...st.sessions].sort((a, b) => b.start - a.start)[0];
  if (last) {
    const s = sessionStats(last);
    const d = parseYmd(last.date);
    parts.push(`<a class="card link" href="#/calendar/${last.date}"><p class="muted sm">지난 운동 · ${d.getMonth() + 1}/${d.getDate()}</p><b>${esc(last.routineName)}</b><p class="muted sm">${s.minutes}분 · ${s.sets}세트 · 총 볼륨 ${fmtNum(s.volume)}kg</p></a>`);
  }

  return parts.join('');
};

function daysText(days) {
  if (!days || !days.length) return '요일 미지정';
  return DAY_ORDER.filter((d) => days.includes(d)).map((d) => WEEK[d]).join('·');
}

// ---------- 운동 시작/진행 ----------
function startWorkout(routine) {
  const now = Date.now();
  const items = routine
    ? routine.items.map((ri) => {
        const prev = lastSetsFor(ri.exId);
        const sets = Array.from({ length: ri.sets }, (_, i) => {
          const p = prev && (prev.sets[i] || prev.sets[prev.sets.length - 1]);
          return { kg: p ? p.kg : '', reps: p ? p.reps : ri.reps, rest: p && p.rest != null ? p.rest : store.get().settings.rest, done: false };
        });
        return { exId: ri.exId, target: ri.reps, group: ri.group || null, sets };
      })
    : [];
  store.update((st) => {
    st.active = { id: store.uid(), routineId: routine ? routine.id : null, routineName: routine ? routine.name : '자유 운동', start: now, items, restEnd: 0, restTotal: 0 };
  });
  go(routine ? 'workout' : 'pick/active');
}

VIEWS.workout = () => {
  const a = store.get().active;
  if (!a) return `<div class="empty"><p>진행 중인 운동이 없어요.</p><a class="btn primary" href="#/">홈으로</a></div>`;
  const totalSets = a.items.reduce((n, it) => n + it.sets.length, 0);
  const doneSets = a.items.reduce((n, it) => n + it.sets.filter((s) => s.done).length, 0);
  const cur = Math.min(a.cur || 0, Math.max(0, a.items.length - 1));
  const head = `
    <header class="top sticky">
      <a class="icon-btn" href="#/" aria-label="홈으로">${icon('back')}</a>
      <div class="center"><b>${esc(a.routineName)}</b><p class="muted sm"><span id="elapsed">${mmss((Date.now() - a.start) / 1000)}</span> 경과 · ${doneSets}/${totalSets}세트</p></div>
      <button class="icon-btn" data-act="cancel-workout" aria-label="운동 취소">${icon('x')}</button>
    </header>`;
  if (!a.items.length) {
    return `${head}<div class="empty"><p>아직 추가한 운동이 없어요.</p></div><a class="btn primary big full" href="#/pick/active">+ 운동 추가</a>`;
  }
  const tabs = a.items.map((it, i) => {
    const d = it.sets.filter((s) => s.done).length;
    const all = it.sets.length && d === it.sets.length;
    const g = groupIdx(a.items, i);
    const pos = g.length < 2 ? '' : i === g[0] ? 'ss ss-first' : i === g[g.length - 1] ? 'ss ss-last' : 'ss ss-mid';
    return `<button class="ex-tab ${all ? 'all' : ''} ${pos}" data-act="ex-go" data-i="${i}" aria-pressed="${i === cur}">${i === g[0] && g.length > 1 ? '<em class="ss-tag">슈퍼</em>' : ''}${all ? icon('check', 14) : ''}${esc(exById(it.exId).name)} <span>${d}/${it.sets.length}</span></button>`;
  }).join('');
  const it = a.items[cur];
  const ex = exById(it.exId);
  const unit = unitLabel(it.exId);
  const sel = a.sel == null ? -1 : Math.min(a.sel, it.sets.length - 1); // 화살표를 눌렀을 때만 펼침
  const stats = exStats(it, a.start);
  const grp = groupIdx(a.items, cur);
  const inSS = grp.length > 1;
  const lastInSS = isGroupLast(a.items, cur);
  const nextName = inSS && !lastInSS ? exById(a.items[cur + 1].exId).name : '';
  const ssBanner = inSS ? `<div class="ss-banner"><b>슈퍼세트</b><span>${grp.map((g) => `<span class="${g === cur ? 'on' : ''}">${esc(exById(a.items[g].exId).name)}</span>`).join(' → ')}</span><span class="muted sm">${lastInSS ? '이 운동이 끝나면 휴식' : `이 운동이 끝나면 쉬지 않고 ${esc(nextName)}`}</span></div>` : '';
  const linkBtn = (k, linked) => `<button class="btn small ghost grow" data-act="w-link" data-i="${k}">${linked ? '슈퍼세트 풀기' : `${esc(exById(a.items[k + 1].exId).name)}와 슈퍼세트로 묶기`}</button>`;
  const linkK = !lastInSS ? cur : inSS ? cur - 1 : cur < a.items.length - 1 ? cur : -1;
  const linkHtml = linkK >= 0 ? linkBtn(linkK, a.items[linkK].group && a.items[linkK].group === a.items[linkK + 1].group) : '';
  const statBox = (st) => `<div class="stat"><p class="muted sm">${st.label} ${st.today > 0 && st.today >= st.best ? '<span class="star on">★</span>' : '<span class="star">☆</span>'}</p>
      <p class="big">${st.fmt(st.today)}<small>${st.unit}</small></p>
      <p class="muted sm">이전 ${st.prev ? st.fmt(st.prev) + st.unit : '없음'}</p><p class="muted sm">최고 ${st.best ? st.fmt(st.best) + st.unit : '없음'}</p></div>`;

  const rows = it.sets.map((s, si) => {
    const open = si === sel;
    const summary = setSummary(it.exId, s);
    return `<div class="srow ${s.done ? 'is-done' : ''} ${open ? 'open' : ''}">
      <div class="srow-main">
        <button class="s-check" data-act="tick" data-i="${cur}" data-s="${si}" aria-pressed="${s.done}" aria-label="${si + 1}세트 ${s.done ? '완료 취소' : '완료'}">${icon('check', 20)}</button>
        <button class="s-body" data-act="set-sel" data-s="${si}" aria-expanded="${open}">
          <span class="s-num">${si + 1}</span>
          <span class="s-sum"><b>${summary}</b><span class="muted sm">${inSS && !lastInSS ? `바로 ${esc(nextName)}` : `휴식 ${restClock(restOf(s))}`}</span></span>
          <span class="s-chev">${icon(open ? 'up' : 'down', 20)}</span>
        </button>
        <button class="icon-btn s-del" data-act="set-del" data-i="${cur}" data-s="${si}" aria-label="${si + 1}세트 삭제">${icon('trash', 18)}</button>
      </div>
      ${open ? `<div class="s-edit">
        ${isTime(it.exId) ? '' : editRow('무게', 'kg', 'kg', fmtKg(s.kg), cur, si, 2.5, 'decimal')}
        ${editRow(isTime(it.exId) ? '시간' : '횟수', 'reps', unit, s.reps, cur, si, 1, 'numeric')}
        ${inSS && !lastInSS ? `<p class="muted sm ss-note">슈퍼세트라 이 세트 뒤에는 쉬지 않아요. 휴식 시간은 ${esc(exById(a.items[grp[grp.length - 1]].exId).name)}에서 정해요.</p>` : `<div class="e-row"><span class="e-lbl">휴식</span><span class="e-val clock">${restClock(restOf(s))}</span>
          <button class="e-btn" data-act="bump" data-k="rest" data-i="${cur}" data-s="${si}" data-v="-15">−15</button>
          <button class="e-btn" data-act="bump" data-k="rest" data-i="${cur}" data-s="${si}" data-v="15">+15</button></div>`}
      </div>` : ''}
    </div>`;
  }).join('');

  const next = nextTarget(a);
  const nextTxt = next ? `${next.i === cur ? '' : esc(exById(a.items[next.i].exId).name) + ' · '}${next.s + 1}세트${a.restEnd > Date.now() || !(groupIdx(a.items, next.i).length > 1 && next.i !== groupIdx(a.items, next.i)[0]) ? '' : ' (바로)'}` : '';
  return `${head}
    <div class="ex-tabs">${tabs}<a class="ex-tab add" href="#/pick/active">+ 추가</a></div>
    <section class="card ex-focus">
      <div class="row between top-align">
        <div class="grow"><h2 class="ex-name">${esc(ex.name)}</h2><p class="muted sm"><span class="pdot" style="background:${partOf(ex.part).color}"></span>${partOf(ex.part).name} · ${esc(ex.muscles || equipName(ex.equip))}</p></div>
        <button class="icon-btn" data-act="remove-ex" data-i="${cur}" aria-label="${esc(ex.name)} 빼기">${icon('x', 18)}</button>
      </div>
      ${ssBanner}
      <div class="stats2">${statBox(stats[0])}${statBox(stats[1])}</div>
    </section>
    <section class="card sets">${rows}</section>
    <div class="row gap">
      <button class="btn small ghost grow" data-act="add-set" data-i="${cur}">+ 세트 추가</button>
      <button class="btn small ghost grow" data-act="load-prev" data-i="${cur}" ${lastSetsFor(it.exId, a.start) ? '' : 'disabled'}>지난 기록 불러오기</button>
    </div>
    ${linkHtml ? `<div class="row gap">${linkHtml}</div>` : ''}
    <button class="btn primary full" data-act="finish">운동 완료하고 달력에 기록</button>
    <div class="spacer tall"></div>
    <div class="next-bar">
      <div class="next-info" id="next-info">${next ? `<span class="sm">다음 · ${nextTxt}</span><b>${setSummary(a.items[next.i].exId, a.items[next.i].sets[next.s])}</b>` : '<span class="sm">모든 세트 완료</span><b>수고했어요</b>'}</div>
      ${next ? `<button class="next-btn" data-act="next-check">다음 세트 체크</button>` : `<button class="next-btn" data-act="finish">운동 완료</button>`}
    </div>`;
};

function editRow(label, k, unit, val, i, s, step, mode) {
  return `<div class="e-row"><span class="e-lbl">${label}</span>
    <label class="e-val"><input type="number" inputmode="${mode}" min="0" step="${step}" value="${esc(val)}" placeholder="0" data-in="${k}" data-i="${i}" data-s="${s}" aria-label="${label}"><em>${unit}</em></label>
    <button class="e-btn" data-act="bump" data-k="${k}" data-i="${i}" data-s="${s}" data-v="${-step}">−${step}</button>
    <button class="e-btn" data-act="bump" data-k="${k}" data-i="${i}" data-s="${s}" data-v="${step}">+${step}</button></div>`;
}
function setSummary(exId, s) {
  const reps = `${s.reps === '' || s.reps == null ? 0 : s.reps}${unitLabel(exId)}`;
  return Number(s.kg) ? `${fmtKg(s.kg)}kg × ${reps}` : reps;
}
function restClock(sec) {
  return sec ? `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}` : '없음';
}
function firstUndone(it) {
  const k = it.sets.findIndex((s) => !s.done);
  return k < 0 ? it.sets.length - 1 : k;
}
// ---- 슈퍼세트(묶음) ----
// 붙어 있는 운동끼리 같은 group 값을 가지면 하나의 슈퍼세트예요.
function groupIdx(items, i) {
  const g = items[i] && items[i].group;
  if (!g) return [i];
  let a = i, b = i;
  while (a > 0 && items[a - 1].group === g) a--;
  while (b < items.length - 1 && items[b + 1].group === g) b++;
  return Array.from({ length: b - a + 1 }, (_, k) => a + k);
}
function isGroupLast(items, i) {
  const g = groupIdx(items, i);
  return g[g.length - 1] === i;
}
// 슈퍼세트 안에서 다음 할 세트: 1세트(A→B) → 2세트(A→B) 순서
function nextInGroup(items, members) {
  const max = Math.max(...members.map((m) => items[m].sets.length));
  for (let s = 0; s < max; s++) for (const m of members) if (s < items[m].sets.length && !items[m].sets[s].done) return { i: m, s };
  return null;
}
function nextTarget(a) {
  const items = a.items;
  if (!items.length) return null;
  const cur = Math.min(a.cur || 0, items.length - 1);
  const start = groupIdx(items, cur)[0];
  const order = [...items.keys()].slice(start).concat([...items.keys()].slice(0, start));
  const seen = new Set();
  for (const i of order) {
    if (seen.has(i)) continue;
    const g = groupIdx(items, i);
    g.forEach((k) => seen.add(k));
    const t = nextInGroup(items, g);
    if (t) return t;
  }
  return null;
}
// 실제로 쉬는 시간: 슈퍼세트 중간 운동은 0초, 마지막 운동의 휴식 시간을 적용
function effRest(items, i, s) {
  if (!isGroupLast(items, i)) return 0;
  return restOf(items[i].sets[s]);
}
// 묶음 정리: 떨어져 있는 같은 그룹은 나누고, 한 개뿐인 그룹은 풀어요
function normalizeGroups(items) {
  let prev = null, runId = null;
  const seen = new Set();
  for (const it of items) {
    if (!it.group) { prev = null; continue; }
    if (it.group === prev) { it.group = runId; continue; }
    prev = it.group;
    runId = seen.has(it.group) ? store.uid() : it.group;
    seen.add(it.group);
    it.group = runId;
  }
  items.forEach((it, i) => { if (it.group && groupIdx(items, i).length < 2) it.group = null; });
}
// k번째와 k+1번째 운동을 묶거나 풀어요
function toggleLink(items, k) {
  const a = items[k], b = items[k + 1];
  if (!a || !b) return;
  if (a.group && a.group === b.group) {
    const g = store.uid();
    for (let j = k + 1; j < items.length && items[j].group === a.group; j++) items[j].group = g;
  } else {
    const g = a.group || b.group || store.uid();
    const old = b.group;
    a.group = g;
    for (let j = k + 1; j < items.length && (j === k + 1 || (old && items[j].group === old)); j++) items[j].group = g;
  }
  normalizeGroups(items);
}

function exStats(it, beforeTs) {
  const done = it.sets.filter((s) => s.done);
  const hist = store.get().sessions.filter((s) => s.start < beforeTs).sort((x, y) => x.start - y.start)
    .map((s) => s.items.find((q) => q.exId === it.exId)).filter(Boolean);
  const max = (arr, f) => arr.reduce((m, x) => Math.max(m, f(x)), 0);
  const sum = (arr, f) => arr.reduce((n, x) => n + f(x), 0);
  const kg = (x) => Number(x.kg) || 0, reps = (x) => Number(x.reps) || 0, vol = (x) => kg(x) * reps(x);
  const last = hist[hist.length - 1];
  const useKg = !isTime(it.exId) && (done.some((x) => kg(x) > 0) || it.sets.some((x) => kg(x) > 0) || hist.some((h) => h.sets.some((x) => kg(x) > 0)));
  const n = (v) => fmtNum(v);
  if (isTime(it.exId)) {
    return [
      { label: '최대 시간', unit: '초', fmt: n, today: max(done, reps), prev: last ? max(last.sets, reps) : 0, best: max(hist, (h) => max(h.sets, reps)) },
      { label: '총 시간', unit: '초', fmt: n, today: sum(done, reps), prev: last ? sum(last.sets, reps) : 0, best: max(hist, (h) => sum(h.sets, reps)) },
    ];
  }
  if (useKg) {
    return [
      { label: '최고 무게', unit: 'kg', fmt: fmtKg, today: max(done, kg), prev: last ? max(last.sets, kg) : 0, best: max(hist, (h) => max(h.sets, kg)) },
      { label: '총 볼륨', unit: 'kg', fmt: n, today: sum(done, vol), prev: last ? sum(last.sets, vol) : 0, best: max(hist, (h) => sum(h.sets, vol)) },
    ];
  }
  return [
    { label: '최대 반복', unit: '회', fmt: n, today: max(done, reps), prev: last ? max(last.sets, reps) : 0, best: max(hist, (h) => max(h.sets, reps)) },
    { label: '총 반복', unit: '회', fmt: n, today: sum(done, reps), prev: last ? sum(last.sets, reps) : 0, best: max(hist, (h) => sum(h.sets, reps)) },
  ];
}

function restOf(set) {
  return set.rest != null ? Number(set.rest) : store.get().settings.rest;
}
function restShort(sec) {
  return sec ? `${Math.floor(sec / 60)}:${pad(sec % 60)}` : '없음';
}
function restOptions(cur) {
  const opts = [0];
  for (let t = 15; t <= 300; t += 15) opts.push(t);
  if (!opts.includes(cur)) opts.push(cur), opts.sort((x, y) => x - y);
  return opts.map((t) => `<option value="${t}" ${t === cur ? 'selected' : ''}>${restShort(t)}</option>`).join('');
}
function restText(sec) {
  const m = Math.floor(sec / 60), r = sec % 60;
  return m && r ? `${m}분 ${r}초` : m ? `${m}분` : `${r}초`;
}

function tickSet(i, s) {
  let nowDone = false, rest = 0;
  store.update((st) => {
    const items = st.active.items;
    const set = items[i].sets[s];
    set.done = !set.done;
    nowDone = set.done;
    if (set.done) {
      // 슈퍼세트에서 같은 회차에 남은 운동이 있으면 쉬지 않고 바로 넘어가요
      const g = groupIdx(items, i);
      const sameRoundLeft = g.some((m) => s < items[m].sets.length && !items[m].sets[s].done);
      rest = sameRoundLeft ? 0 : restOf(items[g[g.length - 1]].sets[Math.min(s, items[g[g.length - 1]].sets.length - 1)] || set);
      st.active.restEnd = rest ? Date.now() + rest * 1000 : 0;
      st.active.restTotal = rest;
      st.active.cur = i;
      if (st.active.sel === s) st.active.sel = -1;
    }
  });
  if (nowDone) { ensureAudio(); if (navigator.vibrate) navigator.vibrate(30); }
  const a = store.get().active;
  if (nowDone) {
    const n = nextTarget(a);
    if (n && n.i !== i) {
      const inGroup = groupIdx(a.items, i).includes(n.i);
      // 슈퍼세트의 다음 운동, 또는 이 운동을 다 끝냈을 때 다음 운동으로 넘어가요
      if (inGroup || a.items[i].sets.every((x) => x.done)) {
        store.update((st) => { st.active.cur = n.i; st.active.sel = -1; });
        render();
        const nm = exById(a.items[n.i].exId).name;
        toast(inGroup && !rest ? `바로 ${nm}` : `다음 운동: ${nm}`);
        return;
      }
    }
  }
  render(true);
}

function nextCheck() {
  const t = nextTarget(store.get().active);
  if (t) tickSet(t.i, t.s);
}

function finishWorkout() {
  const a = store.get().active;
  const items = a.items
    .map((it, i) => ({ exId: it.exId, group: it.group || null, sets: it.sets.map((s, si) => ({ s, si })).filter((x) => x.s.done).map(({ s, si }) => ({ kg: Number(s.kg) || 0, reps: Number(s.reps) || 0, rest: effRest(a.items, i, si), done: true })) }))
    .filter((it) => it.sets.length);
  if (!items.length) {
    if (!confirm('완료한 세트가 없어요. 기록하지 않고 운동을 끝낼까요?')) return;
    store.update((st) => { st.active = null; });
    go('');
    return;
  }
  const end = Date.now();
  const sess = { id: a.id, date: ymd(new Date(a.start)), start: a.start, end, routineId: a.routineId, routineName: a.routineName, items };
  const prs = items.filter((it) => { const top = Math.max(...it.sets.map((s) => s.kg)); return top > 0 && top > bestKg(it.exId, a.start) && bestKg(it.exId, a.start) > 0; }).map((it) => ({ exId: it.exId, kg: Math.max(...it.sets.map((s) => s.kg)) }));
  sess.prs = prs;
  store.update((st) => { st.sessions.push(sess); st.active = null; });
  go('done/' + sess.id);
}

VIEWS.done = (id) => {
  const sess = store.get().sessions.find((s) => s.id === id);
  if (!sess) return VIEWS.home();
  const s = sessionStats(sess);
  const prs = (sess.prs || []).map((p) => `<div class="row between"><span>${esc(exById(p.exId).name)}</span><b>${fmtKg(p.kg)}kg</b></div>`).join('');
  return `<div class="done-wrap">
    <div class="done-badge">${icon('check', 40)}</div>
    <h1>운동 끝! 수고했어요</h1>
    <p class="muted">${esc(sess.routineName)} 기록을 달력에 저장했어요.</p>
    <div class="stats3"><div><b>${s.minutes}분</b><span>운동 시간 ${hhmm(sess.start)}~${hhmm(sess.end)}</span></div><div><b>${s.sets}</b><span>세트</span></div><div><b>${fmtNum(s.volume)}</b><span>볼륨(kg)</span></div></div>
    ${prs ? `<section class="card warm"><h3>새 기록 달성</h3>${prs}</section>` : ''}
    <button class="btn dark big full" data-act="copy-record" data-id="${sess.id}">기록 복사 (Claude에게 상담)</button>
    <a class="btn primary big full" href="#/calendar/${sess.date}">달력에서 보기</a>
    <a class="btn ghost full" href="#/">홈으로</a>
  </div>`;
};

// ---------- 운동 고르기 ----------
const pickState = { target: '', q: '', part: 'all', equip: 'all', selected: new Set(), showCustom: false };

VIEWS.pick = (target) => {
  if (pickState.target !== target) Object.assign(pickState, { target, q: '', part: 'all', equip: 'all', selected: new Set(), showCustom: false });
  const title = target === 'active' ? '운동에 추가' : `${esc((store.get().routines.find((r) => r.id === target) || {}).name || '루틴')}에 추가`;
  const back = target === 'active' ? '#/workout' : `#/routine/${target}`;
  const tabs = [{ id: 'all', name: '전체' }, ...PARTS].map((p) => `<button class="tab" data-act="pick-part" data-id="${p.id}" aria-pressed="${pickState.part === p.id}">${p.name}</button>`).join('');
  const eq = [{ id: 'all', name: '전체 장비' }, ...EQUIPS].map((e) => `<button class="chip-btn" data-act="pick-equip" data-id="${e.id}" aria-pressed="${pickState.equip === e.id}">${e.name}</button>`).join('');
  return `
    <header class="top sticky"><a class="icon-btn" href="${back}" aria-label="뒤로">${icon('back')}</a><div class="grow"><b>${title}</b><p class="muted sm">여러 개를 골라서 한 번에 추가할 수 있어요</p></div></header>
    <label class="search">${icon('search', 18)}<input type="search" placeholder="운동 이름 검색" value="${esc(pickState.q)}" data-in="pick-q" aria-label="운동 검색"></label>
    <div class="tabs">${tabs}</div>
    <div class="chips-row">${eq}</div>
    <div id="pick-list"></div>
    ${pickState.showCustom ? customForm() : `<button class="btn ghost full dashed" data-act="custom-open">목록에 없나요? 직접 입력하기</button>`}
    <div class="spacer tall"></div>
    <div class="bottom-bar">
      ${pickState.selected.size ? `<div class="tray"><span class="muted sm">선택 ${pickState.selected.size}개</span>${[...pickState.selected].map((id) => `<button class="tray-chip" data-act="pick-toggle" data-id="${esc(id)}" aria-label="${esc(exById(id).name)} 선택 취소">${esc(exById(id).name)} ${icon('x', 14)}</button>`).join('')}</div>` : ''}
      <button class="btn primary big full" data-act="pick-add" ${pickState.selected.size ? '' : 'disabled'}>${pickState.selected.size ? `${pickState.selected.size}개 한 번에 추가하기` : '추가할 운동을 모두 골라주세요'}</button>
    </div>`;
};

function customForm() {
  return `<section class="card"><h3>직접 입력</h3>
    <label class="lbl">운동 이름<input class="input" id="c-name" maxlength="30" placeholder="예: 스미스 머신 스쿼트"></label>
    <div class="grid2">
      <label class="lbl">부위<select class="input" id="c-part">${PARTS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}</select></label>
      <label class="lbl">장비<select class="input" id="c-equip">${EQUIPS.map((e) => `<option value="${e.id}">${e.name}</option>`).join('')}</select></label>
    </div>
    <button class="btn dark full" data-act="custom-save">목록에 추가하고 선택</button></section>`;
}

function renderPickList() {
  const box = document.getElementById('pick-list');
  if (!box) return;
  const q = pickState.q.trim().replace(/\s+/g, '');
  const list = allExercises().filter((e) =>
    (pickState.part === 'all' || e.part === pickState.part) &&
    (pickState.equip === 'all' || e.equip === pickState.equip) &&
    (!q || e.name.replace(/\s+/g, '').includes(q)));
  box.innerHTML = list.length
    ? list.map((e) => {
        const on = pickState.selected.has(e.id);
        return `<button class="pick-row" data-act="pick-toggle" data-id="${esc(e.id)}" aria-pressed="${on}">
          <span class="box">${on ? icon('check', 16) : ''}</span>
          <span class="grow"><b>${esc(e.name)}</b><span class="muted sm">${equipName(e.equip)} · ${esc(e.level || '직접 입력')} · ${esc(e.muscles || partOf(e.part).name)}</span></span>
        </button>`;
      }).join('')
    : `<p class="muted center pad">찾는 운동이 없어요. 아래에서 직접 입력해 보세요.</p>`;
}

function pickAdd() {
  const ids = [...pickState.selected];
  if (!ids.length) return;
  if (pickState.target === 'active') {
    store.update((st) => {
      for (const id of ids) {
        const prev = lastSetsFor(id);
        const sets = Array.from({ length: 3 }, (_, i) => {
          const p = prev && (prev.sets[i] || prev.sets[prev.sets.length - 1]);
          return { kg: p ? p.kg : '', reps: p ? p.reps : (isTime(id) ? 30 : 10), rest: p && p.rest != null ? p.rest : st.settings.rest, done: false };
        });
        st.active.items.push({ exId: id, target: 10, sets });
      }
      st.active.cur = st.active.items.length - ids.length;
      st.active.sel = null;
    });
    pickState.target = '';
    go('workout');
  } else {
    const rid = pickState.target;
    store.update((st) => {
      const r = st.routines.find((x) => x.id === rid);
      for (const id of ids) r.items.push({ exId: id, sets: 3, reps: isTime(id) ? 30 : 10 });
    });
    pickState.target = '';
    go('routine/' + rid);
  }
}

// ---------- 루틴 ----------
VIEWS.routines = () => {
  const rs = store.get().routines;
  const list = rs.map((r) => `<a class="card link" href="#/routine/${r.id}"><div class="row between"><div><b class="lg">${esc(r.name)}</b><p class="muted sm">${daysText(r.days)} · 운동 ${r.items.length}개 · ${r.items.reduce((n, i) => n + i.sets, 0)}세트</p></div><span class="muted">›</span></div></a>`).join('');
  return `<header class="top"><h1>루틴</h1><button class="btn small dark" data-act="new-routine">+ 새 루틴</button></header>
    ${list || '<div class="empty"><p>아직 루틴이 없어요.</p><p class="muted sm">예: 월·목 상체, 화·금 하체처럼 나눠 보세요.</p></div>'}`;
};

VIEWS.routine = (id) => {
  const r = store.get().routines.find((x) => x.id === id);
  if (!r) return VIEWS.routines();
  const days = DAY_ORDER.map((d) => `<button class="day" data-act="toggle-day" data-id="${r.id}" data-d="${d}" aria-pressed="${(r.days || []).includes(d)}">${WEEK[d]}</button>`).join('');
  const items = r.items.map((it, i) => {
    const ex = exById(it.exId);
    const g = groupIdx(r.items, i);
    const ss = g.length > 1;
    const linked = i < r.items.length - 1 && it.group && it.group === r.items[i + 1].group;
    const link = i < r.items.length - 1 ? `<button class="r-link ${linked ? 'on' : ''}" data-act="r-link" data-id="${r.id}" data-i="${i}">${linked ? '슈퍼세트 · 쉬지 않고 이어서 (누르면 풀기)' : '+ 아래 운동과 슈퍼세트로 묶기'}</button>` : '';
    return `<div class="r-item ${ss ? 'ss' : ''} ${ss && i === g[0] ? 'ss-first' : ''} ${ss && i === g[g.length - 1] ? 'ss-last' : ''}">
      ${ss && i === g[0] ? '<p class="ss-label">슈퍼세트</p>' : ''}
      <div class="row between"><div class="grow"><b>${esc(ex.name)}</b><p class="muted sm">${partOf(ex.part).name} · ${equipName(ex.equip)}</p></div>
        <div class="row gap-s">
          <button class="icon-btn s" data-act="r-move" data-id="${r.id}" data-i="${i}" data-dir="-1" aria-label="위로" ${i === 0 ? 'disabled' : ''}>${icon('up', 18)}</button>
          <button class="icon-btn s" data-act="r-move" data-id="${r.id}" data-i="${i}" data-dir="1" aria-label="아래로" ${i === r.items.length - 1 ? 'disabled' : ''}>${icon('down', 18)}</button>
          <button class="icon-btn s" data-act="r-del" data-id="${r.id}" data-i="${i}" aria-label="빼기">${icon('x', 18)}</button>
        </div></div>
      <div class="grid2">
        <div class="stepper"><span class="muted sm">세트</span><button data-act="r-step" data-id="${r.id}" data-i="${i}" data-k="sets" data-v="-1" aria-label="세트 줄이기">−</button><b>${it.sets}</b><button data-act="r-step" data-id="${r.id}" data-i="${i}" data-k="sets" data-v="1" aria-label="세트 늘리기">+</button></div>
        <div class="stepper"><span class="muted sm">${isTime(it.exId) ? '초' : '횟수'}</span><button data-act="r-step" data-id="${r.id}" data-i="${i}" data-k="reps" data-v="-1" aria-label="줄이기">−</button><b>${it.reps}</b><button data-act="r-step" data-id="${r.id}" data-i="${i}" data-k="reps" data-v="1" aria-label="늘리기">+</button></div>
      </div></div>${link}`;
  }).join('');
  return `<header class="top sticky"><a class="icon-btn" href="#/routines" aria-label="뒤로">${icon('back')}</a><div class="grow"><b>루틴 편집</b></div><button class="btn small primary" data-act="routine-done">완료</button></header>
    <section class="card"><label class="lbl">루틴 이름<input class="input" value="${esc(r.name)}" maxlength="20" data-in="r-name" data-id="${r.id}"></label>
      <p class="lbl">하는 요일</p><div class="days">${days}</div></section>
    <section class="card"><h3>운동 ${r.items.length}개</h3>${items || '<p class="muted sm">아래 버튼으로 운동을 추가하세요.</p>'}
      <a class="btn ghost full dashed" href="#/pick/${r.id}">+ 운동 추가</a></section>
    ${r.items.length ? `<button class="btn primary big full" data-act="start" data-id="${r.id}">${icon('play', 18)} 이 루틴으로 운동 시작</button>` : ''}
    <button class="btn text danger full" data-act="routine-delete" data-id="${r.id}">루틴 삭제</button>`;
};

// ---------- 달력 ----------
let calMonth = null;
VIEWS.calendar = (sel) => {
  const st = store.get();
  const selected = sel || ymd(new Date());
  if (!calMonth) {
    const d = parseYmd(selected); calMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  }
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7;
  const daysIn = new Date(y, m + 1, 0).getDate();
  const byDate = {};
  for (const s of st.sessions) (byDate[s.date] ||= []).push(s);
  const monthKey = `${y}-${pad(m + 1)}`;
  const monthSessions = st.sessions.filter((s) => s.date.startsWith(monthKey));
  const vols = {};
  for (const s of monthSessions) vols[s.date] = (vols[s.date] || 0) + sessionStats(s).volume + sessionStats(s).sets;
  const maxV = Math.max(1, ...Object.values(vols));
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<span class="cday empty"></span>');
  const today = ymd(new Date());
  for (let d = 1; d <= daysIn; d++) {
    const key = `${monthKey}-${pad(d)}`;
    const ss = byDate[key] || [];
    const parts = [...new Set(ss.flatMap((s) => sessionStats(s).parts))];
    const lvl = ss.length ? Math.min(3, 1 + Math.floor((vols[key] / maxV) * 2.99)) : 0;
    cells.push(`<button class="cday lv${lvl} ${key === selected ? 'sel' : ''} ${key === today ? 'today' : ''}" data-act="cal-pick" data-id="${key}" aria-label="${m + 1}월 ${d}일${ss.length ? ', 운동함' : ''}"><b>${d}</b><span class="dots">${parts.slice(0, 4).map((p) => `<i style="background:${partOf(p).color}"></i>`).join('')}</span></button>`);
  }
  const totalVol = monthSessions.reduce((n, s) => n + sessionStats(s).volume, 0);
  const daysCount = new Set(monthSessions.map((s) => s.date)).size;
  const prCount = monthSessions.reduce((n, s) => n + (s.prs || []).length, 0);

  const detail = (byDate[selected] || []).map((s) => {
    const k = sessionStats(s);
    const rows = s.items.map((it) => {
      const ex = exById(it.exId);
      const top = it.sets.reduce((b, x) => (Number(x.kg) > Number(b.kg) ? x : b), it.sets[0]);
      const txt = Number(top.kg) ? `${fmtKg(top.kg)}kg×${top.reps}` : `${top.reps}${unitLabel(it.exId)}`;
      return `<div class="row between sm"><span><span class="pdot" style="background:${partOf(ex.part).color}"></span>${esc(ex.name)}</span><span class="muted">최고 ${txt} · ${it.sets.length}세트</span></div>`;
    }).join('');
    return `<section class="card"><div class="row between"><b class="lg">${esc(s.routineName)}</b>${(s.prs || []).length ? `<span class="badge">새 기록 ${s.prs.length}</span>` : ''}</div>
      <p class="muted sm">${durationText(s)} · ${k.sets}세트 · 총 볼륨 ${fmtNum(k.volume)}kg</p><div class="stack">${rows}</div>
      <button class="btn text danger small" data-act="session-delete" data-id="${s.id}">이 기록 삭제</button></section>`;
  }).join('');
  const sd = parseYmd(selected);
  return `<header class="top"><button class="icon-btn" data-act="cal-move" data-v="-1" aria-label="이전 달">${icon('back')}</button><h1 class="center grow">${y}년 ${m + 1}월</h1><button class="icon-btn flip" data-act="cal-move" data-v="1" aria-label="다음 달">${icon('back')}</button></header>
    <div class="stats3 small"><div><b>${daysCount}일</b><span>운동한 날</span></div><div><b>${fmtNum(totalVol)}</b><span>총 볼륨(kg)</span></div><div><b>${prCount}개</b><span>새 기록</span></div></div>
    <section class="card cal"><div class="cal-head">${DAY_ORDER.map((d) => `<span>${WEEK[d]}</span>`).join('')}</div><div class="cal-grid">${cells.join('')}</div>
      <div class="legend">${PARTS.slice(0, 6).map((p) => `<span><i style="background:${p.color}"></i>${p.name}</span>`).join('')}</div></section>
    <div class="row between sec"><h3 style="margin:0">${sd.getMonth() + 1}월 ${sd.getDate()}일 (${WEEK[sd.getDay()]})</h3>${(byDate[selected] || []).length ? `<button class="btn small dark" data-act="copy-day" data-id="${selected}">기록 복사</button>` : ''}</div>
    ${detail || '<p class="muted pad">이 날은 운동 기록이 없어요.</p>'}`;
};


// ---------- 프로필 ----------
const GOALS = [['strength', '근력 키우기'], ['gain', '증량'], ['loss', '체중 감량'], ['health', '건강 유지·체력']];
const EXPS = [['new', '처음이에요'], ['lt6m', '6개월 미만'], ['gt6m', '그 이상']];
const PLACES = [['home', '집'], ['gym', '헬스장']];
const CAUTIONS = ['무릎', '허리', '어깨', '손목', '혈압'];

function ageOf(p) {
  return p && p.birthYear ? new Date().getFullYear() - p.birthYear : '';
}
const radio = (name, list, cur) => list.map(([v, t]) => `<label class="seg"><input type="radio" name="${name}" value="${v}" ${cur === v ? 'checked' : ''}><span>${t}</span></label>`).join('');

VIEWS.profile = () => {
  const p = store.get().profile;
  const first = !p;
  const q = p || {};
  return `${first
      ? `<header class="top"><div><p class="eyebrow-dark">처음 오셨네요</p><h1>프로필을 만들어 주세요</h1><p class="muted sm">이름만 넣어도 시작할 수 있어요. 나머지는 나중에 맞춤 루틴을 추천할 때 써요.</p></div></header>`
      : `<header class="top sticky"><a class="icon-btn" href="#/settings" aria-label="뒤로">${icon('back')}</a><div class="grow"><b>프로필 수정</b></div></header>`}
    <form id="profile-form" class="card form" autocomplete="off">
      <label class="lbl"><span>이름 <span class="req">필수</span></span><input class="input" name="name" maxlength="12" required value="${esc(q.name || '')}" placeholder="이름 또는 별명"></label>
      <div class="grid2">
        <label class="lbl">나이<input class="input" name="age" type="number" inputmode="numeric" min="5" max="110" value="${esc(ageOf(q))}"></label>
        <div class="lbl">성별<div class="segs two">${radio('gender', [['m', '남성'], ['f', '여성']], q.gender)}</div></div>
        <label class="lbl">키 (cm)<input class="input" name="height" type="number" inputmode="decimal" min="50" max="250" value="${esc(q.height || '')}"></label>
        <label class="lbl">몸무게 (kg)<input class="input" name="weight" type="number" inputmode="decimal" min="20" max="300" step="0.1" value="${esc(q.weight || '')}"></label>
      </div>
      <div class="lbl">운동 경험<div class="segs three">${radio('exp', EXPS, q.exp)}</div></div>
      <div class="lbl">목표<div class="segs two">${radio('goal', GOALS, q.goal)}</div></div>
      <div class="grid2">
        <label class="lbl">주 몇 회<input class="input" name="perWeek" type="number" inputmode="numeric" min="1" max="7" value="${esc(q.perWeek || '')}" placeholder="예: 3"></label>
        <div class="lbl">장소<div class="segs two">${radio('place', PLACES, q.place)}</div></div>
      </div>
      <div class="lbl">아프거나 조심할 곳<div class="checks">${CAUTIONS.map((c) => `<label class="seg"><input type="checkbox" name="caution" value="${c}" ${(q.cautions || []).includes(c) ? 'checked' : ''}><span>${c}</span></label>`).join('')}</div>
        <span class="muted sm" style="font-weight:400">통증이 있다면 운동 전에 의사와 상의하세요.</span></div>
      <button class="btn primary big full" type="submit">${first ? '시작하기' : '저장'}</button>
    </form>`;
};

document.addEventListener('submit', (e) => {
  if (e.target.id !== 'profile-form') return;
  e.preventDefault();
  const f = new FormData(e.target);
  const name = String(f.get('name') || '').trim();
  if (!name) { toast('이름을 입력해 주세요'); return; }
  const num = (k) => { const v = Number(f.get(k)); return f.get(k) === '' || !isFinite(v) ? null : v; };
  const age = num('age');
  const first = !store.get().profile;
  store.update((st) => {
    st.profile = {
      ...(st.profile || {}),
      name,
      birthYear: age ? new Date().getFullYear() - age : null,
      gender: f.get('gender') || null,
      height: num('height'),
      weight: num('weight'),
      exp: f.get('exp') || null,
      goal: f.get('goal') || null,
      perWeek: num('perWeek'),
      place: f.get('place') || null,
      cautions: f.getAll('caution'),
      updatedAt: Date.now(),
    };
  });
  toast(first ? `${name}님, 환영해요` : '프로필을 저장했어요');
  go(first ? '' : 'settings');
});

// ---------- 설정 ----------
VIEWS.settings = () => {
  const st = store.get();
  const p = st.profile || {};
  const label = (list, v) => (list.find((x) => x[0] === v) || [])[1];
  const bits = [ageOf(p) ? `${ageOf(p)}세` : '', p.gender === 'm' ? '남성' : p.gender === 'f' ? '여성' : '', p.height ? `${p.height}cm` : '', p.weight ? `${p.weight}kg` : ''].filter(Boolean).join(' · ');
  const bits2 = [label(EXPS, p.exp), label(GOALS, p.goal), p.perWeek ? `주 ${p.perWeek}회` : '', label(PLACES, p.place)].filter(Boolean).join(' · ');
  return `<header class="top"><h1>설정</h1></header>
    <a class="card link profile-card" href="#/profile">
      <div class="row"><span class="avatar">${esc((p.name || '?').slice(0, 1))}</span>
        <div class="grow"><b class="lg">${esc(p.name || '이름 없음')}</b><p class="muted sm">${bits || '정보를 입력해 주세요'}</p>${bits2 ? `<p class="muted sm">${bits2}</p>` : ''}${(p.cautions || []).length ? `<p class="muted sm">조심할 곳: ${esc(p.cautions.join(', '))}</p>` : ''}</div>
        <span class="muted">수정 ›</span></div>
    </a>
    <section class="card"><h3>앱 정보</h3><p class="sm">버전 ${APP_VERSION}</p><p class="muted sm">운동 목록과 설명은 이 앱을 위해 직접 작성했어요. 이후 버전에서 쓰는 외부 자료와 라이선스는 이 화면에 표시할 예정이에요.</p></section>
    <button class="btn text danger full" data-act="reset-all">모든 기록 지우기</button>`;
};


// ---------- 기록 복사 (Claude에게 상담용) ----------
function recordText(sessions) {
  const st = store.get();
  const p = st.profile || {};
  const d = parseYmd(sessions[0].date);
  const lines = [];
  lines.push(`[운동 기록] ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEK[d.getDay()]})`);
  const prof = [p.name, ageOf(p) ? `${ageOf(p)}세` : '', p.gender === 'm' ? '남성' : p.gender === 'f' ? '여성' : '', p.height ? `${p.height}cm` : '', p.weight ? `${p.weight}kg` : ''].filter(Boolean).join(' ');
  const goal = (GOALS.find((g) => g[0] === p.goal) || [])[1];
  const prof2 = [goal ? `목표: ${goal}` : '', (EXPS.find((g) => g[0] === p.exp) || [])[1] ? `경험: ${(EXPS.find((g) => g[0] === p.exp) || [])[1]}` : '', (p.cautions || []).length ? `조심할 곳: ${p.cautions.join(', ')}` : ''].filter(Boolean).join(' · ');
  if (prof) lines.push(`프로필: ${prof}${prof2 ? ' · ' + prof2 : ''}`);
  for (const sess of sessions) {
    const k = sessionStats(sess);
    lines.push('');
    lines.push(`■ ${sess.routineName} — ${durationText(sess)} · ${k.sets}세트${k.volume ? ` · 총 볼륨 ${fmtNum(k.volume)}kg` : ''}`);
    sess.items.forEach((it, n) => {
      const ex = exById(it.exId);
      const g = groupIdx(sess.items, n);
      if (g.length > 1 && n === g[0]) lines.push(`[슈퍼세트] ${g.map((k) => exById(sess.items[k].exId).name).join(' + ')} (운동 사이 휴식 없이 번갈아)`);
      const u = unitLabel(it.exId);
      const sets = it.sets.map((x) => (Number(x.kg) ? `${fmtKg(x.kg)}kg×${x.reps}` : `${x.reps}${u}`)).join(', ');
      const rests = [...new Set(it.sets.map((x) => x.rest).filter((x) => x != null))];
      const restTxt = g.length > 1 && n !== g[g.length - 1] ? ' / 휴식 0초 (바로 다음 운동)' : rests.length ? ` / 휴식 ${rests.map((r) => (r ? restClock(r) : '0초')).join('·')}` : '';
      lines.push(`${n + 1}. ${ex.name} (${partOf(ex.part).name}): ${sets}${restTxt}`);
      const prev = lastSetsFor(it.exId, sess.start);
      if (prev) {
        const pd = parseYmd(prev.date);
        lines.push(`   지난번(${pd.getMonth() + 1}/${pd.getDate()}): ${prev.sets.map((x) => (Number(x.kg) ? `${fmtKg(x.kg)}kg×${x.reps}` : `${x.reps}${u}`)).join(', ')}`);
      } else {
        lines.push('   지난번: 처음 한 운동');
      }
    });
    if ((sess.prs || []).length) lines.push(`새 기록: ${sess.prs.map((r) => `${exById(r.exId).name} ${fmtKg(r.kg)}kg`).join(', ')}`);
  }
  lines.push('');
  lines.push('이 기록을 보고 잘한 점, 아쉬운 점, 다음 운동 때 바꾸면 좋을 점을 알려줘.');
  return lines.join('\n');
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } finally { ta.remove(); }
  }
  toast('기록을 복사했어요. Claude 채팅에 붙여넣으세요');
}

// ---------- 휴식 타이머 ----------
let audioCtx = null;
function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
  } catch (e) { /* 소리 없이 진행 */ }
}
function beep() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  [0, 0.25].forEach((off) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
    g.gain.setValueAtTime(0.0001, t + off); g.gain.exponentialRampToValueAtTime(0.3, t + off + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.18);
    o.start(t + off); o.stop(t + off + 0.2);
  });
}
function renderRest() {
  const a = store.get().active;
  const left = a && a.restEnd ? Math.ceil((a.restEnd - Date.now()) / 1000) : 0;
  if (!a || left <= 0 || route().name !== 'workout') { $rest.hidden = true; return; }
  $rest.hidden = false;
  $rest.innerHTML = `<div class="rest-bar" style="width:${Math.min(100, (left / (a.restTotal || 1)) * 100)}%"></div>
    <div class="rest-in"><div><span class="sm">휴식</span><b>${mmss(left)}</b></div>
    <div class="row gap-s"><button data-act="rest-add" data-v="-15">−15초</button><button data-act="rest-add" data-v="15">+15초</button><button data-act="rest-skip">건너뛰기</button></div></div>`;
}
setInterval(() => {
  const a = store.get().active;
  if (!a) return;
  const el = document.getElementById('elapsed');
  if (el) el.textContent = mmss((Date.now() - a.start) / 1000);
  if (a.restEnd) {
    if (Date.now() >= a.restEnd) {
      store.update((st) => { st.active.restEnd = 0; });
      if (route().name === 'workout') { beep(); toast('휴식 끝! 다음 세트 하세요'); }
    }
    renderRest();
  }
}, 500);

// 화면 꺼짐 방지 (운동 중)
let wakeLock = null;
async function manageWakeLock(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { manageWakeLock(route().name === 'workout'); render(true); } });

// ---------- 가로로 넘기는 줄 (운동 탭 등) ----------
// 운동 화면에 처음 들어올 때만 지금 운동 탭을 맨 앞으로 맞추고,
// 운동을 바꾸거나 세트를 체크할 때는 보던 위치 그대로 둬요.
// (다음 운동 탭이 화면 밖에 완전히 가려져 있을 때만 보일 만큼 살짝 움직여요)
function keepTabsInView(align, prevLeft) {
  const row = document.querySelector('.ex-tabs');
  if (row) {
    const on = row.querySelector('[aria-pressed="true"]');
    if (align && on) row.scrollLeft = Math.max(0, on.offsetLeft - 16);
    else {
      row.scrollLeft = prevLeft || 0;
      if (on) {
        const left = row.scrollLeft, right = left + row.clientWidth - 40;
        if (on.offsetLeft + on.offsetWidth <= left) row.scrollLeft = on.offsetLeft - 16;
        else if (on.offsetLeft >= right) row.scrollLeft = on.offsetLeft + on.offsetWidth - row.clientWidth + 48;
      }
    }
  }
  const tabs = document.querySelector('.tabs');
  if (tabs && align) {
    const on = tabs.querySelector('[aria-pressed="true"]');
    if (on) tabs.scrollLeft = Math.max(0, on.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2);
  }
}
// 마우스로도 끌어서 넘길 수 있게 (휴대폰은 손가락으로 원래 넘어가요)
let drag = null;
document.addEventListener('pointerdown', (e) => {
  if (e.pointerType !== 'mouse') return;
  const row = e.target.closest('.ex-tabs, .tabs, .tray');
  if (row) drag = { row, x: e.clientX, left: row.scrollLeft, moved: false };
});
document.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 5) drag.moved = true;
  if (drag.moved) drag.row.scrollLeft = drag.left - dx;
});
document.addEventListener('pointerup', () => {
  if (drag && drag.moved) {
    // 끌기가 끝난 직후의 클릭은 무시해요
    const stop = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    document.addEventListener('click', stop, { capture: true, once: true });
    setTimeout(() => document.removeEventListener('click', stop, { capture: true }), 50);
  }
  drag = null;
});

// ---------- 운동 화면 좌우 스와이프로 전/후 운동 이동 ----------
let swipe = null;
document.addEventListener('touchstart', (e) => {
  if (route().name !== 'workout' || e.touches.length !== 1) return;
  if (e.target.closest('.ex-tabs, input, select, .next-bar, .rest, .top')) return;
  const t = e.touches[0];
  swipe = { x: t.clientX, y: t.clientY, at: Date.now() };
}, { passive: true });
document.addEventListener('touchend', (e) => {
  if (!swipe) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - swipe.x, dy = t.clientY - swipe.y, dt = Date.now() - swipe.at;
  swipe = null;
  if (dt > 700 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  const a = store.get().active;
  if (!a || !a.items.length) return;
  const cur = a.cur || 0;
  const next = dx < 0 ? cur + 1 : cur - 1;
  if (next < 0 || next >= a.items.length) { toast(dx < 0 ? '마지막 운동이에요' : '첫 운동이에요'); return; }
  store.update((x) => { x.active.cur = next; x.active.sel = null; });
  render(true);
  const box = document.querySelector('.ex-focus');
  if (box) { box.classList.add(dx < 0 ? 'from-right' : 'from-left'); }
  document.querySelector('.sets')?.classList.add(dx < 0 ? 'from-right' : 'from-left');
}, { passive: true });

// ---------- 이벤트 ----------
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const { act, id } = el.dataset;
  const i = Number(el.dataset.i), s = Number(el.dataset.s), v = Number(el.dataset.v);
  const st = store.get();
  switch (act) {
    case 'start': {
      if (st.active && !confirm('진행 중인 운동이 있어요. 그 운동을 버리고 새로 시작할까요?')) { go('workout'); return; }
      startWorkout(st.routines.find((r) => r.id === id));
      break;
    }
    case 'start-free': startWorkout(null); break;
    case 'new-routine': {
      const rid = store.uid();
      store.update((x) => { x.routines.push({ id: rid, name: `루틴 ${x.routines.length + 1}`, days: [], items: [] }); });
      go('routine/' + rid);
      break;
    }
    case 'tick': tickSet(i, s); break;
    case 'next-check': nextCheck(); break;
    case 'w-link': store.update((x) => { toggleLink(x.active.items, i); }); toast(store.get().active.items[i].group && store.get().active.items[i].group === (store.get().active.items[i + 1] || {}).group ? '슈퍼세트로 묶었어요' : '슈퍼세트를 풀었어요'); render(true); break;
    case 'r-link': store.update((x) => { toggleLink(x.routines.find((q) => q.id === id).items, i); }); render(true); break;
    case 'ex-go': store.update((x) => { x.active.cur = i; x.active.sel = null; }); render(); break;
    case 'set-sel': store.update((x) => { x.active.sel = x.active.sel === s ? -1 : s; }); render(true); break;
    case 'set-del': store.update((x) => { const it = x.active.items[i]; if (it.sets.length > 1) { it.sets.splice(s, 1); x.active.sel = Math.min(s, it.sets.length - 1); } }); render(true); break;
    case 'bump': {
      const k = el.dataset.k;
      store.update((x) => {
        const sets = x.active.items[i].sets;
        const cur = k === 'rest' ? restOf(sets[s]) : Number(sets[s][k]) || 0;
        const max = k === 'rest' ? 600 : 9999;
        const val = Math.max(0, Math.min(max, Math.round((cur + v) * 100) / 100));
        sets[s][k] = val;
        if (k === 'kg' || k === 'rest') for (let j = s + 1; j < sets.length; j++) { if (sets[j].done) continue; sets[j][k] = val; }
        if (k === 'rest') x.settings.rest = val || x.settings.rest;
      });
      render(true);
      break;
    }
    case 'load-prev': {
      const it = st.active.items[i];
      const prev = lastSetsFor(it.exId, st.active.start);
      if (!prev) return;
      store.update((x) => {
        const sets = x.active.items[i].sets;
        const done = sets.filter((q) => q.done);
        const rest = prev.sets.slice(done.length).map((p) => ({ kg: p.kg, reps: p.reps, rest: p.rest != null ? p.rest : x.settings.rest, done: false }));
        x.active.items[i].sets = [...done, ...rest];
        if (!x.active.items[i].sets.length) x.active.items[i].sets = prev.sets.map((p) => ({ kg: p.kg, reps: p.reps, rest: p.rest, done: false }));
        x.active.sel = -1;
      });
      toast('지난 기록을 불러왔어요'); render(true);
      break;
    }
    case 'add-set': store.update((x) => { const it = x.active.items[i]; const l = it.sets[it.sets.length - 1] || { kg: '', reps: 10 }; it.sets.push({ kg: l.kg, reps: l.reps, rest: restOf(l), done: false }); }); render(true); break;
    case 'del-set': store.update((x) => { x.active.items[i].sets.pop(); }); render(true); break;
    case 'remove-ex': if (confirm(`${exById(st.active.items[i].exId).name}을(를) 오늘 운동에서 뺄까요?`)) { store.update((x) => { x.active.items.splice(i, 1); normalizeGroups(x.active.items); x.active.cur = Math.max(0, Math.min(x.active.cur || 0, x.active.items.length - 1)); x.active.sel = null; }); render(); } break;
    case 'cancel-workout': if (confirm('운동을 취소할까요? 오늘 입력한 세트는 저장되지 않아요.')) { store.update((x) => { x.active = null; }); go(''); } break;
    case 'finish': finishWorkout(); break;
    case 'rest-add': store.update((x) => { x.active.restEnd = Math.max(Date.now() + 1000, x.active.restEnd + v * 1000); x.active.restTotal = Math.max(x.active.restTotal, Math.ceil((x.active.restEnd - Date.now()) / 1000)); }); renderRest(); break;
    case 'rest-skip': store.update((x) => { x.active.restEnd = 0; }); renderRest(); break;
    case 'pick-part': pickState.part = id; render(true); break;
    case 'pick-equip': pickState.equip = id; render(true); break;
    case 'pick-toggle': pickState.selected.has(id) ? pickState.selected.delete(id) : pickState.selected.add(id); render(true); break;
    case 'pick-add': pickAdd(); break;
    case 'custom-open': pickState.showCustom = true; render(true); document.getElementById('c-name')?.focus(); break;
    case 'custom-save': {
      const name = document.getElementById('c-name').value.trim();
      if (!name) { toast('운동 이름을 입력해 주세요'); return; }
      const cid = 'custom-' + store.uid();
      store.update((x) => { x.custom.push({ id: cid, name, part: document.getElementById('c-part').value, equip: document.getElementById('c-equip').value, level: '', muscles: '', custom: true }); });
      pickState.selected.add(cid); pickState.showCustom = false; pickState.q = '';
      render(true); toast('목록에 추가했어요');
      break;
    }
    case 'toggle-day': store.update((x) => { const r = x.routines.find((q) => q.id === id); const d = Number(el.dataset.d); r.days = r.days || []; r.days = r.days.includes(d) ? r.days.filter((q) => q !== d) : [...r.days, d]; }); render(true); break;
    case 'r-move': store.update((x) => { const r = x.routines.find((q) => q.id === id); const j = i + Number(el.dataset.dir); [r.items[i], r.items[j]] = [r.items[j], r.items[i]]; normalizeGroups(r.items); }); render(true); break;
    case 'r-del': store.update((x) => { const r = x.routines.find((q) => q.id === id); r.items.splice(i, 1); normalizeGroups(r.items); }); render(true); break;
    case 'r-step': store.update((x) => { const it = x.routines.find((q) => q.id === id).items[i]; const k = el.dataset.k; const step = k === 'reps' && isTime(it.exId) ? 5 : 1; it[k] = Math.max(1, Math.min(k === 'sets' ? 10 : 300, it[k] + v * step)); }); render(true); break;
    case 'routine-done': go('routines'); break;
    case 'routine-delete': if (confirm('이 루틴을 삭제할까요? 지난 운동 기록은 그대로 남아요.')) { store.update((x) => { x.routines = x.routines.filter((q) => q.id !== id); }); go('routines'); } break;
    case 'cal-pick': go('calendar/' + id); break;
    case 'cal-move': { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + v, 1); render(); break; }
    case 'session-delete': if (confirm('이 운동 기록을 삭제할까요? 되돌릴 수 없어요.')) { store.update((x) => { x.sessions = x.sessions.filter((q) => q.id !== id); }); render(true); } break;
    case 'set-rest': store.update((x) => { x.settings.rest = v; }); render(true); break;
    case 'rest-default': store.update((x) => { x.settings.rest = Math.max(15, Math.min(600, x.settings.rest + v)); }); render(true); break;
    case 'copy-record': { const ss = st.sessions.find((q) => q.id === id); if (ss) copyText(recordText([ss])); break; }
    case 'copy-day': { const ss = st.sessions.filter((q) => q.date === id).sort((a, b) => a.start - b.start); if (ss.length) copyText(recordText(ss)); break; }
    case 'reset-all': if (confirm('모든 루틴과 운동 기록을 지울까요?') && confirm('정말 지울까요? 지운 기록은 되돌릴 수 없어요.')) { store.resetAll(); go(''); render(); } break;
    case 'update-app': applyUpdate(); break;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  const k = el.dataset.in;
  if (!k) return;
  if (k === 'kg' || k === 'reps') {
    const i = Number(el.dataset.i), s = Number(el.dataset.s);
    const val = el.value === '' ? '' : Number(el.value);
    store.update((x) => {
      const sets = x.active.items[i].sets;
      sets[s][k] = val;
      // 아래 세트가 비어 있으면 같은 무게로 채워줘요
      if (k === 'kg' && val !== '') {
        for (let j = s + 1; j < sets.length; j++) {
          if (sets[j].done || (sets[j].kg !== '' && sets[j].kg != null)) break;
          sets[j].kg = val;
          const other = document.querySelector(`[data-in="kg"][data-i="${i}"][data-s="${j}"]`);
          if (other) other.value = fmtKg(val);
        }
      }
    });
  } else if (k === 'pick-q') {
    pickState.q = el.value; renderPickList();
  } else if (k === 'r-name') {
    store.update((x) => { x.routines.find((q) => q.id === el.dataset.id).name = el.value.trim() || '이름 없는 루틴'; });
  }
});
document.addEventListener('change', (e) => {
  if (e.target.matches('.e-val input')) { render(true); return; }
  if (e.target.dataset.in === 'rest') {
    const el = e.target, i = Number(el.dataset.i), s = Number(el.dataset.s), val = Number(el.value);
    store.update((x) => {
      const sets = x.active.items[i].sets;
      sets[s].rest = val;
      // 아직 안 한 아래 세트들도 같은 휴식 시간으로 맞춰요
      for (let j = s + 1; j < sets.length; j++) {
        if (sets[j].done) continue;
        sets[j].rest = val;
        const other = document.querySelector(`[data-in="rest"][data-i="${i}"][data-s="${j}"]`);
        if (other) other.innerHTML = restOptions(val);
      }
    });
    return;
  }
});
document.addEventListener('focusin', (e) => {
  if (e.target.matches('.set input')) e.target.select();
});

// 달력 탭을 누르면 오늘 달로
$nav.addEventListener('click', (e) => { if (e.target.closest('[data-tab="calendar"]')) calMonth = null; });

// ---------- 앱 업데이트 (서비스 워커) ----------
let waitingSW = null;
function showUpdate(sw) {
  waitingSW = sw;
  const b = document.getElementById('update');
  b.hidden = false;
}
function applyUpdate() {
  if (waitingSW) waitingSW.postMessage('skip-waiting');
  else location.reload();
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((reg) => {
    if (reg.waiting && navigator.serviceWorker.controller) showUpdate(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      nw && nw.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdate(nw);
      });
    });
    setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
  }).catch(() => {});
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}

// 안드로이드 앱(APK)으로 열었을 때 뒤로가기 버튼 처리
const CapApp = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
if (CapApp) {
  CapApp.addListener('backButton', () => {
    if (route().name === 'home' && !location.hash.replace(/^#\/?/, '')) CapApp.exitApp();
    else history.back();
  });
}

render();
