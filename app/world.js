// Màn chơi 3D: bạn thú chạy, nhảy, nhặt sao; gặp rương, Rùa, mảnh ghép, nhà. Tự dựng bằng mã, không dùng hình của bên khác.
(function () {
  const L = 14, W = 3.6;
  const THEME = {
    tho: { sky: 0x8fd8ff, ground: 0x7ed957, side: 0x9b6a43, stone: 0xd9b48a, path: 0xf3d79b, leaf: 0x39b54a },
    cao: { sky: 0x6fd0f5, ground: 0xf5d58c, side: 0xb0764a, stone: 0xe6c39a, path: 0xffe9b3, leaf: 0x2fae55 },
    sutu: { sky: 0x3b3280, ground: 0x8a78c8, side: 0x574a93, stone: 0xb3a6e0, path: 0xcfc4ee, leaf: 0x3fb8a0 },
  };
  function create(host) {
    const T = THREE, canvas = document.createElement('canvas'); host.append(canvas);
    const R = new T.WebGLRenderer({ canvas, antialias: true }); R.outputEncoding = T.sRGBEncoding; R.setPixelRatio(Math.min(1.75, devicePixelRatio));
    const S = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, .1, 90), lin = c => new T.Color(c).convertSRGBToLinear();
    S.add(new T.HemisphereLight(lin(0xffffff), lin(0xc9a070), .85));
    const sun = new T.DirectionalLight(lin(0xfff0d0), .75); sun.position.set(-4, 9, 6); S.add(sun);
    const mats = {}, M = c => mats[c] ||= new T.MeshStandardMaterial({ color: lin(c), roughness: .75, flatShading: true });
    const geo = {
      ball: new T.IcosahedronGeometry(1, 1), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 12), cone: new T.ConeGeometry(1, 1, 7),
      coin: new T.CylinderGeometry(.3, .3, .09, 18), gem: new T.OctahedronGeometry(.55), shadow: new T.CircleGeometry(.55, 20),
    };
    const mesh = (p, g, c, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(geo[g], M(c)); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); p.add(o); return o; };
    const shadow = new T.Mesh(geo.shadow, new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .25 })); shadow.rotation.x = -Math.PI / 2; S.add(shadow);

    let th = THEME.tho, kind = null, hero = null, chunks = [], node = null, onReach = null, onCoin = null, raf = 0, last = 0, seed = 1, endZ = 0, minZ = 2;
    const P = { x: 0, y: 0, z: 0, vy: 0, dir: Math.PI, run: 0 }, input = { x: 0, y: 0, jump: false };
    const rnd = (a, b) => { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); };

    function palm(g, x, z) {
      const h = rnd(2.2, 3.4), lean = x > 0 ? -.14 : .14;
      for (let i = 0; i < 4; i++) mesh(g, 'cyl', i % 2 ? 0xc98a4e : 0xb4753d, x - lean * i * h / 4, h / 8 + i * h / 4, z, .22 - i * .02, h / 4, .22 - i * .02, 0, 0, lean);
      const tx = x - lean * h;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(g, 'ball', i % 2 ? th.leaf : 0x8ee04a, tx + Math.cos(a) * .7, h - .05, z + Math.sin(a) * .7, .85, .13, .34, Math.sin(a) * .4, -a, -.28); }
      mesh(g, 'ball', 0x8a5a2f, tx, h - .25, z + .2, .2);
    }
    function decor(g, x, z) {
      const s = Math.sign(x);
      const k = Math.floor(rnd(0, 5));
      if (k === 0) palm(g, x + s * .4, z);
      else if (k === 1) for (let i = 0; i < 7; i++) mesh(g, 'cone', i % 2 ? 0x2fbf8f : 0xbfe86a, x + rnd(-.5, .5), .4, z + rnd(-.5, .5), .16, rnd(.6, 1.1), .16, rnd(-.4, .4), 0, rnd(-.4, .4));
      else if (k === 2) { // vách đá nhiều lớp có viên đá lát
        for (let i = 0; i < 3; i++) { const y = .45 + i * .8; mesh(g, 'box', i === 1 ? th.stone : th.side, x + s * (.8 + i * .12), y, z, 1.3, .8, 2.6); for (let n = 0; n < 4; n++) mesh(g, 'ball', 0xf0d8b8, x + s * (.14 + i * .12), y + rnd(-.25, .25), z + rnd(-1.1, 1.1), .06, rnd(.09, .18), rnd(.12, .25)); }
        mesh(g, 'box', th.leaf, x + s * 1.1, 2.55, z, 1.7, .22, 2.8);
      } else if (kind === 'tho') { for (let i = 0; i < 4; i++) { const cz = z - .9 + i * .6; mesh(g, 'cone', 0xff8a24, x, .3, cz, .16, .5, .16, Math.PI); mesh(g, 'cone', 0x3fa34d, x, .75, cz, .14, .4, .14); } }
      else if (kind === 'sutu') { mesh(g, 'cyl', 0xa9b4c6, x + s * .5, 1.1, z, .55, 2.2, .55); mesh(g, 'cone', 0x5b4bb7, x + s * .5, 2.65, z, .75, .9, .75); mesh(g, 'box', 0xffd766, x - s * .05, 1.3, z, .12, .4, .25); mesh(g, 'gem', 0x7fe0ff, x, .35, z + 1, .7, 1.1, .7); }
      else { for (let i = 0; i < 3; i++) mesh(g, 'ball', i ? 0x39b54a : 0x2e9e5b, x + rnd(-.4, .4), .35, z + rnd(-.6, .6), rnd(.35, .6)); mesh(g, 'ball', 0xff6b8a, x - s * .3, .75, z, .12); }
    }
    const COIN = 0xffc928;
    function chunk(z0, type, pieceNo) {
      const g = new T.Group(), c = { g, z0, z1: z0 - L, coins: [], solids: [] }, mid = z0 - L / 2;
      mesh(g, 'box', th.side, 0, -1.3, mid, W * 2 + 3.4, 1.9, L); mesh(g, 'box', th.ground, 0, -.18, mid, W * 2 + 3.6, .36, L); mesh(g, 'box', th.path, 0, .012, mid, 2.6, .02, L);
      for (let i = 0; i < 10; i++) mesh(g, 'ball', th.stone, rnd(-W, W), .03, mid + rnd(-L / 2, L / 2), rnd(.08, .18), .04, rnd(.08, .18));
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) decor(g, s * (W + 1.1), z0 - 1.6 - i * 3.5);
      // đồi xa hai bên và mây bồng bềnh
      for (const s of [-1, 1]) { mesh(g, 'ball', th.leaf, s * rnd(9, 11), -2.4, mid + rnd(-4, 4), rnd(3.5, 4.8), rnd(3.5, 5), rnd(3, 4)); const cx = s * rnd(4, 9), cy = rnd(4.6, 6.2), cz = mid + rnd(-6, 6); for (const [dx, dy, r] of [[0, 0, .8], [.8, -.15, .55], [-.8, -.2, .6]]) mesh(g, 'ball', 0xffffff, cx + dx, cy + dy, cz, r, r * .7, r * .6); }
      const coin = (x, y, z) => { const o = mesh(g, 'coin', COIN, x, y, z, 1, 1, 1, Math.PI / 2); o.material = mats.gold ||= new T.MeshStandardMaterial({ color: lin(COIN), emissive: lin(0x9a6a00), roughness: .3, metalness: .4 }); c.coins.push(o); };
      const rock = (x, z, r) => { mesh(g, 'ball', th.side, x, r * .45, z, r, r * .75, r); mesh(g, 'ball', th.leaf, x, r * 1.1, z, r * .55, r * .18, r * .55); c.solids.push({ x, z, rx: r * .85, rz: r * .85, top: r * 1.15 }); };
      const stump = (x, z, h) => { mesh(g, 'cyl', 0xa9693a, x, h / 2, z, .85, h, .85); mesh(g, 'cyl', 0xe0ab6e, x, h + .02, z, .8, .06, .8); c.solids.push({ x, z, rx: .85, rz: .85, top: h + .05 }); };
      const sx = rnd(-2.2, 2.2);
      stump(sx, z0 - 6, 1); coin(sx, 1.65, z0 - 6); coin(sx, 2.25, z0 - 6);
      const lane = rnd(-2, 2); for (let i = 0; i < 4; i++) coin(lane + Math.sin(i) * .5, .55, z0 - 2 - i * .9);
      rock(sx > 0 ? -1.7 : 1.7, z0 - 9, rnd(.5, .7)); coin(sx > 0 ? -1.7 : 1.7, 1.7, z0 - 9);
      if (kind !== 'tho') rock(rnd(-1, 1), z0 - 11, .5);

      const z = c.z1, ng = new T.Group(); ng.position.set(0, 0, z); g.add(ng);
      // cổng chắn đường: chạm tới là gặp
      for (const s of [-1, 1]) { mesh(ng, 'cyl', 0x9a6a3a, s * 2, 1.3, 0, .2, 2.6, .2); mesh(ng, 'ball', 0xffd23f, s * 2, 2.75, 0, .26); }
      const bar = mesh(ng, 'box', 0xe8504a, 0, 2.45, 0, 4, .28, .18);
      const item = new T.Group(); ng.add(item);
      if (type === 'chest') { mesh(item, 'box', 0xb4652c, 0, .45, 0, 1.3, .7, .9); c.lid = mesh(item, 'cyl', 0xd9843c, 0, .82, 0, .45, 1.3, .45, 0, 0, Math.PI / 2); mesh(item, 'box', 0xffd23f, 0, .62, .47, .28, .36, .08); mesh(item, 'gem', 0x7fe0ff, 0, 1.75, 0, .6); }
      else if (type === 'turtle') { mesh(item, 'ball', 0x3f9e55, 0, .7, 0, .95, .65, .95); for (const [x, y, zz] of [[0, 1.33, 0], [.45, 1.15, .3], [-.45, 1.15, .3], [0, 1.1, -.5]]) mesh(item, 'ball', 0x2c7a40, x, y, zz, .24, .1, .24); mesh(item, 'ball', 0x9fd97a, 0, .9, .95, .42); for (const s of [-1, 1]) { mesh(item, 'ball', 0x14213d, s * .17, 1.02, 1.32, .08); mesh(item, 'ball', 0x9fd97a, s * .75, .22, .45, .28, .22, .34); } }
      else if (type === 'piece') { mesh(item, 'gem', 0xffd23f, 0, 1.15, 0, 1.5, 1.8, .7); for (let i = 0; i < pieceNo; i++) mesh(item, 'ball', 0xffffff, -.6 + i * .3, 2.25, 0, .09); }
      else { mesh(item, 'cone', 0xff7a45, 0, 1.1, -.4, 1.7, 2.2, 1.7); mesh(item, 'box', 0x6b3f1d, 0, .5, .75, .6, 1, .3); mesh(item, 'cyl', 0x6b3f1d, 1.8, 1.4, .5, .05, 2.8, .05); mesh(item, 'box', 0xffd23f, 2.25, 2.5, .5, .9, .55, .04); }
      c.node = { z, type, item, bar, open: 0 };
      S.add(g); chunks.push(c); return c;
    }
    const clear = c => S.remove(c.g);
    function gear(g) { // ba lô và đèn thám hiểm
      mesh(g, 'box', 0xb4652c, 0, .95, -.68, .7, .75, .36); mesh(g, 'cyl', 0x2f9e5b, 0, 1.4, -.68, .17, .85, .17, 0, 0, Math.PI / 2); mesh(g, 'box', 0xffd23f, 0, .9, -.88, .2, .14, .06);
      const head = g.userData.head; mesh(head, 'cyl', 0x5b6b8c, 0, 1.48, .5, .2, .14, .2, Math.PI / 2 - .35); mesh(head, 'ball', 0xfff2a8, 0, 1.51, .57, .14, .14, .08);
    }
    function reset(k) {
      chunks.forEach(clear); chunks = []; node = null;
      if (hero) S.remove(hero);
      kind = k; th = THEME[k]; S.background = new T.Color(th.sky); S.fog = new T.Fog(lin(th.sky), 26, 52);
      hero = Animals3D.build(k); gear(hero); hero.scale.setScalar(.55); S.add(hero);
      Object.assign(P, { x: 0, y: 0, z: 0, vy: 0, dir: Math.PI }); endZ = 2; minZ = 1;
      seed = 7 + Math.floor(Math.random() * 1e6);
      // đoạn đường phía sau lưng lúc xuất phát
      chunk(endZ + L, 'none'); const back = chunks.pop(); back.node.item.parent.visible = false; back.coins.forEach(o => { o.visible = false; }); back.coins = []; back.solids = []; chunks.push(back); back.node = null;
    }
    function go(type, pieceNo, reach, coin) {
      onReach = reach; onCoin = coin;
      const c = chunk(endZ, type, pieceNo); endZ = c.z1; node = c.node;
      while (chunks.length > 3) clear(chunks.shift());
      start();
    }
    function solved() { chunks.forEach(c => { if (c.node?.reached && !c.node.open) c.node.open = .01; }); }

    function step(dt) {
      let ix = input.x, iz = -input.y; const len = Math.hypot(ix, iz);
      if (len > 1) { ix /= len; iz /= len; }
      let x = P.x + ix * 5.6 * dt, z = P.z + iz * 5.6 * dt;
      x = Math.max(-W, Math.min(W, x)); z = Math.min(z, minZ);
      if (node && z <= node.z + 1.5) z = node.z + 1.5;
      let floor = 0;
      for (const c of chunks) for (const s of c.solids) {
        if (Math.abs(x - s.x) < s.rx + .25 && Math.abs(z - s.z) < s.rz + .25) {
          if (P.y >= s.top - .12) floor = Math.max(floor, s.top);
          else if (Math.abs(P.x - s.x) >= s.rx + .25) x = P.x; else z = P.z;
        }
      }
      P.x = x; P.z = z;
      if (input.jump && P.y <= floor + .02) P.vy = 8.2;
      input.jump = false;
      P.vy -= 22 * dt; P.y += P.vy * dt; if (P.y <= floor) { P.y = floor; P.vy = 0; }
      if (len > .1) { const want = Math.atan2(ix, iz); P.dir += Math.atan2(Math.sin(want - P.dir), Math.cos(want - P.dir)) * Math.min(1, dt * 12); P.run += dt * 13; } else P.run = 0;
      for (const c of chunks) for (const o of c.coins) if (o.visible && Math.abs(o.position.x - P.x) < .75 && Math.abs(o.position.z - P.z) < .75 && Math.abs(o.position.y - (P.y + .7)) < .95) { o.visible = false; onCoin?.(); }
      if (node && !node.reached && P.z <= node.z + 1.55) { node.reached = true; node = null; input.x = input.y = 0; stop(); onReach?.(); }
    }
    function draw(now) {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; step(dt); render(now / 1000);
    }
    function render(t) {
      const u = hero.userData, air = P.y > .05 && P.vy !== 0, sw = Math.sin(P.run);
      hero.position.set(P.x, P.y + Math.abs(sw) * .1, P.z); hero.rotation.y = P.dir; hero.rotation.x = 0;
      u.armL.rotation.x = sw * .9; u.armR.rotation.x = -sw * .9; u.armL.rotation.z = air ? -1.6 : 0; u.armR.rotation.z = air ? 1.6 : 0;
      u.tail.rotation.y = Math.sin(t * 6) * .25; u.ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 5 + i) * .08; });
      shadow.position.set(P.x, .04, P.z); shadow.scale.setScalar(Math.max(.4, 1 - P.y * .25));
      for (const c of chunks) {
        for (const o of c.coins) o.rotation.z = t * 3;
        const n = c.node; if (!n) continue;
        if (n.open) { n.open = Math.min(1, n.open + .04); n.bar.position.y = 2.45 + n.open * 1.3; n.bar.scale.x = 4 * (1 - n.open) + .01; n.item.position.x = n.open * 2.9; n.item.scale.setScalar(1 - n.open * .45); }
        else { n.item.position.y = Math.abs(Math.sin(t * 2.4)) * .14; if (n.type === 'piece') n.item.rotation.y = t * 1.8; }
      }
      const tall = cam.aspect < 1;
      cam.position.set(P.x * .5, (tall ? 5 : 4.2) + P.y * .4, P.z + (tall ? 7.4 : 6.4)); cam.lookAt(P.x * .6, .9 + P.y * .3, P.z - 3);
      R.render(S, cam);
    }
    function size() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = cam.aspect < 1 ? 62 : 50; cam.updateProjectionMatrix(); if (hero && !raf) render(0); }
    function start() { if (raf) return; size(); last = performance.now(); raf = requestAnimationFrame(draw); }
    function stop() { cancelAnimationFrame(raf); raf = 0; input.x = input.y = 0; input.jump = false; }
    new ResizeObserver(size).observe(host);
    return { reset, go, solved, start, stop, size, input, get pos() { return P; }, get waiting() { return !!node; },
      skip() { if (node) { P.x = 0; P.y = 0; P.z = node.z + 1.6; input.y = 1; step(.05); input.y = 0; } } };
  }
  self.World = { create };
})();
