const test = require('node:test'), assert = require('node:assert');
const C = require('../app/content.js'), E = require('../app/engine.js');
const fs = require('fs'), path = require('path');

test('mã mục không trùng, hình đều có', () => {
  assert.equal(new Set(C.ITEMS.map(i => i.id)).size, C.ITEMS.length);
  for (const i of [...C.ITEMS.filter(i => i.img).map(i => i.img), ...C.FRIENDS, ...C.AVATARS]) assert.ok(fs.existsSync(path.join(__dirname, '../app/img', i + '.svg')), i);
});

test('đáp án bảng nhân đúng khi cộng lặp lại', () => {
  for (const i of C.ITEMS.filter(i => i.topic === 'nhan')) {
    let s = 0; for (let k = 0; k < i.b; k++) s += i.a;
    assert.equal(i.value, s); assert.ok(i.tip.endsWith('= ' + s));
  }
});

test('đáp án chu vi đúng khi cộng từng cạnh trên hình', () => {
  for (const s of C.ITEMS.filter(i => i.skill)) for (let n = 0; n < 500; n++) {
    const q = s.make(), f = q.fig; let want;
    if (s.id === 'chuvi-tamgiac') { const [a, b, c] = f.s; assert.ok(a + b > c && a + c > b && b + c > a); want = a + b + c; }
    else if (s.id === 'chuvi-hvnguoc') { const cv = +q.text.match(/chu vi (\d+)/)[1]; assert.equal(q.value * 4, cv); want = q.value; }
    else if (s.id === 'chuvi-gapdoi') { const [, r, k] = q.text.match(/rộng (\d+) cm.*gấp (\d+)/).map(Number); want = r + r + r * k + r * k; }
    else want = f.w + f.w + f.h + f.h;
    assert.equal(q.value, want);
    const o = E.options(q.value, q.near); assert.equal(new Set(o).size, 4); assert.ok(o.includes(q.value) && o.every(v => v > 0));
  }
});

test('câu trắc nghiệm có đúng 1 đáp án đúng', () => {
  for (const i of C.ITEMS) for (let n = 0; n < 50; n++) {
    const q = E.makeQuestion({ id: i.id }, i.word ? 'word' : 'choice');
    assert.equal(q.opts.filter(o => (o.word || o) === q.answer).length, 1); assert.equal(q.opts.length, 4);
  }
});

test('nhắc lại sau 1, 3, 7, 16, 35 ngày; sai thì về 1 ngày', () => {
  const p = E.newProfile('A', C.AVATARS[0]), id = 'school-book'; let d = 20000;
  E.grade(p, id, true, d);
  for (const gap of [1, 3, 7, 16, 35, 35]) { assert.equal(p.items[id].due - d, gap); d += gap; assert.ok(E.grade(p, id, true, d)); }
  assert.equal(E.grade(p, id, false, d), false, 'trả lời lại trong ngày không đổi lịch');
  d += 35; E.grade(p, id, false, d); assert.equal(p.items[id].due - d, 1);
});

test('giới hạn phần mới và giảm khi còn nhiều câu ôn', () => {
  const p = E.newProfile('A', C.AVATARS[0]);
  assert.equal(E.pickNew(p, 'anh', 20000, 0).length, 5);
  assert.equal(E.pickNew(p, 'anh', 20000, 6).length, 2);
  assert.equal(E.pickNew(p, 'anh', 20000, 9).length, 0);
  for (const id of E.pickNew(p, 'anh', 20000, 0)) E.grade(p, id, true, 20000);
  assert.equal(E.pickNew(p, 'anh', 20000, 0).length, 0, 'không học thêm từ mới trong cùng ngày');
  assert.ok(E.pickNew(p, 'anh', 20001, 0).every(id => id.startsWith('body')));
});

test('học đều 60 ngày thì gặp hết nội dung, buổi không quá dài', () => {
  const p = E.newProfile('A', C.AVATARS[0]);
  for (let d = 20000; d < 20060; d++) for (const s of ['toan', 'anh']) {
    const st = E.buildSession(p, s, d); assert.ok(st.length <= 26, 'quá dài: ' + st.length);
    for (const x of st) if (x.k === 'ask') { assert.ok(E.makeQuestion(x, E.modeFor(p, x, true)).answer); E.grade(p, x.id, Math.random() < .85, d); }
  }
  assert.equal(Object.keys(p.items).length, C.ITEMS.length); assert.ok(E.stats(p).long.n > 0);
});

test('sao lưu rồi khôi phục giữ nguyên, dữ liệu lạ bị loại', () => {
  const p = E.newProfile('Bé', C.AVATARS[0]); E.grade(p, 'body-eye', true, 20000);
  assert.deepEqual(E.cleanProfile(JSON.parse(JSON.stringify(p))), p);
  assert.equal(E.cleanProfile({ name: 'x', avatar: '"><img>', id: 'p1' }), null);
  assert.equal(E.cleanProfile(null), null);
});
