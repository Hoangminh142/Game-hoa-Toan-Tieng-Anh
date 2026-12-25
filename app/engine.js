// Luật chơi: nhắc lại cách quãng, cứu bạn thú, tự vừa sức, câu không trùng, báo cáo. Không đụng giao diện.
(function (root) {
  const C = root.Content || require('./content.js');
  const STEPS = [1, 3, 7, 16, 35], PER_DAY = 2, NEW_PER_RUN = 3;
  const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const newProfile = (name, face) => ({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), name, face, g: 0, items: {}, lv: {}, lost: {}, saved: 0, runs: [], seen: [], cur: null });

  const subjects = s => s === 'mix' ? ['toan'] : [s];                       // tab kết hợp dùng bài Toán
  const pool = (g, s) => C.ITEMS.filter(i => C.topicOf[i.topic].g === g && subjects(s).includes(C.topicOf[i.topic].subj) && !(s === 'mix' && C.topicOf[i.topic].noMix));
  const runsToday = (p, today) => p.runs.filter(r => r.day === today).length;

  // Chọn câu cho một chuyến: bạn lạc trước, rồi câu đến hạn, rồi câu lâu chưa gặp; bài mới để ở chặng gặp Rùa.
  function plan(p, g, s, today) {
    const all = pool(g, s), [nb, nt, nc] = C.GRADES[g].quiz;
    const seen = shuffle(all.filter(i => p.items[i.id])).sort((a, b) => {
      const A = p.items[a.id], B = p.items[b.id], rank = (i, it) => p.lost[i.id] !== undefined && p.lost[i.id] < today ? 0 : it.due <= today ? 1 : 2;
      return rank(a, A) - rank(b, B) || A.last - B.last;
    });
    const fresh = all.filter(i => !p.items[i.id]);
    // chủ đề mới: chủ đề ít được gặp nhất còn mục chưa học
    const count = t => seen.filter(i => i.topic === t).length;
    const topics = [...new Set(fresh.map(i => i.topic))].sort((a, b) => count(a) - count(b));
    const topic = topics[0] || all[Math.floor(Math.random() * all.length)].topic;
    const isNew = fresh.length > 0;
    const teach = shuffle(isNew ? fresh.filter(i => i.topic === topic) : all.filter(i => i.topic === topic)).slice(0, NEW_PER_RUN);
    const others = [...seen, ...shuffle(fresh)].filter(i => !teach.includes(i));
    const take = (list, n) => Array.from({ length: n }, (_, k) => list[k % list.length].id);
    const bridge = take(others, nb);
    const turtle = take(teach, nt);
    const rest = others.filter(i => !bridge.includes(i.id));
    const cave = shuffle(take([...teach, ...rest, ...others], nc));
    const q = (ids, stage) => ids.map(id => ({ k: 'ask', id, stage }));
    const pieces = (steps, at) => { for (const [n, piece] of [...at].reverse()) steps.splice(n, 0, { k: 'piece', piece }); return steps; };
    return [{ k: 'start', stage: 1 },
      ...pieces(q(bridge, 2), [[Math.ceil(nb / 2), 1], [nb, 2]]),
      { k: 'teach', topic, stage: 3 }, ...pieces(q(turtle, 3), [[nt, 3]]),
      ...pieces(q(cave, 4), [[Math.ceil(nc / 2), 4], [nc, 5]])];
  }

  function startRun(p, g, s, today, now = Date.now()) {
    p.cur = { g, s, day: today, steps: plan(p, g, s, today), i: 0, pieces: 0, ms: 0, n: 0, ok: 0, rescued: 0, lost: 0, tries: {}, q: null, t: now };
    return p.cur;
  }

  const level = (p, topic) => p.lv[topic]?.[0] || 1;
  // Lấy câu chưa gặp gần đây; gặp hết rồi thì lấy câu gặp lâu nhất.
  function question(p, run, step) {
    const item = C.byId[step.id], lv = level(p, item.topic); let best = null;
    for (let n = 0; n < 30; n++) {
      const q = item.make(lv, run.s === 'mix'), key = step.id + '|' + hash(q.q + (q.opts ? q.a : '') + (q.listen ? 'n' : '') + (q.tiles ? 't' : '')), age = p.seen.lastIndexOf(key);
      if (!best || age < best.age) best = { q, key, age };
      if (age < 0) break;
    }
    p.seen = [...p.seen, best.key].slice(-200);
    return { ...best.q, lv, help: (run.tries[step.id] || 0) >= 2 };
  }
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };

  const norm = v => String(v).trim().toLowerCase().replace(/\./g, ',').replace(/^(-?\d+),(\d*?)0+$/, '$1,$2').replace(/,$/, '');
  const isRight = (q, v) => q.opts || q.tiles ? v === q.a : norm(v) === norm(q.a);

  // Ghi một câu trả lời. helped = sai câu Tiếng Anh nhưng làm đúng bản Tiếng Việt: không tính là yếu Toán.
  function answer(p, run, step, ok, today, helped = false) {
    const id = step.id, item = C.byId[id], first = !run.tries[id];
    let it = p.items[id];
    if (!ok) run.tries[id] = (run.tries[id] || 0) + 1;
    const res = { rescued: false, lost: false };
    if (first) {
      run.n++; if (ok) run.ok++;
      const lv = p.lv[item.topic] ||= [1, 0];                                 // [mức, chuỗi đúng(+) hoặc sai(−)]
      if (!helped) lv[1] = ok ? Math.max(1, lv[1] + 1) : Math.min(-1, lv[1] - 1);
      if (lv[1] >= 3 && lv[0] < 3) { lv[0]++; lv[1] = 0; }
      if (lv[1] <= -2 && lv[0] > 1) { lv[0]--; lv[1] = 0; }
    }
    if (ok && first && p.lost[id] !== undefined && p.lost[id] < today) { delete p.lost[id]; p.saved++; run.rescued++; res.rescued = true; }
    if (!ok && !helped && p.lost[id] === undefined) { p.lost[id] = today; run.lost++; res.lost = true; }
    if (!it) it = p.items[id] = { box: 1, due: today + 1, last: today, miss: ok ? 0 : 1 };
    else if (!ok && !helped) { it.box = 1; it.miss++; it.due = today + 1; it.last = today; }
    else if (first && it.last !== today) { it.box = ok ? Math.min(it.box + 1, STEPS.length) : 1; it.due = today + STEPS[it.box - 1]; it.last = today; }
    // sai lần đầu thì gặp lại câu đó sau vài câu, dưới dạng khác
    if (!ok && !helped && run.tries[id] === 1) {
      let at = run.i + 1; while (at < run.steps.length && at < run.i + 3 && run.steps[at].k === 'ask') at++;
      run.steps.splice(at, 0, { k: 'ask', id, stage: step.stage });
    }
    return res;
  }

  // Gần hết giờ thì bỏ bớt câu ở chặng vào hang, bé vẫn nhận đủ mảnh.
  function trim(run) {
    if (run.ms < C.GRADES[run.g].minutes * 60e3 * .85) return;
    run.steps = run.steps.filter((x, n) => n <= run.i || x.k !== 'ask');
  }

  function finish(p, today, now = Date.now()) {
    const r = p.cur;
    p.runs.push({ t: now, day: r.day, g: r.g, s: r.s, min: Math.max(1, Math.round(r.ms / 6e4)), n: r.n, ok: r.ok, rescued: r.rescued });
    p.runs = p.runs.slice(-300); p.cur = null;
    return p.runs.at(-1);
  }

  function report(p, today, days) {
    const runs = days === 0 ? p.runs.slice(-1) : p.runs.filter(r => r.day > today - days);
    const sum = (l, k) => l.reduce((a, r) => a + r[k], 0);
    const by = s => { const l = runs.filter(r => r.s === s); return { s, runs: l.length, n: sum(l, 'n'), ok: sum(l, 'ok') }; };
    const known = Object.entries(p.items).filter(([id]) => C.byId[id]);
    return {
      runs: runs.length, min: sum(runs, 'min'), n: sum(runs, 'n'), ok: sum(runs, 'ok'), rescued: sum(runs, 'rescued'), days: [...new Set(runs.map(r => r.day))],
      subj: ['toan', 'anh', 'mix'].map(by).filter(x => x.runs),
      firm: known.filter(([, v]) => v.box >= 3).map(([id]) => C.byId[id].label),
      weak: known.filter(([, v]) => v.miss > 0 && v.box < 3).sort((a, b) => b[1].miss - a[1].miss).slice(0, 5).map(([id]) => C.byId[id].label),
      waiting: Object.keys(p.lost).filter(id => C.byId[id]).length,
    };
  }

  const E = { STEPS, PER_DAY, dayNum, shuffle, newProfile, pool, runsToday, plan, startRun, level, question, isRight, answer, trim, finish, report };
  root.Engine = E;
  if (typeof module !== 'undefined') module.exports = E;
})(typeof self !== 'undefined' ? self : globalThis);
