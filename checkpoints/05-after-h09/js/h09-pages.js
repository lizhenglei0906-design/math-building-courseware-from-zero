// H09 的说明页和概念页（结构稿 r2 的 H09-1 到 H09-11、H09-17）。页面稿：_plan/PAGES-H09-r2.md。
// 乘 i 一律按算式验过：(3 + i) × i = 3i + i² = −1 + 3i；再乘一次 i 才是 −3 − i。
'use strict';

const H09P = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, C = H9C, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const ease = I.easeIO, seg = K.seg, now = () => S.clock.now, PI = Math.PI, M = C.M;
  const loopT = (t, L) => ((t % L) + L) % L;
  const fz = C.fz;
  const PL = C.Plane(700, 675, 66, 6, 4);                   // 大多数页用的复平面：实轴 −6…6，虚轴 −4…4
  const rich = (c, x, y, parts, size = 34, alpha = 1) => S.rich(c, x, y, parts, size, { align: 'left', alpha });
  const polar = (r, th) => [r * Math.cos(th), r * Math.sin(th)];

  // ================================================================ H09-0 开场全局总览
  const p0 = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const barV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 630, CW = 540, CH = 470;
    const COLS = [
      { tag: '练的是什么', col: 'lilac', body: '数从一维直线走进二维平面：加就是平移，乘就是旋转加缩放，共轭就是翻折。' },
      { tag: '一路用到哪儿', col: 'sky', body: '高考必考 5 分小题和复平面几何最值；同时打通向量旋转、三角和物理波动交流电。' },
      { tag: '这节课怎么走', col: 'yellow', body: '先彻底懂 i 的来历和四种变换，再用 4 个游戏练熟，最后带回真题先想图再算。' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '开场先看大局：高中为什么要专门学「复数」？',
      lead: '复数不是硬造出来考计算的怪东西，它是把【平面旋转、缩放和波动】变成简单算术的工具。',
      caps: [
        '先看【它是什么】：给数轴多开一个垂直方向，复数既是【平面上的点】，也是【带方向的动作】。',
        '再看【一路用在哪】：高考小题稳拿分、难题看几何最值，往后更直接打通向量、三角和物理波动。',
        '再看【这节课怎么学】：先看透为什么 i 站在正上方，把运算变成画面，再用 4 个游戏练成直觉。',
        '记住这句总纲：【加是平移，乘是旋转加缩放】。心里有这幅画面，公式根本不用死背。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        barV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.25 : 0);
      },
      draw(c, a, t) {
        COLS.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 4050 + i });
            const pw = S.measure(d.tag, 30, 600) + 44;
            pill(c, d.tag, XS[i] - CW / 2 + 28 + pw / 2, CY - CH / 2 + 44, { size: 30, fill: d.col, seed: 4055 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 16, CY - CH / 2 + 78, CW - 32, 232); c.clip();
            if (i === 0) animRot(c, XS[i], CY - 42, t);
            else if (i === 1) animUses(c, XS[i], CY - 42, t);
            else animRoad(c, XS[i], CY - 42, t);
            c.restore();
            K.para(c, d.body, XS[i] - CW / 2 + 32, CY + 92, CW - 64, { size: 26, lh: 1.42 });
          });
        });
        const kb = clamp(barV.x, 0, 1) * a;
        if (kb > 0.01) {
          c.save(); c.globalAlpha *= kb;
          const msg = '下面先一步步看懂复数怎么长出来，再看看高考和物理里怎么靠它降维打击。';
          card(c, 960, 934, Math.min(1660, S.measure(msg, 26, 600) + 72), 64, { fill: 'cream', r: 32, sh: 0.6, seed: 4060 });
          text(c, msg, 960, 936, { size: 26, weight: 600 });
          c.restore();
        }
      },
    });
    // 图 1：小复平面上箭头乘 i 顺滑逆时针转 90°
    function animRot(c, x, y, t) {
      const T = loopT(t, 4.6);
      const u = ease((T - 0.7) / 1.1) * (1 - ease((T - 3.6) / 0.8));
      const Pl = C.Plane(x - 84, y + 18, 32, 2.5, 2.4);
      C.drawPlane(c, Pl, { nums: false, labels: false, alpha: 0.85 });
      const z0 = [2, 1], r = C.abs(z0), a0 = Math.atan2(1, 2), z = polar(r, a0 + u * PI / 2);
      C.arrowZ(c, Pl, z0, { color: 'sky', w: 3.6, k: 0.45, seed: 4061 });
      C.arrowZ(c, Pl, z, { color: 'cobalt', w: 4.5, seed: 4062 });
      C.dotZ(c, Pl, z, { color: 'yellow', r: 8 });
      if (u > 0.04) {
        c.save(); c.strokeStyle = I.col('coral'); c.lineWidth = 2.6; c.setLineDash([5, 4]);
        c.beginPath(); c.arc(Pl.cx, Pl.cy, r * Pl.u, -a0, -a0 - u * PI / 2, true); c.stroke(); c.setLineDash([]); c.restore();
      }
      pill(c, '× i 转 90°', x + 150, y - 34, { size: 22, fill: 'mist', seed: 4063, weight: 600 });
      pill(c, '+ w 平移', x + 150, y + 32, { size: 22, fill: 'foam', seed: 4064, weight: 600 });
    }
    // 图 2：高考、向量三角、物理交流电三大出口
    function animUses(c, x, y, t) {
      const act = Math.floor(loopT(t, 4.8) / 1.6);
      const rows = [
        ['高考数学', '5 分小题 · 复平面圆与最值', 'cream'],
        ['向量与三角', '平面旋转 · 和差角公式相通', 'ice'],
        ['物理与工程', '简谐振动 · 交流电 · 信号波', 'blush'],
      ];
      rows.forEach(([h, b, col], i) => {
        const ry = y - 64 + i * 66, on = i === act;
        card(c, x, ry, 444, 52, { fill: on ? col : 'paper', r: 16, sh: on ? 0.7 : 0.35, lw: 2.4, seed: 4065 + i });
        text(c, h, x - 202, ry + 1, { size: 21, weight: 600, align: 'left' });
        text(c, b, x - 76, ry + 1, { size: 19, align: 'left', color: K.soft(0.25) });
      });
    }
    // 图 3：三步学习路线
    function animRoad(c, x, y, t) {
      const act = Math.floor(loopT(t, 4.5) / 1.5);
      const R = [['① 看明白', 'i 和四种变换', 'mist'], ['② 练一练', '4 个小游戏', 'cream'], ['③ 带回去', '先想图再算题', 'foam']];
      R.forEach(([a0, b0, col], i) => {
        const rx = x + (i - 1) * 162, on = i === act;
        c.save(); c.translate(rx, y + (on ? -6 : 0));
        card(c, 0, 0, 134, 126, { fill: on ? col : 'paper', r: 20, sh: on ? 0.8 : 0.4, lw: 2.6, seed: 4070 + i });
        text(c, a0, 0, -22, { size: 22, weight: 600 });
        text(c, b0, 0, 18, { size: 18, color: K.soft(0.3) });
        c.restore();
        if (i < 2) I.arrow(c, [[rx + 70, y], [rx + 92, y]], K.soft(0.35), 3.4, 4075 + i, 9);
      });
    }
    return pg;
  })();

  // ================================================================ H09-1 复数是什么
  const p1 = (() => {
    const st = { z: [3, 2], t0: 0, touched: false };
    const lineV = new Val(0, 6), sqV = new Val(0, 6), iV = new Val(0, 6), planeV = new Val(0, 6), hint = new Val(0, 6);
    const pg = CP.page({
      sec: 0,
      title: '复数是什么：给数字多开一个方向',
      lead: '以前的数只能左右排一队；添上 i 以后，数能【上下左右走】，变成【平面上的一个点】。',
      caps: [
        '以前学过的数全挤在【一条直线】上，只能分左右：正数往右，负数往左。',
        '可有一道方程在这条线上根本无解：x × x = −1。不管正负，一个数自己乘自己都【不可能是负的】。',
        '数学家造了个新数 i，规定 【i × i = −1】。它跳出老数轴，站在 0 的正上方。为什么偏偏在正上方？一会儿马上揭晓。',
        '于是数字从一条线撑成了【整个平面】：复数 a + bi 就是一个点，往右走 a，再往上走 b；也可以看成从 0 射出的一支箭头。',
        '拖一拖这个点，看 a + bi 怎么变。一个复数一口气说清了两件事：【离 0 多远】和【朝哪个方向】。',
      ],
      init() { st.z = [3, 2]; st.touched = false; },
      setStep(s, prev) { st.t0 = now(); lineV.to(1); sqV.to(s === 1 ? 1 : 0, 0.3); iV.to(s >= 2 ? 1 : 0, s === 2 ? 0.4 : 0); planeV.to(s >= 3 ? 1 : 0, s === 3 ? 0.3 : 0); if (s < 4) st.z = [3, 2]; hint.to(s === 4 && !st.touched ? 1 : 0, 0.5); },
      drag: {
        at: s => s === 4,
        hit: (x, y) => { const [px, py] = PL.P(...st.z); return Math.hypot(x - px, y - py) < 40; },
        down() { st.touched = true; hint.to(0); },
        move(x, y) { const [a, b] = PL.inv(x, y); st.z = [clamp(Math.round(a), -6, 6), clamp(Math.round(b), -4, 4)]; },
      },
      zone: (x, y, s) => s === 4 && x < 1200,
      draw(c, a, t, s) {
        const kp = clamp(planeV.x, 0, 1) * a, kl = clamp(lineV.x, 0, 1) * a;
        if (kp > 0.01) C.drawPlane(c, PL, { alpha: kp, axes: false });
        // 数轴（一直在），竖轴从 0 往上长出来
        c.save(); c.globalAlpha *= kl;
        I.arrow(c, [[PL.cx - 6 * PL.u - 20, PL.cy], [PL.cx + 6 * PL.u + 34, PL.cy]], 'ink', 3.4, 4100, 15);
        for (let i = -6; i <= 6; i++) { c.fillStyle = I.col('ink'); c.fillRect(PL.cx + i * PL.u - 1.5, PL.cy - 8, 3, 16); const up0 = i === 0 && iV.x > 0.05; text(c, i < 0 ? M + (-i) : String(i), PL.cx + i * PL.u - (up0 ? 14 : 0), PL.cy + 30, { size: 24, color: K.soft(0.35), align: up0 ? 'right' : 'center' }); }   // 竖轴长出来以后，0 挪到竖轴左边
        c.restore();
        if (s === 0) [-3, -2, -1, 1, 2, 3].forEach((v, i) => { const k = seg(now() - st.t0, 0.2 + i * 0.1, 0.5 + i * 0.1); const [x, y] = PL.P(v, 0); C.dotZ(c, PL, [v, 0], { color: v > 0 ? 'sky' : 'peach', k: k * a, r: 12 }); void x; void y; });
        const ki = clamp(iV.x, 0, 1) * a;
        if (ki > 0.01) {
          c.save(); c.globalAlpha *= ki; I.arrow(c, [[PL.cx, PL.cy + 4 * PL.u * ki + 10], [PL.cx, PL.cy - 4 * PL.u * ki - 30]], 'ink', 3.4, 4101, 15); c.restore();
          C.dotZ(c, PL, [0, 1], { color: 'pink', k: ki, label: 'i', lx: 16, ly: -10 });
          if (s === 2) pill(c, 'i × i = −1', 1480, 500, { size: 40, fill: 'blush', alpha: ki, seed: 4102, weight: 600 });
        }
        const ks = clamp(sqV.x, 0, 1) * a;
        if (ks > 0.01) ['2 × 2 = 4', '(−2) × (−2) = 4', '0 × 0 = 0', 'x × x = −1 ？'].forEach((s0, i) => pill(c, s0, 1480, 470 + i * 80, { size: 34, fill: i === 3 ? 'blush' : 'paper', alpha: ks * seg(now() - st.t0, 0.2 + i * 0.3, 0.5 + i * 0.3), seed: 4103 + i }));
        if (kp > 0.01) {
          const z = st.z, [px, py] = PL.P(...z), [ox, oy] = PL.P(0, 0);
          c.save(); c.globalAlpha *= kp;
          c.lineWidth = 5; c.strokeStyle = I.col('sky'); c.beginPath(); c.moveTo(ox, oy); c.lineTo(px, oy); c.stroke();
          c.strokeStyle = I.col('pink'); c.beginPath(); c.moveTo(px, oy); c.lineTo(px, py); c.stroke();
          c.restore();
          C.arrowZ(c, PL, z, { k: kp });
          C.dotZ(c, PL, z, { k: kp });
          rich(c, 1260, 560, [['这个数是 '], [fz(z), 'cobalt', 600]], 40, kp);
          rich(c, 1260, 630, [['往右走 '], [C.fz([z[0], 0]), I.mix('sky', 'ink', 0.3), 600], ['，往上走 '], [String(z[1]).replace('-', M), I.mix('pink', 'ink', 0.3), 600]], 32, kp);
          const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, px + Math.sin(t * 2) * 20, py + 10, { alpha: 0.55 * kh });
        }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-2 复数有什么用
  const p2 = (() => {
    const v = [0, 1, 2, 3].map(() => new Val(0, 6));
    const st = { t0: 0 };
    const PS = C.Plane(470, 650, 80, 2.6, 2.6);
    const pg = CP.page({
      sec: 0,
      title: '复数到底有什么用？',
      lead: '先看一个一听就懂的，再瞄一眼以后会遇上的。下面的公式今天只混个脸熟，不用算。',
      caps: [
        '最直观的用处：在复数世界里，【加就是平移，乘就是旋转加缩放】。乘一次 i 转四分之一圈；再乘一次正好转到 −1。',
        '往后学数学会发现：任意 n 次方程在复数里【不多不少正好 n 个解】（重根按次数算）；指数、三角函数和转圈也被一个公式打通了。',
        '【画转圈和画波】：点在圆上匀速转，它在竖轴上的影子跟着上下来回晃，拉成时间轴就是一条波。所有周期震动和旋转，都能用复数写。',
        '在真实世界里：以后【学电路、学信号、学各种波】时，处处都能撞见它。',
      ],
      setStep(s, prev) { st.t0 = now(); v.forEach((x, i) => x.to(i === s ? 1 : 0, i === s ? 0.35 : 0)); },
      draw(c, a, t, s) {
        const k0 = clamp(v[0].x, 0, 1) * a;
        if (k0 > 0.01) {
          C.drawPlane(c, PS, { alpha: k0, nums: false });
          const T = now() - st.t0, n = clamp(Math.floor((T - 0.6) / 1.6), 0, 2), u = ease(((T - 0.6) % 1.6) / 1.0), th = n * PI / 2 + (n < 2 ? u * PI / 2 : 0);
          C.arrowZ(c, PS, polar(2, th), { k: k0 }); C.dotZ(c, PS, polar(2, th), { k: k0 });
          [[0, '1'], [PI / 2, 'i'], [PI, '−1']].forEach(([a0, l]) => C.dotZ(c, PS, polar(2, a0), { color: 'paper', r: 7, k: k0 * 0.8, label: l, size: 26 }));
          rich(c, 960, 520, [['× i  ：转四分之一圈']], 38, k0);
          rich(c, 960, 600, [['× i × i  ：转半圈，1 变成 −1']], 38, k0);
          rich(c, 960, 680, [['所以 i × i = −1']], 38, k0);
        }
        const k1 = clamp(v[1].x, 0, 1) * a;
        if (k1 > 0.01) {
          c.save(); c.globalAlpha *= k1;
          card(c, 960, 540, 1400, 130, { fill: 'paper', r: 26, sh: 0.7, seed: 4200 });
          text(c, '任意 n 次方程，在复数里不多不少正好 n 个解', 960, 540, { size: 40, weight: 600 });
          card(c, 960, 740, 1400, 190, { fill: 'cream', r: 26, sh: 0.7, seed: 4201 });
          C.sup(c, 960, 705, [['e', 'b'], ['iθ', 's'], [' = cos θ + i sin θ', 'b']], 44, { align: 'center' });
          C.sup(c, 960, 785, [['θ = π 时：e', 'b'], ['iπ', 's'], [' + 1 = 0', 'b']], 40, { align: 'center' });
          text(c, '以后再细学，今天只混个脸熟', 960, 880, { size: 24, color: K.soft(0.45) });
          c.restore();
        }
        const k2 = clamp(v[2].x, 0, 1) * a;
        if (k2 > 0.01) wave(c, now() - st.t0, k2, 520, 650, 170);
        const k3 = clamp(v[3].x, 0, 1.1) * a;
        if (k3 > 0.01) K.grow(c, 960, 640, k3, () => { card(c, 960, 640, 1100, 160, { fill: 'cream', r: 40, sh: 0.9, seed: 4202 }); text(c, '以后学电路、学信号、学各种波，处处都会用上它。', 960, 642, { size: 40, weight: 600 }); });
      },
    });
    return pg;
  })();
  // 转圈的点和它的影子：圆心 (cx, cy)，半径 R；右边画出影子随时间的曲线（位置由角度算出）
  function wave(c, T, k, cx, cy, R, th0 = null) {
    const w = 1.2, th = th0 != null ? th0 : T * w;
    c.save(); c.globalAlpha *= k;
    c.lineWidth = 2; c.strokeStyle = I.rgba('ink', 0.25); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
    I.arrow(c, [[cx - R - 30, cy], [cx + R + 30, cy]], 'ink', 3, 4210, 13); I.arrow(c, [[cx, cy + R + 30], [cx, cy - R - 40]], 'ink', 3, 4211, 13);
    const px = cx + R * Math.cos(th), py = cy - R * Math.sin(th);
    I.arrow(c, [[cx, cy], [px, py]], 'cobalt', 5, 4212, 15);
    c.setLineDash([7, 6]); c.strokeStyle = I.col('pink'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(px, py); c.lineTo(cx, py); c.stroke(); c.setLineDash([]);
    const sp = new Path2D(); sp.arc(cx, py, 10, 0, 7); c.fillStyle = I.col('pink'); c.fill(sp); c.lineWidth = 2; c.strokeStyle = I.col('ink'); c.stroke(sp);
    // 影子拉开：x 方向是时间
    const x0 = cx + R + 120, len = 820, span = 2.4 * PI;
    c.lineWidth = 2; c.strokeStyle = I.rgba('ink', 0.3); c.beginPath(); c.moveTo(x0, cy); c.lineTo(x0 + len, cy); c.stroke();
    c.lineWidth = 4.5; c.strokeStyle = I.col('pink'); c.beginPath();
    const steps = 160; let started = false;
    for (let i = 0; i <= steps; i++) { const ph = th - span * (i / steps); if (th0 == null && ph < 0) break; const x = x0 + len * (i / steps), y = cy - R * Math.sin(ph); if (!started) { c.moveTo(x, y); started = true; } else c.lineTo(x, y); }
    c.stroke();
    c.setLineDash([5, 6]); c.strokeStyle = I.rgba('pink', 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(cx, py); c.lineTo(x0, py); c.stroke(); c.setLineDash([]);
    text(c, '影子随时间上下起伏', x0 + len / 2, cy + R + 50, { size: 26, color: K.soft(0.3) });
    c.restore();
    return th;
  }

  // ================================================================ H09-3 高考里怎么考它
  const p3 = (() => {
    const v = [0, 1].map(() => new Val(0, 6));
    const COLS = [{ w: 320, title: '卷' }, { w: 130, title: '题号' }, { w: 110, title: '题型' }, { w: 100, title: '分值' }, { w: 980, title: '考什么' }];
    const ROWS = [
      ['2023 年新课标Ⅰ卷', '第 2 题', '单选', '5 分', '已知 z = (1 − i) ÷ (2 + 2i)，求 z − z̄（z̄ 是 z 的共轭）'],
      ['2024 年新课标Ⅰ卷', '第 2 题', '单选', '5 分', '若 z ÷ (z − 1) = 1 + i，求 z'],
      ['2024 年新课标Ⅱ卷', '第 1 题', '单选', '5 分', '已知 z = −1 − i，求 |z|（z 的模）'],
      ['2025 年全国一卷', '第 1 题', '单选', '5 分', '求 (1 + 5i) × i 的虚部'],
      ['2025 年全国二卷', '第 2 题', '单选', '5 分', '已知 z = 1 + i，求 1 ÷ (z − 1)'],
    ];
    const pg = CP.page({
      sec: 0,
      title: '高考里怎么考复数',
      lead: '看看近年高考真题怎么出。表里的模、虚部、共轭这些词，后面一页页讲清楚。',
      caps: ['', ''], capY: 9999,
      setStep(s, prev) { v.forEach((x, i) => x.to(i <= s ? 1 : 0, prev < s && i === s ? 0.15 : 0)); },
      draw(c, a) {
        const k0 = clamp(v[0].x, 0, 1) * a;
        if (k0 > 0.01) CP.table(c, 140, 320, COLS, ROWS, { size: 27, head: 27, rowH: 72, k: k0 });
        const k1 = clamp(v[1].x, 0, 1) * a;
        if (k1 > 0.01) { c.save(); c.globalAlpha *= k1; card(c, 960, 860, 1660, 90, { fill: 'cream', r: 36, sh: 0.6, seed: 4300 }); text(c, '上面 5 道只是全国卷里最稳的 5 分入门题——下一页看看复数直觉在难题和物理里有多好用。', 960, 862, { size: 30, weight: 600 }); c.restore(); }
      },
    });
    return pg;
  })();

  // ================================================================ H09-3b 不止 5 分送分题：难题与物理里的复数威力
  const p3b = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const barV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 630, CW = 540, CH = 470;
    const COLS = [
      { tag: '几何轨迹与最值', col: 'sky', body: '把 |z − z₀| = r 看成复平面上的圆：求最大最小距离画图秒出，不用硬设 x + yi。' },
      { tag: '向量旋转与三角', col: 'lilac', body: '复数乘法「长度相乘、角度相加」，把平面向量旋转和三角和差角串成同一套画面。' },
      { tag: '物理振动与交流电', col: 'peach', body: '简谐振动、机械波和交流电里的「旋转矢量法」，本质就是复平面上匀速转圈的点。' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '不止 5 分送分题：复数直觉在难题和物理里有多好用',
      lead: '硬背公式只能算最简单的题；心里有【复平面画面】，就能一并打通几何最值、三角和物理波动。',
      caps: [
        '【复平面轨迹与最值题】：|z − z₀| = r 就是以 z₀ 为圆心的圆，最短最长距离连线一眼看穿。',
        '【打通向量旋转与三角函数】：复数相乘就是「角度相加、长度相乘」，把旋转和三角公式统一成乘法。',
        '【高中物理振动与交流电】：物理老师常用的「旋转矢量法」，其实就是复数转圈后在竖轴上的投影。',
        '脑子里长出复平面这幅图，【小题算得快、难题看得穿，连物理波动也能顺手串起来】。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        barV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.25 : 0);
      },
      draw(c, a, t) {
        COLS.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 4310 + i });
            const pw = S.measure(d.tag, 30, 600) + 44;
            pill(c, d.tag, XS[i] - CW / 2 + 28 + pw / 2, CY - CH / 2 + 44, { size: 30, fill: d.col, seed: 4315 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 16, CY - CH / 2 + 78, CW - 32, 232); c.clip();
            if (i === 0) animLocus(c, XS[i], CY - 42, t);
            else if (i === 1) animTrig(c, XS[i], CY - 42, t);
            else animPhasor(c, XS[i], CY - 42, t);
            c.restore();
            K.para(c, d.body, XS[i] - CW / 2 + 32, CY + 92, CW - 64, { size: 26, lh: 1.42 });
          });
        });
        const kb = clamp(barV.x, 0, 1) * a;
        if (kb > 0.01) {
          c.save(); c.globalAlpha *= kb;
          const msg = '记住「复数 = 平面上的点与动作」，从高一小题到高三综合题、再到物理波动，用的都是同一幅画面。';
          card(c, 960, 934, Math.min(1660, S.measure(msg, 25, 600) + 64), 64, { fill: 'cream', r: 32, sh: 0.6, seed: 4320 });
          text(c, msg, 960, 936, { size: 25, weight: 600 });
          c.restore();
        }
      },
    });
    // 数学精确图 1：复平面上的圆 |z − z₀| = r，动点 z 绕圆找离原点的最短与最长距离
    function animLocus(c, x, y, t) {
      const T = loopT(t, 6.4);
      const Pl = C.Plane(x - 118, y + 58, 36, 1.8, 1.5);
      // 坐标轴（纵轴上端留在标题下方，零交叉）
      I.arrow(c, [[Pl.cx - 44, Pl.cy], [Pl.cx + 286, Pl.cy]], 'ink', 2.4, 4321, 9);
      I.arrow(c, [[Pl.cx, Pl.cy + 36], [Pl.cx, Pl.cy - 122]], 'ink', 2.4, 4322, 9);
      const z0 = [3.1, 1.5], r = 1.1;
      const [cx, cy] = Pl.P(...z0), Rpx = r * Pl.u;
      const phi0 = Math.atan2(z0[1], z0[0]);
      // 过原点和圆心的极值连线（虚线）
      const zMin = [z0[0] - r * Math.cos(phi0), z0[1] - r * Math.sin(phi0)];
      const zMax = [z0[0] + r * Math.cos(phi0), z0[1] + r * Math.sin(phi0)];
      const [mx1, my1] = Pl.P(...zMin), [mx2, my2] = Pl.P(...zMax);
      c.save();
      c.fillStyle = I.rgba('ice', 0.55); c.beginPath(); c.arc(cx, cy, Rpx, 0, 7); c.fill();
      c.strokeStyle = I.col('cobalt'); c.lineWidth = 3; c.stroke();
      c.strokeStyle = I.rgba('ink', 0.35); c.lineWidth = 2; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(Pl.cx, Pl.cy); c.lineTo(mx2, my2); c.stroke(); c.setLineDash([]);
      // 动点 z 沿圆周转
      const ang = phi0 + PI + T / 6.4 * 2 * PI;
      const zp = [z0[0] + r * Math.cos(ang), z0[1] + r * Math.sin(ang)];
      const [px, py] = Pl.P(...zp);
      c.strokeStyle = I.col('coral'); c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(Pl.cx, Pl.cy); c.lineTo(px, py); c.stroke();
      // 圆心、最值端点、动点
      c.fillStyle = I.col('green'); c.beginPath(); c.arc(mx1, my1, 5.5, 0, 7); c.fill();
      c.fillStyle = I.col('coral'); c.beginPath(); c.arc(mx2, my2, 5.5, 0, 7); c.fill();
      C.dotZ(c, Pl, z0, { color: 'paper', r: 5.5 });
      C.dotZ(c, Pl, zp, { color: 'yellow', r: 7.5 });
      c.restore();
      text(c, 'O', Pl.cx - 14, Pl.cy + 20, { size: 18, color: K.soft(0.35) });
      text(c, 'z₀', cx + 14, cy + 16, { size: 19, weight: 600, color: 'cobalt' });
      text(c, '最短', mx1 - 36, my1 - 16, { size: 17, weight: 600, color: I.mix('green', 'ink', 0.25) });
      text(c, '最长', mx2 + 28, my2 - 14, { size: 17, weight: 600, color: I.mix('coral', 'ink', 0.25) });
      text(c, '|z − z₀| = r（圆上找 |z| 最值）', x, y - 96, { size: 20, weight: 600, color: 'cobalt' });
    }
    // 数学精确图 2：复数乘法 = 角度相加 α + β，长度相乘 r₁·r₂
    function animTrig(c, x, y, t) {
      const T = loopT(t, 5.6);
      const u = ease((T - 0.5) / 1.3) * (1 - ease((T - 4.6) / 0.8));
      const ox = x - 125, oy = y + 66;
      I.arrow(c, [[ox - 45, oy], [ox + 285, oy]], 'ink', 2.4, 4325, 9);
      I.arrow(c, [[ox, oy + 28], [ox, oy - 130]], 'ink', 2.4, 4326, 9);
      const a1 = 22 * PI / 180, b1 = 44 * PI / 180;
      const r1 = 110, rNow = I.lerp(r1, 154, u), aNow = a1 + b1 * u;
      // 扇形角 α 和 β
      c.save();
      c.fillStyle = I.rgba('sky', 0.3); c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, 62, 0, -a1, true); c.closePath(); c.fill();
      if (u > 0.02) {
        c.fillStyle = I.rgba('lilac', 0.35); c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, 76, -a1, -aNow, true); c.closePath(); c.fill();
      }
      c.restore();
      const x1 = ox + r1 * Math.cos(a1), y1 = oy - r1 * Math.sin(a1);
      const x2 = ox + rNow * Math.cos(aNow), y2 = oy - rNow * Math.sin(aNow);
      I.arrow(c, [[ox, oy], [x1, y1]], 'sky', 4, 4327, 11);
      I.arrow(c, [[ox, oy], [x2, y2]], 'cobalt', 4.5, 4328, 12);
      text(c, 'α', ox + 76 * Math.cos(a1 / 2), oy - 76 * Math.sin(a1 / 2), { size: 19, weight: 600, color: I.mix('sky', 'ink', 0.35) });
      if (u > 0.4) text(c, 'β', ox + 92 * Math.cos(a1 + b1 * u / 2), oy - 92 * Math.sin(a1 + b1 * u / 2), { size: 19, weight: 600, color: I.mix('lilac', 'ink', 0.35) });
      text(c, 'z₁', x1 + 18, y1 + 4, { size: 20, weight: 600, color: I.mix('sky', 'ink', 0.35) });
      if (u > 0.5) text(c, 'z₁·z₂', x2 + 28, y2 - 4, { size: 20, weight: 600, color: 'cobalt' });
      text(c, u > 0.5 ? '角度相加 (α + β)，长度相乘' : '从向量 z₁ 出发旋转缩放', x, y - 96, { size: 20, weight: 600, color: 'cobalt' });
    }
    // 数学精确图 3：物理双旋转矢量（相位差 90°）同步投影成两列正弦波（交流电 / 简谐振动）
    function animPhasor(c, x, y, t) {
      const th = t * 1.5;
      const cx = x - 135, cy = y + 10, R = 60;
      const x0 = x - 40, len = 250, span = 2.2 * PI;
      c.save();
      // 参考圆与坐标轴
      c.lineWidth = 2; c.strokeStyle = I.rgba('ink', 0.22); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(cx - R - 14, cy); c.lineTo(cx + R + 14, cy); c.moveTo(cx, cy - R - 14); c.lineTo(cx, cy + R + 14); c.stroke();
      // 波形时间轴
      c.beginPath(); c.moveTo(x0, cy); c.lineTo(x0 + len, cy); c.stroke();
      // 两支相差 90° 的旋转矢量及对应正弦波（u: 钴蓝，i: 珊瑚红滞后 90°）
      const drawWave = (phOff, col, seed) => {
        const a0 = th - phOff;
        const px = cx + R * Math.cos(a0), py = cy - R * Math.sin(a0);
        I.arrow(c, [[cx, cy], [px, py]], col, 3.6, seed, 9);
        c.fillStyle = I.col(col); c.beginPath(); c.arc(px, py, 5, 0, 7); c.fill();
        // 水平虚线连到波起点
        c.strokeStyle = I.rgba(col, 0.45); c.lineWidth = 1.6; c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(px, py); c.lineTo(x0, py); c.stroke(); c.setLineDash([]);
        // 正弦曲线（精确 sin）
        c.strokeStyle = I.col(col); c.lineWidth = 3.2; c.beginPath();
        for (let i = 0; i <= 70; i++) {
          const ph = a0 - span * (i / 70);
          const wx = x0 + len * (i / 70), wy = cy - R * Math.sin(ph);
          i ? c.lineTo(wx, wy) : c.moveTo(wx, wy);
        }
        c.stroke();
      };
      drawWave(0, 'cobalt', 4330);
      drawWave(PI / 2, 'coral', 4331);
      c.restore();
      text(c, '两支相差 90° 的旋转矢量 → 两列错峰波', x, y - 92, { size: 19, weight: 600, color: K.soft(0.25) });
      text(c, '蓝：电压 u　红：电流 i（相位差 90°）', x, y + 96, { size: 18, color: K.soft(0.35) });
    }
    return pg;
  })();

  // ================================================================ H09-4 在数轴上：加是平移，乘是伸缩
  const p4 = (() => {
    const BASE = [-2, -1, 0, 1, 2], Y = 640, U = 100, X0 = 860;
    const st = { k: 1, mode: 'mul', t0: 0, touched: false, op: null };
    const pts = BASE.map(v => ({ v: new P.Tween(v), arc: new P.Tween(0) }));
    const hint = new Val(0, 6);
    const X = v => X0 + v * U;
    const pg = CP.page({
      sec: 1,
      title: '先看老数轴：加是平移，乘是伸缩',
      lead: '把加和乘想成【整排点一起做的动作】，一会儿再看复数就一顺百顺。',
      caps: [
        '数轴上先摆一排点：−2、−1、0、1、2。',
        '加 1：整排点齐刷刷往右挪 1 格。所以加法就是【整体平移】。',
        '乘 2：每个点离 0 的距离都翻倍，整排点拉开了。乘正数就是【拉伸或压缩】。',
        '乘 −1：整排点翻到 0 的另一边；换个角度看，就是每个点【绕着 0 转了半圈】。',
        '拖一拖底部滑杆，试试乘不同的数，看整排点怎么缩放、怎么翻转。',
      ],
      init() { st.k = 1; st.touched = false; },
      setStep(s, prev) {
        st.t0 = now(); st.s = s;
        const to = v => s === 1 ? v + 1 : s === 2 ? v * 2 : s === 3 ? -v : v * st.k;
        pts.forEach((p, i) => { p.v.snap(BASE[i]); p.arc.snap(0); });
        if (s === 3) pts.forEach(p => p.arc.to(1, 1.4, ease, 0.4));
        else pts.forEach((p, i) => p.v.to(to(BASE[i]), 1.0, ease, 0.4));
        if (s === 4) { st.k = 1; pts.forEach((p, i) => p.v.snap(BASE[i])); }
        hint.to(s === 4 && !st.touched ? 1 : 0, 0.5);
      },
      drag: {
        at: s => s === 4,
        hit: (x, y) => Math.abs(y - 900) < 34 && x > 560 && x < 1260,
        down() { st.touched = true; hint.to(0); },
        move(x) { st.k = clamp(Math.round(((x - 910) / 300) * 2 * 4) / 4, -2, 2); pts.forEach((p, i) => p.v.snap(BASE[i] * st.k)); },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => s === 4 && y > 820,
      draw(c, a, t, s) {
        c.save(); c.globalAlpha *= a;
        I.arrow(c, [[X(-6.5), Y], [X(6.5) + 30, Y]], 'ink', 3.4, 4400, 15);
        for (let i = -6; i <= 6; i++) { c.fillStyle = I.col('ink'); c.fillRect(X(i) - 1.5, Y - 8, 3, 16); text(c, i < 0 ? M + (-i) : String(i), X(i), Y + 32, { size: 24, color: K.soft(0.35) }); }
        // 原来的位置（淡）
        BASE.forEach(v => C.dotZ(c, { P: (x) => [X(x), Y] }, [v, 0], { color: 'paper', r: 10, k: 0.5 }));
        pts.forEach((p, i) => {
          let x, y;
          if (s === 3) { const th = PI * p.arc.value, r = BASE[i] * U; x = X0 + r * Math.cos(th); y = Y - Math.abs(r) * Math.sin(th) * Math.sign(r || 1); }
          else { x = X(p.v.value); y = Y; }
          const pp = new Path2D(); pp.arc(x, y - (s === 3 ? 0 : 0), 16, 0, 7); S.shadow(c, pp, 0.4); c.fillStyle = I.col(['coral', 'peach', 'yellow', 'mint', 'sky'][i]); c.fill(pp); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke(pp);
        });
        if (s === 3) { c.setLineDash([8, 6]); c.strokeStyle = I.rgba('ink', 0.3); c.lineWidth = 2; c.beginPath(); c.arc(X0, Y, 2 * U, PI, 2 * PI); c.stroke(); c.beginPath(); c.arc(X0, Y, U, PI, 2 * PI); c.stroke(); c.setLineDash([]); }   // 第 27 条：只画上半圈（点是从上面转过去的），不从轴下的刻度字上穿过
        const lab = s === 1 ? '+ 1' : s === 2 ? '× 2' : s === 3 ? '× (−1)' : s === 4 ? `× ${K.fmt(st.k)}` : '';
        if (lab) pill(c, lab, X0, 470, { size: 40, fill: 'cream', seed: 4401, weight: 600 });
        if (s === 4) {
          c.fillStyle = I.col(I.mix('ink', 'bg', 0.8)); c.fillRect(610, 897, 600, 6);
          [-2, -1, 0, 1, 2].forEach(k => text(c, k < 0 ? M + (-k) : String(k), 910 + k * 150, 940, { size: 22, color: K.soft(0.4) }));
          const hx = 910 + st.k * 150, hp = new Path2D(); hp.arc(hx, 900, 18, 0, 7); S.shadow(c, hp, 0.5); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(hp);
          text(c, '乘几', 560, 902, { size: 24, color: K.soft(0.35), align: 'right' });
          const kh = clamp(hint.x, 0, 1); if (kh > 0.01) P.ghostHand(c, hx + 16 + Math.sin(t * 2) * 30, 900, { alpha: 0.55 * kh, rot: -Math.PI / 2 });
        }
        c.restore();
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-5 找一个做两次正好等于乘 −1 的动作
  const p5 = (() => {
    const PL5 = C.Plane(720, 640, 120, 2.5, 2.2);
    const th = new P.Tween(0), vertV = new Val(0, 6), sqV = new Val(0, 6), btnV = new Val(0, 6);
    const st = { n: 0, t0: 0 };
    const again = new Btn({ x: 1500, y: 820, w: 260, h: 84, fill: 'yellow', label: '再乘一次 i', size: 36, seed: 4500, on: () => { st.n++; th.to(st.n * PI / 2, 0.9); } });
    const pg = CP.page({
      sec: 1,
      title: '什么动作做两次，刚好等于乘 −1？',
      lead: '乘 −1 是绕着 0 转半圈。把半圈拆成【两个四分之一圈】，i 就自然蹦出来了。',
      caps: [
        '刚才看到，乘 −1 是绕 0 转半圈（1 转到 −1）。那有没有一个动作，【连续做两次刚好等于转半圈】？',
        '在老数轴上【根本找不到】：乘 2 做两次是乘 4，乘 −2 做两次还是乘 4，实数自乘永远得不到负数。',
        '把转半圈拆成【两次转四分之一圈】：1 逆时针转 90°，跳出数轴落到 0 的正上方，这个点就是 i！',
        '再转一次四分之一圈，稳稳落到 −1。所以连乘两次 i 等于乘 −1，也就是 【i × i = −1】。这就是 i 站在正上方的原因。',
        '点「再乘一次 i」试试：每乘一次箭头就【转四分之一圈】，转满四次正好回家。',
      ],
      btns: [again],
      init() { st.n = 0; th.snap(0); },
      setStep(s, prev) {
        st.t0 = now(); again.show(s === 4, 0.3);
        sqV.to(s === 1 ? 1 : 0, 0.3); vertV.to(s >= 2 ? 1 : 0, s === 2 ? 0.2 : 0);
        if (s === 0) { th.snap(0); th.to(PI, 1.4, ease, 0.6); }
        if (s === 1) th.to(0, 0.6);
        if (s === 2) { th.snap(0); th.to(PI / 2, 1.0, ease, 0.6); }
        if (s === 3) { th.snap(PI / 2); th.to(PI, 1.0, ease, 0.4); }
        if (s === 4) { st.n = 2; th.snap(PI); }
      },
      draw(c, a, t, s) {
        const kv = clamp(vertV.x, 0, 1) * a;
        c.save(); c.globalAlpha *= a;
        I.arrow(c, [[PL5.cx - 2.5 * PL5.u - 20, PL5.cy], [PL5.cx + 2.5 * PL5.u + 34, PL5.cy]], 'ink', 3.4, 4501, 15);
        // 第 27 条：±1 的字挪到虚线圆外侧，不让圆从字上穿过
        [-2, -1, 1, 2].forEach(i => text(c, i < 0 ? M + (-i) : String(i), PL5.cx + i * PL5.u + (Math.abs(i) === 1 ? i * 10 : 0), PL5.cy + 32, { size: 26, color: K.soft(0.35), align: Math.abs(i) === 1 ? (i > 0 ? 'left' : 'right') : 'center' }));
        c.restore();
        if (kv > 0.01) { c.save(); c.globalAlpha *= kv; I.arrow(c, [[PL5.cx, PL5.cy + 1.85 * PL5.u * kv], [PL5.cx, PL5.cy - 1.85 * PL5.u * kv - 24]], 'ink', 3.4, 4502, 15); text(c, 'i', PL5.cx - 14, PL5.cy - PL5.u - 24, { size: 30, weight: 600, align: 'right' }); text(c, M + 'i', PL5.cx - 14, PL5.cy + PL5.u + 26, { size: 30, weight: 600, align: 'right' }); c.restore(); }
        c.save(); c.globalAlpha *= a * 0.5; c.setLineDash([8, 6]); c.strokeStyle = I.col('ink'); c.lineWidth = 2; c.beginPath(); c.arc(PL5.cx, PL5.cy, PL5.u, 0, 7); c.stroke(); c.restore();
        const z = polar(1, th.value);
        if (s !== 1) { C.arrowZ(c, PL5, z, { k: a, w: 6 }); C.dotZ(c, PL5, z, { k: a, color: 'yellow' }); }
        const ks = clamp(sqV.x, 0, 1) * a;
        if (ks > 0.01) ['2 × 2 = 4', '(−2) × (−2) = 4', '0.5 × 0.5 = 0.25', '谁 × 谁 = −1 ？'].forEach((s0, i) => pill(c, s0, 1480, 440 + i * 85, { size: 34, fill: i === 3 ? 'blush' : 'paper', alpha: ks, seed: 4503 + i }));
        if (s >= 2 && s <= 3) pill(c, s === 2 ? '1 × i = i' : 'i × i = −1', 1480, 520, { size: 40, fill: 'cream', alpha: a * seg(now() - st.t0, 1.4, 1.8), seed: 4510, weight: 600 });
        if (s === 4) { const names = ['1', 'i', '−1', '−i']; text(c, `连乘了 ${st.n} 次 i：现在落在 ${names[st.n % 4]}`, 1500, 700, { size: 34, weight: 600, alpha: a }); }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-6 复平面：a + bi 是一个点，也是一支箭头
  const p6 = (() => {
    const st = { z: [3, 2], touched: false, t0: 0 };
    const legV = new Val(0, 6), namV = new Val(0, 6), absV = new Val(0, 6), qV = new Val(0, 6), hint = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '复平面：a + bi 是个点，也是一支箭头',
      lead: '横轴叫【实轴】，竖轴叫【虚轴】。报出一个复数，就是在平面上定好一个坐标。',
      caps: [
        '比如 3 + 2i：从原点 0 出发，【往右走 3，再往上走 2】，就落到了这个点。',
        '横着走的距离 3 叫【实部】，竖着走的距离 2 叫【虚部】（注意：虚部只看 i 前面的数，不带 i）。',
        '从原点 0 指向这个点的箭头，长度叫做【模】，记作 |z|：用勾股定理算，√(3² + 2²) = √13 ≈ 3.61。',
        '点落在平面哪一格，叫【第几象限】：右上第一，左上第二，左下第三，右下第四。',
        '动手拖一拖这个黄点：实部、虚部、模和象限都会跟着实时变。',
      ],
      init() { st.z = [3, 2]; st.touched = false; },
      setStep(s) { st.t0 = now(); if (s < 4) st.z = [3, 2]; legV.to(1); namV.to(s >= 1 ? 1 : 0); absV.to(s >= 2 ? 1 : 0); qV.to(s >= 3 ? 1 : 0); hint.to(s === 4 && !st.touched ? 1 : 0, 0.5); },
      drag: { at: s => s === 4, hit: (x, y) => { const [px, py] = PL.P(...st.z); return Math.hypot(x - px, y - py) < 40; }, down() { st.touched = true; hint.to(0); }, move(x, y) { const [a, b] = PL.inv(x, y); st.z = [clamp(Math.round(a), -6, 6), clamp(Math.round(b), -4, 4)]; } },
      zone: (x, y, s) => s === 4 && x < 1200,
      draw(c, a, t, s) {
        C.drawPlane(c, PL, { alpha: a, near: [[0, 0, st.z[0], st.z[1]], st.z] });   // 第 27 条：点和箭头压着的刻度字让出来
        const z = st.z, kq = clamp(qV.x, 0, 1) * a;
        if (kq > 0.01) [[1, 1, '第一象限'], [-1, 1, '第二象限'], [-1, -1, '第三象限'], [1, -1, '第四象限']].forEach(([sx, sy, nm]) => { const on = C.quad(z) === (sx > 0 ? (sy > 0 ? 1 : 4) : (sy > 0 ? 2 : 3)); text(c, nm, PL.cx + sx * 4.6 * PL.u, PL.cy - sy * 3.3 * PL.u, { size: 28, weight: on ? 600 : 400, alpha: kq * (on ? 1 : 0.45), color: on ? 'cobalt' : 'ink' }); });
        const [px, py] = PL.P(...z), [ox, oy] = PL.P(0, 0), kl = clamp(legV.x, 0, 1) * a;
        c.save(); c.globalAlpha *= kl; c.lineWidth = 6; c.strokeStyle = I.col('sky'); c.beginPath(); c.moveTo(ox, oy); c.lineTo(px, oy); c.stroke(); c.strokeStyle = I.col('pink'); c.beginPath(); c.moveTo(px, oy); c.lineTo(px, py); c.stroke(); c.restore();
        const ka = clamp(absV.x, 0, 1) * a;
        C.arrowZ(c, PL, z, { k: ka }); C.dotZ(c, PL, z, { k: a });
        rich(c, 1260, 470, [['z = '], [fz(z), 'cobalt', 600]], 44, a);
        const kn = clamp(namV.x, 0, 1) * a;
        rich(c, 1260, 550, [['实部 '], [K.fmt(z[0]).replace('-', M), I.mix('sky', 'ink', 0.3), 600], ['　虚部 '], [K.fmt(z[1]).replace('-', M), I.mix('pink', 'ink', 0.3), 600]], 36, kn);
        const r2 = z[0] * z[0] + z[1] * z[1], r = Math.sqrt(r2), exact = Number.isInteger(r);
        rich(c, 1260, 630, [['模 |z| = √' + r2 + ' ' + (exact ? '= ' + r : '≈ ' + K.fmt(r, 2)), 'ink', 600]], 34, ka);
        rich(c, 1260, 710, [['在 '], [C.QN[C.quad(z)], 'cobalt', 600]], 34, kq);
        const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, px + Math.sin(t * 2) * 20, py + 10, { alpha: 0.55 * kh });
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-7 加一个复数：整个平移
  const p7 = (() => {
    const z = [2, 1];
    const st = { w: [1, 2], touched: false, t0: 0 };
    const moveW = new P.Tween(0), sumV = new Val(0, 6), shapeV = new Val(0, 6), hint = new Val(0, 6);
    const TRI = [[-4, -1], [-3, -1], [-4, 1]];
    const pg = CP.page({
      sec: 1,
      title: '复数相加：箭头首尾相连，整体平移',
      lead: '加上 w，就是让每个点顺着【w 这支箭头】的方向和长度一起搬家。',
      caps: [
        '先画两支从原点出发的箭头：z = 2 + i，w = 1 + 2i。',
        '算 z + w：把绿箭头 w 原样搬到蓝箭头 z 的尖端，【首尾相接】。',
        '接完后箭头指在 3 + 3i：正好是【实部加实部】（2 + 1）、【虚部加虚部】（1 + 2）。',
        '放到整张图形上看也一样：加 w，就是让图形每个点都【按 w 平移】。',
        '拖一拖终点看看：w 怎么变，相加的结果就跟着怎么挪。',
      ],
      init() { st.w = [1, 2]; st.touched = false; moveW.snap(0); },
      setStep(s, prev) { st.t0 = now(); if (s < 4) st.w = [1, 2]; moveW.to(s >= 1 ? 1 : 0, 1.0, ease, s === 1 ? 0.4 : 0); sumV.to(s >= 2 ? 1 : 0, s === 2 ? 0.3 : 0); shapeV.to(s === 3 ? 1 : 0); hint.to(s === 4 && !st.touched ? 1 : 0, 0.5); },
      drag: { at: s => s === 4, hit: (x, y) => { const [px, py] = PL.P(...C.add(z, st.w)); return Math.hypot(x - px, y - py) < 40; }, down() { st.touched = true; hint.to(0); }, move(x, y) { const [a, b] = PL.inv(x, y); st.w = [clamp(Math.round(a) - z[0], -6 - z[0], 6 - z[0]), clamp(Math.round(b) - z[1], -4 - z[1], 4 - z[1])]; } },
      zone: (x, y, s) => s === 4 && x < 1200,
      draw(c, a, t, s) {
        { const w0 = st.w, m0 = moveW.value, f0 = [z[0] * m0, z[1] * m0]; C.drawPlane(c, PL, { alpha: a, near: [[0, 0, z[0], z[1]], [0, 0, w0[0], w0[1]], [f0[0], f0[1], f0[0] + w0[0], f0[1] + w0[1]], z, w0, C.add(z, w0)] }); }   // 第 27 条：点和箭头压着的刻度字让出来
        const w = st.w, m = moveW.value, from = [z[0] * m, z[1] * m];
        C.arrowZ(c, PL, z, { k: a, color: 'cobalt' });
        C.arrowZ(c, PL, w, { k: a * 0.35, color: 'green', seed: 4600 });
        C.arrowZ(c, PL, w, { from, k: a, color: 'green', seed: 4601 });
        const ks = clamp(sumV.x, 0, 1) * a, sm = C.add(z, w);
        if (ks > 0.01) { C.arrowZ(c, PL, sm, { k: ks, color: 'coral', w: 4, seed: 4602 }); C.dotZ(c, PL, sm, { k: ks, label: 'z + w = ' + fz(sm) }); }
        C.dotZ(c, PL, z, { k: a, color: 'sky', label: 'z = ' + fz(z), ly: 28 });
        const kt = clamp(shapeV.x, 0, 1) * a;
        if (kt > 0.01) {
          const T = now() - st.t0, mm = ease((T - 0.3) / 1.2);
          [0, 1].forEach(j => { const pts = TRI.map(q => PL.P(q[0] + w[0] * mm * j, q[1] + w[1] * mm * j)); c.save(); C.clipOutNums(c, PL); c.globalAlpha *= kt * (j ? 1 : 0.4); I.poly(c, pts, { fill: j ? 'yellow' : 'paper', lw: 2.6, seed: 4603 + j }); c.restore(); });   // 第 27 条：三角形的边在刻度字处让开
          text(c, '三角形每个角都平移了 1 + 2i', 1260, 760, { size: 30, alpha: kt });
        }
        rich(c, 1260, 520, [['z + w = (2 + 1) + (1 + 2)i'.replace('(2 + 1) + (1 + 2)i', `(${K.fmt(z[0])} + ${K.fmt(w[0]).replace('-', M)}) + (${K.fmt(z[1])} + ${K.fmt(w[1]).replace('-', M)})i`)]], 34, ks);
        rich(c, 1260, 590, [['　　　= '], [fz(sm), 'coral', 600]], 34, ks);
        if (s === 4) { const [px, py] = PL.P(...sm), kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, px + Math.sin(t * 2) * 20, py + 10, { alpha: 0.55 * kh }); }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-8 乘 i：绕原点逆时针转 90°，长度不变
  const p8 = (() => {
    const z0 = [3, 1];
    const st = { guess: null, t0: 0 };
    const th = new P.Tween(0), lineV = [0, 1, 2, 3].map(() => new Val(0, 6)), swapV = new Val(0, 6), gV = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '乘 i：绕原点逆时针转 90°，长短不变',
      lead: '千万别记混：乘 i 【不是把横纵坐标直接对调】。先猜位置，再看图，最后算。',
      caps: [
        '先凭直觉猜一下：(3 + i) × i 会落到哪？在左边格子上点出你猜的点。',
        '看箭头怎么动：3 + i 绕原点【逆时针转 90°】，长度不变，正好落到 −1 + 3i。',
        '动笔验证：(3 + i) × i = 3i + i² = 3i − 1 = −1 + 3i。算出来和转过去【严丝合缝】。',
        '总结规律：(a + bi) × i = ai + bi² = −b + ai。【实部虚部互换】，原来的虚部还要【变正负号】。',
        '要是直接把两个数对调得到 1 + 3i，它会【跑偏到别处】，根本不是转出来的点。',
        '再乘一次 i，继续逆时针转 90°，这才转到 −3 − i。',
      ],
      init() { st.guess = null; th.snap(0); },
      setStep(s, prev) {
        st.t0 = now();
        if (s === 0) th.to(0, 0.5);
        if (s >= 1 && s <= 4) th.to(PI / 2, 1.2, ease, s === 1 ? 0.3 : 0);
        if (s === 5) th.to(PI, 1.2, ease, 0.3);
        lineV.forEach((v, i) => v.to(s >= 2 && i <= (s >= 3 ? 3 : 1) ? 1 : 0, 0.2 + i * 0.3));
        swapV.to(s === 4 ? 1 : 0, 0.3); gV.to(st.guess ? 1 : 0);
      },
      click(x, y, s) { if (s !== 0) return false; const [a, b] = PL.inv(x, y), ra = Math.round(a), rb = Math.round(b); if (Math.abs(a - ra) < 0.4 && Math.abs(b - rb) < 0.4 && Math.abs(ra) <= 6 && Math.abs(rb) <= 4) { st.guess = [ra, rb]; gV.to(1); pg.goStep(1); return true; } return false; },
      zone: (x, y, s) => s === 0 && x < 1200 && y > 350,
      cursor: (x, y, s) => s === 0 && x < 1200 && y > 350 ? 'crosshair' : null,
      draw(c, a, t, s) {
        const r = C.abs(z0), a0 = Math.atan2(z0[1], z0[0]), z = polar(r, a0 + th.value);
        C.drawPlane(c, PL, { alpha: a, near: [[0, 0, z0[0], z0[1]], z0, th.value > 0.01 ? [0, 0, z[0], z[1]] : null, th.value > 0.01 ? z : null] });   // 第 27 条：点和箭头压着的刻度字让出来
        c.save(); C.clipOutNums(c, PL); c.globalAlpha *= a * 0.5; c.setLineDash([7, 6]); c.strokeStyle = I.col('ink'); c.lineWidth = 2; c.beginPath(); if (th.value > 0.01) c.arc(PL.cx, PL.cy, r * PL.u, -a0, -a0 - th.value, true); c.stroke(); c.restore();   // 第 27 条：只画转过的那段圆弧，少从刻度字上穿过
        C.arrowZ(c, PL, z0, { k: a * (th.value > 0.01 ? 0.35 : 1), color: 'sky', seed: 4700 });
        C.dotZ(c, PL, z0, { k: a, color: 'sky', label: '3 + i', ly: 26 });
        if (st.guess) { const [gx, gy] = PL.P(...st.guess); c.save(); c.globalAlpha *= a * clamp(gV.x, 0, 1); I.dashed(c, I.ellPts(gx, gy, 22, 22), 'coral', 3, 8, 6, 4701); text(c, '你猜的', gx, gy + 40, { size: 22, color: I.mix('coral', 'ink', 0.3) }); c.restore(); }
        if (th.value > 0.01) { C.arrowZ(c, PL, z, { k: a, color: 'cobalt', seed: 4702 }); C.dotZ(c, PL, z, { k: a, label: th.value > 1.5 && th.value < 1.7 ? '−1 + 3i' : th.value > 3.1 ? '−3 − i' : null }); }
        // 转过的角
        if (th.value > 0.05) { c.save(); c.globalAlpha *= a; c.strokeStyle = I.col('coral'); c.lineWidth = 3; c.beginPath(); c.arc(PL.cx, PL.cy, 60, -a0, -a0 - th.value, true); c.stroke(); const lb = th.value > 3 ? '再转 90°' : '90°', lw = S.measure(lb, 24), am = a0 + Math.min(th.value, PI / 2) / 2; let lx2 = 104 * Math.cos(am), ly2 = -104 * Math.sin(am); if (Math.abs(lx2) < lw / 2 + 16) lx2 = lw / 2 + 16; /* 只往虚轴右边让（左边是 i、2i 这些字） */ text(c, lb, PL.cx + lx2, PL.cy + ly2, { size: 24, color: I.mix('coral', 'ink', 0.3) }); c.restore(); }   // 第 27 条：角的字放在弧外面、躲开虚轴，不压弧和轴
        const L = [
          [['(3 + i) × i'], [' = 3i + i²']],
          [['　　　　　 = 3i − 1 = '], ['−1 + 3i', 'cobalt', 600]],
          [['(a + bi) × i = ai + bi²']],
          [['　　　　　 = '], ['−b + ai', 'cobalt', 600]],
        ];
        L.forEach((ln, i) => rich(c, 1230, 480 + i * 64 + (i >= 2 ? 30 : 0), ln, 36, clamp(lineV[i].x, 0, 1) * a));
        const kw = clamp(swapV.x, 0, 1) * a;
        if (kw > 0.01) { const [x, y] = PL.P(1, 3); c.save(); c.globalAlpha *= kw; I.dashed(c, I.ellPts(x, y, 20, 20), 'coral', 3.4, 8, 6, 4703); c.restore(); pill(c, '直接对调得 1 + 3i，错啦', x + 150, y - 36, { size: 26, fill: 'blush', alpha: kw, seed: 4704 }); }
        if (s === 0 && !st.guess) text(c, '点一个格点', PL.cx + 5.2 * PL.u, PL.cy - 3.5 * PL.u, { size: 24, color: K.soft(0.4), alpha: a });
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-9 取共轭是沿实轴翻；乘 −1 是转半圈
  const p9 = (() => {
    const st = { z: [3, 2], touched: false, t0: 0 };
    const flip = new P.Tween(0), turn = new P.Tween(0), prodV = new Val(0, 6), hint = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '取共轭是上下翻折，乘 −1 是转半圈',
      lead: '共轭只让【虚部变号】，像沿实轴照镜子；−z 让【两个都变号】，绕原点转半圈。',
      caps: [
        '看 z = 3 + 2i。取共轭就是【沿横轴上下翻折】，变成 3 − 2i，写成 z̄。',
        '乘 −1 则是【绕原点转 180° 半圈】，变成 −3 − 2i。',
        '妙的地方来了：z 乘它的共轭 (3 + 2i)(3 − 2i) = 9 − 4i² = 13，稳稳落回正实轴，正好等于【模的平方】。',
        '拖一拖黄点 z，看共轭 z̄ 和 −z 怎么同步跟着动。',
      ],
      init() { st.z = [3, 2]; st.touched = false; flip.snap(0); turn.snap(0); },
      setStep(s) { st.t0 = now(); if (s < 3) st.z = [3, 2]; flip.to(s >= 0 ? 1 : 0, 1.0, ease, s === 0 ? 0.6 : 0); turn.to(s >= 1 ? 1 : 0, 1.2, ease, s === 1 ? 0.3 : 0); prodV.to(s >= 2 ? 1 : 0, 0.3); hint.to(s === 3 && !st.touched ? 1 : 0, 0.5); },
      drag: { at: s => s === 3, hit: (x, y) => { const [px, py] = PL.P(...st.z); return Math.hypot(x - px, y - py) < 40; }, down() { st.touched = true; hint.to(0); }, move(x, y) { const [a, b] = PL.inv(x, y); st.z = [clamp(Math.round(a), -6, 6), clamp(Math.round(b), -4, 4)]; } },
      zone: (x, y, s) => s === 3 && x < 1200,
      draw(c, a, t, s) {
        const z = st.z, f = flip.value, tn = turn.value;
        const zc = [z[0], z[1] * (1 - 2 * f)];                    // 翻的过程：虚部从 b 到 −b
        const r = C.abs(z), a0 = Math.atan2(z[1], z[0]), zn = polar(r, a0 + PI * tn);
        C.drawPlane(c, PL, { alpha: a, near: [[0, 0, z[0], z[1]], z, f > 0.01 ? [0, 0, zc[0], zc[1]] : null, f > 0.01 ? zc : null, tn > 0.01 ? [0, 0, zn[0], zn[1]] : null, tn > 0.01 ? zn : null] });   // 第 27 条：点和箭头压着的刻度字让出来
        C.arrowZ(c, PL, z, { k: a }); C.dotZ(c, PL, z, { k: a, label: 'z = ' + fz(z) });
        if (f > 0.01) { C.arrowZ(c, PL, zc, { k: a, color: 'green', seed: 4800 }); C.dotZ(c, PL, zc, { k: a, color: 'mint', label: f > 0.95 ? 'z̄ = ' + fz(C.conj(z)) : null, ly: 30 }); c.save(); C.clipOutNums(c, PL); c.globalAlpha *= a * 0.5; c.setLineDash([6, 6]); c.strokeStyle = I.col('green'); c.lineWidth = 2; const [x1, y1] = PL.P(...z), [x2, y2] = PL.P(...C.conj(z)); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore(); }
        if (tn > 0.01) { C.arrowZ(c, PL, zn, { k: a, color: 'coral', seed: 4801 }); C.dotZ(c, PL, zn, { k: a, color: 'peach', label: tn > 0.95 ? '−z = ' + fz(C.neg(z)) : null, ly: 30 }); c.save(); c.globalAlpha *= a * 0.5; c.strokeStyle = I.col('coral'); c.lineWidth = 2.6; c.beginPath(); c.rect(PL.cx - 400, PL.cy - 400, 800, 396); c.clip(); C.clipOutNums(c, PL); c.beginPath(); c.arc(PL.cx, PL.cy, 50, -a0, -a0 - PI * tn, true); c.stroke(); c.restore(); }   // 第 27 条：半圈的弧只画在实轴上面，不压 0、−1 这些字
        const kp = clamp(prodV.x, 0, 1) * a;
        if (kp > 0.01) {
          const [p, q] = z, nn = p * p + q * q;
          rich(c, 1230, 500, [[`z × z̄ = (${fz(z)})(${fz(C.conj(z))})`]], 32, kp);
          rich(c, 1230, 560, [[`　　　= ${K.fmt(p * p)} + ${K.fmt(q * q)} = `], [String(nn), 'coral', 600]], 32, kp);
          // 第 27 条：13 画不下、点停在 6 时，签写到右边一栏（「实轴」右边），不压在箭头、虚线上
          C.dotZ(c, PL, [Math.min(nn, 6), 0], { k: kp, color: 'coral', r: 10, label: nn > 6 ? null : String(nn), ly: 30 });
          if (nn > 6) { const lb = `${nn}（在更右边）`; pill(c, lb, 1236 + (S.measure(lb, 26) + 44) / 2, PL.cy + 30, { size: 26, fill: 'paper', seed: 4011, sh: 0.3, lw: 2, alpha: kp }); }
          text(c, '正好等于模的平方：|z|² = ' + nn, 1230, 630, { size: 28, alpha: kp, align: 'left', color: K.soft(0.3) });
        }
        if (s === 3) { const [px, py] = PL.P(...z), kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, px + Math.sin(t * 2) * 20, py + 10, { alpha: 0.55 * kh }); }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-10 拓展：乘一个一般的数 w
  const p10 = (() => {
    const PW = C.Plane(700, 675, 62, 6, 4);
    const st = { w: [1, 1], touched: false, t0: 0 };
    const k = new P.Tween(0), flagV = new Val(0, 6), lawV = new Val(0, 6), hint = new Val(0, 6);
    const Z = [2, 1];
    const lerpC = (u, w) => [1 + (w[0] - 1) * u, (w[1]) * u];   // 从 1 走到 w（直线走，纸跟着它）
    const pg = CP.page({
      sec: 1,
      title: '拓展：乘任意复数 w，整张纸边转边缩放',
      lead: '乘 i 只是转 90°；乘上任意复数 w，整张平面都会【先转个角度，再缩放倍数】。',
      caps: [
        '乘 i 是原地转 90°。那乘上任意复数（比如 w = 1 + i）会怎样？先盯住纸上的 1 和小旗 2 + i。',
        '把 1 拖到 w = 1 + i，整张格子纸跟着动：1 + i 长 √2、偏转 45°，整张纸就【转了 45°、放大 √2 倍】。',
        '贴在纸上的小旗 2 + i 被顺手带到了 (2 + i)(1 + i) = 1 + 3i。',
        '记住八字口诀：【长度相乘，角度相加】，|2 + i| × |1 + i| = √5 × √2 = √10。除以 w 就是反着转、反着缩。',
        '动手拖一拖红点，把它拉到任意复数 w，看整张格子纸怎么变形。',
      ],
      init() { st.w = [1, 1]; st.touched = false; k.snap(0); },
      setStep(s, prev) { st.t0 = now(); if (s < 4) st.w = [1, 1]; k.to(s >= 1 ? 1 : 0, 1.6, ease, s === 1 ? 0.4 : 0); flagV.to(s >= 2 ? 1 : 0, 0.3); lawV.to(s === 3 ? 1 : 0, 0.3); hint.to(s === 4 && !st.touched ? 1 : 0, 0.5); },
      drag: { at: s => s === 4, hit: (x, y) => { const [px, py] = PW.P(...st.w); return Math.hypot(x - px, y - py) < 40; }, down() { st.touched = true; hint.to(0); }, move(x, y) { const [a, b] = PW.inv(x, y); st.w = [clamp(Math.round(a * 2) / 2, -3, 3), clamp(Math.round(b * 2) / 2, -3, 3)]; if (st.w[0] === 0 && st.w[1] === 0) st.w = [0.5, 0]; } },
      zone: (x, y, s) => s === 4 && x < 1200,
      draw(c, a, t, s) {
        C.drawPlane(c, PW, { alpha: a * 0.6, grid: false });
        const wc = lerpC(k.value, st.w);                          // 现在 1 被带到的地方
        // 格子纸：原来纸上每一点 p 被带到 p × wc
        c.save(); c.globalAlpha *= a; c.beginPath(); c.rect(PW.cx - 6 * PW.u, PW.cy - 4.5 * PW.u, 12 * PW.u, 9 * PW.u); c.clip(); C.clipOutNums(c, PW);
        c.lineWidth = 1.6; c.strokeStyle = I.rgba('cobalt', 0.35);
        for (let i = -6; i <= 6; i++) { const A0 = PW.P(...C.mul([i, -6], wc)), B0 = PW.P(...C.mul([i, 6], wc)); c.beginPath(); c.moveTo(...A0); c.lineTo(...B0); c.stroke(); const A1 = PW.P(...C.mul([-6, i], wc)), B1 = PW.P(...C.mul([6, i], wc)); c.beginPath(); c.moveTo(...A1); c.lineTo(...B1); c.stroke(); }
        c.restore();
        C.arrowZ(c, PW, wc, { k: a, color: 'coral', seed: 4900 }); C.dotZ(c, PW, wc, { k: a, color: 'coral', label: k.value > 0.95 ? '1 被拖到 w = ' + fz(st.w) : k.value < 0.05 ? '1' : null });
        const kf = clamp(flagV.x, 0, 1) * a, pz = C.mul(Z, wc);
        C.flag(c, PW, k.value > 0.01 ? pz : Z, { k: a });
        if (kf > 0.01 || k.value < 0.05) text(c, k.value < 0.05 ? '2 + i' : fz(C.mul(Z, st.w)), PW.P(...(k.value > 0.01 ? pz : Z))[0] + 44, PW.P(...(k.value > 0.01 ? pz : Z))[1] - 40, { size: 28, weight: 600, alpha: a, align: 'left' });
        if (kf > 0.01) rich(c, 1230, 480, [[`(2 + i)(${fz(st.w)}) = `], [fz(C.mul(Z, st.w)), 'cobalt', 600]], 34, kf);
        const kl = clamp(lawV.x, 0, 1) * a;
        if (kl > 0.01) { pill(c, '长度相乘', 1420, 600, { size: 34, fill: 'cream', alpha: kl, seed: 4901 }); pill(c, '角度相加', 1420, 680, { size: 34, fill: 'ice', alpha: kl, seed: 4902 }); text(c, '√5 × √2 = √10', 1420, 760, { size: 32, alpha: kl }); }
        if (s === 4) { const [px, py] = PW.P(...st.w), kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, px + Math.sin(t * 2) * 20, py + 10, { alpha: 0.55 * kh }); text(c, `|w| ≈ ${K.fmt(C.abs(st.w), 2)}，转了 ${K.fmt(Math.atan2(st.w[1], st.w[0]) * 180 / PI, 1)}°`, 1230, 560, { size: 30, align: 'left', alpha: a }); }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ H09-11 （可选）回头看：转圈的点和它的影子
  const p11 = (() => {
    const st = { th: 0.6, t0: 0, touched: false, auto: true };
    const hint = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '（选看）回头看：转圈的点如何画出波',
      lead: '用刚学的直觉回看开头的波形：每次乘一个长度为 1 的复数，点就会绕原点转一点。',
      caps: [
        '只要不断给 z 乘上长度为 1、角度很小的复数，箭头长短不变，【每次只转一小格】，连起来就绕原点一圈圈转。',
        '它的虚部就是【点在竖轴上的影子】，跟着上下来回晃；把影子按时间拉长，就画出了【一条波】。',
        '拖着圆上的点转一转，看看右边的波怎么实时画出来。',
      ],
      init() { st.th = 0.6; st.touched = false; },
      setStep(s) { st.t0 = now(); st.auto = s < 2; hint.to(s === 2 && !st.touched ? 1 : 0, 0.5); },
      update(dt) { if (st.auto) st.th += dt * 1.2; },
      drag: { at: s => s === 2, hit: (x, y) => { const px = 520 + 190 * Math.cos(st.th), py = 640 - 190 * Math.sin(st.th); return Math.hypot(x - px, y - py) < 44; }, down() { st.touched = true; hint.to(0); }, move(x, y) { let a0 = Math.atan2(-(y - 640), x - 520); while (a0 < st.th - PI) a0 += 2 * PI; while (a0 > st.th + PI) a0 -= 2 * PI; st.th = Math.max(st.th, a0); } },
      zone: (x, y, s) => s === 2 && x < 800,
      draw(c, a, t, s) {
        wave(c, 0, a, 520, 640, 190, st.th);
        text(c, '虚部 = 影子高度', 540, 404, { size: 26, color: K.soft(0.3), alpha: a, align: 'left' });   // 第 27 条：写在竖轴箭头右边，不让箭头穿过字
        if (s === 2) { const px = 520 + 190 * Math.cos(st.th), py = 640 - 190 * Math.sin(st.th), kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, px, py + 10, { alpha: 0.55 * kh }); }
      },
    });
    return pg;
  })();

  // ================================================================ H09-17 回家：先点落点，再动笔算
  const p17 = (() => {
    const PS = C.Plane(0, 0, 34, 2.5, 2.5);
    const CARDS = [
      { src: '2025 年全国一卷 第 1 题（单选，5 分）', q: '(1 + 5i) × i 的虚部是多少？选项：−1、0、1、6。', pts: [[1, 5], [-5, 1]], look: '先看图：乘 i 就是逆时针转 90°，1 + 5i 转到左上方，高度正好是 1。', calc: '再动笔：(1 + 5i) × i = i + 5i² = −5 + i，虚部为 1，选 C。', sc: 0.5 },
      { src: '2024 年新课标Ⅱ卷 第 1 题（单选，5 分）', q: '已知 z = −1 − i，求 |z|。', pts: [[-1, -1]], look: '先看图：点在第三象限 (−1, −1)，离原点是边长 1 的小正方形对角线。', calc: '再动笔：|z| = √((−1)² + (−1)²) = √2。', sc: 1 },
      { src: '2025 年全国二卷 第 2 题（单选，5 分）', q: '已知 z = 1 + i，求 1 ÷ (z − 1)。', pts: [[0, 1], [0, -1]], look: '先看图：z − 1 = i，1 除以 i 就是顺时针转回 90°，从 1 转到 −i。', calc: '再动笔：1 ÷ i = i ÷ i² = i ÷ (−1) = −i。', sc: 1 },
      { src: '2024 年新课标Ⅰ卷 第 2 题（单选，5 分）', q: '若 z ÷ (z − 1) = 1 + i，则 z = ？选项：−1 − i、−1 + i、1 − i、1 + i。', pts: [[1, -1], [0, -1]], look: '先看图：z 和 z − 1 横着只差 1；商是 1 + i，说明长 √2、偏转 45°。', calc: '再动笔：z = (1 + i)(z − 1)，解得 z = 1 − i；代回 (1 − i) ÷ (−i) = 1 + i，选 C。', sc: 1 },
    ];
    const st = { st: [0, 0, 0, 0] };
    const POS = [[540, 470], [1380, 470], [540, 790], [1380, 790]], CW = 800, CH = 300;
    const pg = CP.page({
      sec: 3,
      title: '带回去用：高考复数题，先想图再动笔',
      lead: '遇到小题先在脑子里【画点和箭头】猜落点，再动笔验算。点题卡切换「先看」和「再算」。',
      caps: [''], capY: 9999,
      init() { st.st = [0, 0, 0, 0]; },
      click(x, y) { for (let i = 0; i < 4; i++) if (Math.abs(x - POS[i][0]) < CW / 2 && Math.abs(y - POS[i][1]) < CH / 2) { st.st[i] = (st.st[i] + 1) % 3; return true; } return false; },
      cursor(x, y) { for (let i = 0; i < 4; i++) if (Math.abs(x - POS[i][0]) < CW / 2 && Math.abs(y - POS[i][1]) < CH / 2) return 'pointer'; return null; },
      zone: () => true,
      draw(c, a) {
        CARDS.forEach((Cd, i) => {
          const [x, y] = POS[i], s = st.st[i];
          c.save(); c.globalAlpha *= a;
          card(c, x, y, CW, CH, { fill: s ? 'paper' : 'cream', r: 26, sh: 0.9, seed: 4950 + i });
          text(c, Cd.src, x - CW / 2 + 26, y - CH / 2 + 30, { size: 22, align: 'left', color: K.soft(0.4) });
          K.para(c, Cd.q, x - CW / 2 + 26, y - CH / 2 + 52, s ? 480 : CW - 52, { size: 26, weight: 600, lh: 1.35 });
          if (s >= 1) {
            const Pl = C.Plane(x + 250, y + 10, 34 * Cd.sc, 2.5 / Cd.sc, 2.5 / Cd.sc);
            C.drawPlane(c, Pl, { nums: false, labels: false });
            Cd.pts.forEach((p, j) => { C.arrowZ(c, Pl, p, { color: j ? 'coral' : 'cobalt', w: 3.4, seed: 4960 + j }); C.dotZ(c, Pl, p, { r: 7, color: j ? 'peach' : 'yellow' }); });
            K.para(c, s === 1 ? Cd.look : Cd.calc, x - CW / 2 + 26, y + 30, 470, { size: 22, color: s === 1 ? I.mix('cobalt', 'ink', 0.3) : I.mix('green', 'ink', 0.35), weight: 600, lh: 1.35 });
          } else text(c, '点一下：先看图', x + CW / 2 - 26, y + CH / 2 - 28, { size: 22, align: 'right', color: K.soft(0.45) });
          c.restore();
        });
        void PS;
      },
    });
    return pg;
  })();

  return { p0, p1, p2, p3, p3b, p4, p5, p6, p7, p8, p9, p10, p11, p17, PL, wave };
})();
