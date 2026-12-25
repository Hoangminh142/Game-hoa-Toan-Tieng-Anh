// Nội dung lớp 3. Mọi đáp án Toán đều được tính bằng máy, không gõ tay.
(function (root) {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  const TOPICS = [
    { id: 'nhan', subj: 'toan', name: 'Bảng nhân chia 6, 7, 8, 9', perDay: 5 },
    { id: 'chuvi', subj: 'toan', name: 'Chu vi các hình', perDay: 1 },
    { id: 'school', subj: 'anh', name: 'School things (đồ dùng học tập)', perDay: 5 },
    { id: 'body', subj: 'anh', name: 'My body (cơ thể em)', perDay: 5 },
  ];

  const ITEMS = [];

  // ---- Toán 1: bảng nhân chia 6 đến 9 ----
  for (let a = 6; a <= 9; a++) {
    for (let b = 2; b <= 9; b++) {
      ITEMS.push({
        id: `nhan-${a}x${b}`, topic: 'nhan', a, b, value: a * b, label: `${a} × ${b}`,
        tip: `${a} × ${b} = ${a} × ${b - 1} + ${a} = ${a * (b - 1)} + ${a} = ${a * b}`,
      });
    }
  }

  // ---- Toán 2: chu vi. Mỗi mục là một dạng bài, số đo đổi mỗi lần hỏi ----
  const SKILLS = [
    { id: 'tamgiac', label: 'Chu vi hình tam giác',
      rule: 'Chu vi hình tam giác bằng tổng độ dài ba cạnh.',
      make() {
        const a = rnd(4, 9), b = rnd(4, 9), c = rnd(Math.abs(a - b) + 2, Math.min(a + b - 2, 10));
        return { text: 'Tính chu vi hình tam giác.', fig: { t: 'tri', s: [a, b, c] }, unit: 'cm',
          value: a + b + c, tip: `${a} + ${b} + ${c} = ${a + b + c} (cm)`, near: [a + b, a + b + c + 1, a + b + c - 2] };
      } },
    { id: 'hcn', label: 'Chu vi hình chữ nhật',
      rule: 'Chu vi hình chữ nhật bằng chiều dài cộng chiều rộng (cùng đơn vị đo) rồi nhân với 2.',
      make() {
        const d = rnd(6, 14), r = rnd(3, d - 2);
        return { text: 'Tính chu vi hình chữ nhật.', fig: { t: 'rect', w: d, h: r }, unit: 'cm',
          value: (d + r) * 2, tip: `(${d} + ${r}) × 2 = ${d + r} × 2 = ${(d + r) * 2} (cm)`, near: [d + r, d * r, d * 2 + r] };
      } },
    { id: 'hv', label: 'Chu vi hình vuông',
      rule: 'Chu vi hình vuông bằng độ dài một cạnh nhân với 4.',
      make() {
        const s = rnd(3, 12);
        return { text: 'Tính chu vi hình vuông.', fig: { t: 'rect', w: s, h: s, sq: 1 }, unit: 'cm',
          value: s * 4, tip: `${s} × 4 = ${s * 4} (cm)`, near: [s * 2, s * 3, s * s] };
      } },
    { id: 'hvnguoc', label: 'Tìm cạnh hình vuông khi biết chu vi',
      rule: 'Biết chu vi hình vuông, lấy chu vi chia cho 4 thì được độ dài một cạnh.',
      make() {
        const s = rnd(3, 12);
        return { text: `Hình vuông có chu vi ${s * 4} cm. Một cạnh dài bao nhiêu?`, fig: { t: 'rect', w: '?', h: '?', sq: 1 }, unit: 'cm',
          value: s, tip: `${s * 4} : 4 = ${s} (cm)`, near: [s * 2, s + 1, s * 4] };
      } },
    { id: 'hangrao', label: 'Bài toán hàng rào quanh vườn',
      rule: 'Hàng rào đi hết một vòng quanh vườn, nên độ dài hàng rào chính là chu vi mảnh vườn.',
      make() {
        const d = rnd(8, 20), r = rnd(4, d - 2);
        return { text: `Mảnh vườn hình chữ nhật dài ${d} m, rộng ${r} m. Hàng rào quanh vườn dài bao nhiêu?`, fig: { t: 'rect', w: d, h: r, garden: 1 }, unit: 'm',
          value: (d + r) * 2, tip: `(${d} + ${r}) × 2 = ${(d + r) * 2} (m)`, near: [d + r, d * 2 + r, (d + r) * 2 + 2] };
      } },
    { id: 'gapdoi', label: 'Chu vi khi chiều dài gấp mấy lần chiều rộng',
      rule: 'Tìm chiều dài trước, rồi mới tính chu vi.',
      make() {
        const r = rnd(3, 8), k = rnd(2, 3), d = r * k;
        return { text: `Hình chữ nhật có chiều rộng ${r} cm, chiều dài gấp ${k} lần chiều rộng. Tính chu vi.`, fig: { t: 'rect', w: '?', h: r, k }, unit: 'cm',
          value: (d + r) * 2, tip: `Chiều dài: ${r} × ${k} = ${d} (cm). Chu vi: (${d} + ${r}) × 2 = ${(d + r) * 2} (cm)`, near: [d + r, d * 2, (r + k) * 2] };
      } },
  ];
  SKILLS.forEach(s => ITEMS.push({ ...s, id: `chuvi-${s.id}`, topic: 'chuvi', skill: true }));

  // ---- Tiếng Anh: từ, nghĩa, phiên âm Anh-Anh, hình, câu mẫu ----
  const words = (topic, rows) => rows.forEach(([word, vi, ipa, img, ex]) =>
    ITEMS.push({ id: `${topic}-${word.replace(' ', '-')}`, topic, word, vi, ipa, img, ex, label: word }));
  words('school', [
    ['book', 'quyển sách', '/bʊk/', '1f4d6', 'This is a book.'],
    ['pen', 'bút mực', '/pen/', '1f58a', 'This is a pen.'],
    ['pencil', 'bút chì', '/ˈpensl/', '270f', 'This is a pencil.'],
    ['ruler', 'thước kẻ', '/ˈruːlə(r)/', '1f4cf', 'This is a ruler.'],
    ['school bag', 'cặp sách', '/ˈskuːl bæɡ/', '1f392', 'This is my school bag.'],
    ['notebook', 'quyển vở', '/ˈnəʊtbʊk/', '1f4d3', 'This is my notebook.'],
    ['scissors', 'cái kéo', '/ˈsɪzəz/', '2702', 'These are scissors.'],
    ['crayon', 'bút sáp màu', '/ˈkreɪən/', '1f58d', 'I have a crayon.'],
    ['chair', 'cái ghế', '/tʃeə(r)/', '1fa91', 'This is a chair.'],
    ['computer', 'máy tính', '/kəmˈpjuːtə(r)/', '1f4bb', 'This is a computer.'],
  ]);
  words('body', [
    ['eye', 'mắt', '/aɪ/', '1f441', 'This is my eye.'],
    ['ear', 'tai', '/ɪə(r)/', '1f442', 'This is my ear.'],
    ['nose', 'mũi', '/nəʊz/', '1f443', 'This is my nose.'],
    ['mouth', 'miệng', '/maʊθ/', '1f444', 'Open your mouth.'],
    ['hand', 'bàn tay', '/hænd/', '270b', 'This is my hand.'],
    ['foot', 'bàn chân', '/fʊt/', '1f9b6', 'This is my foot.'],
    ['leg', 'chân (cẳng chân)', '/leɡ/', '1f9b5', 'This is my leg.'],
    ['tooth', 'răng', '/tuːθ/', '1f9b7', 'This is a tooth.'],
    ['arm', 'cánh tay', '/ɑːm/', '1f4aa', 'This is my arm.'],
    ['tongue', 'lưỡi', '/tʌŋ/', '1f445', 'This is my tongue.'],
  ]);

  const FRIENDS = ['1f41f', '1f980', '1f422', '1f42c', '1f419', '1f420', '1f41a', '1f427', '1f433', '1f990', '1f9ad', '1f421',
    '1f988', '1f991', '1f9a6', '1f99e', '1f40b', '1fab8', '1f9a9', '1f986', '1fabc', '1f9a2', '1f99c', '1f40a'];
  const AVATARS = ['1f98a', '1f431', '1f43c', '1f981', '1f438', '1f430', '1f43b', '1f42f'];

  const C = { TOPICS, ITEMS, FRIENDS, AVATARS, byId: Object.fromEntries(ITEMS.map(i => [i.id, i])),
    topicOf: Object.fromEntries(TOPICS.map(t => [t.id, t])) };
  C.subjOf = id => C.topicOf[C.byId[id].topic].subj;
  root.Content = C;
  if (typeof module !== 'undefined') module.exports = C;
})(typeof self !== 'undefined' ? self : globalThis);
