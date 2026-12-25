// Lịch nhắc lại, chọn câu cho một buổi, và số liệu cho phụ huynh. Không đụng tới giao diện.
(function (root) {
  const C = root.Content || require('./content.js');
  const STEPS = [1, 3, 7, 16, 35];          // số ngày tới lần hỏi kế tiếp
  const MAX_REVIEW = 12, SUBJ_MS = 5 * 60e3; // 5 phút mỗi môn, 10 phút mỗi ngày
  const STARS_PER_FRIEND = 8;

  const dayNum = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const newProfile = (name, avatar) => ({ id: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4), name, avatar, stars: 0, items: {}, log: [], days: {} });

  const dayOf = (p, subj, today) => {
    const d = p.days[today] ||= {};
    return d[subj] ||= { ms: 0, done: false, n: 0, ok: 0 };
  };

  // Ghi câu trả lời đầu tiên trong ngày. Trả lời lại trong cùng ngày không đổi lịch.
  function grade(p, id, ok, today) {
    const it = p.items[id];
    const d = dayOf(p, C.subjOf(id), today);
    if (!it) {
      p.items[id] = { box: 1, due: today + STEPS[0], last: today, first: today, miss: ok ? 0 : 1 };
      d.n++; if (ok) { d.ok++; p.stars += 1; }
      return true;
    }
    if (it.last === today) return false;
    p.log.push([today, id, today - it.last, ok ? 1 : 0]);
    it.box = ok ? Math.min(it.box + 1, STEPS.length) : 1;
    if (!ok) it.miss++;
    it.due = today + STEPS[it.box - 1];
    it.last = today;
    d.n++; if (ok) { d.ok++; p.stars += 2; }
    return true;
  }

  const inSubj = subj => C.ITEMS.filter(i => C.topicOf[i.topic].subj === subj);
  const dueList = (p, subj, today) => inSubj(subj).filter(i => p.items[i.id] && p.items[i.id].due <= today)
    .sort((x, y) => p.items[y.id].miss - p.items[x.id].miss || p.items[x.id].due - p.items[y.id].due).map(i => i.id);

  function pickNew(p, subj, today, dueCount) {
    const open = C.TOPICS.filter(t => t.subj === subj).map(t => {
      const all = C.ITEMS.filter(i => i.topic === t.id);
      const seen = all.filter(i => p.items[i.id]);
      return { t, fresh: all.filter(i => !p.items[i.id]), days: new Set(seen.map(i => p.items[i.id].first)).size,
        todayN: seen.filter(i => p.items[i.id].first === today).length };
    });
    const cur = open.find(o => o.todayN) || open.filter(o => o.fresh.length).sort((a, b) => a.days - b.days)[0];
    if (!cur || dueCount > 8) return [];
    const quota = dueCount > 5 ? Math.min(2, cur.t.perDay) : cur.t.perDay;
    return cur.fresh.slice(0, Math.max(0, quota - cur.todayN)).map(i => i.id);
  }

  function buildSession(p, subj, today) {
    const due = dueList(p, subj, today), review = due.slice(0, MAX_REVIEW);
    const fresh = pickNew(p, subj, today, due.length);
    const steps = shuffle(review).map(id => ({ k: 'ask', id, round: 'review' }));
    for (const id of fresh) steps.push({ k: 'teach', id }, { k: 'ask', id, round: 'first' });
    if (fresh.length && C.byId[fresh[0]].skill) steps.push({ k: 'ask', id: fresh[0], round: 'again' }, { k: 'ask', id: fresh[0], round: 'again' });
    else steps.push(...shuffle(fresh).map(id => ({ k: 'ask', id, round: 'again' })));
    const vals = new Set(), pair = [];
    for (const id of [...fresh, ...shuffle(review)]) {
      const i = C.byId[id], v = i.skill ? null : i.word || i.value;
      if (v && !vals.has(v) && pair.length < 5) { vals.add(v); pair.push(id); }
    }
    if (pair.length >= 3) steps.push({ k: 'pairs', ids: pair });
    return steps;
  }

  // Chọn cách hỏi: càng nhớ lâu thì càng phải tự nhớ ra, không chọn sẵn.
  function modeFor(p, step, canSpeak) {
    const i = C.byId[step.id], box = p.items[step.id]?.box || 0;
    const recall = step.round === 'again' || (step.round === 'review' && box >= 2);
    if (i.skill) return step.round === 'first' ? 'choice' : 'type';
    if (i.word) {
      if (step.round === 'review' && box >= 2) return 'spell';
      if (step.round === 'again') return 'word';
      return canSpeak ? 'listen' : 'word';
    }
    if (step.round === 'review' && box >= 2 && Math.random() < .5) return 'divide';
    return recall ? 'type' : 'choice';
  }

  function options(value, near) {
    const s = new Set([value]);
    for (const n of near) if (s.size < 4 && n > 0) s.add(n);
    for (let k = 1; s.size < 4; k++) { s.add(value + k); if (s.size < 4 && value - k > 0) s.add(value - k); }
    return shuffle([...s]);
  }

  // Tạo một câu hỏi cụ thể từ một bước
  function makeQuestion(step, mode) {
    const i = C.byId[step.id];
    if (i.skill) { const q = i.make(); return { mode, ...q, answer: q.value, opts: mode === 'choice' ? options(q.value, q.near) : null }; }
    if (i.word) {
      const mates = shuffle(C.ITEMS.filter(x => x.topic === i.topic && x.id !== i.id)).slice(0, 3);
      return { mode, answer: i.word, img: i.img, vi: i.vi, opts: shuffle([i, ...mates]), letters: shuffle([...i.word.replace(' ', '')]), tip: `${i.word} nghĩa là ${i.vi}` };
    }
    if (mode === 'divide') return { mode, big: `${i.value} : ${i.a} = ?`, answer: i.b, tip: `${i.a} × ${i.b} = ${i.value}, nên ${i.value} : ${i.a} = ${i.b}` };
    return { mode, big: `${i.label} = ?`, answer: i.value, tip: i.tip,
      opts: mode === 'choice' ? options(i.value, shuffle([i.value + i.a, i.value - i.a, i.value + i.b, i.value - i.b])) : null };
  }

  const nextDue = (p, today) => { const d = Object.values(p.items).map(i => i.due).filter(x => x > today); return d.length ? Math.min(...d) - today : null; };
  const friends = p => Math.min(C.FRIENDS.length, Math.floor(p.stars / STARS_PER_FRIEND));

  function stats(p) {
    const long = p.log.filter(l => l[2] >= 7);
    return {
      long: { n: long.length, ok: long.filter(l => l[3]).length },
      topics: C.TOPICS.map(t => {
        const all = C.ITEMS.filter(i => i.topic === t.id), st = all.map(i => p.items[i.id]).filter(Boolean);
        return { t, total: all.length, learning: st.filter(s => s.box < 3).length, firm: st.filter(s => s.box >= 3).length };
      }),
      weak: Object.entries(p.items).filter(([id, s]) => s.miss > 0 && C.byId[id]).sort((a, b) => b[1].miss - a[1].miss).slice(0, 6).map(([id, s]) => ({ label: C.byId[id].label, miss: s.miss })),
    };
  }

  // Bản sao lưu: chỉ nhận đúng kiểu dữ liệu, bỏ mọi thứ lạ
  const int = (v, lo = 0, hi = 1e6) => Number.isInteger(v) && v >= lo && v <= hi;
  function cleanProfile(x) {
    if (!x || typeof x !== 'object' || typeof x.name !== 'string' || !C.AVATARS.includes(x.avatar) || !/^p[a-z0-9]{1,30}$/.test(x.id)) return null;
    const p = { id: x.id, name: x.name.slice(0, 16), avatar: x.avatar, stars: int(x.stars) ? x.stars : 0, items: {}, log: [], days: {} };
    for (const [id, s] of Object.entries(x.items || {})) if (C.byId[id] && s && int(s.box, 1, STEPS.length) && int(s.due) && int(s.last) && int(s.first) && int(s.miss)) p.items[id] = { box: s.box, due: s.due, last: s.last, first: s.first, miss: s.miss };
    for (const l of Array.isArray(x.log) ? x.log : []) if (Array.isArray(l) && int(l[0]) && C.byId[l[1]] && int(l[2]) && int(l[3], 0, 1)) p.log.push(l.slice(0, 4));
    for (const [d, v] of Object.entries(x.days || {})) if (/^\d{4,6}$/.test(d) && v) for (const s of ['toan', 'anh']) {
      const e = v[s]; if (e && Number.isFinite(e.ms) && int(e.n) && int(e.ok)) (p.days[d] ||= {})[s] = { ms: e.ms, done: !!e.done, n: e.n, ok: e.ok };
    }
    return p;
  }

  const E = { STEPS, SUBJ_MS, STARS_PER_FRIEND, dayNum, shuffle, newProfile, dayOf, grade, dueList, pickNew, buildSession, modeFor, makeQuestion, options, nextDue, friends, stats, cleanProfile };
  root.Engine = E;
  if (typeof module !== 'undefined') module.exports = E;
})(typeof self !== 'undefined' ? self : globalThis);
