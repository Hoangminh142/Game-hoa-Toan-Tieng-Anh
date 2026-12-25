// Nhân vật thú 3D dựng hoàn toàn bằng mã (three.js r128), không dùng mô hình của bên khác.
(function () {
  const KINDS = {
    tho: { fur: 0xfff3ea, belly: 0xffffff, inner: 0xffb3b0, scarf: 0x2f9e5b, muzzle: 0xffffff },
    meo: { fur: 0xf6b768, belly: 0xfff1d8, inner: 0xffb39a, scarf: 0x0f86a8, muzzle: 0xfff1d8 },
    cao: { fur: 0xf27a35, belly: 0xfff4e6, inner: 0x5a2c1c, scarf: 0x0f86a8, muzzle: 0xfff4e6 },
    gau: { fur: 0xffffff, belly: 0xffffff, inner: 0x2b2f38, scarf: 0xff6a4d, muzzle: 0xffffff, limb: 0x2b2f38 },
    sutu: { fur: 0xf9c653, belly: 0xffe9b0, inner: 0xe08a3a, scarf: 0xff6a4d, muzzle: 0xfff0c9, mane: 0xb8602b },
  };
  function build(kind) {
    const T = THREE, k = KINDS[kind], g = new T.Group(), P = {};
    const mat = (c, r = .72) => new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: r });
    const fur = mat(k.fur), soft = mat(k.belly), inner = mat(k.inner), limb = k.limb ? mat(k.limb) : fur, ink = mat(0x20161a, .18), white = mat(0xffffff, .3), pink = mat(0xff9a92);
    const sph = new T.SphereGeometry(1, 40, 28);
    const ball = (p, m, x, y, z, sx, sy = sx, sz = sx, rz = 0, rx = 0) => { const o = new T.Mesh(sph, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
    const pivot = (p, x, y, z) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o; };
    const tube = (p, m, pts, r) => { const o = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a))), 30, r, 14), m); o.castShadow = true; p.add(o); return o; };

    // thân, bụng, chân
    ball(g, fur, 0, .78, 0, .66, .74, .58); ball(g, soft, 0, .74, .2, .47, .56, .43);
    for (const s of [-1, 1]) ball(g, limb, .32 * s, .15, .24, .25, .17, .36);
    // khăn thám hiểm
    const sc = new T.Mesh(new T.TorusGeometry(.43, .13, 18, 40), mat(k.scarf)); sc.rotation.x = Math.PI / 2; sc.position.set(0, 1.34, .03); sc.castShadow = true; g.add(sc);
    ball(g, mat(k.scarf), .24, 1.13, .52, .12, .25, .07, .25, -.15);
    // tay
    P.armL = pivot(g, -.52, 1.13, .1); ball(P.armL, limb, -.13, -.24, .06, .17, .35, .18, -.4);
    P.armR = pivot(g, .52, 1.13, .1); ball(P.armR, limb, .13, -.24, .06, .17, .35, .18, .4);
    // đầu
    const h = P.head = pivot(g, 0, 1.5, 0);
    ball(h, fur, 0, .68, 0, .98, .86, .84);
    if (kind === 'cao') for (const s of [-1, 1]) ball(h, soft, .47 * s, .4, .3, .44, .36, .5, .35 * s);
    if (kind === 'gau') for (const s of [-1, 1]) ball(h, inner, .4 * s, .72, .62, .25, .3, .2, .5 * s);
    ball(h, mat(k.muzzle), 0, .43, .68, .34, .24, .24);
    ball(h, kind === 'tho' || kind === 'meo' ? pink : ink, 0, .55, .92, .1, .07, .07);
    for (const s of [-1, 1]) { const m = new T.Mesh(new T.TorusGeometry(.085, .019, 8, 20, Math.PI), ink); m.position.set(.085 * s, .44, .905); m.rotation.z = Math.PI; h.add(m); }
    P.eyes = [-1, 1].map(s => { const e = pivot(h, .38 * s, .74, .72); ball(e, ink, 0, 0, 0, .135, .17, .1); ball(e, white, .045, .065, .085, .045); ball(e, white, -.04, -.06, .085, .022); return e; });
    for (const s of [-1, 1]) { const c = ball(h, pink, .63 * s, .47, .6, .13, .085, .06, 0); c.rotation.y = .6 * s; c.castShadow = false; }
    // tai, bờm, đuôi
    P.ears = [-1, 1].map(s => {
      const e = pivot(h, .5 * s, 1.3, 0);
      if (kind === 'tho') { e.position.set(.33 * s, 1.38, -.05); ball(e, fur, 0, .38, 0, .21, .56, .14); ball(e, inner, 0, .38, .085, .12, .42, .08); e.rotation.z = -.16 * s; }
      else if (kind === 'gau') { e.position.set(.66 * s, 1.3, -.05); ball(e, inner, 0, .08, 0, .29, .28, .17); }
      else if (kind === 'sutu') { e.position.set(.64 * s, 1.28, .12); ball(e, fur, 0, .08, 0, .24, .24, .14); ball(e, inner, 0, .07, .09, .13, .13, .08); }
      else {
        const big = kind === 'cao' ? 1.15 : .95, ear = (m, r, l, z, y) => { const pts = []; for (let n = 0; n <= 22; n++) { const u = n / 22; pts.push(new T.Vector2(r * Math.pow(1 - u, .62), l * u)); } const o = new T.Mesh(new T.LatheGeometry(pts, 36), m); o.scale.z = .5; o.position.set(0, y, z); o.castShadow = true; e.add(o); };
        ear(fur, .37 * big, .66 * big, 0, -.2); ear(inner, .23 * big, .46 * big, .12, -.14); e.rotation.z = -.3 * s;
      }
      return e;
    });
    if (k.mane) { const m = mat(k.mane); for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2; ball(h, m, Math.cos(a) * .96, .68 + Math.sin(a) * .87, -.16, .33, .33, .34); } }
    P.tail = pivot(g, 0, .5, -.5);
    if (kind === 'tho') ball(P.tail, white, 0, .05, -.08, .24);
    if (kind === 'gau') ball(P.tail, fur, 0, .05, -.05, .17);
    if (kind === 'cao') { ball(P.tail, fur, .5, .32, -.22, .3, .62, .3, -.75); ball(P.tail, soft, .86, .72, -.24, .19, .3, .19, -.6); }
    if (kind === 'meo') tube(P.tail, fur, [[0, 0, 0], [.45, .02, -.25], [.8, .4, -.2], [.72, .95, -.1]], .1);
    if (kind === 'sutu') { tube(P.tail, fur, [[0, 0, 0], [.5, 0, -.2], [.85, .35, -.15], [.95, .75, -.1]], .07); ball(P.tail, mat(k.mane), .96, .87, -.1, .18, .24, .18); }
    if (kind === 'meo') for (const [x, r] of [[-.2, .25], [0, 0], [.2, -.25]]) ball(h, mat(0xd98a3a), x, 1.37, .5, .045, .16, .06, r, -.75);
    g.userData = P; return g;
  }

  // Cảnh vật phía sau bạn thú, mỗi lớp một vùng đất
  function scene(kind) {
    const T = THREE, g = new T.Group(), lin = c => new T.Color(c).convertSRGBToLinear();
    const M = c => new T.MeshStandardMaterial({ color: lin(c), roughness: .8, flatShading: true });
    const ground = (x, z) => -.38 + .42 * Math.sqrt(Math.max(0, 1 - (x / 2.1) ** 2 - (z / 1.7) ** 2));
    const add = (geo, c, x, y, z, rz = 0, rx = 0) => { const o = new T.Mesh(geo, M(c)); o.position.set(x, ground(x, z) + y, z); o.rotation.set(rx, 0, rz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    const cone = (r, h, n = 9) => new T.ConeGeometry(r, h, n), cyl = (a, b, h, n = 9) => new T.CylinderGeometry(a, b, h, n), ball = r => new T.IcosahedronGeometry(r, 1), box = (a, b, c) => new T.BoxGeometry(a, b, c);
    if (kind === 'tho') {
      for (const [x, z] of [[-1.55, -.3], [-1.25, .45], [1.35, .5], [1.65, -.1]]) { add(cone(.13, .36), '#ff8a24', x, .14, z, Math.PI); for (const r of [-.4, 0, .4]) add(cone(.05, .24, 5), '#3fa34d', x + r * .16, .42, z, -r); }
      for (const [x, z, r] of [[-1.3, -.85, .45], [1.3, -.9, .5], [.75, -1.2, .34]]) { add(ball(r), '#5cbf5a', x, r * .7, z); add(ball(r * .18), '#ff7aa8', x + r * .3, r * 1.35, z + r * .6); }
      for (let x = -.9; x <= .91; x += .36) add(box(.09, .55, .07), '#c98046', x, .22, -1.35);
      add(box(2, .08, .05), '#e0a060', 0, .34, -1.3);
    } else if (kind === 'cao') {
      for (const [x, z, h] of [[-1.5, -.6, 1.7], [1.55, -.7, 1.35]]) { add(cyl(.08, .13, h), '#9a6a3a', x, h / 2, z, x > 0 ? -.12 : .12); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, leaf = add(cone(.16, .8, 4), '#2f9e5b', x * 1.04 + Math.cos(a) * .32, h - .02, z + Math.sin(a) * .32); leaf.rotation.set(Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9); leaf.scale.z = .3; } add(ball(.11), '#7a4a24', x * 1.04, h - .12, z + .12); }
      add(box(.55, .3, .36), '#a5622e', 1.25, .14, .35); add(cyl(.18, .18, .55, 10), '#c98046', 1.25, .3, .35, Math.PI / 2); add(box(.1, .14, .04), '#ffd23f', 1.25, .24, .55);
      for (const [x, z, r] of [[-1.35, .4, .2], [-1.1, .65, .11]]) add(ball(r), '#8fa3ad', x, r * .6, z);
    } else {
      for (const [x, z, h] of [[-1.45, -.7, 1.25], [1.45, -.75, 1.55]]) { add(cyl(.3, .36, h, 8), '#a9b4c6', x, h / 2, z); add(cone(.44, .5, 8), '#5b4bb7', x, h + .24, z); add(box(.14, .2, .05), '#ffd766', x, h * .6, z + .34); add(cyl(.015, .015, .4), '#6b3f1d', x, h + .66, z); add(box(.28, .16, .02), '#ff5a5f', x + .14, h + .78, z); }
      for (let x = -.9; x <= .91; x += .36) add(box(.22, .3, .2), '#8e9ab0', x, .12, -1.3);
      for (const [x, z] of [[-1.5, .35], [1.35, .5]]) { add(ball(.2), '#7d8aa3', x, .1, z); add(cone(.09, .3, 5), '#7fe0ff', x + .14, .24, z, -.3); }
    }
    return g;
  }

  // Sân khấu: một hòn đảo nhỏ, xoay bằng cách kéo, đổi nhân vật, vẫy tay, nhảy
  function stage(canvas) {
    const T = THREE, R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.setPixelRatio(Math.min(2, devicePixelRatio));
    const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), lin = c => new T.Color(c).convertSRGBToLinear();
    S.add(new T.HemisphereLight(lin(0xe9f8ff), lin(0xf0c88a), .78));
    const sun = new T.DirectionalLight(lin(0xfff1d6), .85); sun.position.set(-3.5, 7, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -2 }); S.add(sun);
    const isle = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.MeshStandardMaterial({ color: lin(0xf2cf8c), roughness: .95 })); isle.scale.set(2.1, .42, 1.7); isle.position.y = -.38; isle.receiveShadow = true; S.add(isle);
    const spin = new T.Group(); S.add(spin);
    let set = null; const drop = o => o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } });
    const SAND = { tho: 0x9ad66b, cao: 0xf2cf8c, sutu: 0xb7a7d9 };
    let cur = null, yaw = -.35, act = null, t0 = 0, drag = null, on = true, raf = 0;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const draw = now => {
      raf = 0; const t = now / 1000;
      if (cur) {
        const P = cur.userData, a = act ? (t - t0) / act.d : 1; if (a >= 1) act = null;
        const arc = act ? Math.sin(a * Math.PI) : 0, still = calm ? 0 : 1;
        cur.position.y = act?.k === 'jump' ? Math.abs(Math.sin(a * Math.PI * 2)) * .75 : 0;
        cur.scale.set(1, 1 + Math.sin(t * 2.2) * .012 * still, 1);
        P.head.rotation.z = Math.sin(t * 1.1) * .045 * still + (act?.k === 'wave' ? arc * .16 : 0);
        P.armR.rotation.z = act?.k === 'wave' ? arc * 2.35 + Math.sin(a * 26) * .28 * arc : act ? arc * 1.6 : 0;
        P.armL.rotation.z = act?.k === 'jump' ? -arc * 1.6 : 0;
        const b = t % 3.7; P.eyes.forEach(e => { e.scale.y = still && b < .14 ? .12 : 1; });
        P.tail.rotation.y = Math.sin(t * 2.6) * .16 * still;
        P.ears.forEach((e, i) => { e.rotation.x = Math.sin(t * 1.7 + i) * .05 * still; });
      }
      spin.rotation.y = yaw + (calm || drag ? 0 : Math.sin(t * .5) * .1);
      R.render(S, cam);
      if (on && (!calm || act || drag)) ask();
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(9.9, 8 / cam.aspect); cam.position.set(0, 2.6, d); cam.lookAt(0, 1.56, 0); cam.updateProjectionMatrix(); ask(); };
    new ResizeObserver(size).observe(canvas); new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) ask(); }).observe(canvas);
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: yaw }; canvas.setPointerCapture(e.pointerId); ask(); });
    canvas.addEventListener('pointermove', e => { if (drag) yaw = drag.y + (e.clientX - drag.x) * .012; });
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drag = null; });
    const play = k => { act = { k, d: k === 'wave' ? 1.7 : 1.1 }; t0 = performance.now() / 1000; ask(); };
    size();
    return { show(kind) { if (set) { S.remove(set); drop(set); } set = scene(kind); S.add(set); isle.material.color.copy(lin(SAND[kind] || 0xf2cf8c)); if (cur) { spin.remove(cur); cur.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); } cur = build(kind); spin.add(cur); yaw = -.35; play('wave'); }, play, turn(d) { yaw += d; ask(); } };
  }
  self.Animals3D = { build, stage };
})();
