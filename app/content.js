// Nội dung lớp 1, 3, 5 (chủ đề dự kiến, chưa đối chiếu sách). Đáp án Toán đều do máy tính.
(function (root) {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[rnd(0, a.length - 1)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const dec = n => String(n / 100).replace('.', ',');            // n tính theo phần trăm, tránh sai số
  const img = c => `<img class="pic" src="img/${c}.svg" alt="">`;
  const many = (c, n) => `<span class="many">${`<img src="img/${c}.svg" alt="">`.repeat(n)}</span>`;
  const numOpts = v => { const s = new Set([v]); for (let k = 1; s.size < 4; k++) { const d = shuffle([v + k, v - k]); for (const x of d) if (x >= 0 && s.size < 4) s.add(x); } return shuffle([...s]).map(String); };
  const dots = (a, b) => `<span class="dots" style="grid-template-columns:repeat(${a},1fr)">${'<i></i>'.repeat(a * b)}</span>`;

  const TOPICS = [], ITEMS = [];
  const topic = (id, g, subj, name, lesson, items) => {
    TOPICS.push({ id, g, subj, name, lesson });
    items.forEach(it => ITEMS.push({ ...it, id: `${id}-${it.id}`, topic: id }));
  };
  // Mỗi mục có make(mức 1..3, môn) trả về { q, a, opts?, pad?, hint, say?, vi? }
  // ---- Lớp 1 ----
  const thing = () => pick([['1f41f', 'con cá'], ['1f986', 'con vịt'], ['1f422', 'con rùa'], ['1f980', 'con cua']]);
  const g1math = (a, b, op, lv, mix) => {
    const r = op === '+' ? a + b : a - b, [c, ten] = thing();
    if (mix) return { q: `<b class="big">${NUM[a]} ${op} ${b} = ?</b>`, say: `${NUM[a]} ${op === '+' ? 'plus' : 'minus'} ${NUM[b]}`, a: String(r), opts: numOpts(r), vi: `<b class="big">${a} ${op} ${b} = ?</b>`, hint: `${a} là “${NUM[a]}”` };
    const hint = op === '+' ? `${many(c, a)} thêm ${many(c, b)}` : `${many(c, r)} còn lại, bớt đi ${b}`;
    if (lv === 1) return { q: op === '+' ? `<div>${many(c, a)} <b>+</b> ${many(c, b)}</div><p>Có tất cả mấy ${ten}?</p>` : `<div>${many(c, a)}</div><p>Bớt đi ${b}. Còn mấy ${ten}?</p>`, a: String(r), opts: numOpts(r), hint };
    if (lv === 3) return { q: `<b class="big">${a} ${op} ? = ${r}</b>`, a: String(b), opts: numOpts(b), hint };
    return { q: `<b class="big">${a} ${op} ${b} = ?</b>`, a: String(r), opts: numOpts(r), hint };
  };
  topic('cong', 1, 'toan', 'Phép cộng đến 10', { t: 'Cộng là gộp lại', x: `<p>2 con cá thêm 3 con cá là 5 con cá.</p><p>${many('1f41f', 2)} + ${many('1f41f', 3)}</p><b class="big">2 + 3 = 5</b>` },
    [3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ id: n, label: `cộng ra ${n}`, make: (lv, mix) => { const a = rnd(1, n - 1); return g1math(a, n - a, '+', lv, mix); } })));
  topic('tru', 1, 'toan', 'Phép trừ trong 10', { t: 'Trừ là bớt đi', x: `<p>Có 5 con vịt, 2 con bơi đi, còn 3 con.</p><p>${many('1f986', 5)}</p><b class="big">5 − 2 = 3</b>` },
    [3, 4, 5, 6, 7, 8, 9, 10].map(n => ({ id: n, label: `${n} trừ đi`, make: (lv, mix) => g1math(n, rnd(1, n - 1), '−', lv, mix) })));

  const vocab = (id, g, name, rows) => {
    const face = r => r[2][0] === '#' ? `<span class="dot" style="background:${r[2]}"></span>` : r[2][0] === '=' ? `<b class="big">${r[2].slice(1)}</b>` : img(r[2]);
    topic(id, g, 'anh', name, { t: name, x: `<div class="words">${rows.slice(0, 4).map(r => `<button data-a="say" data-t="${r[0]}">${face(r)}<span lang="en">${r[0]}</span><small>${r[1]}</small></button>`).join('')}</div><p>Chạm vào hình để nghe, rồi đọc theo bạn thú nhé.</p>` },
      rows.map(r => ({ id: r[0].replace(' ', '-'), label: r[0], make: lv => {
        const near = shuffle(rows.filter(x => x !== r)).slice(0, 3), all = shuffle([r, ...near]), tip = `<span lang="en">${r[0]}</span> là ${r[1]}`;
        if (lv === 1) return { q: `<p>Nghe và chọn hình đúng</p>`, say: r[0], listen: true, a: r[0], opts: all.map(x => x[0]), faces: all.map(face), hint: `${face(r)} ${tip}` };
        if (lv === 3 && g > 1) return { q: `${face(r)}<p>${r[1]}. Xếp chữ thành từ đúng.</p>`, a: r[0].replace(' ', ''), tiles: shuffle([...r[0].replace(' ', '')]), hint: tip, say: r[0], quiet: true };
        return { q: `${face(r)}<p lang="en">What is it?</p>`, a: r[0], opts: all.map(x => x[0]), hint: tip, say: r[0], quiet: true };
      } })));
  };
  vocab('animal', 1, 'Con vật (animals)', [['cat', 'con mèo', '1f431'], ['fish', 'con cá', '1f41f'], ['duck', 'con vịt', '1f986'], ['frog', 'con ếch', '1f438'], ['bear', 'con gấu', '1f43b'], ['rabbit', 'con thỏ', '1f430'], ['tiger', 'con hổ', '1f42f'], ['lion', 'sư tử', '1f981']]);
  vocab('colour', 1, 'Màu sắc (colours)', [['red', 'màu đỏ', '#e53935'], ['blue', 'màu xanh dương', '#1e88e5'], ['yellow', 'màu vàng', '#fdd835'], ['green', 'màu xanh lá', '#43a047'], ['black', 'màu đen', '#212121'], ['white', 'màu trắng', '#ffffff']]);
  vocab('number', 1, 'Số đếm (numbers)', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [NUM[n], `số ${n}`, '=' + n]));

  // ---- Lớp 3 ----
  const STORY = [['bút chì', 'pencils', 'hộp', 'boxes'], ['quả cam', 'oranges', 'đĩa', 'plates'], ['con cá', 'fish', 'bể', 'tanks'], ['quyển sách', 'books', 'túi', 'bags']];
  const times = (a, b) => ({ id: `${a}x${b}`, label: `${a} × ${b}`, make: (lv, mix) => {
    const v = a * b, [thing, en, box, boxes] = pick(STORY), hint = `${dots(a, b)}<p>${b} hàng, mỗi hàng ${a} chấm</p>`;
    if (mix) {
      const vi = `<p>Mỗi ${box} có ${a} ${thing}. ${b} ${box} có bao nhiêu ${thing}?</p>`;
      if (lv === 1) return { q: `<b class="big">${NUM[a]} × ${b} = ?</b>`, say: `${NUM[a]} times ${NUM[b]}`, a: String(v), pad: true, vi: `<b class="big">${a} × ${b} = ?</b>`, hint };
      const q = lv === 2 ? `How many ${en} are there? ${b} ${boxes}, ${a} ${en} each.` : `There are ${b} ${boxes}. Each one has ${a} ${en}. How many ${en} are there?`;
      return { q: `<p lang="en">${q}</p>`, say: q, a: String(v), pad: true, vi, hint };
    }
    if (lv === 1) return { q: `<b class="big">${a} × ${b} = ?</b>`, a: String(v), opts: shuffle([v, ...shuffle([...new Set([v + a, v - a, v + b, v + 1])]).filter(x => x > 0 && x !== v).slice(0, 3)]).map(String), hint };
    const forms = [[`<b class="big">${b} × ${a} = ?</b>`, v], [`<b class="big">${v} : ${a} = ?</b>`, b], [`<b class="big">${a} × ${b} = ?</b>`, v]];
    if (lv === 3) forms.push([`<b class="big">${a} × ? = ${v}</b>`, b], [`<p>Mỗi ${box} có ${a} ${thing}. ${b} ${box} có bao nhiêu ${thing}?</p>`, v], [`<p>Có ${v} ${thing}, chia đều vào ${a} ${box}. Mỗi ${box} có mấy ${thing}?</p>`, b]);
    const [q, ans] = pick(forms);
    return { q, a: String(ans), pad: true, hint };
  } });
  const facts = []; for (let a = 6; a <= 9; a++) for (let b = 2; b <= 9; b++) facts.push(times(a, b));
  topic('nhan', 3, 'toan', 'Bảng nhân chia 6 đến 9', { t: 'Nhân là cộng nhiều lần', x: `<p>6 × 3 là ba lần số 6.</p>${dots(6, 3)}<b class="big">6 + 6 + 6 = 18</b>` }, facts);
  const rect = (w, h) => `<svg class="fig" viewBox="0 0 220 130"><rect x="${h === w ? 55 : 30}" y="10" width="${h === w ? 100 : 150}" height="${h === w ? 100 : 80}" fill="#ffe2a3" stroke="#0b3142" stroke-width="4"/><text x="105" y="126" text-anchor="middle">${w} cm</text>${h === w ? '' : `<text x="200" y="55" text-anchor="middle">${h} cm</text>`}</svg>`;
  const num = (q, v, hint, say) => ({ q, a: dec(v * 100), pad: true, hint, say });
  topic('chuvi', 3, 'toan', 'Chu vi các hình', { t: 'Chu vi là đường viền', x: `${rect(5, 5)}<p>Hình vuông: chu vi bằng một cạnh nhân 4.</p><b class="big">5 × 4 = 20 cm</b>` }, [
    { id: 'vuong', label: 'chu vi hình vuông', make: () => { const s = rnd(3, 12); return num(`${rect(s, s)}<p>Tính chu vi hình vuông (cm).</p>`, s * 4, `${s} + ${s} + ${s} + ${s}`); } },
    { id: 'canh', label: 'tìm cạnh hình vuông', make: () => { const s = rnd(3, 12); return num(`<p>Hình vuông có chu vi ${s * 4} cm. Một cạnh dài bao nhiêu cm?</p>`, s, `Lấy ${s * 4} chia cho 4`); } },
    { id: 'chunhat', label: 'chu vi hình chữ nhật', make: () => { const w = rnd(6, 14), h = rnd(3, w - 2); return num(`${rect(w, h)}<p>Tính chu vi hình chữ nhật (cm).</p>`, (w + h) * 2, `(${w} + ${h}) × 2`); } },
    { id: 'tamgiac', label: 'chu vi hình tam giác', make: () => { const a = rnd(4, 9), b = rnd(4, 9), c = rnd(Math.abs(a - b) + 2, a + b - 2); return num(`<p>Tam giác có ba cạnh ${a} cm, ${b} cm và ${c} cm. Chu vi là bao nhiêu cm?</p>`, a + b + c, 'Cộng ba cạnh lại'); } },
  ]);
  vocab('school', 3, 'Đồ dùng học tập (school things)', [['book', 'quyển sách', '1f4d6'], ['pen', 'bút mực', '1f58a'], ['pencil', 'bút chì', '270f'], ['ruler', 'thước kẻ', '1f4cf'], ['school bag', 'cặp sách', '1f392'], ['notebook', 'quyển vở', '1f4d3'], ['scissors', 'cái kéo', '2702'], ['crayon', 'bút sáp màu', '1f58d'], ['chair', 'cái ghế', '1fa91'], ['computer', 'máy tính', '1f4bb']]);
  vocab('body', 3, 'Cơ thể em (my body)', [['eye', 'mắt', '1f441'], ['ear', 'tai', '1f442'], ['nose', 'mũi', '1f443'], ['mouth', 'miệng', '1f444'], ['hand', 'bàn tay', '270b'], ['foot', 'bàn chân', '1f9b6'], ['leg', 'chân', '1f9b5'], ['tooth', 'răng', '1f9b7'], ['arm', 'cánh tay', '1f4aa'], ['tongue', 'lưỡi', '1f445']]);

  // ---- Lớp 5 ----
  const x = (lv, lo, hi) => lv === 1 ? rnd(lo, hi) * 10 : rnd(lo * 10, hi * 10) + (lv === 3 ? rnd(0, 9) : 0); // phần trăm
  const calc = (q, v, hint, en) => ({ q, a: dec(v), pad: true, comma: true, hint, say: en });
  const decimal = (id, label, fn) => ({ id, label, make: (lv, mix) => fn(mix ? 1 : lv, mix) });
  topic('thapphan', 5, 'toan', 'Số thập phân', { t: 'Đặt dấu phẩy thẳng cột', x: `<p>Viết thêm chữ số 0 cho đủ rồi cộng như số tự nhiên.</p><b class="big">4,75 + 2,60 = 7,35</b>` }, [
    ...['a', 'b', 'c', 'd'].map(k => decimal('cong-' + k, 'cộng số thập phân', (lv, mix) => { const a = x(lv, 2, 9), b = x(lv, 2, 9); return mix ? { ...calc(`<p lang="en">What is ${dec(a).replace(',', '.')} plus ${dec(b).replace(',', '.')}?</p>`, a + b, 'plus nghĩa là cộng', `What is ${a / 100} plus ${b / 100}?`), vi: `<b class="big">${dec(a)} + ${dec(b)} = ?</b>` } : calc(`<b class="big">${dec(a)} + ${dec(b)} = ?</b>`, a + b, 'Đặt hai dấu phẩy thẳng cột'); })),
    ...['a', 'b', 'c', 'd'].map(k => decimal('tru-' + k, 'trừ số thập phân', (lv, mix) => { const b = x(lv, 1, 4), a = b + x(lv, 1, 5); return mix ? { ...calc(`<p lang="en">What is ${dec(a).replace(',', '.')} minus ${dec(b).replace(',', '.')}?</p>`, a - b, 'minus nghĩa là trừ', `What is ${a / 100} minus ${b / 100}?`), vi: `<b class="big">${dec(a)} − ${dec(b)} = ?</b>` } : calc(`<b class="big">${dec(a)} − ${dec(b)} = ?</b>`, a - b, 'Đặt hai dấu phẩy thẳng cột'); })),
    decimal('muoi', 'nhân với 10, 100', (lv, mix) => { const a = rnd(2, 95), k = pick([10, 100]); return { ...calc(`<b class="big">${dec(a * 10)} × ${k} = ?</b>`, a * 10 * k, `Dời dấu phẩy sang phải ${k === 10 ? 1 : 2} chữ số`), ...(mix ? { q: `<p lang="en">${dec(a * 10).replace(',', '.')} times ${k}</p>`, say: `${a / 10} times ${k}`, vi: `<b class="big">${dec(a * 10)} × ${k} = ?</b>` } : {}) }; }),
    decimal('tram', 'chia cho 10, 100', (lv, mix) => { const a = rnd(2, 95), k = pick([10, 100]); return { ...calc(`<b class="big">${a} : ${k} = ?</b>`, a * 100 / k, `Dời dấu phẩy sang trái ${k === 10 ? 1 : 2} chữ số`), ...(mix ? { q: `<p lang="en">${a} divided by ${k}</p>`, say: `${a} divided by ${k}`, vi: `<b class="big">${a} : ${k} = ?</b>` } : {}) }; }),
  ]);
  topic('loivan', 5, 'toan', 'Bài toán có lời văn', { t: 'Đọc kỹ, tìm bước một', x: `<p>Hỏi còn lại bao nhiêu thì tìm số đã dùng trước, rồi mới trừ.</p>` }, [
    decimal('tienthua', 'tính tiền trả lại', (lv, mix) => { const p = rnd(4, 9), n = rnd(3, 8); return { ...calc(`<p>Mỗi quyển vở giá ${p} nghìn đồng. Mua ${n} quyển, đưa 100 nghìn. Được trả lại mấy nghìn đồng?</p>`, (100 - p * n) * 100, `Tính tiền mua: ${p} × ${n}`), ...(mix ? { q: `<p lang="en">A notebook is ${p} thousand dong. You buy ${n} and pay 100 thousand. How much change?</p>`, say: `A notebook is ${p} thousand dong. You buy ${n} and pay one hundred thousand. How much change?`, vi: `<p>Mỗi quyển vở ${p} nghìn đồng. Mua ${n} quyển, đưa 100 nghìn. Trả lại mấy nghìn?</p>` } : {}) }; }),
    decimal('dientich', 'diện tích hình chữ nhật', (lv, mix) => { const w = rnd(3, 9) * 10 + (lv > 1 ? 5 : 0), h = rnd(2, 6); return { ...calc(`<p>Hình chữ nhật dài ${dec(w * 10)} m, rộng ${h} m. Diện tích là bao nhiêu m²?</p>`, w * 10 * h, 'Diện tích bằng dài nhân rộng'), ...(mix ? { q: `<p lang="en">A rectangle is ${w / 10} m long and ${h} m wide. What is its area?</p>`, say: `A rectangle is ${w / 10} metres long and ${h} metres wide. What is its area?`, vi: `<p>Hình chữ nhật dài ${dec(w * 10)} m, rộng ${h} m. Diện tích?</p>` } : {}) }; }),
    decimal('haican', 'bài toán nhiều hơn', (lv, mix) => { const a = x(lv, 2, 6), d = x(lv, 1, 3); return { ...calc(`<p>Can thứ nhất có ${dec(a)} lít, can thứ hai nhiều hơn ${dec(d)} lít. Cả hai can có bao nhiêu lít?</p>`, a * 2 + d, 'Tìm can thứ hai trước'), ...(mix ? { q: `<p lang="en">Can A has ${a / 100} litres. Can B has ${d / 100} litres more. How many litres in all?</p>`, say: `Can A has ${a / 100} litres. Can B has ${d / 100} litres more. How many litres in all?`, vi: `<p>Can A có ${dec(a)} lít, can B nhiều hơn ${dec(d)} lít. Cả hai có bao nhiêu lít?</p>` } : {}) }; }),
  ]);
  const sentences = (id, name, lesson, rows) => topic(id, 5, 'anh', name, lesson, rows.map(([s, right, w1, w2, vi], n) => ({ id: n, label: s.replace('_', right), make: lv => ({
    q: `<p lang="en">${s.replace('_', '____')}</p>${lv === 1 ? `<small>${vi}</small>` : ''}`, a: right, opts: shuffle(lv === 1 ? [right, w1] : [right, w1, w2]), hint: vi, say: s.replace('_', right), quiet: true }) })));
  sentences('daily', 'Việc hằng ngày (daily life)', { t: 'He, she thêm s', x: `<p lang="en">I get up. She gets up.</p><p>Với he, she, it thì động từ thêm s hoặc es.</p>` }, [
    ['I _ up at six o’clock.', 'get', 'gets', 'getting', 'Tớ thức dậy lúc 6 giờ.'], ['She _ to school by bike.', 'goes', 'go', 'going', 'Bạn ấy đi học bằng xe đạp.'],
    ['What _ you do in your free time?', 'do', 'does', 'is', 'Lúc rảnh bạn làm gì?'], ['I _ reading books.', 'like', 'likes', 'am like', 'Tớ thích đọc sách.'],
    ['My brother _ football on Sundays.', 'plays', 'play', 'playing', 'Anh tớ đá bóng vào Chủ nhật.'], ['He _ breakfast at seven.', 'has', 'have', 'having', 'Cậu ấy ăn sáng lúc 7 giờ.'],
    ['We _ our homework in the evening.', 'do', 'does', 'doing', 'Chúng tớ làm bài tập buổi tối.'], ['My mother _ TV after dinner.', 'watches', 'watch', 'watching', 'Mẹ tớ xem ti vi sau bữa tối.'],
  ]);
  sentences('past', 'Chuyện đã qua và trường lớp', { t: 'Hôm qua thì dùng quá khứ', x: `<p lang="en">go → went, have → had, see → saw</p><p>Thấy chữ yesterday (hôm qua) thì đổi động từ.</p>` }, [
    ['Yesterday we _ to the zoo.', 'went', 'go', 'goes', 'Hôm qua chúng tớ đã đi sở thú.'], ['I _ a big tiger yesterday.', 'saw', 'see', 'sees', 'Hôm qua tớ thấy một con hổ to.'],
    ['We _ a great time last week.', 'had', 'have', 'has', 'Tuần trước chúng tớ rất vui.'], ['The library is next _ the music room.', 'to', 'on', 'at', 'Thư viện ở cạnh phòng âm nhạc.'],
    ['I’d like to be _ teacher.', 'a', 'an', 'some', 'Tớ muốn làm giáo viên.'], ['There _ many books on the shelf.', 'are', 'is', 'am', 'Có nhiều sách trên giá.'],
    ['She _ her room yesterday.', 'cleaned', 'clean', 'cleans', 'Hôm qua bạn ấy đã dọn phòng.'], ['How _ is this pen?', 'much', 'many', 'old', 'Cái bút này giá bao nhiêu?'],
  ]);

  const GRADES = {
    1: { animal: 'tho', face: '1f430', name: 'Thỏ', item: 'Giỏ rau củ', icon: 'basket', land: 'Vườn cà rốt', minutes: 8, quiz: [3, 2, 4], color: '#cdeed6' },
    2: { name: 'Mèo', soon: true, color: '#fde3bd' },
    3: { animal: 'cao', face: '1f98a', name: 'Cáo', item: 'La bàn cổ', icon: 'compass', land: 'Đảo la bàn', minutes: 12, quiz: [6, 4, 6], color: '#ffcfae' },
    4: { name: 'Gấu trúc', soon: true, color: '#dfe3ea' },
    5: { animal: 'sutu', face: '1f981', name: 'Sư tử', item: 'Vương miện đá', icon: 'crown', land: 'Thành cổ trên núi', minutes: 15, quiz: [6, 4, 6], color: '#ffe9a8' },
  };
  const C = { TOPICS, ITEMS, GRADES, byId: Object.fromEntries(ITEMS.map(i => [i.id, i])), topicOf: Object.fromEntries(TOPICS.map(t => [t.id, t])) };
  C.topicOf.chuvi.noMix = true; // chưa có bản Tiếng Anh
  root.Content = C;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof self !== 'undefined' ? self : globalThis);
