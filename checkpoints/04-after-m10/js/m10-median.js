// M10 样品页：「中位数」概念页（结构稿 r2 的 M10-5）。
// 分步动画：讲的人按 →、空格、翻页笔一下走一步，← 倒回一步（壳里的翻页钩子）。最多一处可拖：第 6 步拖最右那个点。
// 示意数据 3、3、4、4、5、5、6、30（千元）：和 60，平均 7.5；排好后中间两个是 4 和 5，中位数 4.5；7 个比平均数少。
// 所有位置都由数据算出：点的位置、叠层、中位数线、平均数支点、括号的范围和个数。
'use strict';

const M10MED = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, { W, H, Val, Vec, text, card, pill, clamp } = S;
  const fmt = K.fmt;

  const DATA = [3, 3, 4, 4, 5, 5, 6, 30];           // 示意数据，已从小到大
  const LAST = 7;                                     // 能拖的是最右边那个点
  const DRAG = { lo: 6, hi: 34 };                     // 拖的范围：它一直是最大的那个（或和 6 并列），所以中位数一直是 (4 + 5) ÷ 2
  const AX = { x0: 180, x1: 1740, y: 830, lo: 0, hi: 35 };
  const X = v => AX.x0 + (v - AX.lo) / (AX.hi - AX.lo) * (AX.x1 - AX.x0);
  const unX = x => AX.lo + (x - AX.x0) / (AX.x1 - AX.x0) * (AX.hi - AX.lo);
  const R = 18, RQ = 27;                              // 数轴上的点、排队时的点
  const QY = 545, QX = i => 960 + (i - 3.5) * 124;    // 排队那一排
  const CHIP = i => [960 + (i - 3.5) * 118, 470];     // 开场那一排数字
  const NSTEP = 6;

  const TITLE = '中位数：排好队，站在正中间的数';
  const LEAD = '要是混进了特别大或特别小的数，平均数会被拉偏；这时看【中位数】才反映普通水平。';
  const CAPS = [
    '这是 8 个人的月薪（单位：千元，示意数据）。先把每个数点到数轴上。',
    '第一步先【排好队】：从小到大站一排，一样大的紧挨着站。',
    '第二步【从两头往中间消】：最左和最右各划掉一个，一轮轮往中间靠。',
    '最后剩下中间两个：4 和 5。因为总个数是双数，取它俩平均 4.5，这就是【中位数】。',
    '再回头看平均数：7.5！最右边那个 30 把它【生生拉偏了】，8 个人里 7 个都被「平均」了。',
    '试着拖一拖最右边的点：平均数跟着满场跑，中位数却【稳如泰山】。',
  ];
  const ODD = '（如果总个数是单数，两头消完刚好剩 1 个，它自己就是中位数。）';

  // ---------------------------------------------------------------- 状态
  const st = {
    step: 0, t0: -9, intro: false, cap: { now: 0, old: -1, t0: -9 },
    last: new Val(30, 12),                            // 最右那个点现在的数（拖的时候跟着手）
    lastV: 30, drag: false, touched: false,
  };
  const dots = DATA.map((v, i) => ({ pos: new Vec(...CHIP(i), 8), r: new Val(0, 9, 0.7), a: new Val(1, 7), tint: new Val(0, 6) }));
  const chips = DATA.map(() => ({ vis: new Val(0, 9, 0.65) }));
  const arcs = [0, 1, 2].map(() => new Val(0, 5));
  const midBr = new Val(0, 7);                        // 中间两个下面的绿括号
  const ord = new Val(0, 7);                          // 排队时头上的「第几个」
  const med = { pos: new Vec(QX(3.5), QY, 6), vis: new Val(0, 9, 0.7), h: new Val(0, 6) };
  const mean = { x: new Val(7.5, 11), vis: new Val(0, 9, 0.7) };
  const medF = new Val(0, 7), meanF = new Val(0, 7), brace = new Val(0, 6), oddV = new Val(0, 7);
  const hint = new Val(0, 6), note = new Val(0, 6), axV = new Val(0, 5);
  const sc = P.script();

  const vals = () => DATA.slice(0, LAST).concat([st.lastV]);
  const meanOf = a => K.mean(a);
  // 数轴上叠层：靠得比一个点还近就往上抬一层（按目标位置算）
  function axisPos(a) {
    const order = a.map((v, i) => i).sort((p, q) => a[p] - a[q] || p - q), placed = [], out = [];
    for (const i of order) {
      const x = X(a[i]); let l = 0;
      while (placed.some(p => p.l === l && Math.abs(p.x - x) < 2 * R + 2)) l++;
      placed.push({ x, l }); out[i] = [x, AX.y - R - 3 - l * (2 * R + 2)];
    }
    return out;
  }
  function dotsToAxis(d = 0, stagger = 0.05) {
    const ps = axisPos(vals());
    dots.forEach((p, i) => { p.pos.to(ps[i], d + i * stagger); p.r.to(R, d + i * stagger); });
  }

  // ---------------------------------------------------------------- 走到第 s 步：只改目标值，过渡交给弹簧（倒回去也一样顺）
  function setStep(s, { intro = false } = {}) {
    const prev = st.step; st.step = s; st.t0 = S.clock.now; sc.cancel();
    if (st.cap.now !== s) { st.cap.old = st.cap.now; st.cap.now = s; st.cap.t0 = S.clock.now; }
    if (s < 5) { st.drag = false; st.lastV = 30; st.last.to(30); }
    axV.to(1);
    // 开场：一排数字，一个一个落成点
    if (intro) {
      st.intro = true;
      dots.forEach((p, i) => { p.pos.snap(CHIP(i)); p.r.snap(0); p.a.snap(1); p.tint.snap(0); });
      chips.forEach((ch, i) => { ch.vis.snap(0); ch.vis.to(1, 0.35 + i * 0.06); });
      sc.at(1.5, () => { chips.forEach((ch, i) => ch.vis.to(0, i * 0.12)); dotsToAxis(0.25, 0.12); });
    }
    // 排队（第 2、3 步）
    if (s === 1 || s === 2) {
      dots.forEach((p, i) => { p.pos.to([QX(i), QY], (prev === 0 ? i * 0.07 : 0)); p.r.to(RQ, prev === 0 ? i * 0.07 : 0); });
      ord.to(1, 0.5);
    } else ord.to(0);
    // 从两头往中间去掉
    if (s === 2) {
      arcs.forEach((v, j) => { v.to(1, 0.3 + j * 0.65); });
      dots.forEach((p, i) => { const j = Math.min(i, LAST - i); if (j < 3) p.a.to(0.3, 0.55 + j * 0.65); else p.a.to(1); });
      midBr.to(1, 0.3 + 3 * 0.65);
    } else if (s === 3) {
      arcs.forEach(v => v.to(0, 0.6)); midBr.to(1); dots.forEach(p => p.a.to(1, 0.9));
    } else { arcs.forEach(v => v.to(0)); midBr.to(0); if (s !== 2) dots.forEach(p => p.a.to(1)); }
    // 中位数：绿标先落在中间两个之间，再跟着点一起回到数轴上，长成一条线
    if (s === 3) {
      if (prev < 3) {
        dots.forEach((p, i) => { p.pos.to([QX(i), QY]); p.r.to(RQ); });
        med.pos.snap([QX(3.5), QY - 70]); med.h.snap(0); med.vis.to(1, 0.15);
        sc.at(1.2, () => { dotsToAxis(0, 0.04); midBr.to(0); med.pos.to([X(4.5), AX.y], 0.15); med.h.to(250, 0.5); });
        medF.to(1, 1.9);
      } else { dotsToAxis(); med.vis.to(1); med.pos.to([X(4.5), AX.y]); med.h.to(250); medF.to(1); }
      oddV.to(1, 2.4);
    } else if (s > 3) { med.vis.to(1); med.pos.to([X(4.5), AX.y]); med.h.to(250); medF.to(1); oddV.to(0); }
    else { med.vis.to(0); med.h.to(0); medF.to(0); oddV.to(0); }
    if (s === 0 && !intro) dotsToAxis(0, 0.03);
    if (s >= 4) dotsToAxis(0, 0);
    // 平均数：支点从下面长出来，算式随后
    mean.vis.to(s >= 4 ? 1 : 0, s === 4 && prev < 4 ? 0.2 : 0);
    meanF.to(s >= 4 ? 1 : 0, s === 4 && prev < 4 ? 0.7 : 0);
    brace.to(s >= 4 ? 1 : 0, s === 4 && prev < 4 ? 1.3 : 0);
    dots.forEach(p => p.tint.to(s >= 4 ? 1 : 0, s === 4 && prev < 4 ? 1.3 : 0));
    hint.to(s === 5 && !st.touched ? 1 : 0, s === 5 ? 0.6 : 0);
  }

  // ---------------------------------------------------------------- 拖：只有第 6 步、只有最右那个点
  const canDrag = () => st.step === 5;
  function hitLast(x, y) { const p = dots[LAST]; return Math.hypot(x - p.pos.x, y - p.pos.y) < R + 16; }
  function dragTo(x) {
    const v = clamp(Math.round(unX(x)), DRAG.lo, DRAG.hi);
    if (v !== st.lastV) { st.lastV = v; }
    st.last.to(v);
    const ps = axisPos(vals());
    dots.forEach((p, i) => p.pos.to(ps[i]));
  }

  // ---------------------------------------------------------------- 画
  function drawAxis(c, a) {
    const k = clamp(axV.x, 0, 1) * a; if (k < 0.01) return;
    c.save(); c.globalAlpha *= k;
    I.arrow(c, [[AX.x0 - 20, AX.y], [AX.x1 + 40, AX.y]], 'ink', 3.6, 1001, 16);
    c.fillStyle = I.col('ink');
    for (let v = AX.lo; v <= AX.hi; v++) {
      const x = X(v), big = v % 5 === 0;
      c.fillRect(x - 1.5, AX.y - (big ? 10 : 6), 3, big ? 20 : 12);
      // 平均数的三角压到的那个刻度数字先淡下去，免得叠在一起
      const near = mean.vis.x > 0.05 ? clamp((Math.abs(x - X(mean.x.x)) - 18) / 24, 0, 1) : 1;
      if (big) text(c, fmt(v), x, AX.y + 36, { size: 28, color: K.soft(0.35), alpha: 0.15 + 0.85 * near });
    }
    text(c, '千元', AX.x1 + 58, AX.y + 36, { size: 26, color: K.soft(0.45), align: 'left' });
    c.restore();
  }
  function dotFill(i, p) {
    const v = i === LAST ? st.last.x : DATA[i];
    const below = v < meanOf(vals()) - 1e-9;
    const base = i === LAST ? 'peach' : 'sky';
    return below ? I.mix(base, 'mint', clamp(p.tint.x, 0, 1)) : I.col(base);
  }
  function drawDots(c, a) {
    // 被拖的点画在最上面
    const order = dots.map((p, i) => i).sort((p, q) => (p === LAST) - (q === LAST));
    for (const i of order) {
      const p = dots[i], r = Math.max(0, p.r.x); if (r < 0.5) continue;
      c.save(); c.globalAlpha *= a * clamp(p.a.x, 0, 1);
      const path = new Path2D(); path.arc(p.pos.x, p.pos.y, r, 0, Math.PI * 2);
      S.shadow(c, path, i === LAST && st.drag ? 1.4 : 0.45);
      c.fillStyle = dotFill(i, p); c.fill(path);
      c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke(path);
      // 排队时，点下面写它是几
      const q = clamp((r - R) / (RQ - R), 0, 1);
      if (q > 0.05) text(c, fmt(i === LAST ? st.lastV : DATA[i]), p.pos.x, p.pos.y + r + 30, { size: 34, alpha: q, weight: 600 });
      c.restore();
    }
  }
  function drawChips(c, a) {
    chips.forEach((ch, i) => {
      const v = clamp(ch.vis.x, 0, 1.2); if (v < 0.01) return;
      const [x, y] = CHIP(i);
      pill(c, fmt(DATA[i]), x, y, { size: 40, fill: i === LAST ? 'blush' : 'ice', scale: v, alpha: a * Math.min(1, v), minW: 86, seed: 1100 + i });
    });
  }
  function drawQueueMarks(c, a) {
    const k = clamp(ord.x, 0, 1) * a;
    if (k > 0.01) DATA.forEach((_, i) => text(c, `第 ${i + 1} 个`, QX(i), QY - 66, { size: 24, color: K.soft(0.45), alpha: k * clamp(dots[i].a.x, 0, 1) }));
    // 两头往中间：一对一对连起来，连上的就淡下去
    arcs.forEach((v, j) => {
      const k2 = clamp(v.x, 0, 1) * a; if (k2 < 0.01) return;
      const xa = QX(j), xb = QX(LAST - j), y = QY + 78, depth = 70 + (3 - j) * 26;
      const pts = []; for (let t = 0; t <= 40; t++) { const u = t / 40; pts.push([I.lerp(xa, xb, u), y + Math.sin(Math.PI * u) * depth]); }
      c.save(); c.globalAlpha *= 0.75; I.line(c, pts, K.soft(0.35), 3, 1120 + j, k2); c.restore();
      const cut = s => { c.save(); c.globalAlpha *= k2; c.lineWidth = 4; c.strokeStyle = I.col(K.soft(0.3)); c.beginPath(); c.moveTo(s - 16, QY - 16); c.lineTo(s + 16, QY + 16); c.stroke(); c.restore(); };
      if (k2 > 0.6) { cut(xa); cut(xb); }
    });
    const kb = clamp(midBr.x, 0, 1) * a;
    if (kb > 0.01) {
      const xa = QX(3) - RQ, xb = QX(4) + RQ, y = QY + 74;
      c.save(); c.globalAlpha *= kb;
      I.line(c, [[xa, y - 12], [xa, y], [xb, y], [xb, y - 12]], 'green', 4, 1130);
      text(c, '中间两个', (xa + xb) / 2, y + 34, { size: 30, color: 'green', weight: 600 });
      c.restore();
    }
  }
  function drawMedian(c, a) {
    const k = clamp(med.vis.x, 0, 1.2) * a; if (k < 0.01) return;
    const [x, y] = med.pos.p, h = med.h.x;
    c.save(); c.globalAlpha *= Math.min(1, k);
    if (h > 2) { c.strokeStyle = I.col('green'); c.lineWidth = 4.5; c.setLineDash([13, 8]); c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y - h); c.stroke(); c.setLineDash([]); }
    // 线头上的小绿标 + 签
    const ty = y - h - 6;
    const tri = [[x, ty + 4], [x - 15, ty - 22], [x + 15, ty - 22]];
    I.poly(c, tri, { fill: 'green', lw: 2.6, seed: 1140 });
    pill(c, `中位数 ${fmt(K.median(vals()))}`, x, ty - 56, { size: 32, fill: 'foam', seed: 1141, scale: Math.min(1, k) });
    c.restore();
  }
  function drawMean(c, a) {
    const k = clamp(mean.vis.x, 0, 1.2) * a; if (k < 0.01) return;
    const m = meanOf(vals()); mean.x.to(m);
    const x = X(mean.x.x), y = AX.y + 6;
    c.save(); c.globalAlpha *= Math.min(1, k);
    c.translate(x, y); c.scale(Math.min(1.1, k), Math.min(1.1, k)); c.translate(-x, -y);
    const pts = [[x, y], [x - 26, y + 44], [x + 26, y + 44]];
    S.shadow(c, I.polyPath(pts), 0.6); I.poly(c, pts, { fill: 'yellow', lw: 3, seed: 1150 });
    pill(c, `平均数 ${fmt(m)}`, x, y + 92, { size: 32, fill: 'cream', seed: 1151 });
    c.restore();
  }
  function drawBrace(c, a) {
    const k = clamp(brace.x, 0, 1) * a; if (k < 0.01) return;
    const v = vals(), m = meanOf(v), below = v.filter(x => x < m - 1e-9);
    if (!below.length) return;
    const xa = X(Math.min(...below)) - R - 4, xb = X(Math.max(...below)) + R + 4;
    // 括号放在这一段最高的那一摞上面
    const ps = axisPos(v); let top = AX.y;
    v.forEach((x, i) => { if (x < m - 1e-9) top = Math.min(top, ps[i][1] - R); });
    const y = top - 26;
    c.save(); c.globalAlpha *= k;
    I.line(c, [[xa, y + 12], [xa, y], [xb, y], [xb, y + 12]], 'green', 3.4, 1160);
    text(c, `8 个人里有 ${below.length} 个低于平均数`, xb + 22, y + 4, { size: 30, align: 'left', color: I.mix('green', 'ink', 0.35), weight: 600 });
    c.restore();
  }
  function drawFormulas(c, a) {
    const v = vals(), s = K.sum(v), m = meanOf(v), so = v.slice().sort((p, q) => p - q);
    const fx = 700;
    const k1 = clamp(medF.x, 0, 1) * a;
    if (k1 > 0.01) S.rich(c, fx, 418, [['中位数', 'green', 600], [` = (${fmt(so[3])} + ${fmt(so[4])}) ÷ 2 = ${fmt((so[3] + so[4]) / 2)}`]], 38, { align: 'left', alpha: k1 });
    const k2 = clamp(meanF.x, 0, 1) * a;
    if (k2 > 0.01) {
      const parts = [['平均数', I.mix('yellow', 'ink', 0.45), 600], [' = (' + v.slice(0, LAST).map(fmt).join(' + ') + ' + ']];
      parts.push([fmt(st.lastV), 'coral', 600], [`) ÷ 8 = ${fmt(s)} ÷ 8 = ${fmt(m)}`]);
      S.rich(c, fx, 478, parts, 38, { align: 'left', alpha: k2 });
    }
    const ko = clamp(oddV.x, 0, 1) * a;
    if (ko > 0.01) text(c, ODD, fx, 530, { size: 28, align: 'left', color: K.soft(0.4), alpha: ko });
  }
  function drawCaption(c, a) {
    const T = st.cap, k = I.easeIO((S.clock.now - T.t0) / 0.6);
    const km = I.easeIO((S.clock.now - T.t0 - 0.45) / 0.5);   // 关键字（【】）的马克笔，句子落定后划出来，和别的页一样
    const at = (i, off, al) => { if (i < 0 || al < 0.01) return; K.mtext(c, CAPS[i], 130, 318 + off, { size: 36, align: 'left', alpha: al * a, weight: 600, color: I.mix('ink', 'cobalt', 0.25), k: i === T.now ? km : 1 }); };
    at(T.old, -24 * k, 1 - k);
    at(T.now, 24 * (1 - k), k);
    const kn = clamp(note.x, 0, 1) * a;
    if (kn > 0.01) text(c, '只要没有极端大数捣乱，平均数就会回到中位数旁边。', 130, 368, { size: 30, align: 'left', color: K.soft(0.3), alpha: kn });
  }
  function drawHint(c, a, t) {
    const k = clamp(hint.x, 0, 1) * a; if (k < 0.01) return;
    const p = dots[LAST], wig = Math.sin(t * 2.4) * 34;
    c.save(); c.globalAlpha *= k;
    I.arrow(c, [[p.pos.x - 30, p.pos.y - 52], [p.pos.x - 92, p.pos.y - 52]], 'coral', 4.4, 1170, 13);
    I.arrow(c, [[p.pos.x + 30, p.pos.y - 52], [p.pos.x + 92, p.pos.y - 52]], 'coral', 4.4, 1171, 13);
    P.ghostHand(c, p.pos.x + wig * 0.4, p.pos.y + 8, { alpha: 0.55, press: 0 });
    c.restore();
  }
  function drawStepPips(c, a) {
    for (let i = 0; i < NSTEP; i++) {
      const x = 1760 - (NSTEP - 1 - i) * 30, on = i === st.step;
      c.save(); c.globalAlpha *= a;
      c.beginPath(); c.arc(x, 1010, on ? 9 : 6, 0, Math.PI * 2);
      c.fillStyle = I.col(i <= st.step ? 'peach' : 'paper'); c.fill(); c.lineWidth = 2.2; c.strokeStyle = I.col('ink'); c.stroke();
      c.restore();
    }
  }

  const PAGE = {
    sec: 1,
    init() { st.step = 0; st.touched = false; st.drag = false; st.lastV = 30; st.last.snap(30); },
    enter(d, prev) {
      if (prev != null && prev > PAGE.idx) { setStep(NSTEP - 1); return; }
      st.touched = false; st.cap = { now: 0, old: -1, t0: S.clock.now + d };
      setStep(0, { intro: true });
    },
    leave() { sc.cancel(); st.drag = false; },
    update(dt, on) {
      sc.tick();
      const v = vals(), gap = meanOf(v) - K.median(v);
      note.to(st.step === 5 && st.touched && gap <= 0.75 ? 1 : 0);
      if (st.step >= 4) { const ps = axisPos(v); if (!st.drag) dots.forEach((p, i) => { if (st.step >= 4 && !sc.busy) p.pos.to(ps[i]); }); }
      if (st.drag) { const ps = axisPos(v); dots[LAST].pos.X.w = 30; dots[LAST].pos.Y.w = 30; dots[LAST].pos.to(ps[LAST]); }
      else { dots[LAST].pos.X.w = 8; dots[LAST].pos.Y.w = 8; }
    },
    draw(c, a, t) {
      P.head(c, a, TITLE, [LEAD]);
      drawCaption(c, a);
      drawAxis(c, a);
      drawMedian(c, a);
      drawQueueMarks(c, a);
      drawChips(c, a);
      drawDots(c, a);
      drawMean(c, a);
      drawBrace(c, a);
      drawFormulas(c, a);
      drawHint(c, a, t);
      drawStepPips(c, a);
    },
    step(d) {
      if (st.drag) return true;
      const n = st.step + d;
      if (n < 0 || n >= NSTEP) return false;
      setStep(n);
      return true;
    },
    down(x, y) {
      if (canDrag() && hitLast(x, y)) { st.drag = true; st.touched = true; hint.to(0); return true; }
      return false;
    },
    move(x, y) { if (st.drag) dragTo(x); },
    up() { st.drag = false; },
    zone(x, y) { return canDrag() && Math.abs(y - AX.y) < 160 && x > AX.x0 - 40 && x < AX.x1 + 60; },   // 拖动那一步：轴附近点空不翻页
    cursor(x, y) { return canDrag() && hitLast(x, y) ? 'grab' : null; },
    test: { st, setStep, dragTo, vals, X },
  };

  return PAGE;
})();
