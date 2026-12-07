// H09 的四个训练游戏（结构稿 r2 H09-13 到 H09-16，选型卡 H-1 到 H-4），都用 game.js 的统一壳；不加声音（拍板只给 F04）。
// 所有落点由复数运算算出；乘 i：(a + bi) × i = −b + ai。
'use strict';

const H09G = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, C = H9C, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const ease = I.easeIO, now = () => S.clock.now, PI = Math.PI, M = C.M, fz = C.fz;
  const PG = C.Plane(640, 640, 56, 5, 4);
  const inB = z => Math.abs(z[0]) <= 5 && Math.abs(z[1]) <= 4;
  const rz = (A = 5, B = 4, nz = true) => { let z; do { z = [K.rnd(-A, A), K.rnd(-B, B)]; } while (nz && (z[0] === 0 || z[1] === 0)); return z; };
  const gridPick = (x, y) => { const [a, b] = PG.inv(x, y), ra = Math.round(a), rb = Math.round(b); return Math.abs(a - ra) < 0.42 && Math.abs(b - rb) < 0.42 && inB([ra, rb]) ? [ra, rb] : null; };
  function optBtns(n, y0 = 560) { return [...Array(n)].map((_, j) => [1190 + (j % 2) * 380, y0 + Math.floor(j / 2) * 100]); }   // 第 27 条：选项往右挪 40，不压「实轴」两个字
  function drawOpts(c, a, labels, pick, ans, show, pos, w = 340) {
    labels.forEach((l, j) => {
      const [x, y] = pos[j], on = pick === j;
      c.save(); c.globalAlpha *= a * (show && j !== ans && !on ? 0.5 : 1);
      card(c, x, y, w, 78, { fill: on ? 'cream' : 'paper', r: 39, sh: on ? 0.9 : 0.5, seed: 5000 + j });
      text(c, l, x, y + 1, { size: 32, weight: on ? 600 : 400 });
      if (show && j === ans) I.dashed(c, I.closed(I.rrectPts(x - w / 2 - 10, y - 49, w + 20, 98, 46), 0), 'green', 3.4, 12, 8, 5010);
      c.restore();
    });
  }
  const hitOpt = (pos, x, y, w = 340) => pos.findIndex(([px, py]) => Math.abs(x - px) < w / 2 && Math.abs(y - py) < 40);

  // ================================================================ 点一点
  const DOT = (() => {
    const LEVELS = [
      { pre: '复平面', n: 6, add: '给你一个复数，直接在坐标网格上点出它的位置。' },
      { pre: '复平面', n: 6, add: '反过来考你：看图上的点，选出它对应哪个复数。' },
      { pre: '复平面、模、象限', n: 6, add: '加点难度：判断这个复数在第几象限，或者它的模比 2 大还是小。' },
      { pre: '共轭、乘 −1', n: 6, add: '图上有四个候选点，找出哪一个是 −z 或 z̄（共轭）。' },
      { pre: '乘 i', n: 6, add: '图上有四个点，找出哪一个是 z × i。小心藏在里面的「直接对调坐标」陷阱！' },
      { pre: '前五关全部', n: 6, timer: 8, add: '限时综合战！前五关题型混出，每题 8 秒倒计时。' },
    ];
    const st = { pick: -1, gpick: null, res: new Val(0, 6) };
    function gen(lv) {
      const t = lv === 5 ? K.rnd(0, 4) : lv;
      const z = rz();
      if (t === 0) return { lv, t, z, key: 't0' + z };
      if (t === 1) { const opts = K.shuffle([z, [z[1], z[0]], [z[0], -z[1]], [-z[0], z[1]]].filter((o, i, A) => A.findIndex(p => C.eq(p, o)) === i)).slice(0, 4); return { lv, t, z, opts, ans: opts.findIndex(o => C.eq(o, z)), key: 't1' + z }; }
      if (t === 2) { if (K.chance(0.5)) return { lv, t, sub: 'q', z, labels: ['第一象限', '第二象限', '第三象限', '第四象限'], ans: C.quad(z) - 1, key: 'q' + z }; let w; do { w = rz(3, 3); } while (Math.abs(C.abs(w) - 2) < 0.15); return { lv, t, sub: 'm', z: w, labels: ['比 2 大', '比 2 小'], ans: C.abs(w) > 2 ? 0 : 1, key: 'm' + w }; }
      if (t === 3) { let zz; do { zz = rz(4, 4); } while (Math.abs(zz[0]) === Math.abs(zz[1])); const which = K.pick(['neg', 'conj']), want = which === 'neg' ? C.neg(zz) : C.conj(zz); const opts = K.shuffle([C.neg(zz), C.conj(zz), [-zz[0], zz[1]], [zz[1], zz[0]]]); return { lv, t, which, z: zz, opts, ans: opts.findIndex(o => C.eq(o, want)), key: 't3' + which + zz }; }
      let zz; do { zz = rz(4, 4); } while (Math.abs(zz[0]) === Math.abs(zz[1]) || !inB(C.mul(zz, [0, 1])) || !inB([zz[1], zz[0]]));
      const want = C.mul(zz, [0, 1]);
      const opts = K.shuffle([want, [zz[1], zz[0]], C.neg(want), C.conj(zz)].filter((o, i, A) => A.findIndex(p => C.eq(p, o)) === i && !C.eq(o, zz)));
      return { lv, t: 4, z: zz, opts, ans: opts.findIndex(o => C.eq(o, want)), key: 't4' + zz };
    }
    const LET = ['A', 'B', 'C', 'D'];
    const qText = q => q.t === 0 ? `点出 z = ${fz(q.z)}` : q.t === 1 ? '这个点是哪个复数？' : q.t === 2 ? (q.sub === 'q' ? `z = ${fz(q.z)} 在第几象限？` : `z = ${fz(q.z)}，它的模 |z| 比 2 大还是小？`) : q.t === 3 ? `z = ${fz(q.z)}。哪个点是 ${q.which === 'neg' ? '−z' : 'z̄（z 的共轭）'}？` : `z = ${fz(q.z)}。哪个点是 z × i？`;
    const showZ = q => q.t !== 0 && !(q.t === 2);
    function show(q) { st.pick = -1; st.gpick = null; st.res.snap(0); }
    function hide() { st.res.to(0); }
    function reveal(q, ok, info, api) {
      st.res.to(1);
      const why = q.t === 0 ? `实部往右走 ${fz([q.z[0], 0])}，虚部往上走 ${q.z[1]}（负的就往下）。`.replace('往上走 -', '往下走 ') : q.t === 1 ? `左右看实部（${q.z[0]}），上下看虚部（${q.z[1]}），所以是 ${fz(q.z)}。` : q.t === 2 ? (q.sub === 'q' ? `${fz(q.z)} 在${q.z[0] > 0 ? '右' : '左'}${q.z[1] > 0 ? '上' : '下'}方，属于${C.QN[C.quad(q.z)]}。` : `|z| = √(${q.z[0] ** 2 + q.z[1] ** 2})，${C.abs(q.z) > 2 ? '比 2 大' : '比 2 小'}（2 = √4）。`) : q.t === 3 ? (q.which === 'neg' ? '−z 是绕原点转半圈，实部虚部全变号。' : 'z̄ 是沿横轴上下翻，只把虚部变号。') : `z × i 要逆时针转 90°，落到 ${fz(C.mul(q.z, [0, 1]))}。直接对调坐标得到的 ${fz([q.z[1], q.z[0]])} 是错的。`;
      api.say((ok ? '答对啦！' : info.timeout ? '时间到了：' : '差一点：') + why.replace(/-(\d)/g, M + '$1'), ok ? 'green' : 'peach');
      return 1.0;
    }
    function demo(q, api) {
      let target;
      if (q.t === 0) target = PG.P(...q.z); else if (q.opts && q.t !== 1) target = PG.P(...q.opts[q.ans]); else target = optBtns(q.labels ? q.labels.length : 4)[q.ans];
      api.hand.to([target[0] + 6, target[1] + 16], 0.6); api.hand.press(1.4);
      api.at(1.5, () => { if (q.t === 0) st.gpick = q.z; else st.pick = q.ans; reveal(q, true, {}, api); });
      return 2.6;
    }
    function down(x, y, api) {
      const q = api.q;
      if (q.t === 0) { const g = gridPick(x, y); if (g) { st.gpick = g; api.submit(C.eq(g, q.z), {}); } return true; }
      if (q.t === 1 || q.t === 2) { const labels = q.t === 1 ? q.opts.map(fz) : q.labels, pos = optBtns(labels.length); const j = hitOpt(pos, x, y); if (j >= 0) { st.pick = j; api.submit(j === q.ans, {}); } return true; }
      const j = q.opts.findIndex(o => { const [px, py] = PG.P(...o); return Math.hypot(x - px, y - py) < 30; });
      if (j >= 0) { st.pick = j; api.submit(j === q.ans, {}); }
      return true;
    }
    function cursor(x, y, api) { const q = api.q; if (q.t === 0) return gridPick(x, y) ? 'pointer' : 'crosshair'; return 'pointer'; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      const kr = clamp(st.res.x, 0, 1) * a;
      C.drawPlane(c, PG, { alpha: a, near: [q.z, st.gpick, ...(q.opts || []), q.t >= 3 ? [0, 0, q.z[0], q.z[1]] : null, q.t >= 3 && kr > 0.01 ? [0, 0, ...q.opts[q.ans]] : null, kr > 0.01 ? [0, 0, q.z[0], 0] : null, kr > 0.01 ? [q.z[0], 0, q.z[0], q.z[1]] : null] });
      pill(c, qText(q), 1340, 420, { size: 34, fill: 'cream', alpha: a, seed: 5020, weight: 600 });
      if (api.hint() && kr < 0.01) text(c, ['先看左右（实部），再看上下（虚部）', '左右是实部，上下是虚部', q.sub === 'm' ? '看点在虚线圆（半径 2）里面还是外面' : '正负号决定在左在右、在上在下', '−z 绕原点转半圈；z̄ 沿实轴上下翻', 'z × i 逆时针转 90°，长短不变'][q.t], 1340, 476, { size: 24, color: I.mix('cobalt', 'ink', 0.3), alpha: a });
      if (q.t === 0) { if (st.gpick) { const [x, y] = PG.P(...st.gpick); c.save(); c.globalAlpha *= a; I.dashed(c, I.ellPts(x, y, 20, 20), C.eq(st.gpick, q.z) ? 'green' : 'coral', 3, 8, 6, 5021); c.restore(); } if (kr > 0.01) { C.dotZ(c, PG, q.z, { k: kr, label: fz(q.z) }); const [ox, oy] = PG.P(0, 0), [px, py] = PG.P(...q.z); c.save(); c.globalAlpha *= kr; c.lineWidth = 5; c.strokeStyle = I.col('sky'); c.beginPath(); c.moveTo(ox, oy); c.lineTo(px, oy); c.stroke(); c.strokeStyle = I.col('pink'); c.beginPath(); c.moveTo(px, oy); c.lineTo(px, py); c.stroke(); c.restore(); } }
      if (q.t === 1 || (q.t === 2)) { C.dotZ(c, PG, q.z, { k: a, label: q.t === 2 && q.sub === 'm' && kr > 0.5 ? `|z| ≈ ${K.fmt(C.abs(q.z), 2)}` : null }); if (q.t === 2 && q.sub === 'm') { c.save(); C.clipOutNums(c, PG); c.globalAlpha *= a * 0.6; c.setLineDash([8, 6]); c.strokeStyle = I.col('coral'); c.lineWidth = 2.4; c.beginPath(); c.arc(PG.cx, PG.cy, 2 * PG.u, 0, 7); c.stroke(); c.restore(); text(c, '半径 2', PG.cx + 2 * PG.u + 8, PG.cy - 20, { size: 22, color: I.mix('coral', 'ink', 0.3), alpha: a, align: 'left' }); } if (q.t === 2 && q.sub === 'q' && kr < 0.01) { /* 第三关问象限时不画点，先在脑子里放 */ } drawOpts(c, a, q.t === 1 ? q.opts.map(fz) : q.labels, st.pick, q.ans, kr > 0.5, optBtns(q.t === 1 ? 4 : q.labels.length)); }
      if (q.t >= 3) {
        C.arrowZ(c, PG, q.z, { k: a }); C.dotZ(c, PG, q.z, { k: a, color: 'sky', label: 'z' });
        q.opts.forEach((o, j) => { C.dotZ(c, PG, o, { k: a, color: st.pick === j ? 'cream' : 'paper', r: 15, label: LET[j], lx: 14, ly: -22, size: 24 }); if (kr > 0.5 && j === q.ans) { const [x, y] = PG.P(...o); c.save(); c.globalAlpha *= kr; I.dashed(c, I.ellPts(x, y, 26, 26), 'green', 3.4, 8, 6, 5022); c.restore(); } });
        if (kr > 0.01) { const want = q.opts[q.ans]; C.arrowZ(c, PG, want, { k: kr, color: 'green', seed: 5023 }); }
      }
    }
    function icon(c) { const Pl = C.Plane(0, 0, 26, 3, 3); C.drawPlane(c, Pl, { nums: false, labels: false }); C.dotZ(c, Pl, [2, 1], { label: '2 + i', r: 9, size: 22 }); }
    const page = GAME.make({
      key: 'r2full-h09-dot', name: '点一点', sound: false,
      what: '目标：把 a + bi 和平面上的点【练成条件反射】，越看越快。',
      how: lv => lv === 0 ? '玩法：看清右上角的复数，直接在左边网格上点出它的位置。' : '玩法：读右上角的问题，直接点左边图上的点，或点右边选项。',
      levels: LEVELS, main: 6,
      doneText: '一看到 a + bi 眼睛就能锁定位置；一看到点也能秒报式子、象限、长短，以及翻折旋转后落哪儿。',
      hintText: () => '问题下方给一句速查口诀',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, cursor, icon,
      msgY: 930, pipY: 975, nextBtn: [1650, 930], timerAt: () => [1340, 480, 420],
      finalIcon: c => icon(c),
    });
    page.test.dot = { st, gen };
    return page;
  })();

  // ================================================================ 先猜再看
  const OPS = {
    add: w => ({ name: `加 ${fz(w)}`, f: z => C.add(z, w), path: (z, u) => C.add(z, [w[0] * u, w[1] * u]) }),
    mul2: () => ({ name: '乘 2', f: z => [z[0] * 2, z[1] * 2], path: (z, u) => [z[0] * (1 + u), z[1] * (1 + u)] }),
    muli: () => ({ name: '乘 i', f: z => C.mul(z, [0, 1]), path: (z, u) => C.mul(z, [Math.cos(u * PI / 2), Math.sin(u * PI / 2)]) }),
    neg: () => ({ name: '乘 −1', f: C.neg, path: (z, u) => C.mul(z, [Math.cos(u * PI), Math.sin(u * PI)]) }),
    conj: () => ({ name: '取共轭', f: C.conj, path: (z, u) => [z[0], z[1] * (1 - 2 * u)] }),
    mulw: w => ({ name: `乘 ${fz(w)}`, f: z => C.mul(z, w), path: (z, u) => { const r = C.abs(w), th = Math.atan2(w[1], w[0]); return C.mul(z, [(1 + u * (r - 1)) * Math.cos(u * th), (1 + u * (r - 1)) * Math.sin(u * th)]); }, w }),
  };
  const GUESS = (() => {
    const LEVELS = [
      { pre: '加一个复数、数轴上的伸缩', n: 6, add: '看一张动作牌（加一个数，或乘 2）。先猜小旗最后落哪儿，点一下格点，再看它飞过去！' },
      { pre: '乘 i、乘 −1、共轭', n: 6, add: '动作变多了：加入「乘 i」、「乘 −1」和「取共轭」。' },
      { pre: '加、乘 i、乘 −1、共轭', n: 6, add: '两张动作牌连着做！注意先后顺序，一颠倒落点就不一样。' },
      { pre: '加、乘 i、乘 −1、共轭', n: 6, add: '难度升级：网格上不画起点小旗了，只看算式，先在脑子里把起点定好。' },
      { pre: '加、乘 i、乘 −1、共轭', n: 6, timer: 10, add: '限时挑战：每题 10 秒倒计时，看你反应够不够快！' },
      { pre: '乘任意复数 w', n: 6, add: '终极动作「乘 w」：乘上任意复数，整张格子纸一起转、一起缩放，猜猜小旗落哪儿？' },
    ];
    const st = { guess: null, u: new P.Tween(0), res: new Val(0, 6) };
    function gen(lv) {
      for (let g = 0; g < 300; g++) {
        const z = rz(3, 3, false); if (C.eq(z, [0, 0])) continue;
        let ops;
        const one = () => K.pick([() => OPS.muli(), () => OPS.neg(), () => OPS.conj()])();
        if (lv === 0) ops = [K.chance(0.5) ? OPS.add(rz(3, 3, false)) : OPS.mul2()];
        else if (lv === 1) ops = [one()];
        else if (lv === 2) ops = K.shuffle([OPS.muli(), K.chance(0.5) ? OPS.add([K.rnd(1, 2), 0]) : OPS.add([0, 1])]);
        else if (lv === 5) ops = [OPS.mulw(K.pick([[1, 1], [1, -1], [0, 2], [-1, 1], [2, 1]]))];
        else ops = K.chance(0.5) ? [one()] : K.shuffle([one(), OPS.add(rz(2, 2, false))]);
        if (ops[0].name.startsWith('加 0')) continue;
        let w = z, ok = true; const pts = [z]; ops.forEach(o => { w = o.f(w); pts.push(w); if (!inB(w)) ok = false; });
        if (!ok || C.eq(w, z)) continue;
        return { lv, z, ops, pts, end: w, key: fz(z) + ops.map(o => o.name).join() };
      }
    }
    function show(q) { st.guess = null; st.u.snap(0); st.res.snap(0); }
    function hide() { st.res.to(0); }
    function reveal(q, ok, info, api) {
      st.u.to(q.ops.length, 1.3 * q.ops.length);
      api.at(1.3 * q.ops.length, () => st.res.to(1));
      const parts = q.ops.map(o => o.name).join('，再');
      api.at(1.3 * q.ops.length, () => api.say((ok ? '答对啦！' : info.timeout ? '时间到了：' : '差一点：') + `${fz(q.z)} ${parts}，最后落到 ${fz(q.end)}。` + (q.lv === 5 ? `（${fz(q.z)}）×（${fz(q.ops[0].w)}）= ${fz(q.end)}` : q.ops.length > 1 ? '动作顺序一换，落点就不一样。' : ''), ok ? 'green' : 'peach'));
      return 1.3 * q.ops.length + 0.2;
    }
    function demo(q, api) { const [x, y] = PG.P(...q.end); api.hand.to([x + 6, y + 16], 0.6); api.hand.press(1.4); api.at(1.5, () => { st.guess = q.end; reveal(q, true, {}, api); }); return 1.5 + 1.3 * q.ops.length + 1.0; }
    function down(x, y, api) { const g = gridPick(x, y); if (g) { st.guess = g; api.submit(C.eq(g, api.q.end), {}); } return true; }
    function cursor(x, y) { return gridPick(x, y) ? 'pointer' : 'crosshair'; }
    function cur(q) { const u = st.u.value, i = Math.min(q.ops.length - 1, Math.floor(u)), f = u - i; return i >= q.ops.length ? q.end : q.ops[i].path(q.pts[i], Math.min(1, f)); }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      const kr = clamp(st.res.x, 0, 1) * a, u = st.u.value;
      // 乘 w：格子纸跟着转
      if (q.lv === 5 && u > 0.01) { const w = q.ops[0].path([1, 0], Math.min(1, u)); c.save(); c.globalAlpha *= a; c.beginPath(); c.rect(PG.cx - 5 * PG.u, PG.cy - 4.5 * PG.u, 10 * PG.u, 9 * PG.u); c.clip(); C.clipOutNums(c, PG); c.lineWidth = 1.4; c.strokeStyle = I.rgba('cobalt', 0.3); for (let i = -6; i <= 6; i++) { let A0 = PG.P(...C.mul([i, -6], w)), B0 = PG.P(...C.mul([i, 6], w)); c.beginPath(); c.moveTo(...A0); c.lineTo(...B0); c.stroke(); A0 = PG.P(...C.mul([-6, i], w)); B0 = PG.P(...C.mul([6, i], w)); c.beginPath(); c.moveTo(...A0); c.lineTo(...B0); c.stroke(); } c.restore(); }
      C.drawPlane(c, PG, { alpha: a, near: [q.z, C.pole(PG, u > 0.001 ? cur(q) : q.z), u > 0.001 ? cur(q) : null, st.guess, kr > 0.01 ? q.end : null] });
      const noPic = q.lv === 3 && u < 0.01;
      if (!noPic) C.flag(c, PG, u > 0.001 ? cur(q) : q.z, { k: a });
      if (u > 0.01 || !noPic) { c.save(); c.globalAlpha *= a * 0.4; const [x, y] = PG.P(...q.z); c.fillStyle = I.col('ink'); c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.restore(); }
      if (st.guess) { const [x, y] = PG.P(...st.guess); c.save(); c.globalAlpha *= a; I.dashed(c, I.ellPts(x, y, 22, 22), 'coral', 3, 8, 6, 5100); text(c, '你猜的', x, y + 38, { size: 22, color: I.mix('coral', 'ink', 0.3) }); c.restore(); }
      if (kr > 0.01) C.starAt(c, PG, q.end, { k: kr });
      text(c, q.lv === 3 ? `起点 z = ${fz(q.z)}（图上先藏起来）` : `起点 z = ${fz(q.z)}`, 1150, 440, { size: 34, weight: 600, align: 'left', alpha: a });
      const NAT = { '乘 2': '远离原点拉长 2 倍', '乘 i': '逆时针转 90°', '乘 −1': '绕原点转半圈', '取共轭': '沿实轴上下翻' };
      q.ops.forEach((o, i) => { const on = u > i && u < i + 1; pill(c, (q.ops.length > 1 ? (i ? '再' : '先') : '') + o.name, 1340, 540 + i * 90, { size: 38, fill: on ? 'yellow' : 'cream', alpha: a, seed: 5110 + i, weight: 600 }); if (api.hint()) text(c, o.name.startsWith('加') ? '平移' : o.w ? '边转边伸缩' : NAT[o.name], 1560, 540 + i * 90, { size: 24, color: I.mix('cobalt', 'ink', 0.3), alpha: a, align: 'left' }); });
      if (q.lv === 5 && kr > 0.01) text(c, `长度变 ${K.fmt(C.abs(q.ops[0].w), 2)} 倍，转 ${K.fmt(Math.atan2(q.ops[0].w[1], q.ops[0].w[0]) * 180 / PI, 1)}°`, 1340, 720, { size: 28, alpha: kr });
    }
    function icon(c, lv) { const Pl = C.Plane(0, 0, 26, 3, 3); C.drawPlane(c, Pl, { nums: false, labels: false }); C.flag(c, Pl, [2, 1]); pill(c, lv === 5 ? '乘 1 + i' : '乘 i', 110, -80, { size: 24, fill: 'cream' }); }
    const page = GAME.make({
      key: 'r2full-h09-guess', name: '先猜再看', sound: false,
      what: '目标：一看到复数运算，脑子里就能【先猜出落点】。',
      how: () => '玩法：读右边的动作牌，点出你猜小旗最终会落到的格点，再看动画验证。',
      levels: LEVELS, main: 6,
      doneText: '看到加减、乘 i、乘 −1、取共轭、乘 w，不用动笔眼睛就知道它飞去哪儿，算式只是用来复核。',
      hintText: () => '每张动作牌旁标出它是平移、旋转、翻折还是缩放',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, cursor, icon,
      msgY: 930, pipY: 975, nextBtn: [1650, 930], timerAt: () => [1340, 380, 420],
      finalIcon: c => icon(c, 0), okPause: 1.6,
    });
    page.test.guess = { st, gen };
    return page;
  })();

  // ================================================================ 送到目标
  const ROUTE = (() => {
    const ALL = [['add1', '加 1', z => C.add(z, [1, 0])], ['addi', '加 i', z => C.add(z, [0, 1])], ['mul2', '乘 2', z => [z[0] * 2, z[1] * 2]], ['muli', '乘 i', z => C.mul(z, [0, 1])], ['neg', '乘 −1', C.neg], ['conj', '取共轭', C.conj]];
    const LEVELS = [
      { pre: '加、乘 i、乘 −1、共轭', n: 6, k: 1, ops: [0, 1, 2, 3, 4, 5], add: '选动作牌，把小旗送到星星上！必须用最少步数才算过关，这关只需 1 步。' },
      { pre: '加、乘 i、乘 −1、共轭', n: 6, k: 2, ops: [0, 1, 2, 3, 4, 5], add: '这关最少需要 2 步才能把小旗送到星星上。' },
      { pre: '加、乘 i、乘 −1、共轭', n: 6, k: 3, ops: [0, 1, 2, 3, 4, 5], add: '这关最少需要 3 步，先规划好路线再动手！' },
      { pre: '加、乘 i', n: 6, k: 3, ops: [0, 3], add: '限制道具：手里只剩「加 1」和「乘 i」两张牌，用它们凑出路线。' },
      { pre: '乘 −1、共轭', n: 6, k: 2, ops: [0, 1, 2, 3, 4, 5], shortcut: true, add: '巧走捷径！善用「乘 −1」或「取共轭」，一步能顶好几步。' },
    ];
    const B = 6, inR = z => Math.abs(z[0]) <= B && Math.abs(z[1]) <= 4;
    function bfs(start, ops) {
      const key = z => z.join(','), dist = new Map([[key(start), 0]]), prev = new Map(), Q = [start];
      while (Q.length) { const z = Q.shift(), d = dist.get(key(z)); if (d >= 4) continue; for (const oi of ops) { const w = ALL[oi][2](z); if (!inR(w) || dist.has(key(w))) continue; dist.set(key(w), d + 1); prev.set(key(w), [key(z), oi]); Q.push(w); } }
      return { dist, prev };
    }
    const pathTo = (R, start, end) => { const out = []; let k = end.join(','); while (k !== start.join(',')) { const [pk, oi] = R.prev.get(k); out.unshift(oi); k = pk; } return out; };
    function gen(lv) {
      const L = LEVELS[lv];
      for (let g = 0; g < 400; g++) {
        const s = rz(3, 3, false); if (C.eq(s, [0, 0])) continue;
        const R = bfs(s, L.ops), cands = [...R.dist.entries()].filter(([, d]) => d === L.k).map(([k]) => k.split(',').map(Number)).filter(z => Math.abs(z[0]) <= 5);
        if (!cands.length) continue;
        let t = K.pick(cands);
        if (L.shortcut) { const R2 = bfs(s, [0, 1, 2, 3]), d2 = R2.dist.get(t.join(',')); const good = cands.filter(z => { const d = R2.dist.get(z.join(',')); return d == null || d >= L.k + 2; }); if (!good.length) continue; t = K.pick(good); void d2; }
        return { lv, s, t, k: L.k, ops: L.ops, path: pathTo(R, s, t), key: s + '>' + t };
      }
    }
    const st = { z: [0, 0], steps: 0, hist: [], anim: null, res: new Val(0, 6) };
    const cardXY = (q, j) => [1180 + (j % 2) * 330, 560 + Math.floor(j / 2) * 100];
    function show(q) { st.z = q.s.slice(); st.steps = 0; st.hist = []; st.anim = null; st.res.snap(0); }
    function hide() { st.res.to(0); }
    function apply(oi, api, auto = false) {
      const w = ALL[oi][2](st.z);
      if (!inR(w)) { if (!auto) api.say('这一步会飞出网格，换张牌试试。', 'peach'); return; }
      st.anim = { from: st.z.slice(), oi, t0: now() }; st.z = w; st.steps++; st.hist.push(oi);
      if (!auto && st.steps >= api.q.k) api.at(0.9, () => api.submit(C.eq(st.z, api.q.t), {}));
    }
    function posNow() {
      if (!st.anim) return st.z;
      const u = ease((now() - st.anim.t0) / 0.8), f = st.anim.from, oi = st.anim.oi;
      if (u >= 1) { st.anim = null; return st.z; }
      const id = ALL[oi][0];
      if (id === 'add1') return C.add(f, [u, 0]); if (id === 'addi') return C.add(f, [0, u]); if (id === 'mul2') return [f[0] * (1 + u), f[1] * (1 + u)];
      if (id === 'muli') return C.mul(f, [Math.cos(u * PI / 2), Math.sin(u * PI / 2)]); if (id === 'neg') return C.mul(f, [Math.cos(u * PI), Math.sin(u * PI)]); return [f[0], f[1] * (1 - 2 * u)];
    }
    function reveal(q, ok, info, api) {
      if (ok) { api.say(`答对啦！${st.steps} 步到位，就是最短路线。`, 'green'); api.star(...PG.P(...q.t)); return 0.8; }
      api.say(`没送到：最少 ${q.k} 步，看看最短走法：` + q.path.map(oi => ALL[oi][1]).join(' → ') + '。', 'peach');
      api.at(0.8, () => { st.z = q.s.slice(); st.anim = null; st.steps = 0; st.hist = []; });
      q.path.forEach((oi, i) => api.at(1.3 + i * 1.0, () => apply(oi, api, true)));
      return 1.5 + q.path.length;
    }
    function demo(q, api) {
      let t = 0.6;
      q.path.forEach(oi => { const j = q.ops.indexOf(oi), [x, y] = cardXY(q, j); api.hand.to([x, y + 16], t); api.hand.press(t + 0.7); api.at(t + 0.8, () => apply(oi, api, true)); t += 1.5; });
      api.at(t, () => { api.say(`${q.k} 步到位，一步都没多走。`, 'green'); });
      return t + 0.6;
    }
    function down(x, y, api) { const q = api.q; if (st.anim || st.steps >= q.k) return true; for (let j = 0; j < q.ops.length; j++) { const [cx, cy] = cardXY(q, j); if (Math.abs(x - cx) < 150 && Math.abs(y - cy) < 40) { apply(q.ops[j], api); return true; } } return true; }
    function cursor(x, y, api) { const q = api.q; for (let j = 0; j < q.ops.length; j++) { const [cx, cy] = cardXY(q, j); if (Math.abs(x - cx) < 150 && Math.abs(y - cy) < 40) return 'pointer'; } return null; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      C.drawPlane(c, PG, { alpha: a, near: [q.t, q.s, posNow(), C.pole(PG, posNow())] });
      C.starAt(c, PG, q.t, { k: a });
      c.save(); c.globalAlpha *= a * 0.45; const [sx, sy] = PG.P(...q.s); c.fillStyle = I.col('ink'); c.beginPath(); c.arc(sx, sy, 5, 0, 7); c.fill(); c.restore();
      C.flag(c, PG, posNow(), { k: a });
      text(c, `从 ${fz(q.s)} 送到 ${fz(q.t)}`, 1340, 420, { size: 34, weight: 600, alpha: a });
      text(c, `目标 ${q.k} 步　已走 ${st.steps} 步`, 1340, 475, { size: 28, alpha: a, color: K.soft(0.25) });
      q.ops.forEach((oi, j) => { const [x, y] = cardXY(q, j); card(c, x, y, 300, 78, { fill: 'cream', r: 39, sh: 0.7, seed: 5200 + j, alpha: a }); text(c, ALL[oi][1], x, y + 1, { size: 34, weight: 600, alpha: a }); });
      if (st.hist.length) text(c, '已选：' + st.hist.map(oi => ALL[oi][1]).join(' → '), 1340, 880, { size: 24, color: K.soft(0.35), alpha: a });
      if (api.hint() && st.steps === 0) text(c, '提示：第一步先用「' + ALL[q.path[0]][1] + '」', 1340, 820, { size: 26, color: I.mix('cobalt', 'ink', 0.3), alpha: a });
    }
    function icon(c) { const Pl = C.Plane(0, 0, 26, 3, 3); C.drawPlane(c, Pl, { nums: false, labels: false }); C.flag(c, Pl, [-2, -1]); C.starAt(c, Pl, [1, 2]); }
    const page = GAME.make({
      key: 'r2full-h09-route', name: '送到目标', sound: false,
      what: '目标：反过来练，【看着起点和终点】，想出该做什么运算。',
      how: () => '玩法：点右边的动作牌，一步步把小旗送到星星上，用最少步数才算过关。',
      levels: LEVELS, main: 5,
      doneText: '看一眼起点和终点，就能反应出该平移、旋转、翻折还是缩放，还能挑出最省步数的走法。',
      hintText: () => '下方直接提示第一步该用哪张牌',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, cursor, icon,
      msgY: 935, pipY: 980, nextBtn: [1650, 935],
      finalIcon: c => icon(c), okPause: 1.2,
    });
    page.test.route = { st, gen, bfs, ALL, apply };
    return page;
  })();

  // ================================================================ 先看图，再算
  const READ = (() => {
    const LEVELS = [
      { pre: '复平面、象限、加', n: 6, add: '先凭图感判断结果在第几象限，选完后看算式一行行验算。' },
      { pre: '复平面、模', n: 6, add: '换考「模」：先估一下箭头有多长，再核对算式。' },
      { pre: '乘 i', n: 6, add: '考「乘 i 后的虚部」：先在脑子里把点转 90°，看它落在多高。' },
      { pre: '乘任意复数 w', n: 6, add: '加入复数除法：除以 w，就是把「乘 w」的旋转和缩放反着做一遍。' },
      { pre: '共轭、复平面', n: 6, add: '考共轭和几何距离：找出「到两个点一样远」的复数。' },
      { pre: '前面学过的全部', n: 6, add: '高考真题混战！历年全国卷真题随机出（部分真题配有参考选项）。' },
    ];
    const uniq = (opts, ans) => { const s = opts.map(o => typeof o === 'string' ? o : fz(o)); return new Set(s).size === s.length; };
    const sq = n => { const r = Math.sqrt(n); return Number.isInteger(r) ? String(r) : `√${n}`; };
    const EXAM = [
      { src: '2025 年全国一卷 第 1 题', q: '(1 + 5i)i 的虚部为', o: ['−1', '0', '1', '6'], a: 2, pts: [[1, 5], [-5, 1]], calc: ['(1 + 5i) × i = i + 5i²', '= −5 + i，虚部是 1'] },
      { src: '2024 年新课标Ⅰ卷 第 2 题', q: '若 z ÷ (z − 1) = 1 + i，则 z =', o: ['−1 − i', '−1 + i', '1 − i', '1 + i'], a: 2, pts: [[1, -1]], calc: ['z = (1 + i)(z − 1)，i·z = 1 + i', 'z = (1 + i) ÷ i = 1 − i'] },
      { src: '2024 年新课标Ⅱ卷 第 1 题（配参考选项）', q: '已知 z = −1 − i，则 |z| =', o: ['0', '1', '√2', '2'], a: 2, pts: [[-1, -1]], calc: ['|z| = √((−1)² + (−1)²)', '= √2'] },
      { src: '2025 年全国二卷 第 2 题（配参考选项）', q: '已知 z = 1 + i，则 1 ÷ (z − 1) =', o: ['i', '−i', '1', '−1'], a: 1, pts: [[0, 1], [0, -1]], calc: ['z − 1 = i，1 ÷ i 顺时针转回 90°', '= −i'] },
      { src: '2023 年新课标Ⅰ卷 第 2 题（配参考选项）', q: '已知 z = (1 − i) ÷ (2 + 2i)，则 z − z̄ =', o: ['−i', 'i', '0', '1'], a: 0, pts: [[0, -0.5], [0, 0.5]], calc: ['z = (1 − i)² ÷ 8 = −2i ÷ 8 = −½ i', 'z̄ = ½ i，z − z̄ = −i'] },
    ];
    function gen(lv) {
      for (let g = 0; g < 300; g++) {
        let q;
        if (lv === 0) { const u = rz(3, 3), v = rz(3, 3), z = C.add(u, v); if (!C.quad(z) || Math.abs(z[0]) > 4 || Math.abs(z[1]) > 4) continue; q = { q: `z = (${fz(u)}) + (${fz(v)})，z 在第几象限？`, o: ['第一象限', '第二象限', '第三象限', '第四象限'], a: C.quad(z) - 1, pts: [u, z], from: [[0, 0], u], arrows: [u, v], calc: [`z = (${u[0]} + ${v[0]}) + (${u[1]} + ${v[1]})i`.replace(/\+ -/g, '+ (−').replace(/-/g, M), `= ${fz(z)}，${C.QN[C.quad(z)]}`] }; const sg = x => x < 0 ? `(${M}${-x})` : String(x); q.calc = [`实部：${sg(u[0])} + ${sg(v[0])} = ${K.fmt(z[0])}；虚部：${sg(u[1])} + ${sg(v[1])} = ${K.fmt(z[1])}`, `z = ${fz(z)}，在${C.QN[C.quad(z)]}`]; }
        else if (lv === 1) { const z = K.pick([[3, 4], [-3, 4], [4, -3], [1, 2], [2, -2], [-1, 3], [0, 3], [5, 12].map(x => x / 1)]); if (!inB(z)) continue; const n = z[0] ** 2 + z[1] ** 2, right = sq(n); const opts = K.shuffle([right, String(Math.abs(z[0]) + Math.abs(z[1])), String(n), sq(Math.abs(z[0] ** 2 - z[1] ** 2) || 2)]); if (!uniq(opts)) continue; q = { q: `z = ${fz(z)}，|z| 是多少？`, o: opts, a: opts.indexOf(right), pts: [z], arrows: [z], calc: [`|z| = √(${z[0]}² + ${z[1]}²)`.replace(/-/g, M), `= √${n}${right.startsWith('√') ? '' : ' = ' + right}`] }; }
        else if (lv === 2) { const z = rz(4, 4); if (Math.abs(z[0]) === Math.abs(z[1])) continue; const w = C.mul(z, [0, 1]); const opts = K.shuffle([z[0], z[1], -z[0], -z[1]].map(x => K.fmt(x))); if (!uniq(opts)) continue; q = { q: `(${fz(z)}) × i 的虚部是多少？`, o: opts, a: opts.indexOf(K.fmt(w[1])), pts: [z, w], arrows: [z, w], calc: [`(${fz(z)}) × i = ${fz([0, z[0]])} + ${fz([z[1], 0])}i²`.replace('+ -', '− ').replace('+ ' + M, '− '), `= ${fz(w)}，虚部 ${K.fmt(w[1])}`] }; }
        else if (lv === 3) { const w = K.pick([[1, 1], [1, -1], [0, 1], [0, -1], [2, 0]]), z0 = rz(2, 2), p = C.mul(z0, w); if (!inB(p)) continue; const opts = K.shuffle([z0, C.conj(z0), C.neg(z0), C.mul(z0, C.conj(w)).map(x => x / (C.abs(w) ** 2 || 1)).map(x => Math.round(x * 100) / 100)]).filter((o, i, A) => A.findIndex(r => C.eq(r, o)) === i); if (opts.length < 4) continue; q = { q: `z × (${fz(w)}) = ${fz(p)}，z = ？`, o: opts.map(fz), a: opts.findIndex(o => C.eq(o, z0)), pts: [p, z0], arrows: [p, z0], calc: [`z = (${fz(p)}) ÷ (${fz(w)})：反过来转、反过来缩`, `= ${fz(z0)}；回代 (${fz(z0)}) × (${fz(w)}) = ${fz(p)}`] }; }
        else if (lv === 4) {
          if (K.chance(0.5)) { const z = rz(4, 4), b = z[1]; const opts = K.shuffle([fz([0, 2 * b]), fz([2 * z[0], 0]), '0', fz([0, -2 * b])]); if (!uniq(opts)) continue; q = { q: `z = ${fz(z)}，z − z̄ = ？`, o: opts, a: opts.indexOf(fz([0, 2 * b])), pts: [z, C.conj(z)], arrows: [z, C.conj(z)], calc: [`z̄ = ${fz(C.conj(z))}（沿实轴翻过去）`, `z − z̄ = ${fz([0, 2 * b])}`] }; }
          else { const tt = K.pick([-2, -1, 1, 2, 3]), good = [tt, tt]; const bad = K.shuffle([[tt, tt + 1], [tt + 1, -tt], [2, 0], [0, 3], [tt, -tt]]).filter(z => !(z[0] === z[1]) && !C.eq(z, good)).slice(0, 3); const opts = K.shuffle([good].concat(bad)); if (opts.length < 4 || !uniq(opts)) continue; q = { q: '哪个点到 1 和到 i 一样远？', o: opts.map(fz), a: opts.findIndex(o => C.eq(o, good)), pts: [[1, 0], [0, 1], good], arrows: [], calc: ['到 1、到 i 一样远的点，在它俩连线的中垂线上：', `就是实部等于虚部的那条线，${fz(good)} 在上面`] }; }
        } else { const e = K.pick(EXAM); q = { ...e, q: e.q, src: e.src, arrows: e.pts }; }
        q.lv = lv; q.key = q.q + q.o.join(); return q;
      }
    }
    const st = { pick: -1, res: new Val(0, 6), lines: [new Val(0, 6), new Val(0, 6)] };
    const PR = C.Plane(1440, 700, 40, 5, 4.5);
    const optPos = () => [[430, 620], [830, 620], [430, 730], [830, 730]];
    function show(q) { st.pick = -1; st.res.snap(0); st.lines.forEach(v => v.snap(0)); }
    function hide() { st.res.to(0); st.lines.forEach(v => v.to(0)); }
    function reveal(q, ok, info, api) { st.res.to(1); st.lines[0].to(1, 0.4); st.lines[1].to(1, 1.1); api.at(1.2, () => api.say(ok ? '答对啦！图上一眼看懂，算式只用来复核。' : `差一点，正确答案是「${q.o[q.a]}」。对照看看右图和算式。`, ok ? 'green' : 'peach')); return 1.4; }
    function demo(q, api) { const [x, y] = optPos()[q.a]; api.hand.to([x, y + 16], 0.6); api.hand.press(1.4); api.at(1.5, () => { st.pick = q.a; reveal(q, true, {}, api); }); return 3.2; }
    function down(x, y, api) { const j = hitOpt(optPos(), x, y, 360); if (j >= 0) { st.pick = j; api.submit(j === api.q.a, {}); } return true; }
    function cursor(x, y) { return hitOpt(optPos(), x, y, 360) >= 0 ? 'pointer' : null; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      card(c, 630, 450, 1000, 150, { fill: 'cream', r: 28, sh: 0.8, seed: 5300, alpha: a });
      if (q.src) text(c, q.src, 150, 400, { size: 22, color: K.soft(0.4), alpha: a, align: 'left' });
      K.para(c, q.q, 150, q.src ? 425 : 405, 960, { size: 34, weight: 600, alpha: a });
      const kr = clamp(st.res.x, 0, 1) * a;
      drawOpts(c, a, q.o, st.pick, q.a, kr > 0.5, optPos(), 360);
      C.drawPlane(c, PR, { alpha: a * 0.9, nums: false });
      if (api.hint() && kr < 0.01 && q.lv < 5 && q.pts) C.dotZ(c, PR, q.pts[0], { k: a, r: 9, color: 'yellow', label: fz(q.pts[0]), size: 20 });
      if (kr > 0.01) {
        (q.arrows || []).forEach((z, i) => C.arrowZ(c, PR, z, { k: kr, color: ['cobalt', 'coral', 'green'][i % 3], w: 4, seed: 5310 + i, from: q.from ? q.from[i] : [0, 0] }));
        (q.pts || []).forEach((z, i) => C.dotZ(c, PR, z, { k: kr, r: 9, color: ['yellow', 'peach', 'mint'][i % 3], label: fz(z), size: 20 }));
        if (q.lv === 4 && q.o.includes('0') === false && q.pts.length === 3) { c.save(); c.globalAlpha *= kr * 0.6; c.setLineDash([8, 6]); c.strokeStyle = I.col('green'); c.lineWidth = 2.4; const A0 = PR.P(-4, -4), B0 = PR.P(4.5, 4.5); c.beginPath(); c.moveTo(...A0); c.lineTo(...B0); c.stroke(); c.restore(); }
      }
      (q.calc || []).forEach((ln, i) => text(c, ln, 150, 830 + i * 46, { size: 28, align: 'left', alpha: clamp(st.lines[i].x, 0, 1) * a, color: I.mix('cobalt', 'ink', 0.35) }));
    }
    function icon(c) { card(c, 0, -40, 300, 80, { fill: 'cream', r: 30, sh: 0.4, seed: 5320 }); text(c, '|−1 − i| = ?', 0, -38, { size: 30, weight: 600 }); const Pl = C.Plane(0, 60, 18, 2, 1.5); C.drawPlane(c, Pl, { nums: false, labels: false }); C.arrowZ(c, Pl, [-1, -1], { w: 3 }); }
    const page = GAME.make({
      key: 'r2full-h09-read', name: '先看图，再算', sound: false,
      what: '目标：刷高考复数小题时，【先在图上看出答案】，再动笔秒验。',
      how: () => '玩法：读题后先在脑子里画点和箭头，选出答案，再对照右图和算式。',
      levels: LEVELS, main: 6,
      doneText: '拿到复数小题，脑子里先闪出点和箭头，答案十拿九稳，动笔一两行就能确认。',
      hintText: () => '右边复平面上提前标出题里给的点',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, cursor, icon,
      msgY: 960, pipY: 1000, nextBtn: [1650, 960],
      finalIcon: c => icon(c),
    });
    page.test.read = { st, gen, EXAM };
    return page;
  })();

  return { DOT, GUESS, ROUTE, READ };
})();

window.H09LESSON = (SEC, thumb) => {
  const G = H09G, P = H09P, C = H9C;
  const mini = f => (c, x, y, t) => { const Pl = C.Plane(x, y + 20, 22, 3, 3); C.drawPlane(c, Pl, { nums: false, labels: false }); f(c, Pl, t); };
  const ov = OVERVIEW.make({
    title: '练一练：4 个小游戏',
    lead: '每个游戏专练一个直觉。点卡片直接玩，点下面的数字可以选关。',
    games: [
      { name: '点一点', what: '看式子找点，看点报式子，练到条件反射。', tag: '用到：复平面、模、象限、共轭、乘 i', page: G.DOT, anim: mini((c, Pl) => C.dotZ(c, Pl, [2, 1], { r: 8 })) },
      { name: '先猜再看', what: '一看到算式，脑子里先猜出它飞到哪儿去。', tag: '用到：加、乘 i、乘 −1、共轭、乘 w', page: G.GUESS, anim: mini((c, Pl, t) => C.flag(c, Pl, C.mul([2, 1], [Math.cos((t % 3) / 3 * Math.PI / 2), Math.sin((t % 3) / 3 * Math.PI / 2)]))) },
      { name: '送到目标', what: '反过来，看它要去哪儿，用最少步数送过去。', tag: '用到：加、乘 i、乘 −1、共轭', page: G.ROUTE, anim: mini((c, Pl) => { C.flag(c, Pl, [-2, -1]); C.starAt(c, Pl, [1, 2]); }) },
      { name: '先看图，再算', what: '高考复数小题：先看图猜答案，再动笔验算。', tag: '用到：前面学过的全部', page: G.READ, anim: mini((c, Pl) => C.arrowZ(c, Pl, [-1, -1], { w: 3 })) },
    ],
  });
  return KIT.lesson({
    id: 'h09', title: '复数与复平面｜加是平移，乘是旋转加缩放', color: 'lilac', secNames: SEC,
    pages: [P.p0, P.p1, P.p2, P.p3, P.p3b, P.p4, P.p5, P.p6, P.p7, P.p8, P.p9, P.p10, P.p11, ov, G.DOT, G.GUESS, G.ROUTE, G.READ, P.p17],
    thumb,
  });
};
