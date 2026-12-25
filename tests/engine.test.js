const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const C = require('../app/content.js'), E = require('../app/engine.js');
const dec = s => +s.replace(',', '.');

test('mỗi câu có đáp án hợp lệ, lựa chọn không trùng, hình đều có', () => {
  assert.equal(new Set(C.ITEMS.map(i => i.id)).size, C.ITEMS.length);
  for (const i of C.ITEMS) for (const lv of [1, 2, 3]) for (const mix of [false, true]) for (let n = 0; n < 60; n++) {
    const q = i.make(lv, mix);
    assert.ok(q.a !== '' && !/NaN|undefined|null/.test(q.q + q.a + q.hint + (q.vi || '') + (q.say || '')), i.id + ' ' + q.q);
    if (q.opts) { assert.equal(new Set(q.opts).size, q.opts.length, i.id); assert.equal(q.opts.filter(o => o === q.a).length, 1, i.id + q.q); }
    if (q.pad) assert.ok(dec(q.a) >= 0 && /^\d+(,\d{1,2})?$/.test(q.a), i.id + ' ' + q.a);
    if (q.tiles) assert.equal([...q.tiles].sort().join(), [...q.a].sort().join());
    for (const m of (q.q + (q.faces || []).join('')).matchAll(/img\/(\w+)\.svg/g)) assert.ok(fs.existsSync(path.join(__dirname, '../app/img', m[1] + '.svg')), m[1]);
  }
});

test('phép tính trong đề khớp đáp án', () => {
  for (const i of C.ITEMS.filter(i => C.topicOf[i.topic].subj === 'toan')) for (const lv of [1, 2, 3]) for (let n = 0; n < 200; n++) {
    const q = i.make(lv, false), m = q.q.match(/class="big">([\d,]+) ([+−×:]) ([\d,]+) = \?</);
    if (!m) continue;
    const a = dec(m[1]), b = dec(m[3]), want = { '+': a + b, '−': a - b, '×': a * b, ':': a / b }[m[2]];
    assert.ok(Math.abs(want - dec(q.a)) < 1e-9, q.q + ' ' + q.a);
  }
});

test('một chuyến đủ 5 mảnh, đủ cho cả 3 lớp và 3 môn', () => {
  for (const g of [1, 3, 5]) for (const s of ['toan', 'anh', 'mix']) {
    const p = E.newProfile('A', '1f430'), steps = E.plan(p, g, s, 100);
    assert.deepEqual(steps.filter(x => x.k === 'piece').map(x => x.piece), [1, 2, 3, 4, 5]);
    assert.ok(steps.filter(x => x.k === 'ask').every(x => C.byId[x.id]));
  }
});

test('sai thì bạn bị lạc, hôm sau đúng thì cứu được; câu quay lại trong chuyến', () => {
  const p = E.newProfile('A', '1f430'), run = E.startRun(p, 3, 'toan', 100);
  run.i = run.steps.findIndex(x => x.k === 'ask'); const step = run.steps[run.i], len = run.steps.length;
  assert.ok(E.answer(p, run, step, false, 100).lost); assert.equal(run.steps.length, len + 1);
  assert.equal(E.answer(p, run, step, true, 100).rescued, false, 'cùng ngày chưa cứu');
  const next = E.startRun(p, 3, 'toan', 101);
  const ask = next.steps.find(x => x.k === 'ask'); assert.equal(ask.id, step.id, 'bạn lạc được hỏi trước');
  assert.ok(E.answer(p, next, ask, true, 101).rescued); assert.equal(p.saved, 1);
});

test('độ khó tăng sau 3 câu đúng, giảm sau 2 câu sai', () => {
  const p = E.newProfile('A', '1f430'), run = E.startRun(p, 3, 'toan', 100), ids = C.ITEMS.filter(i => i.topic === 'nhan').map(i => i.id);
  for (const id of ids.slice(0, 3)) E.answer(p, run, { id }, true, 100);
  assert.equal(E.level(p, 'nhan'), 2);
  for (const id of ids.slice(3, 5)) E.answer(p, run, { id }, false, 100);
  assert.equal(E.level(p, 'nhan'), 1);
});

test('chơi 30 ngày: câu không trùng liền nhau, báo cáo có số', () => {
  for (const g of [1, 3, 5]) {
    const p = E.newProfile('A', '1f430');
    for (let d = 100; d < 130; d++) for (const s of ['toan', 'anh']) {
      const run = E.startRun(p, g, s, d);
      for (; run.i < run.steps.length; run.i++) { const st = run.steps[run.i]; if (st.k !== 'ask') continue; E.question(p, run, st); E.answer(p, run, st, Math.random() < .85, d); }
      assert.ok(run.steps.length < 40); E.finish(p, d);
    }
    const r = E.report(p, 129, 7); assert.equal(r.runs, 14); assert.ok(r.ok <= r.n && r.n > 0);
    assert.equal(E.report(p, 129, 0).runs, 1);
  }
});

test('so đáp án số thập phân', () => {
  const q = { a: '7,5', pad: true };
  for (const v of ['7,5', '7.5', '7,50']) assert.ok(E.isRight(q, v), v);
  assert.ok(E.isRight({ a: '100', pad: true }, '100')); assert.ok(!E.isRight({ a: '10', pad: true }, '1'));
});

test('bé luôn đúng thì sớm nhất ngày 5 mới "nhớ chắc"', () => {
  for (const g of [1, 3, 5]) for (let n = 0; n < 30; n++) {
    const p = E.newProfile('A', '1f430');
    for (let d = 1; d <= 6; d++) {
      for (let k = 0; k < E.PER_DAY; k++) { const run = E.startRun(p, g, 'toan', d); for (; run.i < run.steps.length; run.i++) if (run.steps[run.i].k === 'ask') E.answer(p, run, run.steps[run.i], true, d); E.finish(p, d); }
      const firm = E.report(p, d, 7).firm.length;
      if (d < 5) assert.equal(firm, 0, `lớp ${g} ngày ${d}`); else if (d === 6) assert.ok(firm > 0, `lớp ${g} phải có câu nhớ chắc`);
    }
  }
});

test('đúng sớm hơn lịch thì giữ bậc, đúng đúng hẹn mới lên bậc', () => {
  const p = E.newProfile('A', '1f430'), step = { id: 'nhan-6x2' }, at = d => E.answer(p, E.startRun(p, 3, 'toan', d), step, true, d);
  at(1); at(2); assert.deepEqual([p.items[step.id].box, p.items[step.id].due], [2, 5]);
  at(3); assert.deepEqual([p.items[step.id].box, p.items[step.id].due], [2, 5]);
  at(5); assert.equal(p.items[step.id].box, 3);
});

test('tab kết hợp: phải hỏi lại bằng Tiếng Việt thì không tính đúng ngay', () => {
  const p = E.newProfile('A', '1f430'), run = E.startRun(p, 3, 'mix', 1), [a, b] = C.ITEMS.filter(i => i.topic === 'nhan');
  E.answer(p, run, { id: a.id }, true, 1, true); E.answer(p, run, { id: b.id }, true, 1);
  assert.deepEqual([run.n, run.ok], [2, 1]); assert.equal(p.lost[a.id], undefined);
});

test('sao lưu, xóa, khôi phục: đủ hồ sơ; dữ liệu lạ bị bỏ', () => {
  const faces = ['1f430'], p = E.newProfile('A', '1f430'); p.g = 3;
  for (const d of [1, 2]) { const run = E.startRun(p, 3, 'toan', d); for (; run.i < run.steps.length; run.i++) if (run.steps[run.i].k === 'ask') { E.question(p, run, run.steps[run.i]); E.answer(p, run, run.steps[run.i], run.i % 3 > 0, d); } E.finish(p, d); p.runs.at(-1).coins = 2; }
  const back = E.cleanProfile(JSON.parse(JSON.stringify(p)), faces); assert.deepEqual(back, p);
  assert.deepEqual(E.mergeKids([], [back]), [p]);
  const newer = { ...p, runs: [...p.runs, { ...p.runs[0], t: Date.now() + 1e6 }] };
  assert.equal(E.mergeKids([newer], [back])[0], newer, 'không ghi đè bản mới bằng bản cũ'); assert.equal(E.mergeKids([back], [newer])[0], newer);
  for (const bad of [null, {}, { id: 'p1"><img', name: 'x' }, { id: 'p1', name: 5 }]) assert.equal(E.cleanProfile(bad, faces), null);
  const odd = E.cleanProfile({ id: 'p1', name: 'x', face: '"><b>', g: 9, items: { constructor: {}, 'nhan-6x2': { box: '<b>' } }, runs: [{ t: 1, g: '<b>' }], lost: { __proto__x: 1 } }, faces);
  assert.deepEqual([odd.face, odd.g, odd.items, odd.runs, odd.lost], ['1f430', 0, {}, [], {}]);
});
