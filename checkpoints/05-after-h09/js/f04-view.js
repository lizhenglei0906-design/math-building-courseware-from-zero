// F04 训练「换个位置看」（结构稿 F04-13，选型卡 F-4，照 Frick、Möhring、Newcombe 2014 的四选一做法简化）。主操作：点选。
// 俯视一张桌子，我坐下边，「他」坐在桌边；右边四张图里点出他看见的那张（干扰项里一定有我自己看到的那张）。
// 揭晓：整张桌子转过来，让他的座位转到下边（就是镜头绕到他身后），对的那张圈出来。
// 第 6 关在桌上点他左手边或右手边的东西；第 7 关从正上方看一堆积木；第 8 关地图转了方向，在地上点出路口。
'use strict';

const F04VIEW = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, D = F4D, { W, H, Val, Vec, text, card, pill, clamp } = S;
  const PI = Math.PI;

  const LEVELS = [
    { age: '5–6 岁', n: 4, add: '他就坐在你旁边，朝向和你一样。桌上有个四面不同色的盒子，他看到哪一面？' },
    { age: '6–7 岁', n: 6, add: '这回他坐到了你的对面，看看他眼里是什么样。' },
    { age: '6–7 岁', n: 6, add: '这回他坐到了桌子侧面，想象一下歪过去看。' },
    { age: '7–8 岁', n: 6, add: '桌上摆了两三样东西，他看到的谁在左、谁在右要想清楚。' },
    { age: '7–9 岁', n: 6, add: '桌上的东西有高有矮，近处高的会把后面矮的挡住。' },
    { age: '7–9 岁', n: 6, add: '这次不选图，直接点桌上：找出哪样东西在「他的左手边」或「右手边」。' },
    { age: '8–9 岁', n: 6, add: '换个视角：从正上方往下看这堆积木，看到的俯视图是右边哪一张？' },
    { age: '8–9 岁', n: 6, add: '地图转歪了！先认准学校的位置，在脑子里把地图转正，再点出星星的路口。' },
  ];
  const HOW = lv => lv <= 4 ? '玩法：想象自己坐到「他」的座位，点出他看到的画面是右边哪一张。'
    : lv === 5 ? '玩法：看清问的是他的左手边还是右手边，直接在桌上点那样东西。'
    : lv === 6 ? '玩法：想象飞到积木正上方往下看，点出看到的样子是右边哪一张。'
    : '玩法：左边地图拿歪了，先找学校转正方向，再在右边地上点出星星的路口。';
  const SEAT_NAME = { S: '我这边', N: '对面', W: '桌子左边', E: '桌子右边' };
  const ANG = { S: 0, N: PI, W: PI / 2, E: -PI / 2 };

  // ---------------------------------------------------------------- 版面
  const TX = 540, TY = 600, TS = 380, R0 = 260;
  const OPT = { xs: [1190, 1600], ys: [470, 740], w: 380, h: 230 };
  const optXY = i => [OPT.xs[i % 2], OPT.ys[Math.floor(i / 2)]];
  const toScr = (u, v, r) => { const x = u * TS / 2, y = -v * TS / 2; return [TX + x * Math.cos(r) - y * Math.sin(r), TY + x * Math.sin(r) + y * Math.cos(r)]; };
  const seatXY = (side, r, off = 0) => { const a = ANG[side], dx = -R0 * Math.sin(a) + off, dy = R0 * Math.cos(a); return [TX + dx * Math.cos(r) - dy * Math.sin(r), TY + dx * Math.sin(r) + dy * Math.cos(r)]; };

  // ---------------------------------------------------------------- 看过去的样子：签名（谁在左谁在右、谁被挡住），用来保证四张图两两不一样
  const VH = o => o.kind === 'ball' ? 0.75 : o.kind === 'cube4' ? 1.7 : (o.h || 1);
  function sig(objs, side) {
    const R = D.SIDE[side];
    const L = objs.map(o => ({ o, h: o.u * R.right[0] + o.v * R.right[1], d: o.u * R.fwd[0] + o.v * R.fwd[1] }));
    const vis = L.filter(a => !L.some(b => b !== a && b.d < a.d && Math.abs(b.h - a.h) < 0.15 && VH(b.o) >= VH(a.o) * 0.95));
    return vis.sort((a, b) => a.h - b.h).map(a => a.o.kind + a.o.col + (a.o.kind === 'cube4' ? side : '')).join('|') + '#' + L.length;
  }
  const KINDS = [{ kind: 'cup', col: 'coral', h: 1.0 }, { kind: 'ball', col: 'sky' }, { kind: 'block', col: 'mint', h: 0.9 }, { kind: 'cone', col: 'yellow', h: 1.1 }];

  // ---------------------------------------------------------------- 一堆积木（第 7 关）：可调俯视角的小投影
  function drawPile(c, cs, x, y, u, pitch, { yaw = 0.35, alpha = 1, fill = 'sky' } = {}) {
    const n = cs.length, cen = [0, 1, 2].map(k => cs.reduce((s, q) => s + q[k] + 0.5, 0) / n);
    const set = new Set(cs.map(q => q.join(',')));
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const pr = ([px, py, pz]) => { const ax = px - cen[0], ay = py - cen[1], az = pz - cen[2]; const rx = ax * cy + az * sy, rz = -ax * sy + az * cy; return [x + rx * u, y - (ay * cp - rz * sp) * u, ay * sp + rz * cp]; };
    const rotN = ([nx, ny, nz]) => { const rx = nx * cy + nz * sy, rz = -nx * sy + nz * cy; return [rx, ny * cp - rz * sp, ny * sp + rz * cp]; };
    const FACES = [
      { n: [0, 1, 0], q: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]] }, { n: [0, -1, 0], q: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
      { n: [1, 0, 0], q: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] }, { n: [-1, 0, 0], q: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]] },
      { n: [0, 0, 1], q: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] }, { n: [0, 0, -1], q: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]] },
    ];
    const polys = [];
    for (const q of cs) for (const F of FACES) {
      if (set.has([q[0] + F.n[0], q[1] + F.n[1], q[2] + F.n[2]].join(','))) continue;
      const nn = rotN(F.n); if (nn[2] <= 1e-6) continue;
      const pts = F.q.map(([a, b, d]) => pr([q[0] + a, q[1] + b, q[2] + d]));
      polys.push({ pts, dep: pts.reduce((s, p) => s + p[2], 0) / 4, tone: F.n[1] === 1 ? 0 : F.n[1] === -1 ? 0.34 : 0.12 + 0.16 * (0.5 - 0.5 * nn[0]) });
    }
    polys.sort((a, b) => a.dep - b.dep);
    c.save(); c.globalAlpha *= alpha; c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = I.col('ink');
    for (const p of polys) { const path = I.polyPath(p.pts.map(v => [v[0], v[1]])); c.fillStyle = p.tone <= 0 ? I.mix(fill, 'paper', 0.35) : I.mix(fill, 'ink', p.tone * 0.6); c.fill(path); c.stroke(path); }
    c.restore();
  }
  // 俯视图：占了哪些格（x 向右，z 向下 = 离我近）
  const topOf = cs => { const m = new Map(); cs.forEach(([x, y, z]) => m.set(x + ',' + z, 1)); return [...m.keys()].map(k => k.split(',').map(Number)); };
  const keyCells = cells => { const mx = Math.min(...cells.map(c => c[0])), mz = Math.min(...cells.map(c => c[1])); return cells.map(([x, z]) => (x - mx) + ',' + (z - mz)).sort().join(';'); };
  function drawGrid(c, cells, x, y, u, { fill = 'sky' } = {}) {
    const xs = cells.map(q => q[0]), zs = cells.map(q => q[1]), mx = Math.min(...xs), mz = Math.min(...zs);
    const w = Math.max(...xs) - mx + 1, h = Math.max(...zs) - mz + 1, ox = x - w * u / 2, oy = y - h * u / 2;
    c.lineWidth = 2.6; c.strokeStyle = I.col('ink');
    cells.forEach(([a, b]) => { c.fillStyle = I.mix(fill, 'paper', 0.35); c.fillRect(ox + (a - mx) * u, oy + (b - mz) * u, u, u); c.strokeRect(ox + (a - mx) * u, oy + (b - mz) * u, u, u); });
  }

  // ---------------------------------------------------------------- 地图（第 8 关）：3 × 3 个路口，学校占一块
  function drawMap(c, x, y, s, rot, q, { clickable = false, alpha = 1, pick = -1, ans = -1 } = {}) {
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot * PI / 2);
    const pts = I.rrectPts(-s / 2, -s / 2, s, s, 18);
    S.shadow(c, I.polyPath(pts), 0.8); I.poly(c, pts, { fill: I.mix('mint', 'paper', 0.6), lw: 3, seed: 1600 });
    const g = s / 4;
    c.fillStyle = I.col('paper');
    for (let k = 1; k <= 3; k++) { c.fillRect(-s / 2, -s / 2 + k * g - 12, s, 24); c.fillRect(-s / 2 + k * g - 12, -s / 2, 24, s); }
    // 学校：占一块（块的格子坐标 bx, by ∈ 0..3）
    const [bx, by] = q.school;
    c.save(); c.translate(-s / 2 + (bx + 0.5) * g, -s / 2 + (by + 0.5) * g); c.rotate(-rot * PI / 2);
    I.poly(c, [[-28, 18], [-28, -8], [0, -28], [28, -8], [28, 18]], { fill: 'peach', lw: 2.6, seed: 1601 });
    text(c, '学校', 0, 6, { size: 17, weight: 600 });               // 第 27 条：字写在小房子里，不再落到白色马路上
    c.restore();
    if (!clickable && q.star >= 0) { const [ix, iy] = [q.star % 3, Math.floor(q.star / 3)]; c.save(); c.translate(-s / 2 + (ix + 1) * g, -s / 2 + (iy + 1) * g); I.poly(c, K.starPts(20), { fill: 'yellow', lw: 2.4, seed: 1602 }); c.restore(); }
    if (clickable) for (let i = 0; i < 9; i++) {
      const [ix, iy] = [i % 3, Math.floor(i / 3)], px = -s / 2 + (ix + 1) * g, py = -s / 2 + (iy + 1) * g;
      c.beginPath(); c.arc(px, py, 15, 0, 7); c.fillStyle = I.col(i === pick ? 'cream' : 'paper'); c.fill(); c.lineWidth = 2.4; c.strokeStyle = I.col('ink'); c.stroke();
      if (i === ans) { c.save(); c.translate(px, py); I.poly(c, K.starPts(22), { fill: 'yellow', lw: 2.4, seed: 1603 }); c.restore(); I.dashed(c, I.ellPts(px, py, 34, 34), 'green', 3.4, 10, 6, 1604); }
    }
    c.restore();
  }
  const MAPL = { x: 520, y: 600, s: 360 }, GRD = { x: 1330, y: 600, s: 470 };
  function groundPt(i) { const g = GRD.s / 4, [ix, iy] = [i % 3, Math.floor(i / 3)]; return [GRD.x - GRD.s / 2 + (ix + 1) * g, GRD.y - GRD.s / 2 + (iy + 1) * g]; }

  // ---------------------------------------------------------------- 出题
  function gen(lv) {
    if (lv <= 4) {
      for (let g = 0; g < 300; g++) {
        const his = lv === 0 ? 'S' : lv === 1 ? 'N' : lv === 2 ? K.pick(['W', 'E']) : K.pick(['N', 'W', 'E']);
        let objs;
        if (lv <= 2) objs = [{ u: 0, v: 0, kind: 'cube4' }];
        else {
          const spots = K.shuffle([[-0.5, -0.5], [0, -0.5], [0.5, -0.5], [-0.5, 0], [0, 0], [0.5, 0], [-0.5, 0.5], [0, 0.5], [0.5, 0.5]]);
          const ks = K.shuffle(KINDS).slice(0, lv === 3 ? K.pick([2, 3]) : 3);
          if (lv === 4) ks[0] = { kind: 'block', col: 'lilac', h: 1.7 };
          objs = ks.map((k, i) => ({ ...k, u: spots[i][0], v: spots[i][1] }));
        }
        const sides = ['S', 'N', 'W', 'E'], sg = sides.map(s => sig(objs, s));
        if (new Set(sg).size < 4) continue;
        if (lv === 4) { const hidden = sides.filter(s => sig(objs, s).split('|').length < objs.length); if (!hidden.includes(his) && !hidden.length) continue; }
        const opts = K.shuffle(sides);
        return { mode: 'view', his, objs, opts, ans: opts.indexOf(his), key: his + JSON.stringify(objs) };
      }
    }
    if (lv === 5) {
      const his = K.pick(['N', 'W', 'E']), R = D.SIDE[his], ks = K.shuffle(KINDS).slice(0, 3);
      const objs = ks.map((k, i) => ({ ...k, u: R.right[0] * (i - 1) * 0.55, v: R.right[1] * (i - 1) * 0.55, s: i - 1 }));
      const which = K.pick(['L', 'R']);
      return { mode: 'hand', his, objs, which, ans: objs.findIndex(o => o.s === (which === 'L' ? -1 : 1)), key: his + which + ks.map(k => k.kind).join() };
    }
    if (lv === 6) {
      for (let g = 0; g < 300; g++) {
        const cs = [];
        const cols = K.shuffle([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]).slice(0, K.rnd(3, 4));
        cols.forEach(([x, z]) => { const h = K.rnd(1, 3); for (let y = 0; y < h; y++) cs.push([x, y, z]); });
        const top = topOf(cs), mir = top.map(([x, z]) => [-x, z]), front = cs.map(([x, y]) => [x, -y]).filter((v, i, a) => a.findIndex(w => w[0] === v[0] && w[1] === v[1]) === i), rot = top.map(([x, z]) => [-z, x]);
        const list = [top, mir, front, rot];
        const keys = list.map(keyCells);
        if (new Set(keys).size < 4) continue;
        const order = K.shuffle([0, 1, 2, 3]);
        return { mode: 'pile', cs, opts: order.map(i => list[i]), kinds: order, ans: order.indexOf(0), key: keys[0] + keys[2] };
      }
    }
    const school = [K.rnd(0, 3), K.rnd(0, 3)], star = K.rnd(0, 8), rot = K.pick([1, 2, 3]);
    return { mode: 'map', school, star, rot, ans: star, key: school.join() + star + rot };
  }

  // ---------------------------------------------------------------- 状态
  const st = { pick: -1, rot: new P.Tween(0), tableV: new Val(0, 8, 0.7), opts: [0, 1, 2, 3].map(() => ({ vis: new Val(0, 9, 0.68), ring: new Val(0, 7), dim: new Val(0, 6), t0: -9 })), pitch: new P.Tween(0.55), hands: new Val(0, 6), objRing: new Val(0, 7), gpick: -1, showAns: false };
  function show(q, api) {
    st.pick = -1; st.gpick = -1; st.showAns = false; st.rot.snap(0); st.pitch.snap(0.55);
    st.tableV.to(1);
    st.opts.forEach((o, i) => { o.ring.snap(0); o.dim.snap(0); o.vis.to(q.opts ? 1 : 0, 0.15 + i * 0.07); });
    st.hands.snap(api.hint() ? 1 : 0); st.objRing.snap(0);
  }
  function hide() { st.tableV.to(0); st.opts.forEach(o => o.vis.to(0)); st.hands.to(0); st.objRing.to(0); }
  const OPTDESC = (q, i) => q.mode === 'view' ? `从${SEAT_NAME[q.opts[i]]}看到的` : ['从正上方看到的', '左右反过来的', '从前面看到的', '转了一个方向的'][q.kinds[i]];

  // ---------------------------------------------------------------- 揭晓
  function turnToHim(q, api, t) {
    api.at(t, () => st.rot.to(-ANG[q.his], 1.4));
    api.at(t + 1.6, () => st.hands.to(1));
    api.at(t + 3.4, () => { st.rot.to(0, 1.1); });
    return 1.6;
  }
  function reveal(q, ok, info, api) {
    const o = st.opts;
    if (q.mode === 'view') {
      if (ok) { api.say(`答对啦！转到他那边看，就是这张。`, 'green'); }
      else api.say(info.timeout ? '' : `没对上，你点的是${OPTDESC(q, st.pick)}样子。转到他座位看看：`, 'peach');
      const d = q.his === 'S' ? 0 : turnToHim(q, api, 0.4);
      api.at(0.4 + d, () => { o[q.ans].ring.to(1); o[q.ans].t0 = S.clock.now; if (!ok && st.pick >= 0) o[st.pick].dim.to(1); if (ok) api.star(...optXY(q.ans)); else api.say(`他坐在${SEAT_NAME[q.his]}，看到的是这张。`, 'green'); });
      return 0.4 + d + 0.4;
    }
    if (q.mode === 'hand') {
      const nm = D.ITEMS[q.objs[q.ans].kind] ? '' : '';
      void nm;
      if (ok) api.say('答对啦！', 'green'); else api.say(`没对上。转到他座位上，看看他的${q.which === 'L' ? '左' : '右'}手在哪边：`, 'peach');
      const d = turnToHim(q, api, 0.3);
      api.at(0.3 + d, () => { st.objRing.to(1); st.showAns = true; if (ok) api.star(...toScr(q.objs[q.ans].u, q.objs[q.ans].v, 0)); else api.say(`他的${q.which === 'L' ? '左' : '右'}手边是圈出来的这个。`, 'green'); });
      return 0.3 + d + 0.4;
    }
    if (q.mode === 'pile') {
      if (!ok) api.say(info.timeout ? '' : `没对上，你点的是${OPTDESC(q, st.pick)}。把积木转到正上方看看：`, 'peach');
      else api.say('答对啦！从正上方看就是这张。', 'green');
      api.at(0.3, () => st.pitch.to(PI / 2, 1.6));
      api.at(2.1, () => { o[q.ans].ring.to(1); if (!ok && st.pick >= 0) o[st.pick].dim.to(1); if (ok) api.star(...optXY(q.ans)); else api.say('从正上方只能看到每摞最顶上那块，所以是这张。', 'green'); });
      api.at(3.6, () => st.pitch.to(0.55, 1.2));
      return 2.4;
    }
    // 地图
    if (!ok) api.say('没对上。把地图转正，让学校对齐看看：', 'peach'); else api.say('答对啦！地图转正后，星星就在这个路口。', 'green');
    api.at(0.3, () => mapRot.to(0, 1.4));
    api.at(1.9, () => { st.showAns = true; if (ok) api.star(...groundPt(q.ans)); else api.say('星星在圈出来的这个路口。', 'green'); });
    return 2.2;
  }
  const mapRot = new P.Tween(0);
  function demo(q, api) {
    let t = 0.6, target;
    if (q.opts) target = optXY(q.ans);
    else if (q.mode === 'hand') target = toScr(q.objs[q.ans].u, q.objs[q.ans].v, 0);
    else target = groundPt(q.ans);
    api.hand.to([target[0] + 10, target[1] + 20], t); t += 1.0; api.hand.press(t);
    api.at(t + 0.15, () => { st.pick = q.ans; st.gpick = q.ans; reveal(q, true, {}, api); });
    return t + 3.4;
  }
  function showQ(q, api, demo) { show(q, api); if (q.mode === 'map') mapRot.snap(q.rot); }

  // ---------------------------------------------------------------- 点
  function down(x, y, api) {
    const q = api.q;
    if (q.opts) { for (let i = 0; i < 4; i++) { const [ox, oy] = optXY(i); if (Math.abs(x - ox) < OPT.w / 2 && Math.abs(y - oy) < OPT.h / 2) { st.pick = i; st.opts[i].t0 = S.clock.now; api.submit(i === q.ans, {}); return true; } } return true; }
    if (q.mode === 'hand') { for (let i = 0; i < q.objs.length; i++) { const [ox, oy] = toScr(q.objs[i].u, q.objs[i].v, 0); if (Math.hypot(x - ox, y - oy) < 55) { st.gpick = i; api.submit(i === q.ans, {}); return true; } } return true; }
    if (q.mode === 'map') { for (let i = 0; i < 9; i++) { const [gx, gy] = groundPt(i); if (Math.hypot(x - gx, y - gy) < 40) { st.gpick = i; api.submit(i === q.ans, {}); return true; } } return true; }
    return true;
  }
  function cursor(x, y, api) {
    const q = api.q;
    if (q.opts) { for (let i = 0; i < 4; i++) { const [ox, oy] = optXY(i); if (Math.abs(x - ox) < OPT.w / 2 && Math.abs(y - oy) < OPT.h / 2) return 'pointer'; } }
    if (q.mode === 'hand') for (const o of q.objs) { const [ox, oy] = toScr(o.u, o.v, 0); if (Math.hypot(x - ox, y - oy) < 55) return 'pointer'; }
    if (q.mode === 'map') for (let i = 0; i < 9; i++) { const [gx, gy] = groundPt(i); if (Math.hypot(x - gx, y - gy) < 40) return 'pointer'; }
    return null;
  }

  // ---------------------------------------------------------------- 画
  function drawTable(c, q, a) {
    const r = st.rot.value;
    D.table(c, TX, TY, TS, r, { alpha: a });
    c.save(); c.globalAlpha *= a;
    q.objs.forEach((o, i) => { const [x, y] = toScr(o.u, o.v, r); D.drawTopObj(c, o, x, y, TS, 0); if (q.mode === 'hand' && (st.gpick === i)) I.dashed(c, I.ellPts(x, y, 58, 58), i === q.ans ? 'green' : 'coral', 3, 10, 6, 1620 + i); });
    if (q.mode === 'hand' && st.showAns) { const [x, y] = toScr(q.objs[q.ans].u, q.objs[q.ans].v, r); c.save(); c.globalAlpha *= clamp(st.objRing.x, 0, 1); I.dashed(c, I.ellPts(x, y, 64, 64), 'green', 3.6, 10, 6, 1630); c.restore(); }
    const meOff = q.his === 'S' ? -70 : 0;
    D.pawnTop(c, ...seatXY('S', r, meOff), r, { color: 'mint', label: '我' });
    D.pawnTop(c, ...seatXY(q.his, r, q.his === 'S' ? 70 : 0), ANG[q.his] + r, { color: 'pink', label: '他' });
    // 他的左、右（提示开着、或者揭晓时转到他那边以后）
    const kh = clamp(st.hands.x, 0, 1);
    if (kh > 0.01) {
      const [hx, hy] = seatXY(q.his, r, q.his === 'S' ? 70 : 0), ang = ANG[q.his] + r, rx = Math.cos(ang), ry = Math.sin(ang);
      pill(c, '他的左', hx - rx * 92, hy - ry * 92, { size: 22, fill: 'blush', alpha: kh, seed: 1640 });
      pill(c, '他的右', hx + rx * 92, hy + ry * 92, { size: 22, fill: 'paper', alpha: kh, seed: 1641 });
    }
    c.restore();
    if (q.mode === 'hand') { pill(c, q.which === 'L' ? '他左手边是哪个？' : '他右手边是哪个？', 1350, 560, { size: 44, fill: 'cream', alpha: a, seed: 1642, weight: 600 }); text(c, '在左边桌上直接点它', 1350, 650, { size: 28, color: K.soft(0.35), alpha: a }); }
  }
  function drawOpt(c, q, i, a) {
    const O = st.opts[i], v = clamp(O.vis.x, 0, 1.15) * a; if (v < 0.01) return;
    const [x, y] = optXY(i), [sx, sy] = S.squashAt(O.t0, 0.45, 0.16);
    c.save(); c.translate(x, y); c.scale(v * sx, v * sy); c.translate(-x, -y);
    c.globalAlpha *= Math.min(1, v) * (1 - 0.5 * clamp(O.dim.x, 0, 1));
    card(c, x, y, OPT.w, OPT.h, { fill: st.pick === i ? 'cream' : 'paper', r: 22, sh: 0.7, seed: 1650 + i });
    if (q.mode === 'view') D.drawView(c, q.objs, q.opts[i], x, y - 22, 340);
    else drawGrid(c, q.opts[i], x, y, 46);
    const r = clamp(O.ring.x, 0, 1);
    if (r > 0.01) { c.save(); c.globalAlpha *= r; I.dashed(c, I.closed(I.rrectPts(x - OPT.w / 2 - 12, y - OPT.h / 2 - 12, OPT.w + 24, OPT.h + 24, 28), 0), 'green', 3.6, 12, 8, 1660 + i); c.restore(); }
    c.restore();
  }
  function draw(c, a, t, api) {
    const q = api.q; if (!q) return;
    const kt = clamp(st.tableV.x, 0, 1.1) * a; if (kt < 0.01) return;
    if (q.mode === 'view' || q.mode === 'hand') K.grow(c, TX, TY, kt, () => drawTable(c, q, 1));
    if (q.mode === 'pile') K.grow(c, TX, TY, kt, () => {
      card(c, TX, TY, 460, 460, { fill: 'cream', r: 30, sh: 0.9, seed: 1670 });
      const pk = clamp((st.pitch.value - 0.55) / (PI / 2 - 0.55), 0, 1);
      drawPile(c, q.cs, TX, TY + 10, 64, st.pitch.value, { yaw: 0.35 * (1 - pk) });
      if (api.hint()) text(c, '从正上方看，只看得到每摞最顶上那块', TX, TY + 250, { size: 24, color: I.mix('cobalt', 'ink', 0.3) });
      text(c, '前', TX, TY + 200, { size: 26, color: K.soft(0.4) });
    });
    if (q.mode === 'map') {
      K.grow(c, MAPL.x, MAPL.y, kt, () => { card(c, MAPL.x, MAPL.y, 440, 440, { fill: 'paper', r: 28, sh: 0.8, seed: 1680 }); drawMap(c, MAPL.x, MAPL.y, MAPL.s, mapRot.value, q); text(c, '地图', MAPL.x - 190, MAPL.y - 236, { size: 26, align: 'left', color: K.soft(0.4) }); if (api.hint()) text(c, '先找学校：地图里的学校对应地上哪一块？', MAPL.x, MAPL.y + 250, { size: 24, color: I.mix('cobalt', 'ink', 0.3) }); });
      K.grow(c, GRD.x, GRD.y, kt, () => { drawMap(c, GRD.x, GRD.y, GRD.s, 0, { school: q.school, star: -1 }, { clickable: true, pick: st.gpick, ans: st.showAns ? q.ans : -1 }); text(c, '地上', GRD.x - GRD.s / 2, GRD.y - GRD.s / 2 - 26, { size: 26, align: 'left', color: K.soft(0.4) }); });
    }
    if (q.opts) for (let i = 0; i < 4; i++) drawOpt(c, q, i, a);
  }

  function icon(c, lv, t) {
    c.save(); c.scale(0.62, 0.62);
    if (lv <= 5) {
      const side = ['S', 'N', 'W', 'N', 'E', 'W'][lv];
      D.table(c, 0, 0, 200, 0);
      if (lv <= 2) D.drawTopObj(c, { kind: 'cube4' }, 0, 0, 200, 0);
      else [[-0.5, 0.2, 'cup', 'coral'], [0.4, -0.3, 'ball', 'sky'], [0.1, 0.4, 'block', 'mint']].forEach(([u, v, kind, col]) => D.drawTopObj(c, { kind, col }, u * 100, -v * 100, 200, 0));
      const a = ANG[side], R = 150;
      D.pawnTop(c, side === 'S' ? 50 : -R * Math.sin(a), R * Math.cos(a), a, { color: 'pink', r: 24 });
      D.pawnTop(c, side === 'S' ? -50 : 0, R, 0, { color: 'mint', r: 24 });
      if (lv === 5) { text(c, '左手边？', 0, -190, { size: 34, weight: 600 }); }
    } else if (lv === 6) drawPile(c, [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 0, 1]], 0, 0, 60, 0.55 + (Math.sin(t) * 0.5 + 0.5) * 1.0);
    else drawMap(c, 0, 0, 260, (t % 4) < 2 ? 1 : 1 - I.easeIO(((t % 4) - 2)), { school: [0, 0], star: 4 });
    c.restore();
  }
  function finalIcon(c, t) {
    c.save(); c.scale(0.8, 0.8);
    D.table(c, -170, 0, 200, 0); D.drawTopObj(c, { kind: 'cube4' }, -170, 0, 200, 0);
    D.pawnTop(c, -170, 150, 0, { color: 'mint', r: 24 }); D.pawnTop(c, -170, -150, PI, { color: 'pink', r: 24 });
    D.drawView(c, [{ u: 0, v: 0, kind: 'cube4' }], 'N', 170, -20, 300);
    c.restore();
  }

  const page = GAME.make({
    key: 'r2full-f04-view', name: '换个位置看', sound: true,
    what: '目标：想象自己【坐到别人的座位】，说出他看见什么、他的左右在哪边。',
    how: HOW, levels: LEVELS, main: 8,
    doneText: '不用真绕过去走一圈，也能想出对面、侧面的人看到了什么，分清他的左右和我的左右。',
    hintText: lv => lv <= 5 ? '他的座位旁标出「他的左」「他的右」' : lv === 6 ? '积木下方提示：正上方只看得见最顶上那块' : '地图下方提示：先找学校定位',
    msgY: 932, pipY: 978, nextBtn: [1650, 932],
    gen: lv => gen(lv), show: showQ, hide, demo, reveal, draw, down, cursor, icon, finalIcon,
    okPause: 2.4,
  });
  page.test.view = { st, gen, sig, topOf, keyCells };
  return page;
})();
