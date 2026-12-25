// Người máy chơi thử trên trình duyệt thật (điện thoại và laptop). Chạy: node tests/play.js [thư mục ảnh] [phone hoặc laptop]; mở hai lệnh song song thì nhanh gấp đôi
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../app'), out = process.argv[2];
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(d && f.endsWith('app.js') ? String(d).trim().replace(/^\{|\}$/g, '') : d || ''); });
}); // bỏ ngoặc ngoài của app.js để bài thử đọc được trạng thái
const done = {};
let drove = false;
async function trip(page, s, wrongRate, shot) {
  await page.click(`#s-${s}`);
  for (let n = 0; n < 200; n++) {
    const now = await page.evaluate(() => ({ view, lock, wide: document.documentElement.scrollWidth > innerWidth, k: run()?.steps[run().i]?.k, q: Q && { a: Q.a, opts: !!Q.opts, tiles: !!Q.tiles, listen: !!Q.listen } }));
    assert.ok(!now.wide, 'tràn ngang ' + s);
    if (now.view === 'end') return shot('end');
    if (now.view === 'wheel') { await takeBreak(page, shot); continue; }
    if (now.view === 'world') {
      if (!drove) { drove = true; await drive(page, shot); continue; }
      await shot('world-' + s + '-' + (await page.evaluate(() => run().g))); await page.evaluate(() => world.skip()); continue;
    }
    if (now.k !== 'ask' || now.lock) { await shot(now.lock ? 'feedback' : now.k); await page.click('#next', { timeout: 3000 }).catch(() => {}); continue; }
    const q = now.q, wrong = Math.random() < wrongRate;
    await shot(`${s}-${q.tiles ? 'tiles' : q.listen ? 'listen' : q.opts ? 'opts' : 'pad'}`);
    if (q.opts) { const vs = await page.$$eval('[data-a=opt]', b => b.map(x => x.dataset.v)); await page.click(`[data-a=opt][data-v="${wrong ? vs.find(v => v !== q.a) : q.a}"]`); }
    else if (q.tiles) { const cs = [...q.a]; if (wrong) cs.reverse(); for (const c of cs) await page.locator('.tiles button:not(.used)', { hasText: new RegExp(`^${c}$`) }).first().click(); }
    else { for (const c of wrong ? '999' : q.a) await page.click(`[data-a=key][data-v="${c}"]`); await page.click('#enter'); }
  }
  throw Error('chuyến không kết thúc');
}
async function takeBreak(page, shot) {
  if (await page.$('#spin')) { await shot('wheel-due'); await page.click('#spin'); await page.clock.runFor(4200); }
  await shot('wheel-wait'); await page.clock.fastForward('10:01'); await page.clock.runFor(1000); await shot('wheel-done'); await page.click('#rested');
  if (await page.$('#resume')) await page.click('#resume');
}
// Đủ 10 phút thì dừng chơi, quay một lần, chờ đủ 10 phút mới chơi tiếp; tải lại trang không né được
async function wheelRules(page, shot) {
  await page.locator('[data-a=kid]').nth(2).click();
  await page.click('#lucky'); await shot('wheel-free'); await page.keyboard.press('Space'); await page.clock.runFor(4200);
  assert.ok(await page.$('#won .fb'), 'quay tự do phải ra việc'); assert.ok(!(await page.evaluate(() => kid().brk)), 'quay tự do không khóa game');
  await page.click('[data-a=home]'); await page.click('#s-anh'); await page.click('#next');
  await page.evaluate(() => { kid().play = 10 * 60e3 - 4000; kid().seenAt = Date.now(); }); // không chờ 10 phút thật
  await page.clock.runFor(2000); assert.equal(await page.evaluate(() => view), 'world', 'chưa đủ 10 phút thì còn chơi');
  await page.clock.runFor(3000); assert.equal(await page.evaluate(() => view), 'wheel', 'đủ 10 phút phải ra vòng xoay');
  assert.ok(!(await page.$('#s-toan')));
  await page.click('#spin'); await page.clock.runFor(4200);
  const task = await page.evaluate(() => kid().brk.task);
  await page.reload(); await page.locator('[data-a=kid]').nth(2).click();
  assert.equal(await page.evaluate(() => view), 'wheel'); assert.equal(await page.evaluate(() => kid().brk.task), task); assert.ok(!(await page.$('#spin'))); assert.ok(!(await page.$('#rested')));
  assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'vòng xoay tràn ngang');
  assert.equal(await page.evaluate(() => innerWidth), page.viewportSize().width, 'vòng xoay làm trang bị rộng ra');
  await takeBreak(page, shot); assert.equal(await page.evaluate(() => kid().brk), null); assert.equal(await page.evaluate(() => view), 'world', 'nghỉ xong đi tiếp chuyến dở');
  await page.click('[data-a=pause]');
}
// Lái thật bằng bàn phím và cần cảm ứng: bạn thú phải chạy, nhảy và chạm tới rương
async function drive(page, shot) {
  const pos = () => page.evaluate(() => ({ z: world.pos.z, y: world.pos.y, x: world.pos.x }));
  const a = await pos();
  await page.keyboard.down('ArrowUp'); await page.clock.runFor(500); await page.keyboard.up('ArrowUp');
  const b = await pos(); assert.ok(b.z < a.z - 1, 'phím mũi tên phải chạy được');
  await page.keyboard.press('Space'); await page.clock.runFor(200); assert.ok((await pos()).y > .5, 'phím cách phải nhảy'); await shot('world-jump'); await page.clock.runFor(900);
  const box = await page.locator('#stick').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + box.width, cy);
  assert.ok(await page.evaluate(() => world.input.x > .9), 'cần điều khiển phải lái được'); // không đo vị trí: có thể vướng gốc cây
  await page.clock.runFor(300); await page.mouse.up(); assert.equal(await page.evaluate(() => world.input.x), 0);
  for (let i = 0; i < 40 && await page.evaluate(() => view === 'world'); i++) {
    const p = await pos();
    await page.keyboard.down('ArrowUp'); if (p.x > .5) await page.keyboard.down('ArrowLeft');
    await page.keyboard.press('Space'); await page.clock.runFor(400); await page.keyboard.up('ArrowUp'); await page.keyboard.up('ArrowLeft');
  }
  assert.equal(await page.evaluate(() => view), 'play', 'chạy tới rương phải mở được câu hỏi');
}
// Góc phụ huynh: chặn trẻ, đủ câu hỏi, sao lưu rồi xóa rồi khôi phục được
async function parents(page, shot) {
  await page.click('[data-a=who]'); await page.click('#par');
  await page.fill('#yob', '2020'); await page.click('.go'); assert.equal(await page.evaluate(() => view), 'gate', 'năm sinh của trẻ không vào được');
  await page.fill('#yob', '1985'); await page.click('.go'); await shot('parent');
  let items = 0;
  for (const g of [1, 3, 5]) {
    await page.click('#pg' + g); await page.$$eval('.par details', l => l.forEach(d => { d.open = true; }));
    items += await page.$$eval('.par details', l => l.reduce((n, d) => n + +d.querySelector('summary').textContent.match(/\((\d+)\)$/)[1], 0));
    assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'góc phụ huynh tràn ngang lớp ' + g); await shot('parent-lop' + g);
  }
  assert.equal(items, await page.evaluate(() => C.ITEMS.length), 'phải hiện đủ câu hỏi');
  await page.evaluate(() => st.kids.forEach(k => { k.cur = null; delete k.play; delete k.seenAt; delete k.brk; })); // chuyến dở không nằm trong bản sao lưu
  await page.click('#copy'); const text = await page.inputValue('#bk'), before = await page.evaluate(() => JSON.stringify(st.kids));
  for (let n = 3; n; n--) { await page.locator('[data-a=del1]').first().click(); if (n === 3) { await page.click('#nodel'); assert.equal(await page.evaluate(() => st.kids.length), 3); await page.locator('[data-a=del1]').first().click(); } await page.click('#del2'); }
  await page.reload(); assert.equal(await page.evaluate(() => st.kids.length), 0, 'xóa phải mất hẳn');
  await page.click('#par'); await page.fill('#yob', '1985'); await page.click('.go');
  await page.fill('#bk', 'linh tinh'); await page.click('#restore'); assert.equal(await page.evaluate(() => st.kids.length), 0);
  await page.fill('#bk', text); await page.click('#restore'); await page.reload();
  assert.equal(await page.evaluate(() => JSON.stringify(st.kids)), before, 'khôi phục phải đủ hồ sơ');
}
async function main() {
  await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const phone = { ...devices['iPhone SE'] }; delete phone.defaultBrowserType;
  for (const [name, opt] of [['phone', phone], ['laptop', { viewport: { width: 1366, height: 768 } }]].filter(([n]) => !process.argv[3] || n === process.argv[3])) {
    const ctx = await b.newContext(opt), page = await ctx.newPage(), errs = [];
    for (const k in done) delete done[k];
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await page.addInitScript(() => { Object.defineProperty(self, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'en-GB' }], speak() {}, cancel() {}, addEventListener() {} } }); self.SpeechSynthesisUtterance = class { }; });
    drove = false; const t0 = new Date(2027, 0, 4, 19); await page.clock.install({ time: t0 });
    const shot = async k => { if (!out || done[k]) return; done[k] = 1; await page.clock.runFor(600); await page.screenshot({ path: `${out}/${name}-${k}.png` }); };
    await page.goto(`http://localhost:${srv.address().port}/index.html`); await shot('a-who');
    for (const [nick, g] of [['<b>Cá</b>', 1], ['Sóc', 3], ['Ong', 5]]) {
      await page.click('#add'); await page.fill('#nick', nick); await page.click('.go'); await shot('a-grades'); await page.click(`[data-a=grade][data-g="${g}"]`); await shot('home' + g); await page.click('[data-a=who]');
    }
    for (const day of [0, 1, 8]) {
      await page.clock.setSystemTime(new Date(+t0 + day * 864e5)); await page.reload();
      for (let k = 0; k < 3; k++) {
        await page.locator('[data-a=kid]').nth(k).click();
        const subs = day === 1 ? ['mix', 'anh'] : ['toan', 'anh'];
        for (const [j, s] of subs.entries()) { await trip(page, s, .2, shot); await page.click('#back'); if (j === 1) { assert.equal(await page.$$eval('[data-a=play]', x => x.length), 0, 'sau 2 chuyến phải nghỉ'); await shot('sleep'); } }
        await page.click('[data-a=who]');
      }
    }
    // dở chuyến, đổi người, quay lại
    await page.clock.setSystemTime(new Date(+t0 + 9 * 864e5)); await page.reload();
    await page.locator('[data-a=kid]').nth(1).click(); await page.click('#s-toan'); await page.click('#next'); await page.click('[data-a=pause]'); await page.click('[data-a=who]');
    await page.reload(); await page.locator('[data-a=kid]').nth(1).click(); await page.click('#resume'); assert.equal(await page.evaluate(() => run().i), 1); assert.equal(await page.evaluate(() => view), 'world');
    await page.click('[data-a=pause]'); await page.click('[data-a=camp]'); await shot('camp');
    await page.click('[data-a=home]'); await page.click('[data-a=report]'); await page.click('#span7'); await shot('report');
    assert.ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
    await page.clock.setSystemTime(new Date(+t0 + 20 * 864e5)); await page.reload(); await wheelRules(page, shot);
    await parents(page, shot);
    assert.deepEqual(errs, []);
    console.log(name, 'đạt', JSON.stringify(await page.evaluate(() => st.kids.map(k => [k.g, k.runs.length, k.saved]))));
    await ctx.close();
  }
  await b.close(); srv.close();
}
main().catch(e => { console.error('HỎNG:', e.stack); process.exit(1); });
