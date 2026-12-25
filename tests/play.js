// Người máy chơi thử nhiều ngày trên trình duyệt thật. Chạy: node tests/play.js [thư mục ảnh]
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '../app'), out = process.argv[2];
const mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html'));
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(d && f.endsWith('app.js') ? String(d).trim().replace(/^\{|\}$/g, '') : d || ''); });
}); // bỏ ngoặc ngoài của app.js để bài thử đọc được trạng thái

let seenMode = {};
async function playSubject(page, s, wrongRate, shot) {
  await page.click(`#isle-${s}`);
  for (let n = 0; n < 160; n++) {
    const st = await page.evaluate(() => ({ view, q: S?.q && { mode: S.q.mode, answer: S.q.answer }, lock: S?.lock, wide: document.documentElement.scrollWidth > innerWidth }));
    assert.ok(!st.wide, 'tràn ngang ở ' + st.view + ' ' + st.q?.mode);
    if (st.view === 'end') { await shot('end'); return; }
    if (st.view === 'teach') { await shot('teach-' + s); await page.click('#next'); continue; }
    if (st.view === 'pairs') {
      await shot('pairs-' + s);
      const ids = await page.$$eval('[data-a=pair]', b => [...new Set(b.map(x => x.dataset.id))]);
      for (const id of ids) for (const b of await page.$$(`[data-a=pair][data-id="${id}"]`)) await b.click();
      continue;
    }
    if (st.lock) { await page.click('#next', { timeout: 2500 }).catch(() => {}); continue; }
    const wrong = Math.random() < wrongRate, { mode, answer } = st.q;
    await shot('ask-' + mode); seenMode[mode] = 1;
    if (['choice', 'word', 'listen'].includes(mode)) {
      const vs = await page.$$eval('[data-a=opt]', b => b.map(x => x.dataset.v)), v = wrong ? vs.find(x => x !== String(answer)) : String(answer);
      await page.click(`[data-a=opt][data-v="${v}"]`);
    } else if (mode === 'spell') {
      const cs = [...answer.replace(' ', '')]; if (wrong) cs.reverse();
      for (const c of cs) await page.locator('.tiles button:not(.used)', { hasText: new RegExp(`^${c}$`) }).first().click();
    } else {
      for (const c of String(wrong ? answer + 1 : answer)) await page.click(`[data-a=key][data-v="${c}"]`);
      await page.click('#enter');
    }
    if (wrong) await shot('wrong-' + mode);
  }
  throw Error('buổi chơi không kết thúc');
}

async function main() {
  await new Promise(r => srv.listen(8123, r));
  const b = await chromium.launch();
  const phone = { ...devices['iPhone SE'] }; delete phone.defaultBrowserType;
  for (const [name, opt] of [['phone', phone], ['desktop', { viewport: { width: 1280, height: 800 } }]]) {
    const ctx = await b.newContext(opt), page = await ctx.newPage(), errs = [], done = {};
    seenMode = {};
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await page.addInitScript(() => { // máy thử không có giọng đọc, nên giả lập
      Object.defineProperty(self, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'en-GB' }], speak() {}, cancel() {}, addEventListener() {} } });
      self.SpeechSynthesisUtterance = class { };
    });
    const t0 = new Date(2027, 0, 4, 19); await page.clock.install({ time: t0 });
    const shot = async n => { if (!out || done[n]) return; done[n] = 1; await page.screenshot({ path: `${out}/${name}-${n}.png` }); };
    await page.goto('http://localhost:8123/index.html'); await shot('add');
    await page.fill('#nick', '<b>Cá</b>'); await page.click('.go'); await shot('home-0');
    let last;
    for (const day of [0, 1, 2, 4, 5, 11, 12]) {
      await page.clock.setSystemTime(new Date(+t0 + day * 864e5)); await page.reload();
      for (const s of ['toan', 'anh']) if (await page.isEnabled(`#isle-${s}`)) { await playSubject(page, s, .15, shot); await page.click('#back'); }
      const now = await page.evaluate(() => JSON.stringify(kid().items)); assert.notEqual(now, last); last = now;
    }
    await shot('home-12');
    await page.reload(); assert.equal(await page.evaluate(() => JSON.stringify(kid().items)), last, 'mở lại phải còn tiến độ');
    await page.click('#gate'); await page.fill('#yob', '1990'); await page.click('.go');
    if (out) await page.screenshot({ path: `${out}/${name}-parent.png`, fullPage: true });
    // sao lưu, xóa, khôi phục
    await page.click('#copy'); await page.waitForFunction(() => document.querySelector('.par .msg').textContent);
    const bk = await page.inputValue('#bk'); await page.click('#del1'); await page.click('#del2');
    assert.equal(await page.evaluate(() => st.kids.length), 0);
    await page.fill('#bk', 'linh tinh'); await page.click('#restore'); assert.match(await page.textContent('.par .msg'), /không đúng/);
    await page.fill('#bk', bk); await page.click('#restore'); assert.equal(await page.evaluate(() => JSON.stringify(kid().items)), last);
    // mất mạng vẫn mở được
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload(); await ctx.setOffline(true); await page.reload();
    assert.ok(await page.isVisible('.home'));
    assert.ok(await page.evaluate(() => [...document.images].every(i => i.naturalWidth)));
    assert.deepEqual(errs, []);
    console.log(name, 'đạt; kiểu hỏi:', Object.keys(seenMode).join(', '), '| nhớ sau 7 ngày:', JSON.stringify(await page.evaluate(() => Engine.stats(kid()).long)));
    await ctx.close();
  }
  await b.close(); srv.close();
}
main().catch(e => { console.error('HỎNG:', e.stack); process.exit(1); });
