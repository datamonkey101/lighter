/* Lighter: put everything down, pick just three. All data stays in this browser (localStorage). */
{
/* Optional: a short personal note shown once, on the first screen. Leave empty for none. */
const GIFT_NOTE = 'I made this for you, to make the busy days feel a bit lighter. It’s a test version, so play around with it and tell me what works and what doesn’t.\n\nLove, Deb';
const NAME = 'Andrea';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY = 'lighter.v1';
const pad = n => String(n).padStart(2, '0');
const dkey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayK = () => dkey(new Date());
const tomorrowK = () => { const d = new Date(); d.setDate(d.getDate() + 1); return dkey(d); };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------- state ---------- */
// task: {id, t:text, e:null|'low'|'high', step:'', st:'open'|'done'|'gone', c:created ms, d:finished ms|null, snz:dateKey|null}
const fresh = () => ({ v: 1, onboarded: false, tasks: [], today: { date: todayK(), ids: [] }, energy: { date: '', v: null }, tab: 'today', showAll: false, theme: null,
  cup: {}, worries: [], worryTime: '18:00', windTime: '20:30', signs: [], kind: null, room: false, tomorrow: { date: '', ids: [] }, wound: '', notify: false, worryLater: 0, helpers: ['Partner', 'The kids', 'Grandparents'], askCtx: false });
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
S = (!S || S.v !== 1) ? fresh() : Object.assign(fresh(), S);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save. Storage may be full or blocked.'); } };
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if (S.theme) document.documentElement.dataset.theme = S.theme;

const T = id => S.tasks.find(x => x.id === id);
const open = () => S.tasks.filter(x => x.st === 'open' && !x.me);
const resting = x => x.snz && x.snz > todayK();

/* A new day: unfinished picks quietly stay; finished or let-go ones leave the three. */
const rollDay = () => {
  if (S.today.date !== todayK()) {
    S.today = { date: todayK(), ids: S.today.ids.filter(id => { const x = T(id); return x && x.st === 'open'; }) };
    if (S.tomorrow.date === todayK()) S.today.ids = S.tomorrow.ids.filter(id => { const x = T(id); return x && x.st === 'open'; });
    S.tomorrow = { date: '', ids: [] };
    save();
  }
  S.today.ids = S.today.ids.filter(id => T(id));
  if (S.tasks.some(x => x.me && x.st === 'open' && dkey(new Date(x.c)) !== todayK())) { S.tasks = S.tasks.filter(x => !(x.me && x.st === 'open' && dkey(new Date(x.c)) !== todayK())); save(); }
};
const todayTasks = () => { rollDay(); return S.today.ids.map(T).filter(Boolean); };
const openToday = () => todayTasks().filter(x => x.st === 'open');
const limit = () => S.room ? 2 : 3;
const cupNow = () => S.cup[todayK()] ?? null;
const energyNow = () => S.energy.date === todayK() ? S.energy.v : null;

/* ---------- gentle words ---------- */
const DONE_LINES = ['Done. Nice.', 'That’s one less thing to carry.', 'Done. You can stop there if you like.', 'Nice. That counts.', 'Done. Take a breath.'];
const GONE_LINES = ['Let go. That’s a decision, not a failure.', 'Gone. One less thing on your mind.', 'Let go. You’re allowed.'];
const ME_LINES = ['Me time: done. That was for all of you.', 'Nice. A filled cup helps everyone.', 'Done. You looked after the person who looks after everyone.'];
const pickLine = a => a[Math.floor(Math.random() * a.length)];
const STEP_IDEAS = ['Find the letter or form', 'Put it by the front door', 'Text one message', 'Set a 5-minute timer', 'Add it to the shopping list', 'Do it while the coffee brews', 'Put a reminder on the fridge', 'Ask someone else to do it'];

/* ---------- icons ---------- */
const svg = (d, w = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>'),
  list: svg('<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".6" fill="currentColor"/><circle cx="4" cy="12" r=".6" fill="currentColor"/><circle cx="4" cy="18" r=".6" fill="currentColor"/>'),
  done: svg('<path d="M4 12.5 9 17.5 20 6.5"/>'),
  check: svg('<path d="M5 12.5 10 17 19 7"/>', 2.6),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2),
  leaf: svg('<path d="M5 19c0-8 5-14 14-14 0 9-6 14-14 14zM5 19l7-7"/>'),
  wind: svg('<path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3"/>'),
  hand: svg('<path d="M7 12h8l-3-3M17 12l-3 3"/><circle cx="12" cy="12" r="9"/>'),
  heart: svg('<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
};
const tagHTML = e => e === 'low' ? '<span class="tag low">Quick one</span>' : e === 'high' ? '<span class="tag high">Needs quiet time</span>' : '';

/* ---------- toast with optional undo ---------- */
const toast = (t, undo) => {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(t)}</span><button type="button">${undo ? 'Undo' : ''}</button>`;
  el.querySelector('button').onclick = () => { if (undo) undo(); el.classList.remove('show'); };
  el.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove('show'), undo ? 5000 : 2400);
};

/* ---------- actions ---------- */
const snapshot = () => JSON.stringify({ tasks: S.tasks, today: S.today });
const restore = snap => { const o = JSON.parse(snap); S.tasks = o.tasks; S.today = o.today; save(); render(); };

const addTasks = (lines, e = null, toToday = false) => {
  const made = [];
  lines.map(l => l.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean).forEach(t => {
    const x = { id: uid(), t: t.slice(0, 300), e, step: '', st: 'open', c: Date.now(), d: null, snz: null };
    S.tasks.push(x); made.push(x);
    if (toToday && S.today.ids.length < limit()) S.today.ids.push(x.id);
  });
  save();
  return made;
};
const finish = id => {
  const snap = snapshot(), x = T(id); if (!x) return;
  x.st = 'done'; x.d = Date.now(); save(); render();
  const left = openToday().length, inToday = S.today.ids.includes(id);
  toast(x.me ? pickLine(ME_LINES) : x.share ? 'Done. And it’s off the ask list.' : inToday && left === 0 && todayTasks().length ? 'That’s today done. Anything else is a bonus.' : pickLine(DONE_LINES), () => restore(snap));
};
const letGo = id => {
  const snap = snapshot(), x = T(id); if (!x) return;
  x.st = 'gone'; x.d = Date.now(); S.today.ids = S.today.ids.filter(i => i !== id); save(); render();
  toast(pickLine(GONE_LINES), () => restore(snap));
};
const notToday = id => {
  const snap = snapshot(), x = T(id); if (!x) return;
  x.snz = tomorrowK(); S.today.ids = S.today.ids.filter(i => i !== id); save(); render();
  toast('Moved off today. It’s safely on your list.', () => restore(snap));
};
const reopen = id => { const x = T(id); if (!x) return; x.st = 'open'; x.d = null; save(); render(); toast('Back on your list.'); };
const addToday = id => {
  rollDay();
  if (S.today.ids.includes(id)) return true;
  if (S.today.ids.length >= limit()) { toast('Today is full. That’s plenty.'); return false; }
  S.today.ids.push(id); const x = T(id); if (x) x.snz = null; save(); return true;
};

/* ---------- the suggestion: fewer decisions ---------- */
const score = (x, en) => {
  let s = 0;
  if (en === 'low') s += x.e === 'low' ? 4 : x.e === 'high' ? -4 : 0;
  if (en === 'good') s += x.e === 'high' ? 3 : 0;
  if (x.step) s += 2;                                     // a tiny step is easier to start
  s += Math.min(3, (Date.now() - x.c) / 864e5 / 3);       // gently surfaces older things
  if (resting(x)) s -= 6;
  if (x.share) s -= 5;
  return s;
};
const ranked = (pool, en = energyNow()) => pool.slice().sort((a, b) => score(b, en) - score(a, en));
let skipped = new Set();
const suggestNext = () => {
  let pool = openToday().filter(x => !skipped.has(x.id));
  if (!pool.length) pool = open().filter(x => !resting(x) && !skipped.has(x.id));
  if (!pool.length) { skipped = new Set(); return null; }
  return ranked(pool)[0];
};

/* ---------- render ---------- */
const TABS = [['today', 'Today', I.sun], ['all', 'Everything', I.list], ['done', 'Done', I.done]];
const render = () => {
  rollDay();
  $('#tabs').innerHTML = '<div>' + TABS.map(([k, l, i]) => `<button type="button" data-tab="${k}" aria-selected="${S.tab === k}">${i}${l}</button>`).join('') + '</div>';
  $('#fab').hidden = !S.onboarded;
  $('#tabs').hidden = !S.onboarded;
  if (!S.onboarded) return renderWelcome();
  ({ today: renderToday, all: renderAll, done: renderDone })[S.tab]();
};
const greet = () => { const h = new Date().getHours(); const g = h < 5 ? 'Hello, night owl' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; return NAME ? g + ', ' + NAME : g; };
const calmBtn = `<button type="button" class="calmBtn" data-act="much">${I.wind}Too much</button>`;

const renderWelcome = () => {
  $('#top').innerHTML = '';
  $('#scr').innerHTML = `
    <div style="padding-top:calc(env(safe-area-inset-top) + 40px)">
      <h1 class="serif" style="font-size:38px;margin-bottom:14px">${NAME ? 'Hello, ' + esc(NAME) : 'Lighter'}</h1>
      <p style="font-size:18px">${NAME ? 'Welcome to Lighter, a calm place to put things down.' : 'A calm place to put things down.'}</p>
      ${GIFT_NOTE ? `<div class="note" style="margin-top:22px"><p style="margin:0;white-space:pre-line">${esc(GIFT_NOTE)}</p></div>` : ''}
      <div class="card" style="margin-top:22px">
        <p><b>Empty your head.</b> Write everything down, in any order. It’s safe here, so you can stop holding it.</p>
        <p><b>Pick just three.</b> Only three things show up today. The rest wait quietly out of sight.</p>
        <p><b>Make it tiny.</b> Stuck? Shrink a task to one small first step.</p>
        <p><b>Letting go is allowed.</b> “Not today” and “let it go” are real choices, not failures.</p>
        <p><b>Share the load.</b> Mark what someone else could do, and send a friendly ask list.</p>
        <p><b>Me time counts.</b> It goes on the list like everything else, because looking after you is part of looking after them.</p>
        <p style="margin:0"><b>When it’s too much,</b> tap the button at the top. Breathe, park a worry, or just rest.</p>
      </div>
      <p class="mut small" style="margin-top:14px">Everything stays on this device. No account, no tracking, no streaks.</p>
      <button type="button" class="btn wide" data-act="begin" style="margin-top:12px">Begin</button>
    </div>`;
};

const taskCard = x => {
  const done = x.st === 'done';
  return `<div class="card task ${done ? 'done' : ''}">
    <button type="button" class="tick ${done ? 'on' : ''}" data-act="${done ? 'reopen' : 'finish'}" data-id="${x.id}" aria-label="${done ? 'Mark not done' : 'Mark done'}: ${esc(x.t)}">${I.check}</button>
    <div class="tbody">
      <div class="ttext">${esc(x.t)}</div>
      ${!done && x.step ? `<div class="step">Start with: ${esc(x.step)}</div>` : ''}
      ${!done ? tagHTML(x.e) : ''}
      ${!done ? `<div class="acts">
        <button type="button" data-act="shrink" data-id="${x.id}">${x.step ? 'Change first step' : 'Shrink it'}</button>
        <button type="button" data-act="nottoday" data-id="${x.id}">Not today</button>
        <button type="button" data-act="handoff" data-id="${x.id}">Someone else?</button>
        <button type="button" data-act="edit" data-id="${x.id}" aria-label="More options">•••</button>
      </div>` : ''}
    </div>
  </div>`;
};

const loadOf = x => x.e === 'high' ? 2 : 1;
const usualLoad = () => {
  const by = {};
  S.tasks.forEach(x => { if (x.st === 'done' && x.d) { const k = dkey(new Date(x.d)); if (k !== todayK() && Date.now() - x.d < 15 * 864e5) by[k] = (by[k] || 0) + loadOf(x); } });
  const v = Object.values(by);
  return v.length < 3 ? null : v.reduce((a, b) => a + b, 0) / v.length;
};
const ENL = { low: 'low', ok: 'okay', good: 'good' };
const checkinCard = () => {
  const v = S.lastCup ?? 5, en = energyNow(), hit = S.sig && S.sig.date === todayK() ? S.sig.list : [];
  return `<div class="card checkin">
    <div class="row between"><b>How full is your cup today?</b><span class="cupv" id="cupV">${v}</span></div>
    <input type="range" min="0" max="10" step="1" value="${v}" id="cupR" aria-label="How full is your cup, from 0 to 10">
    <div class="row between mut small"><span>Plenty of room</span><span>Overflowing</span></div>
    <div class="energy" style="margin:14px 0 0"><span>Energy</span><div class="seg" role="group" aria-label="Energy right now">
      ${[['low', 'Low'], ['ok', 'Okay'], ['good', 'Good']].map(([k, l]) => `<button type="button" data-act="energy" data-v="${k}" aria-pressed="${en === k}">${l}</button>`).join('')}
    </div></div>
    ${S.signs.length ? `<p class="mut small" style="margin:16px 0 8px">Noticing any of your early signs?</p><div class="chips" id="sigC">${S.signs.map((x, i) => `<button type="button" class="chip" data-sig="${i}" aria-pressed="${hit.includes(x)}">${esc(x)}</button>`).join('')}</div>` : ''}
    <div class="row" style="margin-top:16px"><button type="button" class="btn" data-act="cupsave" style="flex:1">Save</button><button type="button" class="btn plain" data-act="cupskip">Skip today</button></div>
  </div>`;
};
const renderToday = () => {
  const en = energyNow(), cup = cupNow(), tt = todayTasks(), openT = tt.filter(x => x.st === 'open'), doneT = tt.filter(x => x.st === 'done');
  const L = limit(), free = Math.max(0, L - tt.length), rest = open().filter(x => !S.today.ids.includes(x.id)).length;
  const sigHit = S.sig && S.sig.date === todayK() ? S.sig.list.length : 0;
  $('#top').innerHTML = `<div><h1>${greet()}</h1><div class="sub">${tt.length ? 'Just these. Nothing else needs you right now.' : 'What would make today feel lighter?'}</div></div>${calmBtn}`;
  let h = '';
  const due = dueWorries();
  if (due.length && Date.now() > (S.worryLater || 0)) h += `<div class="note lavnote"><h2>It’s worry time</h2><p>You parked ${due.length === 1 ? 'a worry' : due.length + ' worries'}. Want to look now? It only takes a minute.</p>
    <div class="row"><button type="button" class="btn lav" data-act="worries">Look now</button><button type="button" class="btn plain" data-act="worrylater">In an hour</button></div></div>`;
  if (windDue()) h += `<div class="note lavnote"><h2>Wind down for tomorrow</h2><p>Two minutes to put today down and make tomorrow morning lighter.</p>
    <div class="row"><button type="button" class="btn lav" data-act="wind">Start</button><button type="button" class="btn plain" data-act="windskip">Not tonight</button></div></div>`;
  if (S.setup !== 'done' && S.setupLater !== todayK()) h += `<div class="note lavnote"><h2>Make Lighter yours</h2><p>One minute to set your worry time, your evening wind-down and who could help. These make the biggest difference.</p><div class="row"><button type="button" class="btn lav" data-act="setup">Set it up</button><button type="button" class="btn plain" data-act="setuplater">Later</button></div></div>`;
  if (!(todayK() in S.cup)) h += checkinCard();
  else h += `<button type="button" class="checkrow" data-act="checkin">${cup !== null ? `Cup <b>${cup}/10</b>` : 'Check in'}${en ? ` · Energy <b>${ENL[en]}</b>` : ''}<span>Change</span></button>`;
  const full = cup !== null && cup >= 7;
  if (todayK() in S.cup && (full || sigHit)) {
    h += `<div class="note"><p><b>${full ? 'Your cup is pretty full today.' : 'Some of your early signs are showing.'}</b> That’s worth listening to. A lighter day is a good plan, not a lazy one.</p>
      ${S.signs.length && full && !sigHit ? `<p class="small mut">Your early signs: ${S.signs.map(esc).join(', ')}.</p>` : ''}
      ${openT.length > 1 ? `<button type="button" class="btn ghost" data-act="lighten">Keep just one thing today</button>` : ''}</div>`;
  } else if (en === 'low') h += `<div class="note"><p style="margin:0">Low energy is fine. Pick something small, or rest. Resting counts.</p></div>`;
  if (openT.length || (rest && free)) h += `<button type="button" class="btn wide next" data-act="next">What should I do next?</button>`;
  h += openT.map(taskCard).join('');
  if (!tt.length && !open().length) {
    h += `<div class="card enough"><div class="serif">Nothing here yet</div><p class="mut">Tap the + to write down whatever is on your mind. Then pick up to ${L === 2 ? 'two' : 'three'} for today.</p></div>`;
  } else {
    for (let i = 0; i < free; i++) h += `<button type="button" class="slot" data-act="pick"><span class="plus">+</span>${i === 0 ? (tt.length ? 'Add another (optional)' : 'Choose something for today') : 'Space for one more'}</button>`;
  }
  if (S.room) h += `<div class="slot room"><span class="plus">~</span><span>Breathing room<br><span class="small">Left empty on purpose, for whatever the day brings.</span></span></div>`;
  if (tt.length || rest) h += `<button type="button" class="linkbtn" data-act="room">${S.room ? 'Use all three slots' : 'Leave breathing room (plan two, not three)'}</button>`;
  if (tt.length || open().length) h += meCard();
  // capacity meter
  const load = openT.reduce((a, x) => a + loadOf(x), 0) + doneT.reduce((a, x) => a + loadOf(x), 0), usual = usualLoad();
  if (openT.length) {
    const max = Math.max(4, load, usual ? usual * 1.6 : 0), over = usual !== null ? load > usual + 1 : load >= 5;
    h += `<div class="meter"><div class="row between small"><span class="mut">Today’s load</span><span class="mut">${usual === null ? 'Learning your usual pace' : over ? 'More than your usual day' : 'About your usual'}</span></div>
      <div class="bar"><i style="width:${Math.min(100, load / max * 100)}%" class="${over ? 'over' : ''}"></i>${usual !== null ? `<b style="left:${Math.min(100, usual / max * 100)}%" title="Your usual"></b>` : ''}</div>
      ${over && openT.length > 1 ? `<div class="row between" style="margin-top:8px"><span class="small">Want to move one to tomorrow?</span><button type="button" class="btn ghost" data-act="moveone" style="min-height:38px">Move one</button></div>` : ''}
      ${usual === null ? '<p class="mut small" style="margin:8px 0 0">After a few days, Lighter will show when a day is fuller than usual for you.</p>' : ''}</div>`;
  }
  if (tt.length && !openT.length) h += `<div class="card enough"><div class="serif">That’s enough for today.</div><p class="mut" style="margin:0">Really. Anything more is a bonus, not a debt.</p></div>`;
  if (doneT.length) h += `<h3>Done today</h3>` + doneT.map(taskCard).join('');
  if (tt.length >= L && !openT.length && rest) h += `<button type="button" class="btn plain wide" data-act="bonus">I have a bit more in me</button>`;
  if (rest) h += `<p class="mut small" style="text-align:center;margin-top:22px">${rest} other ${rest === 1 ? 'thing is' : 'things are'} safely written down and out of sight.</p>`;
  $('#scr').innerHTML = h;
  const r = $('#cupR'); if (r) r.oninput = () => { $('#cupV').textContent = r.value; S.lastCup = +r.value; };
  const sc = $('#sigC'); if (sc) sc.onclick = ev => { const b = ev.target.closest('[data-sig]'); if (!b) return; const s = S.signs[+b.dataset.sig]; if (!S.sig || S.sig.date !== todayK()) S.sig = { date: todayK(), list: [] }; S.sig.list = S.sig.list.includes(s) ? S.sig.list.filter(x => x !== s) : S.sig.list.concat(s); save(); b.setAttribute('aria-pressed', S.sig.list.includes(s)); };
};

const renderAll = () => {
  const all = open(), tf = S.filter || 'all';
  $('#top').innerHTML = `<div><h1>Everything</h1><div class="sub">Write it all down. You don’t have to do it all.</div></div><button type="button" class="calmBtn" data-act="settings" aria-label="Settings" style="background:var(--card);color:var(--mut);box-shadow:0 0 0 1px var(--line)">${I.gear}</button>`;
  let h = `<div class="dump"><label class="sr" for="dump">Brain dump</label>
    <textarea id="dump" placeholder="Empty your head here. One thing per line.&#10;&#10;School trip form&#10;Book the kids’ dentist&#10;Present for Saturday’s party&#10;What’s for dinner this week"></textarea>
    <div class="row between" style="margin-top:8px"><span class="mut small" id="dumpCount"></span><button type="button" class="btn" data-act="dump">Put it down</button></div></div>`;
  const sh = all.filter(x => x.share);
  if (sh.length) h += `<div class="note lavnote" style="margin-top:18px"><h2>Share the load</h2><p>${sh.length === 1 ? '1 thing' : sh.length + ' things'} someone else could do. Turn ${sh.length === 1 ? 'it' : 'them'} into a friendly ask.</p><button type="button" class="btn lav" data-act="ask">Make an ask list</button></div>`;
  if (!all.length) {
    h += `<div class="vault"><p class="mut">Your list is empty. That’s a nice feeling.</p></div>`;
  } else if (!S.showAll) {
    h += `<div class="vault"><div class="num">${all.length}</div><p class="mut" style="margin:6px 0 14px">${all.length === 1 ? 'thing is' : 'things are'} safely written down.<br>You don’t need to look at ${all.length === 1 ? 'it' : 'them'} right now.</p>
      <button type="button" class="btn ghost" data-act="showall">Show my list</button></div>`;
  } else {
    const list = all.filter(x => tf === 'all' || (tf === 'share' ? x.share : x.e === tf)).sort((a, b) => (S.today.ids.includes(b.id) - S.today.ids.includes(a.id)) || a.c - b.c);
    h += `<div class="row between" style="margin:22px 0 12px"><div class="chips" role="group" aria-label="Filter">
      ${[['all', 'All'], ['low', 'Quick ones'], ['high', 'Needs quiet time'], ['share', 'Could share']].map(([k, l]) => `<button type="button" class="chip" data-act="filter" data-v="${k}" aria-pressed="${tf === k}">${l}</button>`).join('')}
      </div><button type="button" class="btn plain" data-act="hideall" style="min-height:38px;padding:0 6px">Hide</button></div>`;
    h += list.map(x => `<button type="button" class="item" data-act="edit" data-id="${x.id}"><span class="dot ${x.e || ''}"></span><span class="ttext">${esc(x.t)}</span>${x.share ? `<span class="later">Ask ${esc(x.who || 'someone')}</span>` : S.today.ids.includes(x.id) ? '<span class="today">Today</span>' : resting(x) ? '<span class="later">Resting</span>' : ''}</button>`).join('') || `<p class="mut">Nothing with that tag.</p>`;
    h += `<p class="mut small" style="margin-top:14px">Tap anything to tag it, shrink it, add it to today or let it go.</p>`;
  }
  $('#scr').innerHTML = h;
  const ta = $('#dump');
  const cnt = () => { const n = ta.value.split('\n').filter(l => l.trim()).length; $('#dumpCount').textContent = n ? n + (n === 1 ? ' thing' : ' things') : ''; };
  ta.value = S.draft || ''; cnt();
  ta.oninput = () => { S.draft = ta.value; save(); cnt(); };
};

const dayLabel = k => {
  if (k === todayK()) return 'Today';
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (k === dkey(y)) return 'Yesterday';
  return new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
};
const renderDone = () => {
  const fin = S.tasks.filter(x => x.st !== 'open' && x.d).sort((a, b) => b.d - a.d);
  const tdone = fin.filter(x => x.st === 'done' && dkey(new Date(x.d)) === todayK()).length;
  const wk = Date.now() - 7 * 864e5, wdone = fin.filter(x => x.st === 'done' && x.d > wk).length, hand = fin.filter(x => x.st === 'handed' && x.d > wk).length;
  $('#top').innerHTML = `<div><h1>What you did</h1><div class="sub">Not what’s left. What you did.</div></div>`;
  if (!fin.length) { $('#scr').innerHTML = `<div class="vault"><p class="mut">Things you finish or let go will land here, so you can see them.</p></div>`; return; }
  let h = `<div class="card row" style="gap:18px"><div><div class="big">${tdone}</div><div class="mut small">today</div></div><div><div class="big">${wdone}</div><div class="mut small">this week</div></div>${hand ? `<div><div class="big" style="color:var(--lav)">${hand}</div><div class="mut small">shared this week</div></div>` : ''}</div>`;
  const groups = {};
  fin.slice(0, 200).forEach(x => { const k = dkey(new Date(x.d)); (groups[k] = groups[k] || []).push(x); });
  Object.keys(groups).sort().reverse().forEach(k => {
    h += `<div class="dayh">${dayLabel(k)}</div><div class="card" style="padding:4px 16px"><ul class="dl">` + groups[k].map(x => `<li>
      <span class="ok ${x.st === 'gone' ? 'go' : ''} ${x.me ? 'me' : ''}">${x.st === 'gone' ? I.leaf : x.st === 'handed' ? I.hand : x.me ? I.heart : I.check}</span>
      <span>${esc(x.t)}${x.st === 'gone' ? ' <span class="mut small">· let go</span>' : x.st === 'handed' ? ` <span class="mut small">· handed to ${esc(x.who || 'someone')}</span>` : ''}</span>
      <button type="button" class="undo" data-act="reopen" data-id="${x.id}">Bring back</button></li>`).join('') + `</ul></div>`;
  });
  h += `<p class="mut small" style="text-align:center;margin-top:18px">Letting go and handing off are decisions too. They belong here. So does all the invisible stuff: the remembering, the sorting, the soothing.</p>`;
  $('#scr').innerHTML = h;
};

/* ---------- sheets ---------- */
const sheet = html => { $('#sheetIn').innerHTML = `<button type="button" class="xbtn" data-act="close" aria-label="Close">${I.x}</button>` + html; $('#sheet').classList.add('open'); $('#sheetIn').scrollTop = 0; };
const closeSheet = () => { $('#sheet').classList.remove('open'); $('#sheetIn').innerHTML = ''; render(); };

const capture = (said) => {
  sheet(`<h2>Write it down</h2><p class="mut small">${said ? esc(said) : 'Get it out of your head. You can sort it later, or never.'}</p>
    <form id="capF"><input class="field" id="capT" autocomplete="off" enterkeyhint="done" placeholder="What’s on your mind?" maxlength="300">
    <label>What kind of task? <span class="mut" style="font-weight:400">(optional)</span></label>
    <div class="chips" id="capE"><button type="button" class="chip" data-e="low" aria-pressed="false">Quick one</button><button type="button" class="chip" data-e="high" aria-pressed="false">Needs quiet time</button></div>
    <div class="foot"><button type="submit" class="btn">Save</button>${S.today.ids.length < limit() ? '<button type="button" class="btn ghost" id="capToday">Save for today</button>' : ''}</div></form>`);
  let e = null;
  $('#capE').onclick = ev => { const b = ev.target.closest('[data-e]'); if (!b) return; e = e === b.dataset.e ? null : b.dataset.e; $('#capE').querySelectorAll('[data-e]').forEach(c => c.setAttribute('aria-pressed', c.dataset.e === e)); };
  const go = toToday => { const v = $('#capT').value.trim(); if (!v) { $('#capT').focus(); return; } addTasks([v], e, toToday); render(); capture(toToday ? 'Added to today. Anything else?' : 'Got it. Anything else? Or close this and carry on.'); };
  $('#capF').onsubmit = ev => { ev.preventDefault(); go(false); };
  if ($('#capToday')) $('#capToday').onclick = () => go(true);
  setTimeout(() => $('#capT') && $('#capT').focus(), 60);
};

const shrinkSheet = id => {
  const x = T(id); if (!x) return;
  sheet(`<h2>Shrink it</h2><p class="mut">“${esc(x.t)}”</p>
    <label for="stepT">What’s the tiniest first step?</label><div class="hint">Something you could do in two minutes. Starting is the hard part.</div>
    <input class="field" id="stepT" value="${esc(x.step)}" placeholder="e.g. Find the permission slip" maxlength="160" enterkeyhint="done">
    <div class="chips" style="margin-top:12px" id="ideas">${STEP_IDEAS.map(s => `<button type="button" class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
    <div class="foot"><button type="button" class="btn" id="stepSave">Save first step</button>${x.step ? '<button type="button" class="btn plain" id="stepClear">Remove</button>' : ''}</div>`);
  $('#ideas').onclick = ev => { const b = ev.target.closest('[data-s]'); if (b) { $('#stepT').value = b.dataset.s; $('#stepT').focus(); } };
  const sv = () => { x.step = $('#stepT').value.trim(); save(); closeSheet(); if (x.step) toast('Smaller now. Just that bit.'); };
  $('#stepSave').onclick = sv;
  $('#stepT').onkeydown = ev => { if (ev.key === 'Enter') sv(); };
  if ($('#stepClear')) $('#stepClear').onclick = () => { x.step = ''; save(); closeSheet(); };
};

const editSheet = id => {
  const x = T(id); if (!x) return;
  const inToday = S.today.ids.includes(id);
  sheet(`<h2>Edit this one</h2>
    <label for="edT">What is it?</label><textarea class="field" id="edT" rows="2" maxlength="300">${esc(x.t)}</textarea>
    <label>What kind of task?</label>
    <div class="chips" id="edE">${[['', 'No tag'], ['low', 'Quick one'], ['high', 'Needs quiet time']].map(([k, l]) => `<button type="button" class="chip" data-e="${k}" aria-pressed="${(x.e || '') === k}">${l}</button>`).join('')}</div>
    <label>First tiny step</label>
    <button type="button" class="item" id="edStep" style="margin:0"><span class="ttext">${x.step ? esc(x.step) : '<span class="mut">Add a tiny first step</span>'}</span></button>
    <div class="foot">
      ${inToday ? '<button type="button" class="btn ghost" id="edOff">Not today</button>' : '<button type="button" class="btn" id="edToday">Do it today</button>'}
      <button type="button" class="btn ghost" id="edDone">It’s done</button>
    </div>
    <button type="button" class="btn ghost wide" id="edCal" style="margin-top:8px">Put it in my calendar</button>
    <button type="button" class="btn ghost wide" data-act="handoff" data-id="${x.id}" style="margin-top:8px">${x.share ? 'On the ask list for ' + esc(x.who || 'someone') + '. Change' : 'Could someone else do this?'}</button>
    <div class="foot" style="margin-top:8px">
      <button type="button" class="btn lav" id="edGo">Let it go</button>
      <button type="button" class="btn plain" id="edDel">Delete</button>
    </div>`);
  $('#edT').oninput = () => { const v = $('#edT').value.trim(); if (v) { x.t = v; save(); } };
  $('#edE').onclick = ev => { const b = ev.target.closest('[data-e]'); if (!b) return; x.e = b.dataset.e || null; save(); $('#edE').querySelectorAll('[data-e]').forEach(c => c.setAttribute('aria-pressed', c === b)); };
  $('#edStep').onclick = () => shrinkSheet(id);
  if ($('#edToday')) $('#edToday').onclick = () => { if (addToday(id)) { closeSheet(); toast('Added to today.'); } };
  if ($('#edOff')) $('#edOff').onclick = () => { closeSheet(); notToday(id); };
  $('#edDone').onclick = () => { closeSheet(); finish(id); };
  $('#edCal').onclick = () => calSheet({ title: x.t, desc: x.step ? 'Start with: ' + x.step : '', ask: 'datetime', date: todayK(), time: '10:00', dur: 30 });
  $('#edGo').onclick = () => { closeSheet(); letGo(id); };
  $('#edDel').onclick = () => { const snap = snapshot(); S.tasks = S.tasks.filter(t => t.id !== id); S.today.ids = S.today.ids.filter(i => i !== id); save(); closeSheet(); toast('Deleted.', () => restore(snap)); };
};

const pickSheet = () => {
  const draw = () => {
    const pool = ranked(open());
    const n = S.today.ids.length, top = pool.filter(x => !S.today.ids.includes(x.id) && !resting(x)).slice(0, limit()).map(x => x.id);
    const row = x => { const on = S.today.ids.includes(x.id); return `<button type="button" class="pick" data-pick="${x.id}" aria-pressed="${on}"><span class="tick ${on ? 'on' : ''}" aria-hidden="true">${I.check}</span><span class="ttext">${esc(x.t)}${x.step ? `<br><span class="mut small">Start with: ${esc(x.step)}</span>` : ''}</span>${x.e ? `<span class="dot ${x.e}" style="width:8px;height:8px;border-radius:50%;background:${x.e === 'low' ? 'var(--pri)' : 'var(--sun)'}"></span>` : ''}</button>`; };
    const chosen = pool.filter(x => S.today.ids.includes(x.id)), sug = pool.filter(x => top.includes(x.id)), others = pool.filter(x => !S.today.ids.includes(x.id) && !top.includes(x.id));
    sheet(`<h2>Pick for today</h2><p class="mut small">${n}/${limit()} chosen. Fewer is fine too.</p>
      ${chosen.length ? '<h3>Today</h3>' + chosen.map(row).join('') : ''}
      ${sug.length && n < limit() ? '<h3>Suggested for you</h3>' + sug.map(row).join('') : ''}
      ${others.length && n < limit() ? '<h3>Everything else</h3>' + others.map(row).join('') : ''}
      ${!pool.length ? '<p class="mut">Your list is empty. Tap + to write something down first.</p>' : ''}
      <div class="foot"><button type="button" class="btn" data-act="close">Done</button></div>`);
    $('#sheetIn').onclick = ev => {
      const b = ev.target.closest('[data-pick]'); if (!b) return;
      const id = b.dataset.pick;
      if (S.today.ids.includes(id)) { S.today.ids = S.today.ids.filter(i => i !== id); save(); }
      else addToday(id);
      const st = $('#sheetIn').scrollTop; draw(); $('#sheetIn').scrollTop = st;
    };
  };
  draw();
};

const focusSheet = () => {
  const x = suggestNext();
  if (!x) { sheet(`<div class="focus"><h2>Nothing waiting</h2><p class="mut">There’s nothing on your list right now. That’s allowed.</p><div class="foot"><button type="button" class="btn" data-act="close">Okay</button></div></div>`); return; }
  const inToday = S.today.ids.includes(x.id);
  sheet(`<div class="focus"><p class="mut small" style="margin:6px 0 0">Just this one</p>
    <div class="ttext">${esc(x.t)}</div>
    ${x.step ? `<div class="step">Start with: ${esc(x.step)}</div>` : `<p class="mut small">Feels big? <button type="button" class="btn plain" style="min-height:0;padding:0;text-decoration:underline" id="fShrink">Shrink it to one tiny step.</button></p>`}
    <div class="foot" style="flex-direction:column">
      <button type="button" class="btn wide" id="fDone">Done</button>
      ${inToday ? '' : '<button type="button" class="btn ghost wide" id="fToday">Okay, add it to today</button>'}
      <button type="button" class="btn ghost wide" id="fSkip">Something else</button>
      <button type="button" class="btn lav wide" data-act="much">It’s all too much right now</button>
    </div></div>`);
  $('#fDone').onclick = () => { closeSheet(); finish(x.id); };
  if ($('#fToday')) $('#fToday').onclick = () => { if (addToday(x.id)) { closeSheet(); toast('Added to today.'); } };
  $('#fSkip').onclick = () => { skipped.add(x.id); focusSheet(); };
  if ($('#fShrink')) $('#fShrink').onclick = () => shrinkSheet(x.id);
};

const settingsSheet = () => {
  sheet(`<h2>Settings</h2>
    <button type="button" class="btn lav wide" data-act="setup" style="margin-top:8px">Walk me through the important bits</button>
    <label>Look</label><div class="chips" id="thm">${[['', 'Match my phone'], ['light', 'Light'], ['dark', 'Dark']].map(([k, l]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${(S.theme || '') === k}">${l}</button>`).join('')}</div>
    <label for="wt">Worry time</label><div class="hint">Parked worries wait until this time each day.</div>
    <input type="time" class="field" id="wt" value="${esc(S.worryTime)}" style="max-width:180px">
    <label for="wd">Wind-down from</label><div class="hint">When the “plan tomorrow in 2 minutes” card shows up.</div>
    <input type="time" class="field" id="wd" value="${esc(S.windTime)}" style="max-width:180px">
    <label>Reminders</label><p class="mut small">The surest reminder is a daily event in your calendar. Works with Google, iPhone and Outlook calendars. Lighter also shows a gentle card when you open it, and can notify you while it’s running.</p>
    <div class="foot" style="margin-top:8px"><button type="button" class="btn ghost" id="ics">Worry time in my calendar</button><button type="button" class="btn ghost" id="icsW">Wind-down in my calendar</button><button type="button" class="btn ghost" id="ntf">${S.notify ? 'Notifications on' : 'Turn on notifications'}</button></div>
    <label>Your lists</label><div class="foot" style="margin-top:0"><button type="button" class="btn ghost" data-act="kindedit">Kind words</button><button type="button" class="btn ghost" data-act="signs">Early signs</button><button type="button" class="btn ghost" data-act="helpers">People who help</button></div>
    <label>Your data</label><p class="mut small">Everything is stored only in this browser on this device. Nobody else can see it. Save a backup now and then, in case the phone is reset.</p>
    <div class="foot" style="margin-top:8px"><button type="button" class="btn ghost" id="exp">Save a backup</button><button type="button" class="btn ghost" id="imp">Restore a backup</button></div>
    <input type="file" id="impF" accept="application/json,.json" hidden>
    <label>Install</label><p class="mut small">On iPhone: tap Share, then “Add to Home Screen”. On Android: tap the menu, then “Install app”. It works offline after that.</p>
    <label>Start fresh</label><p class="mut small">Clears your whole list from this device.</p>
    <button type="button" class="btn plain" id="wipe" style="padding:0">Clear everything</button>`);
  $('#thm').onclick = ev => { const b = ev.target.closest('[data-t]'); if (!b) return; S.theme = b.dataset.t || null; save(); if (S.theme) document.documentElement.dataset.theme = S.theme; else delete document.documentElement.dataset.theme; settingsSheet(); };
  $('#wt').onchange = () => { if ($('#wt').value) { S.worryTime = $('#wt').value; S.worries.forEach(w => { if (w.st === 'parked') w.due = nextAt(S.worryTime, w.c); }); save(); } };
  $('#wd').onchange = () => { if ($('#wd').value) { S.windTime = $('#wd').value; save(); } };
  $('#ics').onclick = icsDownload;
  $('#icsW').onclick = () => calSheet({ title: 'Wind down for tomorrow', desc: 'Two minutes in Lighter to put today down and make tomorrow lighter.', daily: true, time: S.windTime, dur: 10 });
  $('#ntf').onclick = askNotify;
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' })); a.download = 'lighter-backup-' + todayK() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $('#imp').onclick = () => $('#impF').click();
  $('#impF').onchange = async ev => { try { const o = JSON.parse(await ev.target.files[0].text()); if (o.v !== 1 || !Array.isArray(o.tasks)) throw 0; S = Object.assign(fresh(), o); save(); closeSheet(); toast('Backup restored.'); } catch (e) { toast('That file didn’t look like a Lighter backup.'); } };
  $('#wipe').onclick = () => { $('#wipe').outerHTML = `<div class="foot" style="margin-top:6px"><button type="button" class="btn lav" id="wipeY">Yes, clear it all</button><button type="button" class="btn plain" data-act="close">Keep it</button></div>`; $('#wipeY').onclick = () => { const th = S.theme; S = fresh(); S.onboarded = true; S.theme = th; save(); closeSheet(); toast('All clear.'); }; };
};

/* ---------- the calm minute ---------- */
let calmTimer = [];
const clearCalm = () => { calmTimer.forEach(clearTimeout); calmTimer = []; };
const later = (fn, ms) => calmTimer.push(setTimeout(fn, ms));
const closeCalm = () => { clearCalm(); stopSound(); $('#calm').classList.remove('open'); $('#calm').innerHTML = ''; };
const calmX = `<button type="button" class="xbtn" data-act="calmclose" aria-label="Close">${I.x}</button>`;
const calm = () => {
  if ($('#sheet').classList.contains('open')) { $('#sheet').classList.remove('open'); $('#sheetIn').innerHTML = ''; }
  clearCalm();
  const el = $('#calm'); el.classList.add('open');
  el.innerHTML = `${calmX}<p class="tiny">Nothing to do for one minute. Just follow the circle.</p>
    <div class="orbWrap"><div class="orb" id="orb"></div></div><div class="say" id="say">Get comfortable</div>
    <div class="prog" id="prog">${'<i></i>'.repeat(6)}</div>`;
  const orb = $('#orb'), say = $('#say'), dots = [...$('#prog').children];
  const breath = i => {
    if (i >= 6) return calmDone();
    dots[i].classList.add('on');
    orb.className = 'orb in'; say.textContent = 'Breathe in';
    later(() => { orb.className = 'orb out'; say.textContent = 'and slowly out'; }, 4000);
    later(() => breath(i + 1), 10000);
  };
  later(() => breath(0), 1800);
};
const calmDone = () => {
  $('#calm').innerHTML = `${calmX}<h2>That was a minute just for you.</h2><p class="tiny">If your mind is still busy, try noticing what’s around you. It helps bring you back to right here.</p>
    <div class="stack"><button type="button" class="btn lav wide" data-act="ground">Try 5 things I can see</button><button type="button" class="btn ghost wide" data-act="calm">Breathe again</button><button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`;
};
const GROUND = [[5, 'things you can see', 'Look around slowly. Name them in your head.'], [4, 'things you can feel', 'Your feet on the floor, your clothes, the air.'], [3, 'things you can hear', 'Near or far. Even quiet sounds count.'], [2, 'things you can smell', 'Or two smells you like, if nothing’s around.'], [1, 'slow breath', 'In through your nose, and a long breath out.']];
const ground = i => {
  if (i >= GROUND.length) {
    $('#calm').innerHTML = `${calmX}<h2>You’re here. That’s enough for now.</h2><p class="tiny">When you’re ready, you only need to do one small thing. Or rest. Both are fine.</p>
      <div class="stack"><button type="button" class="btn wide" data-act="calmnext">Show me one small thing</button><button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`;
    return;
  }
  const [n, what, how] = GROUND[i];
  $('#calm').innerHTML = `${calmX}<div class="gnum">${n}</div><h2>${what}</h2><p class="tiny">${how}</p>
    <div class="stack"><button type="button" class="btn lav wide" id="gNext">${i < GROUND.length - 1 ? 'Next' : 'Finish'}</button></div>`;
  $('#gNext').onclick = () => ground(i + 1);
};

/* ---------- check-in, capacity, breathing room ---------- */
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'cupsave') { const v = +$('#cupR').value; S.cup[todayK()] = v; S.lastCup = v; save(); render(); toast(v >= 7 ? 'Thanks for checking in. Let’s keep today gentle.' : 'Thanks for checking in.'); }
  if (b.dataset.act === 'cupskip') { S.cup[todayK()] = null; save(); render(); }
});
const checkinSheet = () => { if (cupNow() !== null) S.lastCup = cupNow(); delete S.cup[todayK()]; save(); render(); window.scrollTo(0, 0); };
const lightenToday = () => {
  const snap = snapshot(), keep = ranked(openToday())[0];
  openToday().forEach(x => { if (x !== keep) { x.snz = tomorrowK(); S.today.ids = S.today.ids.filter(i => i !== x.id); } });
  save(); render(); toast('Just one thing today. The rest are safe on your list.', () => restore(snap));
};
const moveOne = () => { const x = openToday().slice().sort((a, b) => loadOf(b) - loadOf(a) || b.c - a.c)[0]; if (x) notToday(x.id); };

/* ---------- kind words and early signs ---------- */
const KIND_DEFAULT = ['Rest is part of looking after your family, not time taken from them.', 'You are allowed to need things too.', 'The kids need you okay, not perfect.', 'Good enough really is good enough.', 'Asking for help isn’t failing. It’s how families are meant to work.', 'You carry so much that nobody sees. It counts.', 'You don’t have to do it all. You never had to.', 'Rest isn’t something you have to earn.', 'You’re doing better than your list makes it look.', 'One small thing is still moving forward.', 'It’s okay to do less today.', 'This feeling is loud, but it will pass.'];
const kindList = () => { const k = S.kind ?? KIND_DEFAULT; return k.length ? k : KIND_DEFAULT; };
let lastKind = -1;
const kindWord = () => { const k = kindList(); let i = Math.floor(Math.random() * k.length); if (k.length > 1 && i === lastKind) i = (i + 1) % k.length; lastKind = i; return k[i]; };
const SIGN_IDEAS = ['Snapping at the kids', 'Lying awake running through tomorrow', 'Doing it all myself because it’s quicker', 'Skipping meals or eating their leftovers', 'Feeling teary', 'Resenting everyone a bit', 'Hiding in the bathroom for a break', 'Forgetting things', 'Tight jaw or shoulders', 'Saying yes to everything', 'No time alone in days', 'Scrolling late at night'];
const listEditor = which => {
  closeCalm();
  if (which === 'kind' && !S.kind) S.kind = kindList().slice();
  const arr = which === 'kind' ? S.kind : which === 'helpers' ? S.helpers : S.signs;
  const ideas = which === 'signs' ? SIGN_IDEAS.filter(x => !arr.includes(x)) : [];
  sheet(`<h2>${which === 'kind' ? 'Kind words' : which === 'helpers' ? 'People who can help' : 'My early signs'}</h2>
    <p class="mut small">${which === 'helpers' ? 'The people you can hand things to. Use their names if you like.' : which === 'kind' ? 'Gentle things to read when it’s hard. Write your own, or ask someone who cares about you to add some.' : 'The small signs that overwhelm is building, for you. Lighter shows them in your daily check-in, so you can catch it early.'}</p>
    ${arr.map((x, i) => `<div class="item" style="cursor:default"><span class="ttext">${esc(x)}</span><button type="button" class="xbtn" style="float:none;position:static;margin:0;width:30px;height:30px" data-del="${i}" aria-label="Remove">${I.x}</button></div>`).join('') || '<p class="mut small">Nothing here yet.</p>'}
    <form id="leF" class="row" style="margin-top:12px"><input class="field" id="leT" maxlength="200" placeholder="${which === 'helpers' ? 'e.g. Grandma, or your partner’s name' : which === 'kind' ? 'e.g. They’re lucky to have you.' : 'e.g. Shouting at bedtime'}"><button type="submit" class="btn">Add</button></form>
    ${ideas.length ? `<p class="mut small" style="margin:16px 0 8px">Some people notice:</p><div class="chips" id="leI">${ideas.map(x => `<button type="button" class="chip" data-idea="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div>` : ''}
    <div class="foot"><button type="button" class="btn" data-act="close">Done</button></div>`);
  const add = v => { v = v.trim(); if (!v) return; arr.push(v.slice(0, 200)); save(); listEditor(which); };
  $('#leF').onsubmit = ev => { ev.preventDefault(); add($('#leT').value); };
  $('#sheetIn').querySelectorAll('[data-del]').forEach(b => b.onclick = () => { arr.splice(+b.dataset.del, 1); save(); listEditor(which); });
  if ($('#leI')) $('#leI').onclick = ev => { const b = ev.target.closest('[data-idea]'); if (b) add(b.dataset.idea); };
};

/* ---------- the "too much" hub ---------- */
const hubb = (act, t, sub) => `<button type="button" class="hubb" data-act="${act}"><b>${t}</b><span>${sub}</span></button>`;
const muchSheet = () => {
  closeCalm();
  const parked = S.worries.filter(w => w.st === 'parked').length;
  sheet(`<h2>It’s okay. Let’s make this smaller.</h2><p class="mut">Pick whatever feels easiest. None of these is a task.</p>
    <div class="hub">
      ${hubb('onestep', 'Show me one tiny step', 'Everything else gets hidden.')}
      ${hubb('rest', 'Rest is allowed', 'Permission to stop for a while.')}
      ${hubb('guilt', 'Guilty about resting?', 'Kinder ways to see it.')}
      ${hubb('meplan', 'Plan some me time', 'It counts as a real task.')}
      ${hubb('ask', 'Share the load', 'Ask for help, kindly.')}
      ${hubb('calm', 'Breathe for a minute', 'Follow a slow circle.')}
      ${hubb('scan', 'Body scan', 'Three minutes, eyes closed if you like.')}
      ${hubb('sound', 'Soothing sound', 'Soft rain or ocean waves.')}
      ${hubb('walk', 'A 3-minute walk', 'Around the room is fine.')}
      ${hubb('park', 'Park a worry', parked ? `${parked} parked until ${fmtTime(S.worryTime)}.` : `Write it down, come back to it at ${fmtTime(S.worryTime)}.`)}
      ${hubb('kind', 'Kind words', 'Something gentle to read.')}
      ${hubb('signs', 'My early signs', S.signs.length ? S.signs.length + ' noted, so you can spot overwhelm sooner.' : 'Note them, so you can spot overwhelm sooner.')}
    </div>`);
};
const calmOpen = html => { if ($('#sheet').classList.contains('open')) { $('#sheet').classList.remove('open'); $('#sheetIn').innerHTML = ''; } clearCalm(); stopSound(); const el = $('#calm'); el.classList.add('open'); el.innerHTML = calmX + html; el.scrollTop = 0; };
const restScreen = () => calmOpen(`<h2>Rest is allowed.</h2><p class="tiny">Nothing on your list will disappear while you rest. It will all still be here, and you’ll be a little steadier.</p>
  <blockquote class="quote">${esc(kindWord())}</blockquote>
  <div class="stack"><button type="button" class="btn lav wide" data-act="sound">Rest with a soft sound</button><button type="button" class="btn ghost wide" data-act="guilt">Feeling guilty about it?</button><button type="button" class="btn plain wide" data-act="calmclose">Back when I’m ready</button></div>`);
const oneStep = () => {
  skipped = new Set();
  const x = suggestNext();
  if (!x) return restScreen();
  const show = () => calmOpen(`<p class="tiny">Just this. Nothing else.</p><h2 style="font-size:32px;margin:14px 0 8px">${esc(x.step || x.t)}</h2>${x.step ? `<p class="tiny">for “${esc(x.t)}”</p>` : '<p class="tiny">Only the first minute of it. You can stop after that.</p>'}
    <div class="stack"><button type="button" class="btn wide" id="osDone">Done</button><button type="button" class="btn ghost wide" id="osNo">Something smaller</button><button type="button" class="btn plain wide" data-act="rest">Rest instead</button></div>`);
  show();
  $('#osDone').onclick = () => { closeCalm(); finish(x.id); };
  $('#osNo').onclick = () => { closeCalm(); render(); shrinkSheet(x.id); };
};
const SCAN = ['Get comfortable. Let your eyes close, or rest them on one spot.', 'Notice your feet. Warm, cold, heavy. Just notice.', 'Your legs. Let them be heavy.', 'Your belly. Let it rise and fall on its own.', 'Your hands. If they’re clenched, let them open.', 'Your shoulders. Let them drop, just a little.', 'Your jaw. Let your teeth part. Soften your tongue.', 'Your forehead and eyes. Let them go soft.', 'Your whole body at once, just breathing.'];
const bodyScan = () => {
  const step = i => {
    if (i >= SCAN.length) return calmOpen(`<h2>Welcome back.</h2><p class="tiny">Notice how you feel now, without needing it to be different.</p><div class="stack"><button type="button" class="btn lav wide" data-act="calm">Breathe for a minute</button><button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`);
    calmOpen(`<p class="tiny">Body scan · about 3 minutes</p><div class="orbWrap small"><div class="orb pulse"></div></div><div class="say" style="font-size:24px;max-width:22ch">${SCAN[i]}</div>
      <div class="prog">${SCAN.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="stack"><button type="button" class="btn plain" id="scNext">Next</button></div>`);
    $('#scNext').onclick = () => step(i + 1);
    later(() => step(i + 1), 20000);
  };
  step(0);
};
/* soothing sound, made on the device (no files, works offline) */
let AC = null, snd = null;
const stopSound = () => { if (!snd) return; const s = snd; snd = null; try { s.gain.gain.cancelScheduledValues(AC.currentTime); s.gain.gain.setTargetAtTime(0, AC.currentTime, .25); setTimeout(() => { try { s.src.stop(); s.lfo && s.lfo.stop(); } catch (e) {} }, 1200); } catch (e) {} clearTimeout(stopSound.t); };
const startSound = kind => {
  stopSound();
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); } catch (e) { toast('Sound isn’t available here.'); return; }
  const sr = AC.sampleRate, len = sr * 6, buf = AC.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c); let l = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'waves') { l = (l + .02 * w) / 1.02; d[i] = l * 3.2; }
      else { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965164; b2 = .57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
    }
    const f = sr * .5; for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[len - f + i] * (1 - k); } // smooth loop seam
  }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; src.loopStart = .5; src.loopEnd = 6;
  const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = kind === 'waves' ? 700 : 3200;
  const gain = AC.createGain(); gain.gain.value = 0;
  src.connect(fl).connect(gain).connect(AC.destination);
  let lfo = null;
  if (kind === 'waves') { lfo = AC.createOscillator(); lfo.frequency.value = .09; const lg = AC.createGain(); lg.gain.value = .22; lfo.connect(lg).connect(gain.gain); lfo.start(); }
  gain.gain.setTargetAtTime(kind === 'waves' ? .32 : .45, AC.currentTime, 1.2);
  src.start(); snd = { src, gain, lfo };
  stopSound.t = setTimeout(() => { stopSound(); const s = $('#sndState'); if (s) s.textContent = 'Faded out after 20 minutes.'; }, 20 * 60e3);
};
const soundScreen = () => {
  calmOpen(`<p class="tiny">Soothing sound</p><div class="orbWrap small"><div class="orb pulse slow"></div></div><h2>Let it wash over you.</h2><p class="tiny" id="sndState">Tap one to start. It fades out by itself after 20 minutes.</p>
    <div class="stack"><div class="chips" style="justify-content:center"><button type="button" class="chip" data-snd="rain" aria-pressed="false">Soft rain</button><button type="button" class="chip" data-snd="waves" aria-pressed="false">Ocean waves</button><button type="button" class="chip" data-snd="off" aria-pressed="true">Off</button></div>
    <button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`);
  $('#calm').querySelectorAll('[data-snd]').forEach(b => b.onclick = () => { const k = b.dataset.snd; if (k === 'off') stopSound(); else startSound(k); $('#calm').querySelectorAll('[data-snd]').forEach(c => c.setAttribute('aria-pressed', c === b)); $('#sndState').textContent = k === 'off' ? 'Quiet.' : 'Playing. Turn your volume to where it feels soft.'; });
};
const WALK = ['Stand up and stretch your arms up high.', 'Walk slowly. Feel your feet touch the floor.', 'Find three things that are green, or blue.', 'Roll your shoulders back, a few times.', 'If there’s a window or a door, take a breath of air there.', 'Last bit. Walk back slowly.'];
const walkScreen = () => {
  const end = Date.now() + 180e3;
  calmOpen(`<p class="tiny">A 3-minute walk</p><div class="gnum" id="wkT">3:00</div><h2 id="wkP" style="margin-top:16px">${WALK[0]}</h2><div class="stack"><button type="button" class="btn ghost wide" id="wkDone">I’m back</button></div>`);
  const fin = () => calmOpen(`<h2>Welcome back. Moving counts.</h2><p class="tiny">${esc(kindWord())}</p><div class="stack"><button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`);
  $('#wkDone').onclick = fin;
  const tick = () => { const left = Math.max(0, end - Date.now()); if (!$('#wkT')) return; if (!left) return fin(); const s = Math.ceil(left / 1000); $('#wkT').textContent = Math.floor(s / 60) + ':' + pad(s % 60); $('#wkP').textContent = WALK[Math.min(WALK.length - 1, Math.floor((180 - s) / 30))]; later(tick, 500); };
  tick();
};
const kindScreen = () => calmOpen(`<p class="tiny">Kind words</p><blockquote class="quote" id="kq">${esc(kindWord())}</blockquote>
  <div class="stack"><button type="button" class="btn lav wide" id="kNext">Another one</button><button type="button" class="btn ghost wide" data-act="kindedit">Add my own</button><button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`) || ($('#kNext').onclick = () => { $('#kq').textContent = kindWord(); });

/* ---------- worry parking ---------- */
const nextAt = (hhmm, from = Date.now()) => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(from); d.setHours(h, m, 0, 0); if (d.getTime() <= from) d.setDate(d.getDate() + 1); return d.getTime(); };
const fmtTime = hhmm => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
const dueWorries = () => S.worries.filter(w => w.st === 'parked' && w.due <= Date.now());
const parkSheet = said => {
  closeCalm();
  const parked = S.worries.filter(w => w.st === 'parked').length;
  sheet(`<h2>Park a worry</h2><p class="mut small">${said ? esc(said) : 'Write it down. It’s safe here until worry time, so your mind can let go of it for now.'}</p>
    <form id="pkF"><textarea class="field" id="pkT" rows="3" maxlength="400" placeholder="What’s looping in your head?"></textarea>
    <div class="row between" style="margin-top:12px"><label for="pkW" style="margin:0">Worry time</label><input type="time" class="field" id="pkW" value="${esc(S.worryTime)}" style="max-width:150px;padding:10px"></div>
    <p class="mut small" style="margin-top:8px">Lighter will bring it back then. Until then, it’s not your job to hold it.</p>
    <div class="foot"><button type="submit" class="btn">Park it</button></div></form>
    ${parked ? `<button type="button" class="linkbtn" data-act="worries">${parked} parked. Look at them now instead</button>` : ''}`);
  $('#pkW').onchange = () => { if ($('#pkW').value) { S.worryTime = $('#pkW').value; S.worries.forEach(w => { if (w.st === 'parked') w.due = nextAt(S.worryTime, w.c); }); save(); } };
  $('#pkF').onsubmit = ev => { ev.preventDefault(); const v = $('#pkT').value.trim(); if (!v) { $('#pkT').focus(); return; } const now = Date.now(); S.worries.push({ id: uid(), t: v, c: now, due: nextAt(S.worryTime, now), st: 'parked' }); save(); render(); parkSheet(`Parked until ${fmtTime(S.worryTime)}. You can put it down now. Another one?`); };
  setTimeout(() => $('#pkT') && $('#pkT').focus(), 60);
};
const worrySheet = () => {
  let list = dueWorries(); const early = !list.length;
  if (early) list = S.worries.filter(w => w.st === 'parked');
  if (!list.length) { sheet(`<h2>No parked worries</h2><p class="mut">Nothing is waiting. That’s good to know.</p><div class="foot"><button type="button" class="btn" data-act="close">Okay</button></div>`); return; }
  sheet(`<h2>${early ? 'Your parked worries' : 'Worry time'}</h2><p class="mut small">For each one: does it need doing, does it still matter, or can it go?</p>
    ${list.map(w => `<div class="card"><p style="margin-bottom:4px">${esc(w.t)}</p><p class="mut small" style="margin:0">Parked ${esc(dayLabel(dkey(new Date(w.c))).toLowerCase())}</p>
      <div class="acts"><button type="button" data-w="task" data-id="${w.id}">Make it a task</button><button type="button" data-w="again" data-id="${w.id}">Park till tomorrow</button><button type="button" data-w="go" data-id="${w.id}">Let it go</button></div></div>`).join('')}
    <div class="foot"><button type="button" class="btn ghost" data-act="close">Done for now</button></div>`);
  $('#sheetIn').querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    const w = S.worries.find(x => x.id === b.dataset.id); if (!w) return;
    if (b.dataset.w === 'task') { addTasks([w.t]); w.st = 'task'; toast('Added to your list.'); }
    if (b.dataset.w === 'again') { w.due = nextAt(S.worryTime, Date.now() + 3600e3); w.nt = false; toast('Parked again.'); }
    if (b.dataset.w === 'go') { w.st = 'gone'; toast('Let go.'); }
    save();
    if (!S.worries.some(x => x.st === 'parked' && (early || x.due <= Date.now()))) { sheet(`<h2>That’s all of them.</h2><p class="mut">Looking at worries takes courage. Well done.</p><blockquote class="quote" style="text-align:left">${esc(kindWord())}</blockquote><div class="foot"><button type="button" class="btn" data-act="close">Back to my day</button></div>`); }
    else worrySheet();
  });
};
/* ---------- add to calendar (no accounts: an .ics file or a Google Calendar link) ---------- */
const appURL = () => location.protocol.startsWith('http') ? location.href.split('#')[0] : '';
const calStamp = (date, hhmm) => date.replace(/-/g, '') + 'T' + hhmm.replace(':', '') + '00';
const calEnd = (date, hhmm, dur) => { const d = new Date(date + 'T' + hhmm); d.setMinutes(d.getMinutes() + dur); return dkey(d).replace(/-/g, '') + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; };
const icsEsc = t => String(t).replace(/[\\,;]/g, c => '\\' + c).replace(/\n/g, '\\n');
const calSheet = o => {
  // o: {title, desc, daily, date, time, dur, ask:'time'|'datetime'}
  closeCalm();
  const date = o.date || todayK(), time = o.time || '20:00';
  sheet(`<h2>Add to my calendar</h2><p class="mut">“${esc(o.title)}”${o.daily ? ' · every day' : ''}</p>
    ${o.ask === 'datetime' ? `<label for="calD">Day</label><input type="date" class="field" id="calD" value="${date}" style="max-width:200px">` : ''}
    ${o.ask ? `<label for="calT">Time</label><input type="time" class="field" id="calT" value="${time}" style="max-width:200px">` : ''}
    <p class="mut small" style="margin-top:14px">It goes into your calendar with a reminder at that time. Pick the calendar you use:</p>
    <div class="foot" style="flex-direction:column;margin-top:8px"><button type="button" class="btn wide" id="calG">Google Calendar</button><button type="button" class="btn ghost wide" id="calI">iPhone, Outlook or other calendar</button></div>`);
  const vals = () => [($('#calD') && $('#calD').value) || date, ($('#calT') && $('#calT').value) || time];
  const desc = [o.desc, appURL() ? 'Open Lighter: ' + appURL() : ''].filter(Boolean).join('\n\n');
  $('#calG').onclick = () => {
    const [d, t] = vals();
    const q = new URLSearchParams({ action: 'TEMPLATE', text: o.title, dates: calStamp(d, t) + '/' + calEnd(d, t, o.dur || 15), details: desc });
    if (o.daily) q.set('recur', 'RRULE:FREQ=DAILY');
    const a = document.createElement('a'); a.href = 'https://calendar.google.com/calendar/render?' + q; a.target = '_blank'; a.rel = 'noopener'; a.click();
    if (o.after) { o.after(); toast('Added. Save it in Google Calendar.'); } else closeSheet();
  };
  $('#calI').onclick = () => {
    const [d, t] = vals();
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lighter//EN', 'BEGIN:VEVENT', 'UID:lighter-' + uid() + '@lighter', 'DTSTAMP:' + todayK().replace(/-/g, '') + 'T000000Z',
      'DTSTART:' + calStamp(d, t), 'DTEND:' + calEnd(d, t, o.dur || 15), o.daily ? 'RRULE:FREQ=DAILY' : '', 'SUMMARY:' + icsEsc(o.title), 'DESCRIPTION:' + icsEsc(desc.trim()), appURL() ? 'URL:' + appURL() : '',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(o.title), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) { location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'lighter-event.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
    if (o.after) o.after(); else closeSheet();
    toast('If your calendar asks, tap Add.');
  };
};
const icsDownload = () => calSheet({ title: 'Worry time', desc: 'Open Lighter and look at what you parked. It only takes a minute.', daily: true, time: S.worryTime, dur: 10 });
const askNotify = () => {
  if (!('Notification' in window)) { toast('This browser can’t show notifications. The calendar reminder works everywhere.'); return; }
  if (S.notify) { S.notify = false; save(); settingsSheet(); toast('Notifications off.'); return; }
  Notification.requestPermission().then(p => { S.notify = p === 'granted'; save(); settingsSheet(); toast(S.notify ? 'I’ll nudge you at worry time while Lighter is open.' : 'Notifications are blocked. The calendar reminder still works.'); }).catch(() => {});
};
let lastDue = -1;
const checkDue = () => {
  const due = dueWorries();
  if (S.notify && 'Notification' in window && Notification.permission === 'granted') {
    const fresh = due.filter(w => !w.nt);
    if (fresh.length) { fresh.forEach(w => w.nt = true); save();
      const t = 'Worry time', o = { body: 'You parked ' + (due.length === 1 ? 'a worry' : due.length + ' worries') + '. Look now? It only takes a minute.', icon: 'icons/icon-192.png', tag: 'worry' };
      (navigator.serviceWorker && navigator.serviceWorker.controller ? navigator.serviceWorker.ready.then(r => r.showNotification(t, o)) : Promise.reject()).catch(() => { try { new Notification(t, o); } catch (e) {} }); }
  }
  if (due.length !== lastDue) { lastDue = due.length; if (S.onboarded && S.tab === 'today' && !$('#sheet').classList.contains('open') && !$('#calm').classList.contains('open')) render(); }
};
setInterval(checkDue, 30e3);

/* ---------- evening wind-down ---------- */
const mins = hhmm => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const windKey = () => { const d = new Date(); if (d.getHours() < 4) d.setDate(d.getDate() - 1); return dkey(d); };
const windDue = () => { const d = new Date(), n = d.getHours() * 60 + d.getMinutes(); return (n >= mins(S.windTime) || d.getHours() < 4) && S.wound !== windKey() && (open().length > 0); };
let plan = [];
const windDown = step => {
  const planDate = new Date().getHours() < 4 ? todayK() : tomorrowK();
  const prog = `<div class="prog" style="margin:0 0 18px">${[0, 1, 2, 3].map(j => `<i class="${j <= step ? 'on' : ''}"></i>`).join('')}</div>`;
  if (step === 0) {
    const k = windKey(), fin = S.tasks.filter(x => x.st !== 'open' && x.d && dkey(new Date(x.d)) === k);
    plan = (S.tomorrow.date === planDate ? S.tomorrow.ids : S.today.ids).filter(id => T(id) && T(id).st === 'open');
    calmOpen(`${prog}<p class="tiny">Wind down · 2 minutes</p><h2>Here’s what you did today</h2><p class="tiny">Plus all the invisible stuff nobody ticks off.</p>
      ${fin.length ? `<div class="scroll"><ul class="dl" style="text-align:left">${fin.map(x => `<li><span class="ok ${x.st === 'gone' ? 'go' : ''}">${x.st === 'gone' ? I.leaf : I.check}</span><span>${esc(x.t)}</span></li>`).join('')}</ul></div>` : '<p class="tiny">Nothing ticked off, and that’s okay. Getting everyone through the day counts too.</p>'}
      <div class="stack"><button type="button" class="btn lav wide" id="wdN">Next</button></div>`);
  } else if (step === 1) {
    calmOpen(`${prog}<h2>Anything still buzzing in your head?</h2><p class="tiny">Put it down here so it doesn’t keep you up. One thing per line.</p>
      <textarea class="field" id="wdT" rows="4" style="max-width:400px;margin-top:16px" placeholder="Anything at all"></textarea>
      <div class="stack"><button type="button" class="btn lav wide" id="wdN">Next</button></div>`);
  } else if (step === 2) {
    const L = limit(), pool = ranked(open().filter(x => !resting(x) || x.snz <= planDate));
    calmOpen(`${prog}<h2>Pick up to ${L === 2 ? 'two' : 'three'} for tomorrow</h2><p class="tiny">So tomorrow-you doesn’t have to decide. Fewer is fine.</p>
      <div class="scroll" id="wdP">${pool.map(x => { const on = plan.includes(x.id); return `<button type="button" class="pick" data-pid="${x.id}" aria-pressed="${on}"><span class="tick ${on ? 'on' : ''}" aria-hidden="true">${I.check}</span><span class="ttext">${esc(x.t)}</span></button>`; }).join('') || '<p class="tiny">Your list is empty. Tomorrow is wide open.</p>'}</div>
      <button type="button" class="linkbtn" id="wdRoom">${S.room ? 'Breathing room is on (two things)' : 'Leave breathing room (two, not three)'}</button>
      <div class="stack" style="margin-top:12px"><button type="button" class="btn lav wide" id="wdN">That’s tomorrow</button></div>`);
    $('#wdP').onclick = ev => { const b = ev.target.closest('[data-pid]'); if (!b) return; const id = b.dataset.pid; if (plan.includes(id)) plan = plan.filter(i => i !== id); else if (plan.length < limit()) plan.push(id); else { toast('That’s plenty for one day.'); return; } const st = $('#wdP').scrollTop; windDown(2); $('#wdP').scrollTop = st; };
    $('#wdRoom').onclick = () => { S.room = !S.room; plan = plan.slice(0, limit()); save(); windDown(2); };
  } else {
    S.wound = windKey();
    if (planDate === todayK()) S.today = { date: todayK(), ids: plan.slice() }; else S.tomorrow = { date: planDate, ids: plan.slice() };
    plan.forEach(id => { const x = T(id); if (x) x.snz = null; });
    save();
    calmOpen(`<h2>Tomorrow is all set. You can put today down now.</h2><blockquote class="quote">${esc(kindWord())}</blockquote><div class="stack"><button type="button" class="btn lav wide" data-act="calmclose">Goodnight</button></div>`);
    return;
  }
  $('#wdN').onclick = () => { if (step === 1) { const ls = $('#wdT').value.split('\n').filter(l => l.trim()); if (ls.length) { addTasks(ls); toast('Written down. It’ll keep till tomorrow.'); } } windDown(step + 1); };
};

/* ---------- share the load ---------- */
const handoffSheet = id => {
  const x = T(id); if (!x) return;
  sheet(`<h2>Could someone else do this?</h2><p class="mut">“${esc(x.t)}”</p>
    <p class="mut small">It doesn’t all have to be you. Pick who could take it, and it goes on a friendly ask list.</p>
    <label>Who could take it?</label>
    <div class="chips" id="hoW">${S.helpers.map(n => `<button type="button" class="chip" data-who="${esc(n)}" aria-pressed="${x.who === n}">${esc(n)}</button>`).join('')}<button type="button" class="chip" data-who="" aria-pressed="${x.share && !x.who}">Anyone</button></div>
    <button type="button" class="linkbtn" data-act="helpers" style="margin:10px 0 0">Edit names</button>
    ${x.share ? `<div class="foot"><button type="button" class="btn plain" id="hoKeep">I’ll keep this one myself</button></div>` : ''}`);
  $('#hoW').onclick = ev => { const b = ev.target.closest('[data-who]'); if (!b) return; x.share = true; x.who = b.dataset.who || null; S.today.ids = S.today.ids.filter(i => i !== id); save(); closeSheet(); toast(`On the ask list for ${x.who || 'anyone'}.`); };
  if ($('#hoKeep')) $('#hoKeep').onclick = () => { x.share = false; x.who = null; save(); closeSheet(); };
};
const askMsg = (list, who) => {
  let m = `Hi${who && !['Partner', 'The kids', 'Grandparents', 'Anyone'].includes(who) ? ' ' + who : ''}! Could you take ${list.length === 1 ? 'this' : 'these'} on this week?\n\n` + list.map(x => '• ' + x.t).join('\n') + '\n\nThank you, it really helps.';
  if (S.askCtx) { const rest = open().filter(x => !x.share).slice(0, 15); if (rest.length) m += '\n\nFor context, here’s what else I’m keeping track of at the moment:\n' + rest.map(x => '• ' + x.t).join('\n'); }
  return m;
};
let askWho = null;
const askSheet = () => {
  closeCalm();
  const sh = open().filter(x => x.share);
  if (!sh.length) { sheet(`<h2>Share the load</h2><p class="mut">Nothing is on the ask list yet. On any task, tap “Someone else?” to add it here.</p><p class="mut small">Good ones to share: school forms, booking appointments, meal planning, birthday presents, packing bags, taking out the trash.</p><div class="foot"><button type="button" class="btn" data-act="close">Okay</button></div>`); return; }
  const people = [...new Set(sh.map(x => x.who || 'Anyone'))];
  if (!people.includes(askWho)) askWho = people[0];
  const list = sh.filter(x => (x.who || 'Anyone') === askWho);
  sheet(`<h2>Share the load</h2><p class="mut small">A friendly ask, ready to send. Edit it however you like.</p>
    ${people.length > 1 ? `<div class="chips" id="askP" style="margin-bottom:12px">${people.map(p => `<button type="button" class="chip" data-p="${esc(p)}" aria-pressed="${p === askWho}">${esc(p)}</button>`).join('')}</div>` : ''}
    <textarea class="field" id="askT" rows="9">${esc(askMsg(list, askWho === 'Anyone' ? '' : askWho))}</textarea>
    <label class="row" style="font-weight:400;gap:10px;margin-top:12px"><input type="checkbox" id="askC" ${S.askCtx ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--pri)"> Add what else I’m keeping track of</label>
    <p class="mut small" style="margin-top:4px">Sometimes people just don’t see how much is on your plate. A list can show it without an argument.</p>
    <div class="foot"><button type="button" class="btn" id="askCopy">Copy message</button>${navigator.share ? '<button type="button" class="btn ghost" id="askShare">Send…</button>' : ''}</div>
    <div class="foot" style="margin-top:8px"><button type="button" class="btn lav" id="askDone">They’ve got these</button></div>
    <p class="mut small" style="margin-top:10px">Tap “They’ve got these” once they’ve said yes. They’ll move to your Done list as handed off.</p>`);
  if ($('#askP')) $('#askP').onclick = ev => { const b = ev.target.closest('[data-p]'); if (b) { askWho = b.dataset.p; askSheet(); } };
  $('#askC').onchange = () => { S.askCtx = $('#askC').checked; save(); askSheet(); };
  $('#askCopy').onclick = () => { const t = $('#askT').value; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied. Paste it into a text or WhatsApp.')).catch(() => { $('#askT').select(); toast('Selected. Copy it from here.'); }); };
  if ($('#askShare')) $('#askShare').onclick = () => navigator.share({ text: $('#askT').value }).catch(() => {});
  $('#askDone').onclick = () => { const snap = snapshot(); list.forEach(x => { x.st = 'handed'; x.d = Date.now(); }); save(); closeSheet(); toast('Handed off. That’s teamwork, not dropping the ball.', () => restore(snap)); };
};

/* ---------- guilt-free me time ---------- */
const ME_IDEAS = ['A coffee or tea, sitting down', 'A bath with the door locked', 'A walk on my own', 'Read a chapter', 'Call a friend', 'A nap', 'Music in the car for 10 minutes', 'Something just for fun'];
const meToday = () => S.tasks.find(x => x.me && dkey(new Date(x.c)) === todayK());
const meSheet = () => {
  closeCalm();
  sheet(`<h2>Me time today</h2><p class="mut">This goes on your list as a real task, because it is one. Looking after you is part of looking after them.</p>
    <div class="chips" id="meI" style="margin-top:14px">${ME_IDEAS.map(x => `<button type="button" class="chip" data-me="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    <form id="meF" class="row" style="margin-top:14px"><input class="field" id="meT" maxlength="120" placeholder="Or something else"><button type="submit" class="btn">Add</button></form>
    <p class="mut small" style="margin-top:12px">Even 10 minutes counts. It doesn’t use up one of your three.</p>`);
  const set = t => { t = t.trim(); if (!t) return; const old = meToday(); if (old && old.st === 'open') S.tasks = S.tasks.filter(x => x !== old); S.tasks.push({ id: uid(), t: t.slice(0, 120), e: null, step: '', st: 'open', c: Date.now(), d: null, snz: null, me: true }); save(); closeSheet(); S.tab = 'today'; render(); toast('On the list. It counts.'); };
  $('#meI').onclick = ev => { const b = ev.target.closest('[data-me]'); if (b) set(b.dataset.me); };
  $('#meF').onsubmit = ev => { ev.preventDefault(); set($('#meT').value); };
};
const meCard = () => {
  const m = meToday();
  if (!m) return `<div class="card mecard"><div class="row between"><b>Me time today</b>${I.heart}</div><p class="mut small" style="margin:6px 0 12px">Not a reward for finishing everything. Part of looking after everyone.</p><button type="button" class="btn ghost" data-act="meplan">Plan some me time</button></div>`;
  if (m.st === 'done') return `<div class="card mecard"><div class="row between"><b>Me time: done</b>${I.heart}</div><p class="mut small" style="margin:6px 0 0">${esc(m.t)}. That was for all of you.</p></div>`;
  return `<div class="card mecard task"><button type="button" class="tick" data-act="finish" data-id="${m.id}" aria-label="Mark done: ${esc(m.t)}">${I.check}</button><div class="tbody"><div class="small mut" style="font-weight:600">Me time today</div><div class="ttext">${esc(m.t)}</div>
    <div class="acts"><button type="button" data-act="guilt">Feeling guilty?</button><button type="button" data-act="mecal">Add to calendar</button><button type="button" data-act="meplan">Change</button><button type="button" data-act="meclear">Not today</button></div></div></div>`;
};
const GUILT = [
  ['Guilt isn’t a sign you’re doing something wrong.', 'It’s a sign you care a lot. You can care and still rest.'],
  ['Your kids learn how to look after themselves by watching you.', 'Resting where they can see it teaches them it’s allowed.'],
  ['You can’t pour from an empty cup.', 'Filling it is part of the job, not time off from it.'],
  ['The washing will still be there in 20 minutes.', 'So will you, a bit calmer.'],
  ['Nobody else is keeping score.', 'If they were, they’d say you’ve earned this many times over.'],
  ['A rested parent is easier to be around.', 'Rest isn’t taken from them. It comes back to them.'],
  ['You’d tell a friend to take the break.', 'You get the same kindness.'],
];
let gi = -1;
const guiltScreen = () => {
  gi = (gi + 1) % GUILT.length;
  const [a, b] = GUILT[gi];
  calmOpen(`<p class="tiny">Feeling guilty about resting?</p><h2 style="margin-top:14px">${a}</h2><p class="tiny" style="margin-top:6px">${b}</p>
    <div class="stack"><button type="button" class="btn lav wide" data-act="guilt">Another thought</button>${meToday() ? '' : '<button type="button" class="btn ghost wide" data-act="meplan">Plan some me time</button>'}<button type="button" class="btn plain wide" data-act="calmclose">Back to my day</button></div>`);
};

/* ---------- first-time setup: the settings that matter, one at a time ---------- */
const setupSheet = (i = 0) => {
  closeCalm();
  const N = 4, prog = `<div class="prog setupProg">${[0, 1, 2, 3].map(j => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div>`;
  const nav = `<div class="foot"><button type="button" class="btn" id="suN">${i < N - 1 ? 'Next' : 'Finish'}</button><button type="button" class="btn plain" id="suS">${i === 0 ? 'Skip setup' : 'Skip the rest'}</button></div>`;
  const calBtn = (id, label) => `<button type="button" class="btn ghost wide" id="${id}" style="margin-top:12px">${label}</button>`;
  let body = '';
  if (i === 0) body = `<h2>Who could help?</h2><p class="mut">Lighter lets you hand things off with a friendly ask. Who could you ask? Use real names if you like.</p>
    ${S.helpers.map((n, k) => `<div class="item" style="cursor:default"><span class="ttext">${esc(n)}</span><button type="button" class="xbtn" style="float:none;position:static;margin:0;width:30px;height:30px" data-hdel="${k}" aria-label="Remove ${esc(n)}">${I.x}</button></div>`).join('')}
    <form id="suF" class="row" style="margin-top:8px"><input class="field" id="suT" maxlength="40" placeholder="Add a name"><button type="submit" class="btn ghost">Add</button></form>`;
  if (i === 1) body = `<h2>When is your worry time?</h2><p class="mut">When a worry keeps looping, you can park it in Lighter. It comes back at this time each day, so you don’t have to hold it until then.</p>
    <input type="time" class="field" id="suTime" value="${esc(S.worryTime)}" style="max-width:200px">
    ${calBtn('suCal', 'Add worry time to my calendar')}<p class="mut small" style="margin-top:8px">Recommended. Your calendar is the most reliable reminder.</p>`;
  if (i === 2) body = `<h2>When do you start winding down?</h2><p class="mut">From this time, Lighter offers a 2-minute evening routine: see what you did, empty your head, and pick tomorrow’s things.</p>
    <input type="time" class="field" id="suTime" value="${esc(S.windTime)}" style="max-width:200px">
    ${calBtn('suCal', 'Add wind-down to my calendar')}`;
  if (i === 3) body = `<h2>How do you know it’s getting too much?</h2><p class="mut">Tap any that sound like you. Lighter will show them in your daily check-in, so you can catch it early.</p>
    <div class="chips" id="suSig">${[...new Set(S.signs.concat(SIGN_IDEAS))].map(x => `<button type="button" class="chip" data-s="${esc(x)}" aria-pressed="${S.signs.includes(x)}">${esc(x)}</button>`).join('')}</div>`;
  sheet(`${prog}<p class="mut small" style="margin:0 0 6px">Make Lighter yours · about 1 minute</p>${body}${nav}`);
  const keepTime = () => { const t = $('#suTime'); if (t && t.value) { if (i === 1) { S.worryTime = t.value; S.worries.forEach(w => { if (w.st === 'parked') w.due = nextAt(S.worryTime, w.c); }); } else S.windTime = t.value; save(); } };
  if (i === 0) {
    $('#suF').onsubmit = ev => { ev.preventDefault(); const v = $('#suT').value.trim(); if (v && !S.helpers.includes(v)) { S.helpers.push(v); save(); } setupSheet(0); setTimeout(() => $('#suT') && $('#suT').focus(), 50); };
    $('#sheetIn').querySelectorAll('[data-hdel]').forEach(b => b.onclick = () => { S.helpers.splice(+b.dataset.hdel, 1); save(); setupSheet(0); });
  }
  if ($('#suTime')) $('#suTime').onchange = keepTime;
  if ($('#suCal')) $('#suCal').onclick = () => { keepTime(); calSheet(i === 1 ? { title: 'Worry time', desc: 'Open Lighter and look at what you parked. It only takes a minute.', daily: true, time: S.worryTime, dur: 10, after: () => setupSheet(i) } : { title: 'Wind down for tomorrow', desc: 'Two minutes in Lighter to put today down and make tomorrow lighter.', daily: true, time: S.windTime, dur: 10, after: () => setupSheet(i) }); };
  if (i === 3) $('#suSig').onclick = ev => { const b = ev.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s; S.signs = S.signs.includes(s) ? S.signs.filter(x => x !== s) : S.signs.concat(s); save(); b.setAttribute('aria-pressed', S.signs.includes(s)); };
  $('#suN').onclick = () => { keepTime(); if (i < N - 1) setupSheet(i + 1); else { S.setup = 'done'; save(); closeSheet(); toast('All set. You can change any of this in Settings.'); } };
  $('#suS').onclick = () => { keepTime(); if (S.setup !== 'done') S.setup = 'skipped'; S.setupLater = todayK(); save(); closeSheet(); };
};

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const tab = ev.target.closest('[data-tab]');
  if (tab) { S.tab = tab.dataset.tab; save(); render(); window.scrollTo(0, 0); return; }
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const id = b.dataset.id;
  switch (b.dataset.act) {
    case 'begin': S.onboarded = true; S.tab = 'all'; save(); render(); setupSheet(0); break;
    case 'setup': setupSheet(0); break;
    case 'setuplater': S.setupLater = todayK(); save(); render(); break;
    case 'finish': finish(id); break;
    case 'reopen': reopen(id); break;
    case 'nottoday': notToday(id); break;
    case 'shrink': shrinkSheet(id); break;
    case 'edit': editSheet(id); break;
    case 'pick': pickSheet(); break;
    case 'bonus': { skipped = new Set(); const x = ranked(open().filter(t => !S.today.ids.includes(t.id) && !resting(t)))[0]; if (x) { S.today.ids.push(x.id); save(); render(); toast('One bonus thing. No pressure.'); } break; }
    case 'next': skipped = new Set(); focusSheet(); break;
    case 'energy': S.energy = { date: todayK(), v: energyNow() === b.dataset.v ? null : b.dataset.v }; save(); render(); break;
    case 'dump': {
      const ta = $('#dump'), lines = ta.value.split('\n').filter(l => l.trim());
      if (!lines.length) { ta.focus(); toast('Type a few things first, one per line.'); break; }
      addTasks(lines); S.draft = ''; save(); render();
      toast(lines.length === 1 ? 'Written down. You can let it rest.' : lines.length + ' things written down. You can let them rest.');
      break;
    }
    case 'showall': S.showAll = true; save(); render(); break;
    case 'hideall': S.showAll = false; save(); render(); break;
    case 'filter': S.filter = b.dataset.v; save(); render(); break;
    case 'settings': settingsSheet(); break;
    case 'close': closeSheet(); break;
    case 'calm': calm(); break;
    case 'much': muchSheet(); break;
    case 'onestep': oneStep(); break;
    case 'rest': restScreen(); break;
    case 'scan': bodyScan(); break;
    case 'sound': soundScreen(); break;
    case 'walk': walkScreen(); break;
    case 'park': parkSheet(); break;
    case 'worries': worrySheet(); break;
    case 'worrylater': S.worryLater = Date.now() + 3600e3; save(); render(); toast('Okay. I’ll ask again in an hour.'); break;
    case 'kind': kindScreen(); break;
    case 'handoff': handoffSheet(id); break;
    case 'ask': askSheet(); break;
    case 'meplan': meSheet(); break;
    case 'mecal': { const m = meToday(); if (m) calSheet({ title: 'Me time: ' + m.t, desc: 'This is a real task. Looking after you is part of looking after them.', ask: 'time', time: '20:00', dur: 30 }); break; }
    case 'guilt': guiltScreen(); break;
    case 'meclear': { const m = meToday(); if (m) { S.tasks = S.tasks.filter(x => x !== m); save(); render(); } break; }
    case 'helpers': listEditor('helpers'); break;
    case 'kindedit': listEditor('kind'); break;
    case 'signs': listEditor('signs'); break;
    case 'checkin': checkinSheet(); break;
    case 'lighten': lightenToday(); break;
    case 'moveone': moveOne(); break;
    case 'room': S.room = !S.room; while (S.room && S.today.ids.length > 2) { const o = openToday(); if (!o.length) break; const x = o[o.length - 1]; S.today.ids = S.today.ids.filter(i => i !== x.id); } save(); render(); toast(S.room ? 'Breathing room kept. Two things today.' : 'Back to three slots.'); break;
    case 'wind': windDown(0); break;
    case 'windskip': S.wound = todayK(); save(); render(); break;
    case 'calmclose': closeCalm(); render(); break;
    case 'ground': clearCalm(); ground(0); break;
    case 'calmnext': closeCalm(); S.tab = 'today'; save(); render(); skipped = new Set(); focusSheet(); break;
  }
});
$('#fab').onclick = () => capture();
$('#sheet').addEventListener('click', ev => { if (ev.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { if ($('#calm').classList.contains('open')) { closeCalm(); render(); } else if ($('#sheet').classList.contains('open')) closeSheet(); } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#sheet').classList.contains('open')) render(); });

render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
