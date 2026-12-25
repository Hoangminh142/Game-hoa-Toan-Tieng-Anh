{
const C = Content, E = Engine, KEY = 'dao-nho-v2';
const app = document.getElementById('app'), live = document.getElementById('live');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const img = c => `<img src="img/${c}.svg" alt="">`;
const SUBJ = { toan: 'Toán', anh: 'Tiếng Anh', mix: 'Kết hợp' };
const FACES = ['1f98a', '1f430', '1f981', '1f431', '1f43c', '1f438', '1f43b', '1f42f'];

// ---- Lưu trên máy ----
let st = { sound: true, kids: [] }, canSave = true, cur = null, view = '', face = FACES[0];
try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw && Array.isArray(raw.kids)) st = raw; } catch { /* bắt đầu trống */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); canSave = true; } catch { canSave = false; } };
const kid = () => st.kids.find(k => k.id === cur);
const today = () => E.dayNum();

// ---- Âm thanh, giọng đọc ----
let voice = null, ac = null;
const findVoice = () => { const v = (self.speechSynthesis?.getVoices() || []).filter(x => /^en/i.test(x.lang)); voice = v.find(x => /^en[-_]GB/i.test(x.lang)) || v[0] || null; };
findVoice(); self.speechSynthesis?.addEventListener?.('voiceschanged', findVoice);
function speak(t) {
  if (!voice || !st.sound) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .8; speechSynthesis.speak(u);
}
function beep(ok) {
  if (!st.sound) return;
  try {
    ac ||= new (self.AudioContext || self.webkitAudioContext)(); ac.resume();
    (ok ? [660, 880] : [330]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24); });
  } catch { /* không phát được */ }
}

// ---- Hình ----
const ICON = {
  basket: '<path d="M10 28h44l-6 28H16z" fill="#c98046"/><path d="M18 28q14-30 28 0" fill="none" stroke="#8a5a2f" stroke-width="4"/><circle cx="22" cy="26" r="8" fill="#e53935"/><path d="M30 28l8-20 6 22z" fill="#ff8a24"/><circle cx="46" cy="26" r="8" fill="#43a047"/>',
  compass: '<circle cx="32" cy="34" r="26" fill="#f7c948" stroke="#8a5a2f" stroke-width="4"/><circle cx="32" cy="34" r="18" fill="#fff"/><path d="M32 18l6 16H26z" fill="#e53935"/><path d="M32 50l-6-16h12z" fill="#0b3142"/>',
  crown: '<path d="M8 50l-2-32 14 14L32 10l12 22 14-14-2 32z" fill="#b9c4cf" stroke="#5d6b78" stroke-width="3"/><circle cx="32" cy="40" r="5" fill="#1e88e5"/><rect x="8" y="50" width="48" height="8" fill="#5d6b78"/>',
};
const icon = (n, pieces = 5) => `<svg class="item" viewBox="0 0 64 64" aria-hidden="true">${pieces >= 5 ? ICON[n] : `<g opacity=".18">${ICON[n]}</g><clipPath id="cp${pieces}"><rect y="${64 - pieces * 12.8}" width="64" height="64"/></clipPath><g clip-path="url(#cp${pieces})">${ICON[n]}</g>`}</svg>`;

// Một khung 3D duy nhất, chuyển qua lại giữa các màn
let stage3d = null, canvas3d = null;
function mount3d(g) {
  const box = document.getElementById('hero'); if (!box) return;
  const G = C.GRADES[g];
  try {
    if (!canvas3d) { canvas3d = document.createElement('canvas'); canvas3d.className = 'c3d'; canvas3d.setAttribute('aria-label', 'Bạn thú 3D, kéo để xoay'); box.append(canvas3d); stage3d = Animals3D.stage(canvas3d); }
    else box.append(canvas3d);
    stage3d.show(G.animal);
  } catch { box.innerHTML = `<img class="flat" src="img/${G.face}.svg" alt="">`; canvas3d = stage3d = null; }
}
const show = (v, html) => { hideWorld(); keys.clear(); view = v; document.body.dataset.g = kid()?.g || ''; document.body.dataset.v = v; app.innerHTML = html; scrollTo(0, 0); };
const wordmark = `<div class="brand"><img src="logo.svg" alt=""><h1 class="logo"><span>Kool</span> <span>Dad</span></h1></div>`;
function confetti() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  box.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:hsl(${i * 47 % 360} 90% 58%);animation-delay:${Math.random() * .5}s"></i>`).join('');
  document.body.append(box); setTimeout(() => box.remove(), 2600);
}
const soundBtn = () => `<button data-a="sound" aria-pressed="${st.sound}" aria-label="Âm thanh">${st.sound ? '🔊' : '🔇'}</button>`;
const topbar = (back, label) => `<div class="top"><button data-a="${back}" class="back">‹ ${label}</button><span class="sp"></span><button data-a="sound" aria-pressed="${st.sound}" aria-label="Âm thanh">${st.sound ? '🔊' : '🔇'}</button></div>`;

// ---- Ai đang chơi, lớp, môn ----
let lastRender = () => who();
function who() {
  cur = null; lastRender = who;
  show('who', `<div class="screen">${topbar('camp', 'Trại cả nhà')}${wordmark}<h2 class="title">Ai đang chơi?</h2>${canSave ? '' : '<p>Máy này không cho lưu tiến độ.</p>'}
  <div class="kids">${st.kids.map(k => `<button data-a="kid" data-id="${k.id}">${img(k.face)}<span>${esc(k.name)}</span>${k.cur && k.cur.day === today() ? '<small>đang dở</small>' : ''}</button>`).join('')}<button data-a="add" id="add"><span class="plus">+</span><span>Thêm bạn</span></button></div>
  <div class="row"><button class="plain" data-a="report" id="rep">Xem báo cáo</button><button class="plain" data-a="gate" id="par">Góc phụ huynh</button></div></div>`);
}
function add() {
  lastRender = add;
  show('add', `<form class="screen" id="f-add">${topbar('who', 'Quay lại')}<h1>Con tên là gì?</h1><label for="nick">Biệt danh<input id="nick" maxlength="14" autocomplete="off"></label><p class="note">Chỉ đặt biệt danh, không ghi tên thật.</p>
  <div class="faces">${FACES.map((f, i) => `<button type="button" data-a="face" data-f="${f}" aria-pressed="${f === face}" aria-label="Hình ${i + 1}">${img(f)}</button>`).join('')}</div><p class="note" id="err" role="alert"></p><button class="go">Lên đường</button></form>`);
}
function grades() {
  lastRender = grades; const p = kid();
  show('grades', `<div class="screen">${topbar('who', 'Đổi người')}<h1>Con học lớp mấy?</h1><div class="grades">${[1, 2, 3, 4, 5].map(g => { const G = C.GRADES[g]; return `<button data-a="grade" data-g="${g}" class="card g${g}" ${G.soon ? 'disabled' : ''} aria-pressed="${p.g === g}">${G.soon ? '<i class="lock">🔒</i>' : img(G.face)}<span><b>Lớp ${g}</b><small>${G.soon ? 'Sắp có' : `${G.name} · ${G.land}`}</small></span>${G.soon ? '' : '<em>▶</em>'}</button>`; }).join('')}</div></div>`);
}
function sure(g) {
  show('sure', `<div class="screen"><h1>Con chắc học lớp ${g} chứ?</h1><p>Lần trước con chọn lớp ${kid().g}.</p><button class="go" data-a="setgrade" data-g="${g}" id="yes">Đúng, vào lớp ${g}</button><button class="plain" data-a="grades">Chọn lại</button></div>`);
}
function home() {
  const p = kid(); if (!p) return who(); if (!p.g) return grades();
  clearInterval(clockT);
  if (p.brk || (p.play || 0) >= LIMIT && Date.now() - (p.seenAt || 0) < REST) return wheel();
  lastRender = home;
  if (p.cur && p.cur.day !== today()) p.cur = null;
  const G = C.GRADES[p.g], done = E.runsToday(p, today()), lost = Object.keys(p.lost).filter(id => C.byId[id] && C.topicOf[C.byId[id].topic].g === p.g).length;
  const sleep = done >= E.PER_DAY && !p.cur;
  show('home', `<div class="screen">${topbar('who', 'Đổi người')}<h1>${sleep ? `${G.name} đi ngủ rồi` : `Chào ${esc(p.name)}!`}</h1>
  <div id="hero" class="hero ${sleep ? 'asleep' : ''}"></div>
  <p>${sleep ? 'Hôm nay đi đủ 2 chuyến rồi. Con nghỉ mắt, mai mình đi tiếp nhé. 💤' : `${G.name} đi tìm ${G.item.toLowerCase()} ở ${G.land.toLowerCase()}.`}${lost && !sleep ? `<br><b>Có ${lost} bạn nhỏ bị lạc đang chờ con cứu.</b>` : ''}</p>
  ${p.cur ? `<button class="go" data-a="resume" id="resume">Đi tiếp chuyến đang dở</button>` : ''}
  ${sleep || p.cur ? '' : `<h2>Hôm nay chơi gì?</h2><div class="subjects">${[['toan', p.g === 1 ? '2 + 3' : p.g === 3 ? '6 × 7' : '4,5 + 2'], ['anh', p.g === 1 ? 'cat, red' : p.g === 3 ? 'book, eye' : 'I get up'], ['mix', 'Toán bằng Tiếng Anh']].map(([s, ex]) => `<button data-a="play" data-s="${s}" id="s-${s}"><i aria-hidden="true">${{ toan: '1+2', anh: 'Abc', mix: '★' }[s]}</i><b>${SUBJ[s]}</b><small>${ex}</small></button>`).join('')}</div>`}
  <button class="plain lucky" data-a="wheel" id="lucky">🎡 Vòng xoay may mắn</button>
  <div class="row"><button class="plain" data-a="grades">Đổi lớp (lớp ${p.g})</button><button class="plain" data-a="report">Báo cáo</button><button class="plain" data-a="camp">Trại cả nhà</button></div></div>`);
  mount3d(p.g);
}

// ---- Màn chạy nhảy 3D ----
let world = null, worldRun = null, reached = null, noWorld = false;
const worldBox = document.getElementById('world');
function theWorld() {
  if (world || noWorld) return world;
  try { world = World.create(worldBox); } catch (e) { noWorld = true; worldBox.textContent = ''; }
  return world;
}
const hideWorld = () => { world?.stop(); document.body.classList.remove('inworld'); };
const HINT = { chest: 'Chạy tới rương để mở câu hỏi', turtle: 'Chạy tới gặp bạn Rùa', piece: 'Chạy tới nhặt mảnh ghép', home: 'Mang đồ về trại thôi!' };
// Đưa bạn thú đi tới mốc tiếp theo; tới nơi mới hiện câu hỏi
function travel(type) {
  const r = run(), G = C.GRADES[r.g], w = theWorld(); if (!w) return false;
  if (worldRun !== r) { w.reset(G.animal); worldRun = r; }
  view = 'world'; document.body.dataset.g = r.g; document.body.dataset.v = 'world'; document.body.classList.add('inworld');
  app.innerHTML = `<div class="hud"><button data-a="pause" class="back">‹ Nghỉ</button><div class="count">${icon(G.icon, r.pieces)}<b>${r.pieces}/5</b></div><div class="count">⭐<b id="coins">${r.coins || 0}</b></div><span class="sp"></span>${soundBtn()}</div>
  <p class="hint" role="status">${HINT[type]}</p>
  <div class="stick" id="stick" aria-label="Cần điều khiển"><i></i><span>▲</span></div><button class="jump" id="jump" aria-label="Nhảy">NHẢY</button>
  <p class="keys">Laptop: phím mũi tên để chạy, phím cách để nhảy</p>`;
  w.stop(); if (!w.waiting) w.go(type, r.pieces + 1, () => { reached = r.i; beep(true); if (run() === r) step(); }, () => { r.coins = (r.coins || 0) + 1; const el = document.getElementById('coins'); if (el) el.textContent = r.coins; beep(true); }); else w.start();
  bindStick(); return true;
}
const keys = new Set();
function steer() { if (!world) return; const k = c => keys.has(c) ? 1 : 0; world.input.x = k('ArrowRight') + k('KeyD') - k('ArrowLeft') - k('KeyA'); world.input.y = k('ArrowUp') + k('KeyW') - k('ArrowDown') - k('KeyS'); }
function bindStick() {
  const st_ = document.getElementById('stick'), knob = st_.querySelector('i'); let id = null;
  const move = e => { if (e.pointerId !== id) return; const b = st_.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } world.input.x = x; world.input.y = -y; knob.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
  const up = e => { if (e.pointerId !== id) return; id = null; world.input.x = world.input.y = 0; knob.style.transform = ''; };
  st_.addEventListener('pointerdown', e => { id = e.pointerId; st_.setPointerCapture(id); move(e); });
  st_.addEventListener('pointermove', move); st_.addEventListener('pointerup', up); st_.addEventListener('pointercancel', up);
  document.getElementById('jump').addEventListener('pointerdown', e => { e.preventDefault(); world.input.jump = true; });
}
addEventListener('keydown', e => { if (view !== 'world' || e.ctrlKey || e.metaKey) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) world.input.jump = true; } else if (/^(Arrow|Key[WASD])/.test(e.code)) { e.preventDefault(); keys.add(e.code); steer(); } });
addEventListener('keyup', e => { if (keys.delete(e.code) && view === 'world') steer(); });
addEventListener('blur', () => { keys.clear(); steer(); });

// ---- Vòng xoay may mắn: chơi 10 phút thì ra ngoài hoạt động 10 phút ----
const LIMIT = 10 * 60e3, REST = 10 * 60e3;
const WHEEL = ['Tưới cây', 'Dọn góc|học tập', 'Gấp|quần áo', 'Rửa bát|cùng bố mẹ', 'Đọc sách|15 phút', 'Giúp bố|một việc', 'Giúp mẹ|một việc', 'Nhặt rác|quanh nhà', 'Viết lời|cảm ơn', 'Xếp giày dép|gọn gàng', 'Gọi điện hỏi|thăm ông bà', 'Tập thể dục|10 phút'];
const PAINT = [['#ff7a45', '#17284a'], ['#ffd23f', '#17284a'], ['#2668b8', '#fff'], ['#7ed957', '#17284a']];
let turn = 0, spinning = false, clockT = 0;
const due = p => !!p && (!!p.brk || (p.play || 0) >= LIMIT);
const named = i => WHEEL[i].replace('|', ' ');
function wheelSvg() {
  const at = (deg, r) => [200 + r * Math.sin(deg * Math.PI / 180), 200 - r * Math.cos(deg * Math.PI / 180)].map(n => n.toFixed(1)).join(' ');
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="198" fill="#17284a"/>${WHEEL.map((t, i) => {
    const [bg, ink] = PAINT[i % 4], mid = i * 30 + 15, l = t.split('|');
    return `<path d="M200 200L${at(i * 30, 184)}A184 184 0 0 1 ${at(i * 30 + 30, 184)}Z" fill="${bg}" stroke="#fff" stroke-width="2"/><g transform="rotate(${mid - 90} 200 200)" fill="${ink}" font-size="16" font-weight="800" text-anchor="middle">${l.map((w, k) => `<text x="313" y="${206 + (k - (l.length - 1) / 2) * 18}">${w}</text>`).join('')}</g>`;
  }).join('')}${WHEEL.map((_, i) => `<circle cx="${at(i * 30, 191).split(' ')[0]}" cy="${at(i * 30, 191).split(' ')[1]}" r="4" fill="#ffd23f"/>`).join('')}</svg>`;
}
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function wheel() {
  const p = kid(); if (!p) return who();
  clearTimeout(timer); clearInterval(clockT); spinning = false; lastRender = wheel;
  const must = due(p), task = p.brk?.task;
  if (task !== undefined) turn = -(task * 30 + 15);
  show('wheel', `<div class="screen">${topbar(must ? 'who' : 'home', must ? 'Đổi người' : 'Về nhà')}<h1>Vòng xoay may mắn</h1>
  <p>${!must ? 'Quay để chọn một việc vui ngoài màn hình.' : p.brk ? `${esc(p.name)} ơi, đi làm việc này nhé!` : `${esc(p.name)} chơi đủ 10 phút rồi. Giờ ra ngoài 10 phút nhé!`}</p>
  <div class="wheel"><div class="ring"><div class="disc" id="disc" style="transform:rotate(${turn}deg)">${wheelSvg()}</div></div><i class="pin" aria-hidden="true"></i><button class="hub" id="hub" data-a="spin" aria-label="Quay" ${p.brk ? 'disabled' : ''}><img src="logo.svg" alt=""></button></div>
  <div id="won" role="status"></div>${p.brk ? '' : '<button class="go" data-a="spin" id="spin">Quay nào!</button>'}</div>`);
  if (p.brk) countdown();
}
function countdown() {
  const p = kid(), box = document.getElementById('won');
  const paint = () => {
    if (view !== 'wheel' || kid() !== p || !p.brk) return clearInterval(clockT);
    const left = p.brk.until - Date.now();
    if (left > 0) { const c = document.getElementById('left'); if (c) c.textContent = mmss(left); return; }
    clearInterval(clockT); beep(true); confetti();
    box.innerHTML = `<div class="fb good"><h2>${named(p.brk.task)}: hết 10 phút!</h2><p>Con kể cho ba mẹ nghe mình đã làm gì nhé.</p><button class="go" data-a="rested" id="rested">Con làm xong rồi</button></div>`;
  };
  box.innerHTML = `<div class="fb"><h2>${named(p.brk.task)}</h2><p>Còn <b class="left" id="left">${mmss(p.brk.until - Date.now())}</b> nữa mới chơi tiếp được.</p></div>`;
  paint(); clockT = setInterval(paint, 500); box.scrollIntoView({ block: 'nearest' });
}
function spin() {
  const p = kid(); if (!p || spinning || p.brk) return;
  spinning = true;
  const must = due(p), i = Math.floor(Math.random() * WHEEL.length), disc = document.getElementById('disc');
  const want = -(i * 30 + 15), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  turn += 360 * 5 + ((want - turn) % 360 + 360) % 360;
  if (must) { p.brk = { task: i, until: Date.now() + REST }; save(); } // chốt ngay, tải lại trang cũng không quay lại được
  disc.style.transition = calm ? 'none' : 'transform 3.6s cubic-bezier(.12,.7,.1,1)'; disc.style.transform = `rotate(${turn}deg)`;
  app.querySelectorAll('[data-a=spin]').forEach(b => { b.disabled = true; });
  setTimeout(() => {
    spinning = false; if (!disc.isConnected) return;
    beep(true);
    if (p.brk) { document.getElementById('spin')?.remove(); return countdown(); }
    document.getElementById('won').innerHTML = `<div class="fb good"><h2>${named(i)}</h2></div>`;
    app.querySelectorAll('[data-a=spin]').forEach(b => { b.disabled = false; });
  }, calm ? 50 : 3700);
}
function rested() { const p = kid(); if (!p?.brk || Date.now() < p.brk.until) return; p.brk = null; p.play = 0; save(); home(); }
// Đếm thời gian nhìn màn hình khi đang chơi; nghỉ từ 10 phút trở lên thì đếm lại từ đầu
setInterval(() => {
  const p = kid(); if (!p || document.hidden || !['play', 'world', 'end'].includes(view)) return;
  const now = Date.now();
  if (now - (p.seenAt || 0) >= REST) p.play = 0;
  p.play = (p.play || 0) + 1000; p.seenAt = now;
  if (p.play % 5000 === 0) save();
  if (view === 'world' && p.play >= LIMIT) { tick(); save(); wheel(); }
}, 1000);

// ---- Chuyến phiêu lưu ----
let Q = null, typed = '', used = [], lock = false, viMode = false, since = 0, timer = 0;
const run = () => kid()?.cur;
function tick() { const r = run(); if (!r || view !== 'play' && view !== 'world') return; const now = Date.now(); r.ms += Math.min(60e3, now - since); since = now; }
document.addEventListener('visibilitychange', () => { if (document.hidden) { tick(); save(); } else since = Date.now(); });
const stageOf = r => r.steps.slice(0, r.i + 1).findLast(x => x.stage)?.stage || 1;
const trail = r => {
  const at = stageOf(r);
  const pts = [[14, 62], [33, 26], [51, 60], [70, 24], [88, 52]];
  return `<svg class="trail" viewBox="0 0 100 80" role="img" aria-label="Chặng ${at} trên 5"><path d="M14 62C20 30 27 26 33 26S45 60 51 60S63 24 70 24S84 48 88 52" fill="none" stroke="#a5622e" stroke-width="1.6" stroke-dasharray="1 3" stroke-linecap="round"/>
  ${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${i + 1 < at ? '#ffe27a' : '#fff'}" stroke="#0b3142" stroke-width="1"/><text x="${x}" y="${y + 3}" text-anchor="middle">${i + 1}</text>`).join('')}
  <image href="img/${C.GRADES[r.g].face}.svg" x="${pts[at - 1][0] - 8}" y="${pts[at - 1][1] - 22}" width="16" height="16"/></svg>`;
};
const STAGE = ['', 'Nhận nhiệm vụ', 'Qua cầu', 'Gặp Rùa', 'Vào hang', 'Về nhà'];
function frame(inner) {
  const r = run(), G = C.GRADES[r.g];
  return `<div class="play">${topbar('pause', 'Nghỉ')}<div class="split"><aside>${trail(r)}<div class="bag">${icon(G.icon, r.pieces)}<span class="slots" role="img" aria-label="${r.pieces} trên 5 mảnh">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= r.pieces ? 'on' : ''}">★</i>`).join('')}</span><span>${r.pieces}/5 mảnh</span></div></aside><section class="q"><p class="stage">Chặng ${stageOf(r)}: ${STAGE[stageOf(r)]}</p>${inner}</section></div></div>`;
}
function begin(s) { const p = kid(); if (due(p)) return wheel(); E.startRun(p, p.g, s, today()); save(); reached = null; worldRun = null; since = Date.now(); step(); }
function step() {
  clearTimeout(timer); const p = kid(), r = run(); lock = false; viMode = false; typed = ''; used = [];
  if (!r) return home();
  if (due(p) && r.i < r.steps.length) { save(); return wheel(); }
  lastRender = step;
  const s = r.steps[r.i], G = C.GRADES[r.g];
  if (s?.k !== 'start' && reached !== r.i) {
    view = 'world';
    if (travel(!s ? 'home' : { ask: 'chest', teach: 'turtle', piece: 'piece' }[s.k])) return;
  }
  if (!s) return end();
  view = 'play';
  if (s.k === 'start') {
    show('play', frame(`<div id="hero" class="hero"></div><h2>${G.name} làm rơi ${G.item.toLowerCase()}, vỡ thành 5 mảnh!</h2><p>Con đi cùng ${G.name} tìm lại nhé.</p><button class="go" data-a="next" id="next">Đi thôi</button>`)); view = 'play'; return mount3d(r.g);
  }
  if (s.k === 'piece') {
    r.pieces = s.piece; beep(true); confetti(); save();
    return show('play', frame(`<div class="got pop">${icon(G.icon, s.piece)}</div><h2>Tìm được mảnh ${s.piece}!</h2><button class="go" data-a="next" id="next">Đi tiếp</button>`));
  }
  if (s.k === 'teach') {
    const t = C.topicOf[s.topic], l = t.lesson;
    return show('play', frame(`<h2>🐢 Rùa mách con: ${l.t}</h2><div class="lesson">${l.x}</div><button class="go" data-a="next" id="next">Con hiểu rồi</button>`));
  }
  Q = E.question(p, r, s); save(); ask();
}
function ask() {
  const r = run(), s = r.steps[r.i], q = viMode ? { ...Q, q: Q.vi, say: null } : Q;
  const rescuing = kid().lost[s.id] !== undefined && kid().lost[s.id] < today();
  const body = q.tiles ? `<div class="slot" id="slot" lang="en"></div><div class="tiles">${q.tiles.map((c, n) => `<button data-a="tile" data-n="${n}" lang="en">${c}</button>`).join('')}</div><button class="plain" data-a="del">Xóa một chữ</button>`
    : q.opts ? `<div class="opts ${q.faces ? 'faces-opts' : ''}">${q.opts.map((o, n) => `<button data-a="opt" data-v="${esc(o)}" ${q.faces ? `aria-label="Hình ${n + 1}"` : ''}>${q.faces ? q.faces[n] : esc(o)}</button>`).join('')}</div>`
    : `<div class="slot" id="slot"></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="key" data-v="${n}">${n}</button>`).join('')}${q.comma ? '<button data-a="key" data-v=",">,</button>' : '<button data-a="del" aria-label="Xóa">⌫</button>'}<button data-a="key" data-v="0">0</button>${q.comma ? '<button data-a="del" aria-label="Xóa">⌫</button>' : ''}<button class="ok" data-a="enter" id="enter">Xong</button></div>`;
  show('play', frame(`${rescuing ? '<p class="rescue">🐾 Trả lời đúng để cứu bạn bị lạc!</p>' : ''}${viMode ? '<p class="rescue">Cùng câu này bằng Tiếng Việt nhé.</p>' : ''}
  <div class="ask">${q.q}</div>${q.say && !q.quiet ? `<button class="speak" data-a="say" data-t="${esc(q.say)}">🔊 Nghe</button>` : ''}
  ${q.listen && !voice ? `<p class="note">Máy chưa có giọng đọc Tiếng Anh. Từ cần chọn: <b lang="en">${esc(q.a)}</b></p>` : ''}
  ${q.help ? `<div class="help">💡 ${q.hint}</div>` : ''}<div id="ans">${body}</div>`));
  draw();
  if (innerWidth < 860) document.querySelector('.q').scrollIntoView({ block: 'start' });
  if (q.say && !q.quiet) setTimeout(() => view === 'play' && speak(q.say), 250);
}
function draw() {
  const slot = document.getElementById('slot'); if (!slot) return;
  slot.textContent = Q.tiles ? [...Q.a].map((c, i) => typed[i] || '_').join(' ') : typed || '…';
  app.querySelectorAll('[data-a=tile]').forEach(b => b.classList.toggle('used', used.includes(+b.dataset.n)));
}
function press(v) { if (lock || typed.length >= 8 || v === ',' && (!typed || typed.includes(','))) return; typed = typed === '0' && v !== ',' ? v : typed + v; draw(); }
function tile(n) { if (lock || used.includes(n)) return; used.push(n); typed += Q.tiles[n]; draw(); if (typed.length === Q.tiles.length) check(typed === Q.a, typed); }
function check(ok, value, btn) {
  if (lock) return; const p = kid(), r = run(), s = r.steps[r.i];
  tick();
  // Tab kết hợp: sai thì hỏi lại đúng bài đó bằng Tiếng Việt
  if (!ok && r.s === 'mix' && Q.vi && !viMode) { viMode = true; typed = ''; beep(false); return ask(); }
  lock = true;
  const res = E.answer(p, r, s, ok, today(), viMode && ok);
  E.trim(r); save(); beep(ok);
  app.querySelectorAll('[data-a=opt]').forEach(b => { b.disabled = true; if (b.dataset.v === Q.a) b.classList.add('ok'); });
  if (!ok) btn?.classList.add('no');
  const word = C.topicOf[C.byId[s.id].topic].subj === 'anh';
  if (word) setTimeout(() => speak(Q.say || Q.a), 250);
  const praise = res.rescued ? 'Con cứu được bạn nhỏ rồi! 🎉' : viMode && ok ? 'Đúng rồi! Lần sau mình thử lại bằng Tiếng Anh.' : ['Đúng rồi!', 'Giỏi quá!', 'Chính xác!'][r.n % 3];
  const fb = document.createElement('div'); fb.className = 'fb ' + (ok ? 'good' : 'bad');
  fb.innerHTML = `<h2>${ok ? praise : `Đáp án là ${esc(Q.a)}`}</h2>${ok ? (word ? '<p>Con đọc theo bạn thú nhé.</p>' : '') : `<div class="help">${Q.hint}</div><p>${res.lost ? 'Một bạn nhỏ đi lạc mất. Bạn vẫn an toàn, ngày mai trả lời đúng là cứu được.' : 'Lát nữa mình gặp lại câu này nhé.'}</p>`}${word ? `<button class="speak" data-a="say" data-t="${esc(Q.say || Q.a)}">🔊 Nghe lại</button>` : ''}<button class="go" data-a="next" id="next">Đi tiếp</button>`;
  document.getElementById('ans').append(fb);
  const slot = document.getElementById('slot'); if (slot) slot.classList.add(ok ? 'ok' : 'no');
  live.textContent = ok ? praise : `Đáp án là ${Q.a}`;
  fb.scrollIntoView({ block: 'nearest' });
  if (ok && !word && !res.rescued) { const at = r.i; timer = setTimeout(() => view === 'play' && run() === r && r.i === at && next(), 1400); }
}
function next() { const r = run(); if (!r) return home(); clearTimeout(timer); tick(); r.i++; reached = null; world?.solved(); save(); step(); }
function end() {
  const p = kid(), r = run(), G = C.GRADES[r.g]; tick(); E.finish(p, today()); save(); view = 'end'; lastRender = home;
  const rec = p.runs.at(-1); rec.coins = r.coins || 0; worldRun = null; save();
  show('end', `<div class="screen">${topbar('home', 'Về nhà')}<h1>Ghép xong ${G.item.toLowerCase()}!</h1><div class="got pop">${icon(G.icon)}</div><div id="hero" class="hero small"></div>
  <p>Con đúng ngay ${rec.ok} trên ${rec.n} câu trong ${rec.min} phút.${rec.rescued ? `<br>Con đã cứu ${rec.rescued} bạn nhỏ.` : ''}${rec.coins ? `<br>Con nhặt được ${rec.coins} ngôi sao.` : ''}</p>
  <p>${G.item} đã được mang về trại cả nhà.</p><button class="go" data-a="camp" id="tocamp">Xem trại</button><button class="plain" data-a="home" id="back">${E.runsToday(p, today()) >= E.PER_DAY ? 'Chúc ' + G.name + ' ngủ ngon' : 'Về nhà'}</button></div>`);
  mount3d(rec.g); stage3d?.play('jump'); beep(true); confetti();
}

// ---- Trại chung ----
function camp() {
  const got = st.kids.flatMap(k => k.runs.map(r => r.g));
  show('camp', `<div class="screen">${topbar(cur ? 'home' : 'who', 'Quay lại')}<h1>Trại cả nhà</h1><p>${got.length ? `Cả nhà đã mang về ${got.length} món đồ.` : 'Trại còn trống. Đi chuyến đầu tiên để mang đồ về nhé.'}</p>
  <div class="camp"><span class="tent">⛺</span><span class="fire">🔥</span><span class="tent">🌳</span>${got.slice(-40).map(g => icon(C.GRADES[g].icon)).join('')}${st.kids.map(k => img(k.face)).join('')}</div></div>`);
}

// ---- Báo cáo (chỉ biệt danh) ----
let rid = null, span = 0;
function report() {
  const p = st.kids.find(k => k.id === rid) || kid() || st.kids[0]; rid = p?.id;
  let body = '<p>Chưa có bạn chơi nào trên máy này.</p>';
  if (p) {
    const r = E.report(p, today(), span), pct = x => x.n ? Math.round(x.ok / x.n * 100) : 0;
    const before = p.runs.filter(x => x.day <= today() - 7 && x.day > today() - 14), bp = pct({ n: before.reduce((a, x) => a + x.n, 0), ok: before.reduce((a, x) => a + x.ok, 0) });
    const praise = !r.runs ? '' : r.rescued ? `Con đã cứu được ${r.rescued} bạn nhỏ, nghĩa là con nhớ lại được điều từng quên.` : span === 7 && before.length && pct(r) > bp ? `Con đúng ${pct(r)}%, cao hơn tuần trước (${bp}%).` : r.firm.length ? `Con đã nhớ chắc ${r.firm.slice(0, 3).join(', ')}.` : `Con đã chăm chỉ đi ${r.runs} chuyến.`;
    const tip = r.waiting ? `Còn ${r.waiting} bạn nhỏ đang chờ con cứu.` : r.weak.length ? `Lần tới mình gặp lại ${r.weak[0]} nhé.` : 'Đi thêm một chuyến để mang đồ mới về trại.';
    body = `<div class="row">${st.kids.map(k => `<button data-a="rkid" data-id="${k.id}" aria-pressed="${k.id === p.id}">${esc(k.name)}</button>`).join('')}</div>
    <div class="row">${[[0, 'Lượt vừa chơi'], [3, '3 ngày'], [7, '1 tuần']].map(([d, n]) => `<button data-a="span" data-d="${d}" id="span${d}" aria-pressed="${span === d}">${n}</button>`).join('')}</div>
    ${r.runs ? `<div class="stats"><div><b>${r.runs}</b>chuyến</div><div><b>${r.min}</b>phút</div><div><b>${pct(r)}%</b>đúng ngay (${r.ok}/${r.n})</div><div><b>${r.days.length}</b>ngày chơi</div></div>
    ${r.subj.map(x => `<div class="sub"><span>${SUBJ[x.s]}</span><div class="bar" role="img" aria-label="${pct(x)}%"><i style="width:${pct(x)}%"></i></div><span>${pct(x)}%</span></div>`).join('')}
    <div class="fb good"><h2>Lời khen</h2><p>${praise}</p></div><div class="fb"><h2>Đề xuất</h2><p>${tip}</p><p>Cùng ba mẹ: tìm trong nhà 3 đồ vật và gọi tên bằng Tiếng Anh.</p></div>
    ${r.firm.length ? `<p><b>Đã nhớ chắc (${r.firm.length}):</b> ${r.firm.slice(0, 8).join(', ')}</p>` : ''}${r.weak.length ? `<p><b>Hay quên:</b> ${r.weak.join(', ')}</p>` : ''}` : '<p>Chưa có chuyến nào trong khoảng này.</p>'}`;
  }
  show('report', `<div class="screen wide">${topbar(cur ? 'home' : 'who', 'Quay lại')}<h1>Báo cáo</h1>${body}<p class="note">Kết quả chỉ nằm trên máy này. Phần đúng/sai là của chính con, không so với bạn khác.</p></div>`);
}

// ---- Góc phụ huynh: sao lưu, xóa, xem hết câu hỏi ----
let pg = 1, delId = null;
function gate() {
  lastRender = gate;
  show('gate', `<form class="screen" id="f-gate">${topbar('who', 'Quay lại')}<h1>Góc phụ huynh</h1><label for="yob">Nhập năm sinh của ba hoặc mẹ<input id="yob" inputmode="numeric" maxlength="4" autocomplete="off"></label><p class="note">Chỉ để biết là người lớn, không lưu lại.</p><p class="note" id="err" role="alert"></p><button class="go">Vào</button></form>`);
}
function sample(i) {
  const first = i.make(1);
  if (first.listen) return `<div class="ex">${first.hint}</div>`; // từ vựng: hình, từ và nghĩa là đủ
  const seen = new Set();
  return `<p><b>${i.label}</b></p>` + [1, 2, 3].map(lv => i.make(lv)).filter(q => { const k = q.q + (q.opts || []).length; return !seen.has(k) && seen.add(k); }).map(q =>
    `<div class="ex">${q.q}<p>Đáp án: <b>${esc(q.a)}</b>${q.opts ? `. Lựa chọn sai: ${q.opts.filter(o => o !== q.a).map(esc).join(', ')}` : ''}</p></div>`).join('');
}
function parent(msg = '') {
  cur = null; lastRender = () => parent();
  show('parent', `<div class="screen wide par">${topbar('who', 'Về trang chơi')}<h1>Góc phụ huynh</h1><p class="note" id="msg" role="status">${msg}</p>
  <section><h2>Sao lưu tiến độ</h2><p>Tiến độ chỉ nằm trên máy này. Nên sao lưu mỗi tuần. Muốn mang sang máy khác thì chép ở máy này rồi dán vào máy kia.</p>
  <div class="row"><button data-a="copy" id="copy" ${st.kids.length ? '' : 'disabled'}>Chép bản sao lưu</button><button data-a="restore" id="restore">Khôi phục từ bản đã dán</button></div>
  <label for="bk">Bản sao lưu<textarea id="bk" spellcheck="false" placeholder="Dán bản sao lưu vào đây để khôi phục"></textarea></label></section>
  ${st.kids.length ? `<section><h2>Xóa dữ liệu</h2>${st.kids.map(k => delId === k.id ? `<p>Xóa hết tiến độ của ${esc(k.name)}? Không lấy lại được nếu chưa sao lưu.</p><div class="row"><button data-a="del2" id="del2">Xóa hẳn</button><button data-a="nodel" id="nodel">Giữ lại</button></div>` : `<button data-a="del1" data-id="${k.id}">Xóa tiến độ của ${esc(k.name)}</button>`).join('')}</section>` : ''}
  <section><h2>Câu hỏi để người lớn kiểm tra</h2><p>Mỗi câu có một ví dụ cho từng mức khó. Số trong bài Toán đổi mỗi lần chơi, đáp án do máy tính. Thấy câu sai hoặc bài con chưa học thì ghi lại để sửa.</p>
  <div class="row">${[1, 3, 5].map(g => `<button data-a="pgrade" data-g="${g}" id="pg${g}" aria-pressed="${g === pg}">Lớp ${g}</button>`).join('')}</div>
  ${C.TOPICS.filter(t => t.g === pg).map(t => { const it = C.ITEMS.filter(i => i.topic === t.id); return `<details><summary>${SUBJ[t.subj]}: ${t.name} (${it.length})</summary>${it.map(sample).join('')}</details>`; }).join('')}</section></div>`);
}
const say = t => { document.getElementById('msg').textContent = t; document.getElementById('msg').scrollIntoView({ block: 'nearest' }); };
async function copy() {
  const t = JSON.stringify({ app: 'kool-dad', v: 1, kids: st.kids }), ta = document.getElementById('bk');
  ta.value = t; ta.select(); let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; }
  if (view === 'parent') say(ok ? 'Đã chép. Dán vào Ghi chú hoặc gửi cho chính mình để giữ.' : 'Chưa tự chép được. Hãy bấm giữ ô Bản sao lưu rồi chọn Chép.');
}
function restore() {
  let kids = [];
  try { const x = JSON.parse(document.getElementById('bk').value); if (x.app === 'kool-dad' && Array.isArray(x.kids)) kids = x.kids.map(k => E.cleanProfile(k, FACES)).filter(Boolean); } catch { /* báo bên dưới */ }
  if (!kids.length) return say('Bản sao lưu không đúng. Hãy chép lại toàn bộ rồi dán lần nữa.');
  st.kids = E.mergeKids(st.kids, kids); save(); parent(canSave ? 'Đã khôi phục.' : 'Máy này không cho lưu tiến độ.');
}

const act = {
  gate, copy, restore, pgrade: b => { pg = +b.dataset.g; parent(); document.getElementById('pg' + pg).scrollIntoView({ block: 'center' }); },
  del1: b => { delId = b.dataset.id; parent(); document.getElementById('del2').scrollIntoView({ block: 'center' }); }, nodel: () => { delId = null; parent(); },
  del2: () => { st.kids = st.kids.filter(k => k.id !== delId); delId = null; save(); parent('Đã xóa.'); },
  who, add, camp, report, home, grades, wheel, spin, rested,
  kid: b => { cur = b.dataset.id; rid = cur; home(); },
  face: b => { face = b.dataset.f; app.querySelectorAll('[data-a=face]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  grade: b => { const g = +b.dataset.g, p = kid(); if (p.g && p.g !== g) return sure(g); p.g = g; save(); home(); },
  setgrade: b => { const p = kid(); p.g = +b.dataset.g; p.cur = null; save(); home(); },
  play: b => begin(b.dataset.s), resume: () => { since = Date.now(); reached = null; step(); }, pause: () => { tick(); clearTimeout(timer); save(); view = 'home'; home(); },
  next, say: b => speak(b.dataset.t), sound: b => { st.sound = !st.sound; save(); b.textContent = st.sound ? '🔊' : '🔇'; b.setAttribute('aria-pressed', st.sound); },
  opt: b => check(b.dataset.v === Q.a, b.dataset.v, b), key: b => press(b.dataset.v), tile: b => tile(+b.dataset.n),
  del: () => { if (lock) return; typed = typed.slice(0, -1); used.pop(); draw(); }, enter: () => { if (typed) check(E.isRight(Q, typed), typed); },
  rkid: b => { rid = b.dataset.id; report(); }, span: b => { span = +b.dataset.d; report(); },
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act[b.dataset.a](b); });
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'f-gate') {
    const age = new Date().getFullYear() - +document.getElementById('yob').value;
    if (age >= 18 && age <= 100) { delId = null; return parent(); }
    return void (document.getElementById('err').textContent = 'Nhờ ba hoặc mẹ nhập giúp con nhé.');
  }
  const name = document.getElementById('nick').value.trim();
  if (!name) return void (document.getElementById('err').textContent = 'Con nhập biệt danh nhé.');
  const p = E.newProfile(name, face); st.kids.push(p); cur = rid = p.id; save(); grades();
});
addEventListener('keydown', e => {
  if (view === 'wheel' && e.code === 'Space' && !e.target.closest?.('button')) { e.preventDefault(); return spin(); }
  if (view !== 'play' || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Enter' && lock) { e.preventDefault(); return next(); }
  if (lock || !document.getElementById('enter')) return;
  if (/^\d$/.test(e.key)) press(e.key); else if ((e.key === ',' || e.key === '.') && Q.comma) press(','); else if (e.key === 'Backspace') act.del(); else if (e.key === 'Enter' && !e.target.closest?.('button')) act.enter();
});

who();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
}
