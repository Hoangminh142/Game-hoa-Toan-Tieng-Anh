{
const C = Content, E = Engine, KEY = 'dao-nho-v1';
const app = document.getElementById('app'), live = document.getElementById('live');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const img = (c, alt = '') => `<img src="img/${c}.svg" alt="${esc(alt)}">`;
const SUBJ = { toan: 'Toán', anh: 'Tiếng Anh' };

// ---- Lưu trên máy ----
let canSave = true, st = { v: 1, sound: true, cur: null, kids: [] };
try {
  const raw = JSON.parse(localStorage.getItem(KEY));
  if (raw) st = { v: 1, sound: raw.sound !== false, cur: raw.cur, kids: (raw.kids || []).map(E.cleanProfile).filter(Boolean) };
} catch { /* dữ liệu hỏng hoặc máy không cho lưu: bắt đầu trống */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); canSave = true; } catch { canSave = false; } };
const kid = () => st.kids.find(k => k.id === st.cur);
const today = () => E.dayNum();
navigator.storage?.persist?.().catch(() => {});

// ---- Âm thanh ----
let voice = null, ac = null;
const findVoice = () => {
  const vs = (self.speechSynthesis?.getVoices() || []).filter(v => /^en/i.test(v.lang));
  voice = vs.find(v => /^en[-_]GB/i.test(v.lang)) || vs[0] || null;
};
findVoice(); self.speechSynthesis?.addEventListener?.('voiceschanged', findVoice);
const canSpeak = () => !!voice && st.sound;
function speak(t) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = voice.lang; u.rate = .8; speechSynthesis.speak(u);
}
function beep(ok) {
  if (!st.sound) return;
  try {
    ac ||= new (self.AudioContext || self.webkitAudioContext)(); ac.resume();
    (ok ? [660, 880] : [300]).forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.14, t); g.gain.exponentialRampToValueAtTime(.001, t + .22);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .24);
    });
  } catch { /* máy không phát được âm thanh */ }
}

// ---- Tranh vẽ ----
const BOAT = `<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M29 4v32" stroke="#6b3f1d" stroke-width="3"/><path d="M32 5q19 12 20 26H32z" fill="#ff6a4d"/><path d="M26 10q-13 9-16 21h16z" fill="#fff"/><path d="M4 35h52q-4 13-14 13H17Q7 48 4 35z" fill="#a5622e"/><path d="M4 35h52l-1.5 4h-49z" fill="#c98046"/></svg>`;
const SPEAKER = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15h8l10-9v28l-10-9H5z" fill="#0b3142"/><path d="M28 13q6 7 0 14M32 8q11 12 0 24" fill="none" stroke="#0b3142" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0Q-1-34 9-60l7 3Q7-30 6 0z" fill="#8a5a2f"/><path d="M12-58q-30-20-46 6 24-10 46-6zM12-58q-10-30-38-24 24 6 38 24zM12-58q8-32 38-22-26 4-38 22zM12-58q32-14 44 14-22-14-44-14z" fill="#2f9e5b"/><path d="M12-58q32-14 44 14-22-14-44-14zM12-58q8-32 38-22-26 4-38 22z" fill="#1f7341"/><circle cx="10" cy="-54" r="5" fill="#6b3f1d"/><circle cx="18" cy="-52" r="5" fill="#8a5a2f"/></g>`;
const island = kind => `<svg viewBox="0 0 320 230" aria-hidden="true">
<ellipse cx="160" cy="200" rx="156" ry="24" fill="#0a5f7d" opacity=".45"/><path d="M8 194Q52 140 160 138t152 56q-60 22-152 22T8 194z" fill="#ffe2a3"/><path d="M160 138q108 0 152 56-60 22-152 22 90-22 0-78z" fill="#f3c777"/>
${kind === 'toan' ? `<path d="M70 166L142 44q14-18 28 0l78 122q-86 22-178 0z" fill="#4db672"/><path d="M156 34q8 0 14 10l78 122q-34 10-72 11 20-70-20-143z" fill="#2f8f57"/><path d="M128 68l14-24q14-18 28 0l15 24-14 8-14-9-15 10z" fill="#f3fcff"/>
<g font-family="'Baloo 2',sans-serif" font-weight="800" text-anchor="middle"><g fill="#a5622e"><path d="M85 150h5v46h-5zM232 154h5v42h-5z"/></g><rect x="52" y="118" width="72" height="42" rx="8" fill="#c98046"/><text x="88" y="149" font-size="29" fill="#2b1405">6×7</text><rect x="202" y="126" width="66" height="38" rx="8" fill="#c98046"/><text x="235" y="154" font-size="27" fill="#2b1405">42</text></g>${palm(276, 192, .72)}`
: `<path d="M120 178V74h80v104q-40 10-80 0z" fill="#f3fcff"/><path d="M168 74h32v104q-14 4-32 5z" fill="#cfe3ea"/><path d="M120 98h80v22h-80zM120 142h80v22h-80z" fill="#ff6a4d"/><path d="M168 98h32v22h-32zM168 142h32v22h-32z" fill="#c9432a"/><path d="M112 66h96v10h-96z" fill="#0b3142"/><path d="M128 40h64v26h-64z" fill="#ffe27a"/><path d="M120 40l40-26 40 26z" fill="#c9432a"/><path d="M192 44l92-22v44l-92-6zM128 44L36 22v44l92-6z" fill="#ffe27a" opacity=".5"/>
<g font-family="'Baloo 2',sans-serif" font-weight="800" font-size="30" text-anchor="middle" fill="#2b1405"><path d="M54 150h5v46h-5zM262 150h5v46h-5z" fill="#a5622e"/><rect x="22" y="120" width="70" height="40" rx="8" fill="#c98046"/><text x="57" y="150">ABC</text><rect x="222" y="120" width="88" height="40" rx="8" fill="#c98046"/><text x="266" y="150">Hello</text></g>${palm(100, 196, .5)}`}
<path d="M0 206q20-10 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0v24H0z" fill="#1796b8"/></svg>`;

function figure(f) {
  const lab = (x, y, v, u) => `<text x="${x}" y="${y}" text-anchor="middle">${v === '?' ? '?' : v + ' ' + u}</text>`;
  if (f.t === 'tri') {
    const [a, b, c] = f.s, k = 190 / Math.max(a, b, c), x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(Math.max(1, c * c - x * x));
    const lo = Math.min(0, x), W = (Math.max(a, x) - lo) * k, ox = (330 - W) / 2 - lo * k, H = y * k, by = H + 26, P = (px, py) => [ox + px * k, by - py * k];
    const [A, B, D] = [P(0, 0), P(a, 0), P(x, y)];
    return `<svg class="fig" viewBox="0 0 330 ${H + 58}" role="img" aria-label="Hình tam giác có ba cạnh ${a}, ${b}, ${c} xăng-ti-mét"><path d="M${A}L${B}L${D}z" fill="#ffe2a3" stroke="#0b3142" stroke-width="4" stroke-linejoin="round"/>${lab((A[0] + B[0]) / 2, by + 24, a, 'cm')}${lab((B[0] + D[0]) / 2 + 30, (B[1] + D[1]) / 2, b, 'cm')}${lab((A[0] + D[0]) / 2 - 30, (A[1] + D[1]) / 2, c, 'cm')}</svg>`;
  }
  const u = f.garden ? 'm' : 'cm', n = v => v === '?' ? null : v;
  const w0 = n(f.w) || (f.sq ? 1 : n(f.h) * (f.k || 2)), h0 = n(f.h) || 1, k = Math.min(210 / w0, 130 / h0), w = w0 * k, h = h0 * k, x = (330 - w) / 2 - 16;
  const corner = (cx, cy, sx, sy) => `<path d="M${cx + 13 * sx} ${cy}v${13 * sy}h${-13 * sx}" fill="none" stroke="#0b3142" stroke-width="2"/>`;
  return `<svg class="fig" viewBox="0 0 330 ${h + 42}" role="img" aria-label="${f.sq ? 'Hình vuông' : 'Hình chữ nhật'}"><rect x="${x}" y="8" width="${w}" height="${h}" fill="${f.garden ? '#bdf0c9' : '#ffe2a3'}" stroke="${f.garden ? '#a5622e' : '#0b3142'}" stroke-width="${f.garden ? 6 : 4}" ${f.garden ? 'stroke-dasharray="9 4"' : ''}/>${corner(x, 8, 1, 1)}${corner(x + w, 8, -1, 1)}${corner(x, 8 + h, 1, -1)}${corner(x + w, 8 + h, -1, -1)}${lab(x + w / 2, h + 34, f.w, u)}${f.sq ? '' : lab(x + w + 34, 8 + h / 2 + 6, f.h, u)}</svg>`;
}

// ---- Trang chủ ----
let view = '', pick = C.AVATARS[0], S = null;
const show = (v, html) => { view = v; app.innerHTML = html; scrollTo(0, 0); };

function home() {
  S = null;
  const p = kid(); if (!p) return st.kids.length ? chooseKid() : addKid();
  const t = today(), isle = s => {
    const d = p.days[t]?.[s]?.done, due = E.dueList(p, s, t).length, fresh = E.pickNew(p, s, t, due).length;
    const none = !due && !fresh, off = d || none;
    const line = off ? 'Hôm nay xong rồi' : [due && `${due} câu ôn lại`, fresh && (s === 'toan' ? 'có bài mới' : `${fresh} từ mới`)].filter(Boolean).join(', ');
    return `<button class="isle ${off ? 'done' : ''}" data-a="play" data-s="${s}" id="isle-${s}" ${off ? 'disabled' : ''}>${island(s)}<b>${SUBJ[s]}</b><small>${line}</small></button>`;
  };
  const n = E.friends(p), left = E.STARS_PER_FRIEND - p.stars % E.STARS_PER_FRIEND;
  const all = ['toan', 'anh'].every(s => p.days[t]?.[s]?.done);
  show('home', `<div class="home"><div class="top"><button class="who" data-a="kids" id="who">${img(p.avatar)}${esc(p.name)}</button><span class="sp"></span><span class="pill">${img('2b50', 'Sao')}${p.stars}</span></div>
  <div class="hello"><h1>${all ? 'Giỏi lắm, mai gặp lại nhé!' : 'Hôm nay mình ra đảo nào?'}</h1></div>
  <div class="isles">${isle('toan')}${isle('anh')}</div>
  <div class="reef">${C.FRIENDS.slice(0, n).map((c, i) => `<img src="img/${c}.svg" alt="" style="animation-delay:-${i * .7 % 4}s">`).join('')}
  <p>${n >= C.FRIENDS.length ? 'Con đã gặp đủ các bạn biển!' : n ? `Đã gặp ${n} bạn biển. Thêm ${left} sao để gặp bạn mới.` : `Nhớ đúng để nhận sao. Thêm ${left} sao là gặp bạn biển đầu tiên.`}</p></div>
  <div class="foot">${canSave ? '' : '<p>Máy này không cho lưu tiến độ.</p>'}<button class="plain" data-a="gate" id="gate">Góc phụ huynh</button></div></div>`);
}
function chooseKid() {
  show('kids', `<div class="start"><h1>Ai chơi hôm nay?</h1><div class="kids">${st.kids.map(k => `<button data-a="kid" data-id="${k.id}">${img(k.avatar)}${esc(k.name)}</button>`).join('')}</div><button class="plain" data-a="add" id="add">Thêm bạn chơi</button></div>`);
}
function addKid(name = '') {
  show('add', `<form class="start" id="f-add"><svg class="hero" viewBox="0 0 340 130" aria-hidden="true"><path d="M0 96q21-12 42 0t43 0 42 0 43 0 42 0 43 0 42 0 43 0v34H0z" fill="#0f86a8"/><g transform="translate(110 4) scale(2)">${BOAT.replace(/<\/?svg[^>]*>/g, '')}</g><path d="M0 108q21-12 42 0t43 0 42 0 43 0 42 0 43 0 42 0 43 0v22H0z" fill="#0a5f7d"/></svg>
  <h1>Chào mừng đến Đảo Nhớ</h1><label for="nick">Biệt danh của con<input id="nick" maxlength="16" autocomplete="off" value="${esc(name)}"></label><p class="note">Chỉ dùng biệt danh, đừng ghi họ tên thật.</p>
  <div class="avs" role="group" aria-label="Chọn bạn đồng hành">${C.AVATARS.map((c, i) => `<button type="button" data-a="av" data-c="${c}" aria-label="Bạn đồng hành ${i + 1}" aria-pressed="${c === pick}">${img(c)}</button>`).join('')}</div>
  <p class="msg" id="err" role="alert"></p><button class="go">Lên thuyền</button>${st.kids.length ? '<button type="button" class="plain" data-a="home">Quay lại</button>' : '<button type="button" class="plain" data-a="gate">Góc phụ huynh</button>'}</form>`);
}

// ---- Một buổi chơi ----
function start(s) {
  const p = kid(), t = today();
  S = { s, t, steps: E.buildSession(p, s, t), i: 0, tries: {}, stars0: p.stars, f0: E.friends(p), at: Date.now(), n: 0 };
  next(true);
}
function tick() { // chỉ tính lúc màn hình đang mở; bỏ quên máy thì mỗi câu tính tối đa 60 giây
  if (!S) return; const now = Date.now(); E.dayOf(kid(), S.s, S.t).ms += Math.min(60e3, now - S.at); S.at = now;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { tick(); save(); } else if (S) S.at = Date.now(); });

function next(first) {
  if (!first) { S.i++; tick(); }
  save();
  const over = E.dayOf(kid(), S.s, S.t).ms >= E.SUBJ_MS;
  if (S.i >= S.steps.length || over) return finish();
  const step = S.steps[S.i];
  if (step.k === 'teach') teach(step);
  else if (step.k === 'pairs') pairs(step);
  else ask(step);
}
const frame = inner => {
  const pc = Math.round(S.i / S.steps.length * 100);
  return `<div class="play"><div class="voy"><button data-a="quit" id="quit" aria-label="Dừng chơi">✕</button><div class="way" role="progressbar" aria-valuenow="${pc}" aria-valuemin="0" aria-valuemax="100" aria-label="Chặng đường"><i style="width:${pc}%"></i>${BOAT.replace('<svg ', `<svg style="left:${Math.max(6, Math.min(94, pc))}%" `)}</div><button data-a="sound" id="sound" aria-label="Âm thanh" aria-pressed="${st.sound}">${st.sound ? '♪' : '–'}</button></div><div class="stage" id="stage">${inner}</div></div>`;
};
const speakBtn = (t, huge) => canSpeak() ? `<button class="speak ${huge ? 'huge' : ''}" data-a="say" data-t="${esc(t)}" aria-label="Nghe lại">${SPEAKER}${huge ? '' : 'Nghe'}</button>` : '';

function teach({ id }) {
  const i = C.byId[id]; let body;
  if (i.word) body = `${img(i.img, i.vi)}<p class="word" lang="en">${i.word}</p><p class="ipa">${i.ipa}</p><h2>${i.vi}</h2><p lang="en">${i.ex}</p>${speakBtn(i.word + '. ' + i.ex)}`;
  else if (i.skill) { const q = i.make(); body = `<h2>${i.label}</h2><p>${i.rule}</p>${figure(q.fig)}<p>${q.text}</p><h2>${q.tip}</h2>`; }
  else body = `<p class="big">${i.label} = ${i.value}</p><div class="dots" style="grid-template-columns:repeat(${i.a},auto)" role="img" aria-label="${i.b} hàng, mỗi hàng ${i.a} chấm">${Array.from({ length: i.value }, (_, n) => `<i class="${n >= i.a * (i.b - 1) ? 'last' : ''}"></i>`).join('')}</div><p>${i.b} hàng, mỗi hàng ${i.a} chấm.</p><h2>${i.tip}</h2>`;
  show('teach', frame(`<h2>${i.word ? 'Từ mới' : 'Bài mới'}</h2><div class="teach">${body}</div><button class="go" data-a="next" id="next">Con nhớ rồi</button>`));
  if (i.word) speak(i.word);
}

function ask(step) {
  const p = kid(), i = C.byId[step.id], mode = E.modeFor(p, step, canSpeak()), q = E.makeQuestion(step, mode);
  S.q = q; S.step = step; S.in = ''; S.used = []; S.lock = false;
  let top = '', body = '';
  if (i.word) {
    if (mode === 'listen') { top = `<h2>Nghe và chọn hình đúng</h2>${speakBtn(i.word, true)}`; body = `<div class="opts">${q.opts.map((o, n) => `<button data-a="opt" data-v="${o.word}" aria-label="Hình ${n + 1}: ${o.vi}">${img(o.img)}</button>`).join('')}</div>`; }
    if (mode === 'word') { top = `<h2>Đây là từ nào?</h2>${img(q.img)}<p>${q.vi}</p>`; body = `<div class="opts txt" lang="en">${q.opts.map(o => `<button data-a="opt" data-v="${o.word}">${o.word}</button>`).join('')}</div>`; }
    if (mode === 'spell') { top = `<h2>Xếp chữ thành từ đúng</h2>${img(q.img)}<p>${q.vi}</p>`; body = `<div class="slot spell" id="slot" lang="en" aria-live="polite"></div><div class="tiles" id="tiles"></div><button class="plain" data-a="undo" id="undo">Xóa một chữ</button>`; }
  } else {
    top = q.big ? `<p class="big">${q.big}</p>` : `<h2>${q.text}</h2>${figure(q.fig)}`;
    body = mode === 'choice' ? `<div class="opts">${q.opts.map(o => `<button data-a="opt" data-v="${o}">${o}${q.unit ? ' ' + q.unit : ''}</button>`).join('')}</div>`
      : `<div class="slot" id="slot" aria-live="polite"></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-a="key" data-v="${n}">${n}</button>`).join('')}<button data-a="del" aria-label="Xóa">⌫</button><button data-a="key" data-v="0">0</button><button class="ok" data-a="enter" id="enter">Xong</button></div>`;
  }
  show('ask', frame(top + `<div id="ans" style="display:contents">${body}</div>`));
  drawIn();
  if (mode === 'listen') setTimeout(() => S?.step === step && speak(i.word), 250);
}
function drawIn() {
  const slot = document.getElementById('slot'); if (!slot) return;
  const q = S.q;
  if (q.mode !== 'spell') { slot.textContent = (S.in || '…') + (q.unit ? ' ' + q.unit : ''); return; }
  let k = 0; slot.textContent = [...q.answer].map(c => c === ' ' ? '\u00a0' : (S.in[k++] || '_')).join('');
  document.getElementById('tiles').innerHTML = q.letters.map((c, n) => `<button lang="en" data-a="tile" data-n="${n}" class="${S.used.includes(n) ? 'used' : ''}">${c}</button>`).join('');
}
function press(v) { if (S.lock || S.in.length >= 3) return; S.in = (S.in === '0' ? '' : S.in) + v; drawIn(); }
function tile(n) {
  if (S.lock || S.used.includes(n)) return; S.used.push(n); S.in += S.q.letters[n]; drawIn();
  if (S.in.length === S.q.letters.length) check(S.in === S.q.answer.replace(' ', ''));
}
function check(ok, btn) {
  if (S.lock) return; S.lock = true;
  const p = kid(), { step, q } = S, id = step.id, before = p.stars, i = C.byId[id];
  E.grade(p, id, ok, S.t); S.n++;
  const got = p.stars - before;
  tick(); save(); beep(ok);
  if (i.word) setTimeout(() => speak(i.word), 280);
  app.querySelectorAll('[data-a=opt]').forEach(b => { b.disabled = true; if (b.dataset.v === String(q.answer)) b.classList.add('ok'); });
  if (!ok) {
    btn?.classList.add('no');
    if ((S.tries[id] = (S.tries[id] || 0) + 1) <= 2) S.steps.splice(Math.min(S.i + 3, S.steps.length), 0, { k: 'ask', id, round: 'again' });
  }
  const praise = ['Đúng rồi!', 'Con nhớ tốt lắm!', 'Chính xác!'][S.n % 3];
  const ans = q.answer + (q.unit ? ' ' + q.unit : '');
  const fb = `<div class="fb"><h2>${ok ? praise + (got ? ` +${got} sao` : '') : `Đáp án là ${ans}`}</h2>${ok ? '' : `<p>${q.tip}</p><p>Lát nữa mình gặp lại câu này nhé.</p>`}<button class="go" data-a="next" id="next">Đi tiếp</button></div>`;
  const box = document.getElementById('ans');
  if (q.opts) box.insertAdjacentHTML('beforeend', fb);
  else box.innerHTML = `<div class="slot ${ok ? 'ok pop' : 'no'}">${ok ? ans : esc(S.in || '…')}</div>` + fb;
  live.textContent = ok ? praise : `Đáp án là ${ans}`;
  const b = document.getElementById('next'); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
  if (ok) { const run = S, now = S.i; S.auto = setTimeout(() => S === run && S.i === now && view === 'ask' && next(), 1500); }
}

function pairs(step) {
  S.pair = { left: step.ids.length, sel: null };
  const cards = E.shuffle(step.ids.flatMap(id => { const i = C.byId[id]; return [{ id, h: i.word ? img(i.img, i.vi) : i.label }, { id, h: i.word ? `<span lang="en">${i.word}</span>` : i.value }]; }));
  show('pairs', frame(`<h2>Nối các cặp giống nhau</h2><div class="pairs">${cards.map((c, n) => `<button data-a="pair" data-id="${c.id}" data-n="${n}">${c.h}</button>`).join('')}</div>`));
}
function pairTap(b) {
  const P = S.pair, a = P.sel;
  if (!a) { P.sel = b; b.classList.add('sel'); if (C.byId[b.dataset.id].word) speak(C.byId[b.dataset.id].word); return; }
  a.classList.remove('sel'); P.sel = null; if (a === b) return;
  if (a.dataset.id !== b.dataset.id) { beep(false); [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); }); return; }
  beep(true); [a, b].forEach(x => { x.classList.add('gone'); x.disabled = true; });
  if (!--P.left) next();
}

function finish() {
  const p = kid(), d = E.dayOf(p, S.s, S.t); d.done = true; save();
  const got = p.stars - S.stars0, f = E.friends(p), friend = f > S.f0 ? C.FRIENDS[f - 1] : null, s = S.s, t = S.t;
  const other = s === 'toan' ? 'anh' : 'toan', od = E.dueList(p, other, t).length;
  const more = !p.days[t]?.[other]?.done && (od || E.pickNew(p, other, t, od).length), nd = E.nextDue(p, t);
  S = null; beep(true);
  show('end', `<div class="start"><img class="gift pop" src="img/${friend || p.avatar}.svg" alt=""><h1>${friend ? 'Có bạn biển mới!' : 'Thuyền cập bến rồi!'}</h1>
  <p>Con nhớ đúng ngay ${d.ok} trên ${d.n} câu và nhận ${got} sao.</p>${nd ? `<p>${nd === 1 ? 'Ngày mai' : `${nd} ngày nữa`} mình ôn lại để nhớ lâu hơn nhé.</p>` : ''}
  ${more ? `<button class="go" data-a="play" data-s="${other}" id="other">Sang đảo ${SUBJ[other]}</button><button class="plain" data-a="home" id="back">Nghỉ một lát</button>` : '<h2>Hôm nay đủ rồi. Con đi chơi, vận động một chút nhé!</h2><button class="go" data-a="home" id="back">Về đảo</button>'}</div>`);
}

// ---- Góc phụ huynh ----
let parId = null, del = false;
function gate() {
  show('gate', `<form class="start" id="f-gate"><h1>Góc phụ huynh</h1><label for="yob">Nhập năm sinh của ba hoặc mẹ<input id="yob" inputmode="numeric" maxlength="4" autocomplete="off"></label><p class="note">Chỉ để biết là người lớn, không lưu lại.</p><p class="msg" id="err" role="alert"></p><button class="go">Vào</button><button type="button" class="plain" data-a="home">Quay lại</button></form>`);
}
const dateOf = n => { const d = new Date(n * 864e5); return `${d.getUTCDate()}/${d.getUTCMonth() + 1}`; };
function parentPage(msg = '') {
  const p = st.kids.find(k => k.id === parId) || kid() || st.kids[0]; parId = p?.id;
  let body = '<p>Chưa có bạn chơi nào trên máy này.</p>';
  if (p) {
    const s = E.stats(p), days = Object.keys(p.days).map(Number).sort((a, b) => b - a).slice(0, 14);
    body = `${st.kids.length > 1 ? `<div class="row">${st.kids.map(k => `<button data-a="par" data-id="${k.id}" ${k.id === p.id ? 'disabled' : ''}>${esc(k.name)}</button>`).join('')}</div>` : ''}
    <section><h2>${esc(p.name)} nhớ được bao nhiêu sau 7 ngày?</h2><p class="fact">${s.long.n ? `<b>${Math.round(s.long.ok / s.long.n * 100)}%</b> Đúng ${s.long.ok} trên ${s.long.n} câu được hỏi lại sau ít nhất 7 ngày. Mục tiêu: 80%.` : 'Chưa có số liệu. Cần chơi đều khoảng 11 ngày mới có câu được hỏi lại sau 7 ngày.'}</p></section>
    <section><h2>Tiến độ từng chủ đề</h2>${s.topics.map(x => `<div><p>${x.t.name}: ${x.learning + x.firm} trên ${x.total} đã học</p><div class="bar"><i style="width:${x.learning / x.total * 100}%"></i><i style="width:${x.firm / x.total * 100}%"></i></div></div>`).join('')}<p class="key">Xanh dương: đang học. Xanh lá: đã nhớ qua ít nhất 2 lần ôn.</p></section>
    ${s.weak.length ? `<section><h2>Con hay quên</h2><p>${s.weak.map(w => `${w.label} (${w.miss} lần)`).join(', ')}</p></section>` : ''}
    <section><h2>Các ngày đã chơi</h2>${days.length ? `<table><tr><th>Ngày</th><th>Phút</th><th>Nhớ đúng ngay</th></tr>${days.map(d => { const v = Object.values(p.days[d]), sum = k => v.reduce((a, x) => a + x[k], 0); return `<tr><td>${dateOf(d)}</td><td>${Math.max(1, Math.round(sum('ms') / 6e4))}</td><td>${sum('ok')} trên ${sum('n')}</td></tr>`; }).join('')}</table>` : '<p>Chưa chơi ngày nào.</p>'}</section>`;
  }
  show('parent', `<div class="par"><div><div class="row"><h1>Góc phụ huynh</h1><button data-a="home" id="back">Về trang chơi</button></div>${body}
  <section><h2>Sao lưu tiến độ</h2><p>Tiến độ chỉ nằm trên máy này. Nên sao lưu mỗi tuần, nhất là trên iPhone, vì máy có thể tự xóa khi lâu không mở.</p><p class="msg" role="status">${msg}</p>
  <div class="row"><button data-a="copy" id="copy" ${st.kids.length ? '' : 'disabled'}>Chép bản sao lưu</button><button data-a="restore" id="restore">Khôi phục từ bản đã dán</button></div><label for="bk">Bản sao lưu<textarea id="bk" spellcheck="false" placeholder="Dán bản sao lưu vào đây để khôi phục"></textarea></label></section>
  ${p ? `<section><h2>Xóa dữ liệu</h2><div class="row">${del ? `<p>Xóa hết tiến độ của ${esc(p.name)}? Không lấy lại được nếu chưa sao lưu.</p><button data-a="del2" id="del2">Xóa hẳn</button><button data-a="nodel" id="nodel">Giữ lại</button>` : `<button data-a="del1" id="del1">Xóa tiến độ của ${esc(p.name)}</button>`}</div></section>` : ''}
  <section><h2>Nội dung để người lớn kiểm tra</h2>${C.TOPICS.map(t => { const it = C.ITEMS.filter(i => i.topic === t.id); return `<details><summary>${t.name} (${it.length})</summary><div class="scroll"><table>${it.map(i => i.word ? `<tr><td>${img(i.img).replace('<img', '<img width="28"')}</td><td lang="en">${i.word}</td><td class="ipa" style="font-size:16px">${i.ipa}</td><td>${i.vi}</td></tr>` : i.skill ? (q => `<tr><td><b>${i.label}</b><br>${i.rule}<br>Ví dụ: ${q.text} ${q.tip}</td></tr>`)(i.make()) : `<tr><td>${i.label} = ${i.value}</td><td>${i.value} : ${i.a} = ${i.b}</td></tr>`).join('')}</table></div></details>`; }).join('')}</section>
  <p class="note">Hình: Twemoji (giấy phép CC BY 4.0). Phông chữ: Baloo 2 (giấy phép OFL).</p></div></div>`);
}
async function backup() {
  const t = JSON.stringify({ app: 'dao-nho', v: 1, kids: st.kids }), ta = document.getElementById('bk');
  ta.value = t; let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; ta.select(); }
  document.querySelector('.par .msg').textContent = ok ? 'Đã chép. Dán vào Ghi chú hoặc gửi cho chính mình để giữ.' : 'Hãy bấm giữ ô bên dưới rồi chọn Chép.';
}
function restore() {
  let kids = [];
  try { const x = JSON.parse(document.getElementById('bk').value); if (x.app === 'dao-nho' && Array.isArray(x.kids)) kids = x.kids.map(E.cleanProfile).filter(Boolean); } catch { /* báo bên dưới */ }
  if (!kids.length) return void (document.querySelector('.par .msg').textContent = 'Bản sao lưu không đúng. Hãy chép lại toàn bộ rồi dán lần nữa.');
  // Trùng bạn chơi thì giữ bản có nhiều sao hơn, để không lỡ ghi đè tiến độ mới bằng bản cũ
  for (const k of kids) { const n = st.kids.findIndex(x => x.id === k.id); if (n < 0) st.kids.push(k); else if (k.stars > st.kids[n].stars) st.kids[n] = k; }
  st.cur ||= st.kids[0].id; save(); parentPage('Đã khôi phục.');
}

// ---- Bấm nút ----
const act = {
  home, gate, add: () => addKid(), kids: chooseKid,
  kid: b => { st.cur = b.dataset.id; save(); home(); },
  av: b => { pick = b.dataset.c; app.querySelectorAll('[data-a=av]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
  play: b => start(b.dataset.s), quit: () => { tick(); save(); home(); },
  next: () => { clearTimeout(S.auto); next(); }, say: b => speak(b.dataset.t),
  sound: b => { st.sound = !st.sound; save(); if (!st.sound) self.speechSynthesis?.cancel(); b.textContent = st.sound ? '♪' : '–'; b.setAttribute('aria-pressed', st.sound); },
  opt: b => check(b.dataset.v === String(S.q.answer), b), key: b => press(b.dataset.v), tile: b => tile(+b.dataset.n),
  del: () => { if (!S.lock) { S.in = S.in.slice(0, -1); drawIn(); } }, undo: () => { if (!S.lock) { S.in = S.in.slice(0, -1); S.used.pop(); drawIn(); } },
  enter: () => { if (S.in) check(+S.in === S.q.answer); }, pair: pairTap,
  par: b => { parId = b.dataset.id; del = false; parentPage(); }, copy: backup, restore,
  del1: () => { del = true; parentPage(); }, nodel: () => { del = false; parentPage(); },
  del2: () => { del = false; st.kids = st.kids.filter(k => k.id !== parId); if (st.cur === parId) st.cur = st.kids[0]?.id || null; parId = null; save(); parentPage('Đã xóa.'); },
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) act[b.dataset.a](b); });
app.addEventListener('submit', e => {
  e.preventDefault(); const err = document.getElementById('err');
  if (e.target.id === 'f-add') {
    const name = document.getElementById('nick').value.trim(); if (!name) return void (err.textContent = 'Con nhập biệt danh nhé.');
    const p = E.newProfile(name, pick); st.kids.push(p); st.cur = p.id; save(); home();
  } else {
    const age = new Date().getFullYear() - +document.getElementById('yob').value;
    if (age >= 20 && age <= 100) { parId = st.cur; del = false; parentPage(); } else err.textContent = 'Phần này dành cho người lớn.';
  }
});
addEventListener('keydown', e => {
  if (view !== 'ask' || S?.lock || e.ctrlKey || e.metaKey || !document.getElementById('enter')) return;
  if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') act.del(); else if (e.key === 'Enter' && !e.target.closest?.('button')) act.enter();
});

home();
if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
}
