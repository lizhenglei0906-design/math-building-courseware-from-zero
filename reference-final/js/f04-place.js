// F04 训练「照着摆一样」（结构稿 F04-10，选型卡 F-1）。主操作：拖放。
// 左边样子图（或一句话），右边一样的场景；把下面托盘里的东西拖到右边一样的地方。东西都摆上去就揭晓：
// 样子图飞过来叠在右边上，一样的就对了；不一样的那件闪一下，自己走到该在的地方。
'use strict';

const F04PLACE = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, D = F4D, { W, H, Val, Vec, text, card, pill, clamp } = S;
  const PI = Math.PI;

  const LEVELS = [
    { age: '3–4 岁', n: 4, add: '照着左边的图，把玩具拖到右边一样的位置。这关只摆一样，练里面、上面、旁边。' },
    { age: '4–5 岁', n: 4, add: '这次要摆两样东西，位置也多了前面、后面、下面和中间。' },
    { age: '5–6 岁', n: 4, add: '考记忆力啦：左边的图只给你看 5 秒就会盖住，趁倒计时结束前记住它再摆！' },
    { age: '5–6 岁', n: 4, add: '开始分左右：小朋友背对着我们，看看玩具在他的左手边还是右手边。' },
    { age: '5–6 岁', n: 4, add: '这关没有图，只有一句话。家长读给孩子听，让孩子照着话来摆。' },
    { age: '6–7 岁', n: 6, add: '左边的图转了方向，像一张拿歪的地图。先找门在哪边，在脑子里转正再摆。' },
  ];
  const HOW = [
    '玩法：把托盘里的东西拖到右边，摆得和左边一样。',
    '玩法：把托盘里的东西拖到右边，摆得和左边一样。',
    '玩法：先盯紧左图记 5 秒，图盖上后凭记忆摆出来。',
    '玩法：把托盘里的东西拖到右边，摆得和左边一样。',
    '玩法：听懂左边这句话，把东西拖到它说的位置。',
    '玩法：左图转了方向，先看门在哪边，再把东西放进右边对应的格子里。',
  ];

  // ---------------------------------------------------------------- 版面
  // 第 27 条：样子图缩到 0.74、右边场景加宽到 840，最边上的位置（凳子旁边）放上东西也不压出卡边
  const PIC = { x: 480, y: 560, w: 640, h: 400, sc: 0.74 };
  const SCN = { x: 1300, y: 560, w: 840, h: 400 };
  const GROUND = 110;                                       // 地面在卡片中心往下 110
  const TRAY_Y = 836;
  const trayX = (i, n) => SCN.x + (i - (n - 1) / 2) * 140;

  // ---------------------------------------------------------------- 场景和能放的位置（场景坐标：x 相对场景中心，y 相对地面）
  function layout(kind) {
    const L = { kind, refs: [], spots: {} };
    const add = (id, x, y, name, layer = 'top', s = 1) => { L.spots[id] = { id, x, y, name, layer, s }; };
    if (kind === 'box1') { L.refs = [{ t: 'box', x: 0 }]; add('box.in', 14, -72, '盒子里面', 'b1'); add('box.L', -190, 0, '盒子旁边'); add('box.R', 190, 0, '盒子旁边'); }
    if (kind === 'stool1') { L.refs = [{ t: 'stool', x: 0 }]; add('stool.on', 0, -128, '凳子上面'); add('stool.L', -200, 0, '凳子旁边'); add('stool.R', 200, 0, '凳子旁边'); }
    if (kind === 'two') {
      const bx = -170, sx = 190;
      L.refs = [{ t: 'box', x: bx }, { t: 'stool', x: sx }];
      add('box.in', bx + 14, -72, '盒子里面', 'b1'); add('box.back', bx + 62, -118, '盒子后面', 'b0', 0.8); add('box.front', bx - 12, 52, '盒子前面', 'top', 1.12);
      add('box.L', bx - 180, 0, '盒子旁边');
      add('stool.on', sx, -128, '凳子上面'); add('stool.under', sx - 6, 0, '凳子下面', 's0'); add('stool.R', sx + 185, 0, '凳子旁边');
      add('mid', 18, 0, '盒子和凳子中间');
    }
    if (kind === 'kid') {
      const bx = -230, kx = 130;
      L.refs = [{ t: 'box', x: bx }, { t: 'kid', x: kx }];
      add('box.in', bx + 14, -72, '盒子里面', 'b1'); add('box.L', bx - 170, 0, '盒子旁边');
      add('kid.L', kx - 120, 0, '小朋友的左手边'); add('kid.R', kx + 120, 0, '小朋友的右手边');
    }
    return L;
  }
  const LAYOUTS = { box1: layout('box1'), stool1: layout('stool1'), two: layout('two'), kid: layout('kid') };
  // 垫子（第 6 关）：3 × 3 格，门在一条边上
  const MAT = { s: 310 };                                  // 第 27 条：垫子略小、往上提，门不压出卡底
  const MAT_DY = 10;
  const cellXY = (i, rot = 0) => {
    let cx = i % 3 - 1, cy = Math.floor(i / 3) - 1;
    for (let k = 0; k < rot; k++) [cx, cy] = [-cy, cx];            // 顺时针转 90° × rot（屏幕坐标）
    return [cx * MAT.s / 3, cy * MAT.s / 3];
  };
  const rotCell = (i, rot) => { const [x, y] = cellXY(i, rot); return Math.round(x / (MAT.s / 3) + 1) + 3 * Math.round(y / (MAT.s / 3) + 1); };

  const ITEMS = ['bear', 'ball', 'apple', 'star'];

  // ---------------------------------------------------------------- 出题
  function gen(lv) {
    const kinds = K.shuffle(ITEMS);
    let q;
    if (lv === 0) {
      const lay = K.pick(['box1', 'stool1']), sp = K.pick(Object.keys(LAYOUTS[lay].spots));
      q = { lay, items: [{ kind: kinds[0], target: sp }] };
    } else if (lv === 1 || lv === 2 || lv === 4) {
      const sp = K.shuffle(Object.keys(LAYOUTS.two.spots));
      const n = lv === 4 ? K.pick([1, 2]) : 2;
      q = { lay: 'two', items: kinds.slice(0, n).map((k, i) => ({ kind: k, target: sp[i] })) };
    } else if (lv === 3) {
      const hand = K.pick(['kid.L', 'kid.R']), other = K.pick(['kid.L', 'kid.R', 'box.in'].filter(s => s !== hand));
      q = { lay: 'kid', items: [{ kind: kinds[0], target: hand }, { kind: kinds[1], target: other }] };
    } else {
      const cells = K.shuffle([0, 1, 2, 3, 5, 6, 7, 8, 4]).slice(0, 2);
      q = { lay: 'mat', rot: K.pick([1, 2, 3]), items: kinds.slice(0, 2).map((k, i) => ({ kind: k, target: 'cell' + cells[i] })) };
    }
    if (lv === 4) q.say = q.items.map(it => `把${D.ITEMS[it.kind].name}放在${LAYOUTS.two.spots[it.target].name}。`);
    q.key = q.lay + (q.rot || '') + q.items.map(it => it.kind + it.target).join('|');
    return q;
  }
  const sameSpot = (q, a, b) => a === b || (q.say && a && b && LAYOUTS.two.spots[a] && LAYOUTS.two.spots[b] && LAYOUTS.two.spots[a].name === LAYOUTS.two.spots[b].name);
  const spotsOf = q => q.lay === 'mat' ? Object.fromEntries([...Array(9)].map((_, i) => ['cell' + i, { id: 'cell' + i, x: cellXY(i)[0], y: cellXY(i)[1], mat: true, layer: 'top', s: 0.8 }])) : LAYOUTS[q.lay].spots;

  // ---------------------------------------------------------------- 状态
  const st = { items: [], drag: -1, grab: [0, 0], lock: false, memT0: -9, covered: false, overlay: new Val(0, 6), ovT0: -9, wrongs: [] };
  const picV = new Val(0, 8, 0.7), scnV = new Val(0, 8, 0.7), cover = new Val(0, 7);
  function scnXY(sp) { return sp.mat ? [SCN.x + sp.x, SCN.y + sp.y + MAT_DY + 30] : [SCN.x + sp.x, SCN.y + GROUND + sp.y]; }
  function show(q, api, demo) {
    const sp = spotsOf(q);
    st.items = q.items.map((it, i) => ({ ...it, pos: new Vec(trayX(i, q.items.length), TRAY_Y + 40, 8), spot: null, vis: new Val(0, 9, 0.7), flash: new Val(0, 8) }));
    st.items.forEach((it, i) => it.vis.to(1, 0.25 + i * 0.08));
    picV.to(1); scnV.to(1, 0.08); st.overlay.snap(0); st.wrongs = [];
    st.covered = false; cover.snap(0); st.lock = false;
    if (api.lv === 2) { st.lock = true; st.memT0 = S.clock.now + 0.4; api.at(5.4, () => { cover.to(1); st.covered = true; st.lock = false; }); }
    void sp;
  }
  function hide() { picV.to(0); scnV.to(0); st.items.forEach(it => it.vis.to(0)); st.overlay.to(0); cover.to(0); st.drag = -1; }

  // ---------------------------------------------------------------- 揭晓
  function check(api) {
    const q = api.q;
    st.wrongs = st.items.map((it, i) => sameSpot(q, it.spot, it.target) ? -1 : i).filter(i => i >= 0);
    api.submit(st.wrongs.length === 0, {});
  }
  function reveal(q, ok, info, api) {
    cover.to(0); st.ovT0 = S.clock.now; st.overlay.to(1, 0.1);
    let t = 1.3;
    const spots = spotsOf(q);
    if (ok) {
      api.at(t, () => { st.overlay.to(0); st.items.forEach((it, i) => { it.flash.snap(0); K.star(...scnXY(spots[it.spot]).map((v, j) => v - (j ? 80 : 0))); }); api.say('答对啦！' + desc(q, false), 'green'); });
      return t + 0.2;
    }
    api.at(t, () => { st.wrongs.forEach(i => st.items[i].flash.to(1)); api.say('差一点点：' + desc(q, true), 'peach'); });
    t += 1.2;
    api.at(t, () => { st.wrongs.forEach(i => { const it = st.items[i]; it.flash.to(0); it.spot = it.target; it.pos.to(scnXY(spots[it.target])); }); });
    api.at(t + 1.0, () => st.overlay.to(0));
    return t + 1.0;
  }
  function desc(q, wrongOnly) {
    if (q.lay === 'mat') return wrongOnly ? '把左图在脑子里转正（门朝下），东西应该放这儿。' : '把左图转正后，刚好就是这样摆的。';
    const sp = spotsOf(q);
    const list = (wrongOnly ? st.wrongs.map(i => st.items[i]) : st.items).map(it => `${D.ITEMS[it.kind].name}${wrongOnly ? '应该' : ''}在${sp[it.target].name}`);
    return list.join('，') + '。';
  }

  // ---------------------------------------------------------------- 演示：手把每样东西拖到该在的地方
  function demo(q, api) {
    const spots = spotsOf(q);
    let t = q && api.lv === 2 ? 5.8 : 0.6;
    st.items.forEach((it, i) => {
      const from = [it.pos.X.target, it.pos.Y.target - 30], to = scnXY(spots[it.target]);
      api.hand.to([from[0] + 10, from[1] + 20], t);
      api.hand.down(t + 0.8);
      api.at(t + 1.0, () => { it.pos.to(to); it.lift = true; });
      api.hand.to([to[0] + 10, to[1] - 10], t + 1.0);
      api.hand.up(t + 1.8);
      api.at(t + 1.8, () => { it.spot = it.target; it.lift = false; });
      t += 2.2;
    });
    api.at(t, () => { cover.to(0); st.ovT0 = S.clock.now; st.overlay.to(1); });
    api.at(t + 0.3, () => api.say('摆好啦，和左边一模一样！', 'green'));
    api.at(t + 1.3, () => st.overlay.to(0));
    return t + 0.8;
  }

  // ---------------------------------------------------------------- 拖
  function down(x, y, api) {
    if (st.lock) return true;
    for (let i = st.items.length - 1; i >= 0; i--) {
      const it = st.items[i];
      if (Math.hypot(x - it.pos.x, y - (it.pos.y - 34)) < 50) {
        st.drag = i; st.grab = [x - it.pos.x, y - it.pos.y]; it.spot = null; it.lift = true;
        it.pos.X.w = 30; it.pos.Y.w = 30; return true;
      }
    }
    return true;
  }
  function move(x, y) { if (st.drag < 0) return; st.items[st.drag].pos.to([x - st.grab[0], y - st.grab[1]]); }
  function up(x, y, api) {
    if (st.drag < 0) return;
    const i = st.drag, it = st.items[i]; st.drag = -1; it.lift = false; it.pos.X.w = 8; it.pos.Y.w = 8;
    const spots = spotsOf(api.q);
    let best = null, bd = 95;
    for (const sp of Object.values(spots)) {
      const [sx, sy] = scnXY(sp), d = Math.hypot(it.pos.x - sx, it.pos.y - sy);
      if (d < bd && !st.items.some((o, j) => j !== i && o.spot === sp.id)) { bd = d; best = sp; }
    }
    if (best) { it.spot = best.id; it.pos.to(scnXY(best)); }
    else { it.spot = null; it.pos.to([trayX(i, st.items.length), TRAY_Y + 40]); }
    if (st.items.every(o => o.spot)) api.at(0.45, () => { if (api.phase === 'ask' && st.items.every(o => o.spot)) check(api); });
  }

  // ---------------------------------------------------------------- 画
  function drawRefs(c, lay, cx, gy, s, layer, kidK = 0) {
    for (const r of lay.refs) {
      const x = cx + r.x * s;
      if (r.t === 'box') { if (layer === 'back') D.boxBack(c, x, gy); if (layer === 'front') D.boxFront(c, x, gy); }
      if (r.t === 'stool' && layer === 'stool') D.stool(c, x, gy);
      if (r.t === 'kid' && layer === 'front') D.pawn(c, x, gy, { s: 1.15 * s, color: 'lilac', back: true });
    }
  }
  // 画一个场景：placed = [{kind, spot, pos?}]；pos 给了就按 pos 画（右边场景里正在拖的东西）
  function drawScene(c, q, cx, cy, s, placed, { hints = false, alpha = 1 } = {}) {
    c.save(); c.globalAlpha *= alpha;
    if (q.lay === 'mat') { drawMat(c, q, cx, cy, s, placed); c.restore(); return; }
    const lay = LAYOUTS[q.lay], gy = cy + GROUND * s;
    c.fillStyle = I.col(I.mix('ink', 'bg', 0.8)); c.fillRect(cx - 340 * s, gy, 680 * s, 3);
    const at = (p, layer) => placed.filter(o => o.spot && lay.spots[o.spot] && lay.spots[o.spot].layer === layer && !o.free).forEach(o => {
      const sp = lay.spots[o.spot];
      D.item(c, o.kind, o.pos ? o.pos.x : cx + sp.x * s, o.pos ? o.pos.y : gy + sp.y * s, { s: sp.s * s });
    });
    if (hints) for (const sp of Object.values(lay.spots)) { c.save(); c.globalAlpha *= 0.5; c.setLineDash([8, 7]); c.lineWidth = 2.4; c.strokeStyle = I.col('cobalt'); c.beginPath(); c.ellipse(cx + sp.x * s, gy + sp.y * s - 30 * s * sp.s, 42 * s, 40 * s, 0, 0, 7); c.stroke(); c.restore(); }
    at(null, 'b0');
    drawRefs(c, lay, cx, gy, s, 'back');
    at(null, 'b1');
    drawRefs(c, lay, cx, gy, s, 'front');
    at(null, 's0');
    drawRefs(c, lay, cx, gy, s, 'stool');
    at(null, 'top');
    c.restore();
  }
  function drawMat(c, q, cx, cy, s, placed, rot = 0) {
    const m = MAT.s * s;
    c.save(); c.translate(cx, cy + MAT_DY * s); c.rotate(rot * PI / 2);
    const pts = I.rrectPts(-m / 2, -m / 2, m, m, 18 * s);
    S.shadow(c, I.polyPath(pts), 0.7); I.poly(c, pts, { fill: I.mix('mint', 'paper', 0.55), lw: 3, seed: 1300 });
    c.lineWidth = 2; c.strokeStyle = I.rgba('ink', 0.3);
    for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo(-m / 2 + k * m / 3, -m / 2); c.lineTo(-m / 2 + k * m / 3, m / 2); c.moveTo(-m / 2, -m / 2 + k * m / 3); c.lineTo(m / 2, -m / 2 + k * m / 3); c.stroke(); }
    // 门：在下边那条边上
    I.poly(c, I.rrectPts(-36 * s, m / 2 - 8 * s, 72 * s, 26 * s, 6), { fill: 'peach', lw: 2.6, seed: 1301 });
    text(c, '门', 0, m / 2 + 5 * s, { size: 22 * s, weight: 600 });
    c.restore();
    for (const o of placed) {
      if (!o.spot || o.free) continue;
      const ci = +o.spot.slice(4), [x, y] = cellXY(ci, rot);
      if (o.pos) D.item(c, o.kind, o.pos.x, o.pos.y, { s: 0.8 * s });
      else D.item(c, o.kind, cx + x * s, cy + MAT_DY * s + y * s + 30 * s, { s: 0.8 * s });
    }
  }
  function draw(c, a, t, api) {
    const q = api.q; if (!q) return;
    // 左边：样子图（或一句话）
    const kp = clamp(picV.x, 0, 1.15) * a;
    if (kp > 0.01) K.grow(c, PIC.x, PIC.y, kp, () => {
      card(c, PIC.x, PIC.y, PIC.w, PIC.h, { fill: q.say ? 'cream' : 'paper', r: 28, sh: 1, seed: 1310 });
      text(c, q.say ? '听这句话' : '参考图', PIC.x - PIC.w / 2 + 30, PIC.y - PIC.h / 2 + 34, { size: 26, align: 'left', color: K.soft(0.4) });
      if (q.say) q.say.forEach((s, i) => { K.para(c, s, PIC.x - PIC.w / 2 + 40, PIC.y - 60 + i * 110, PIC.w - 80, { size: 42, weight: 600 }); });
      else if (q.lay === 'mat') drawMatPic(c, q, PIC.x, PIC.y - 10, PIC.sc);
      else drawScene(c, q, PIC.x, PIC.y - 10, PIC.sc, q.items.map(it => ({ kind: it.kind, spot: it.target })));
      // 第 3 关：倒计时条，然后盖上
      if (api.lv === 2) {
        const left = clamp(1 - (S.clock.now - st.memT0) / 5, 0, 1), kc = clamp(cover.x, 0, 1);
        if (!st.covered && st.memT0 > 0) { card(c, PIC.x, PIC.y - PIC.h / 2 - 26, 420, 30, { fill: 'cream', r: 15, sh: 0.3, lw: 2.2, seed: 1311 }); if (left > 0) { c.fillStyle = I.col(left < 0.3 ? 'coral' : 'peach'); c.beginPath(); c.roundRect(PIC.x - 204, PIC.y - PIC.h / 2 - 35, 408 * left, 18, 9); c.fill(); } }
        if (kc > 0.01) {
          c.save(); c.beginPath(); c.rect(PIC.x - PIC.w / 2, PIC.y - PIC.h / 2, PIC.w, PIC.h * kc); c.clip();
          card(c, PIC.x, PIC.y, PIC.w - 6, PIC.h - 6, { fill: I.mix('lilac', 'paper', 0.5), r: 26, sh: 0, seed: 1312 });
          text(c, '盖住啦！凭记忆摆出来吧', PIC.x, PIC.y, { size: 34, weight: 600 });
          c.restore();
        }
      }
    });
    // 右边：场景
    const ks = clamp(scnV.x, 0, 1.15) * a;
    if (ks > 0.01) K.grow(c, SCN.x, SCN.y, ks, () => {
      card(c, SCN.x, SCN.y, SCN.w, SCN.h, { fill: 'paper', r: 28, sh: 1, seed: 1320 });
      text(c, '在这里摆', SCN.x - SCN.w / 2 + 30, SCN.y - SCN.h / 2 + 34, { size: 26, align: 'left', color: K.soft(0.4) });
      drawScene(c, q, SCN.x, SCN.y, 1, st.items.map(it => ({ kind: it.kind, spot: it.spot, pos: it.pos, free: !it.spot })), { hints: api.hint() && api.phase === 'ask' });
    });
    // 托盘
    if (ks > 0.01) { c.save(); c.globalAlpha *= Math.min(1, ks); card(c, SCN.x, TRAY_Y + 10, Math.max(300, st.items.length * 140 + 60), 112, { fill: I.mix('yellow', 'paper', 0.7), r: 26, sh: 0.4, lw: 2.4, seed: 1321 }); c.restore(); }
    // 叠上去看一看：样子图的影子飞到右边
    const ko = clamp(st.overlay.x, 0, 1) * a;
    if (ko > 0.01 && !q.say) {
      const m = I.easeIO(clamp((S.clock.now - st.ovT0) / 0.9, 0, 1));
      const x = I.lerp(PIC.x, SCN.x, m), y = I.lerp(PIC.y - 10, SCN.y, m), s = I.lerp(PIC.sc, 1, m);
      c.save(); c.globalAlpha *= ko * 0.42;
      if (q.lay === 'mat') { drawMatPic(c, q, x, y, s, I.lerp(q.rot, 0, m)); }
      else drawScene(c, q, x, y, s, q.items.map(it => ({ kind: it.kind, spot: it.target })));
      c.restore();
    }
    // 东西（没放下的、正在拖的、正在走的）
    st.items.forEach((it, i) => {
      const v = clamp(it.vis.x, 0, 1.1) * a; if (v < 0.01) return;
      const placedStill = it.spot && !it.lift && Math.hypot(it.pos.x - it.pos.X.target, it.pos.y - it.pos.Y.target) < 2;
      const fl = clamp(it.flash.x, 0, 1);
      if (fl > 0.01) { c.save(); c.globalAlpha *= fl * (0.6 + 0.4 * Math.sin(t * 10)); c.lineWidth = 5; c.strokeStyle = I.col('coral'); c.beginPath(); c.arc(it.pos.x, it.pos.y - 34, 56, 0, 7); c.stroke(); c.restore(); }
      if (placedStill && q.lay !== 'mat') return;               // 放好了的，由场景按图层画（会被盒子挡住一部分）
      if (placedStill && q.lay === 'mat') return;
      const sp = it.spot && spotsOf(q)[it.spot];
      D.item(c, it.kind, it.pos.x, it.pos.y, { s: (sp ? sp.s : 1) * Math.min(1, v), lift: it.lift ? 12 : 0 });
    });
  }
  function drawMatPic(c, q, x, y, s, rot = null) {
    drawMat(c, q, x, y, s, q.items.map(it => ({ kind: it.kind, spot: it.target })), rot == null ? q.rot : rot);
  }
  // 放好在垫子上的东西：画到格子上（按右边垫子，不转）
  function cursor(x, y, api) {
    if (st.lock) return null;
    for (const it of st.items) if (Math.hypot(x - it.pos.x, y - (it.pos.y - 34)) < 50) return 'grab';
    return null;
  }

  function icon(c, lv, t) {
    c.save(); c.scale(0.85, 0.85);
    if (lv === 0) { D.boxBack(c, 0, 80); D.item(c, 'ball', 14, 28, { s: 1 }); D.boxFront(c, 0, 80); }
    else if (lv === 1) { D.boxBack(c, -130, 80); D.boxFront(c, -130, 80); D.item(c, 'bear', -140, 140, { s: 1.1 }); D.stool(c, 140, 80); D.item(c, 'apple', 134, 80); }
    else if (lv === 2) { card(c, 0, 20, 300, 200, { fill: 'paper', r: 20, sh: 0.5, seed: 1330 }); const k = 1 - ((t % 3) / 3); c.fillStyle = I.col('peach'); c.beginPath(); c.roundRect(-140, -110, 280 * k, 22, 11); c.fill(); D.item(c, 'star', 0, 80); }
    else if (lv === 3) { D.pawn(c, 0, 110, { s: 1.2, color: 'lilac', back: true }); text(c, '左', -130, 60, { size: 48, weight: 600 }); text(c, '右', 130, 60, { size: 48, weight: 600 }); }
    else if (lv === 4) { card(c, 0, 0, 340, 170, { fill: 'cream', r: 40, sh: 0.5, seed: 1331 }); text(c, '「放在凳子下面」', 0, 2, { size: 40, weight: 600 }); }
    else { c.save(); c.rotate(((t % 4) < 2 ? 1 : 1 - I.easeIO(((t % 4) - 2) / 1)) * PI / 2); drawMat(c, { lay: 'mat' }, 0, -26, 0.75, []); c.restore(); }
    c.restore();
  }
  function finalIcon(c, t) {
    c.save(); c.scale(0.8, 0.8);
    D.boxBack(c, -200, 60); D.item(c, 'bear', -186, 8); D.boxFront(c, -200, 60);
    D.stool(c, 160, 60); D.item(c, 'apple', 160, -68); D.item(c, 'ball', 152, 60);
    c.restore();
  }

  const page = GAME.make({
    key: 'r2full-f04-place', name: '照着摆一样', sound: true,
    what: '目标：看懂并记住东西的位置，【照着摆出来】。',
    how: lv => HOW[lv], levels: LEVELS, main: 6,
    doneText: '看一眼参考图就能说清谁在谁的哪边；就算图盖住、转歪了，或者只听一句话，也能摆对。',
    hintText: () => '能放东西的位置会标出蓝色虚线圈',
    msgY: 934, pipY: 980, nextBtn: [1650, 934],
    gen: lv => gen(lv), show, hide, demo, reveal, draw, down, move, up, cursor, icon, finalIcon,
    okPause: 1.6,
  });
  page.test.place = { st, gen, LAYOUTS, spotsOf, scnXY, check, cellXY, rotCell };
  return page;
})();
