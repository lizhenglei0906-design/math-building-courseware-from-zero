// M10 的五个训练游戏（结构稿 r2 M10-14 到 M10-18，选型卡 M-1 到 M-5），都用 game.js 的统一壳。M10 不加声音（拍板只给 F04）。
// 每个游戏顶上写「练什么」「怎么玩」；关卡卡片上写「用到」前面讲过的哪些概念。判对全部由数据现算。
'use strict';

const M10G = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, C = M10C, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const fmt = K.fmt, f1 = x => K.fmt(x, 1), ease = I.easeIO, now = () => S.clock.now;
  const mkBtn = (label, x, y, on, fill = 'yellow', size = 32) => new Btn({ x, y, w: S.measure(label, size, 600) + 64, h: 76, fill, label, size, seed: 3000 + label.length, on });

  // ================================================================ 估一估
  const EST = (() => {
    const LEVELS = [
      { pre: '平均数、标准差', n: 6, add: '9 个数，大致对称。拖小三角估平均数，拉括号估「平均数左右各一个标准差」。' },
      { pre: '平均数、标准差', n: 6, add: '数量涨到 20 个数，凭感觉把中心和宽窄估准。' },
      { pre: '平均数、标准差、极差', n: 6, add: '小心极端值！混进一个离得特别远的数，平均数会被拉走，标准差也会被拉大。' },
      { pre: '平均数、标准差', n: 6, add: '这批数一边拖着长尾巴，仔细想想平均数会往哪边偏。' },
      { pre: '平均数、标准差、直方图', n: 6, add: '这次不画点图，只给频数表，先在脑子里把点落到数轴上再估。' },
      { pre: '把一批数画成点', n: 6, add: '只给一句话！把小三角拖到大多数人在的位置，括号右端拉到最慢那几个的位置。' },
    ];
    const A = C.Axis(300, 1560, 760, 0, 14), A6 = C.Axis(300, 1560, 760, 0, 80);
    const BY = 470;                                            // 括号的高度
    const st = { m: 2, w: 0.6, drag: null, show: new Val(0, 6), dots: new Val(0, 6), t0: 0 };
    const goBtn = mkBtn('看答案', 1700, 880, () => { if (API && API.phase === 'ask') judge(API); });
    const extra = K.gameBtn({ x: 1600, y: 160, name: '支点在哪', hash: 'm10', color: 'peach' });
    let API = null;
    const Ax = q => q && q.lv === 5 ? A6 : A;
    function gen(lv) {
      const g = () => K.gauss();
      let v = [];
      if (lv <= 2) {
        const n = lv === 1 ? 20 : 9, m = K.rnd(4, 9), s = K.real(1.4, 2.6);
        v = Array.from({ length: n }, () => Math.round(clamp(m + s * g(), 0, 14)));
        if (lv === 2) { v[0] = clamp(Math.round(K.mean(v) + K.rnd(6, 8)), 0, 14); if (v[0] < K.mean(v) + 4) v[0] = 14; }
      } else if (lv === 3) {
        const b = K.rnd(1, 3); v = Array.from({ length: 15 }, () => Math.round(clamp(b + Math.exp(0.9 + 0.6 * g()) - 1, 0, 14)));
      } else if (lv === 4) {
        const m = K.rnd(3, 6); v = Array.from({ length: 30 }, () => Math.round(clamp(m + 1.6 * g(), 0, 9)));
      } else {
        const peak = K.pick([15, 20, 25, 30]), tail = K.pick([50, 60, 70]);
        const r = () => K.chance(0.85) ? clamp(peak + 5 * g(), 3, peak + 12) : K.real(peak + 15, tail);
        v = Array.from({ length: 40 }, () => Math.round(r())); v[0] = tail;
        return { lv, v, peak, tail, say: `上学路上，大多数同学 ${peak} 分钟左右，少数人要 ${tail} 分钟。`, key: 's' + peak + tail };
      }
      return { lv, v, m: K.mean(v), s: K.sd(v), key: v.join() };
    }
    const tol = q => ({ m: Math.max(0.6, 0.5 * q.s), w: Math.max(0.8, 0.6 * q.s) });
    function show(q, api) { API = api; st.m = q.lv === 5 ? 5 : 1; st.w = q.lv === 5 ? 6 : 0.6; st.show.snap(0); st.dots.snap(0); st.dots.to(1, 0.2); goBtn.show(true, 0.4); st.t0 = now(); }
    function hide() { st.dots.to(0); st.show.to(0); goBtn.show(false); }
    function judge(api) {
      const q = api.q;
      if (q.lv === 5) return api.submit(Math.abs(st.m - q.peak) <= 6 && Math.abs(st.m + st.w - q.tail) <= 10, {});
      const T = tol(q);
      api.submit(Math.abs(st.m - q.m) <= T.m && Math.abs(st.w - q.s) <= T.w, {});
    }
    function reveal(q, ok, info, api) {
      goBtn.show(false); st.show.to(1); st.t0 = now();
      if (q.lv === 5) { api.say(ok ? `答对啦！大多数在 ${q.peak} 分钟附近，最慢到 ${q.tail} 分钟。` : `差一点：大多数在 ${q.peak} 分钟附近（三角误差要 ≤ 6 分钟），最慢到 ${q.tail} 分钟（括号右端误差要 ≤ 10 分钟）。`, ok ? 'green' : 'peach'); return 1.2; }
      const T = tol(q), dm = Math.abs(st.m - q.m), dw = Math.abs(st.w - q.s);
      if (ok) api.say(`答对啦！平均数 ${f1(q.m)}，标准差 ${f1(q.s)}，全落在绿区里。`, 'green');
      else api.say(`差一点：平均数 ${f1(q.m)}，标准差 ${f1(q.s)}。` + (dm > T.m ? `三角偏了 ${f1(dm)}（要在 ${f1(T.m)} 内）。` : '三角估得很准！') + (dw > T.w ? `括号宽偏了 ${f1(dw)}（要在 ${f1(T.w)} 内）。` : '括号宽估得很准！'), 'peach');
      return 1.4;
    }
    function demo(q, api) {
      const Aq = Ax(q), tm = q.lv === 5 ? q.peak : q.m, tw = q.lv === 5 ? q.tail - q.peak : q.s;
      let t = 0.6;
      api.hand.to([Aq.X(st.m), Aq.y + 40], t); api.hand.down(t + 0.7);
      api.at(t + 0.8, () => { st.mAnim = [st.m, tm, now()]; }); api.hand.to([Aq.X(tm), Aq.y + 40], t + 0.8); api.hand.up(t + 1.8); t += 2.2;
      api.hand.to([Aq.X(tm + 0.6 + 0 * st.w) + 0, BY], t); api.hand.down(t + 0.7);
      api.at(t + 0.8, () => { st.wAnim = [0.6, tw, now()]; }); api.hand.to([Aq.X(tm + tw), BY], t + 0.8); api.hand.up(t + 1.8); t += 2.2;
      api.hand.to([goBtn.pos.x, goBtn.pos.y + 10], t); api.hand.press(t + 0.8);
      api.at(t + 0.9, () => { st.m = tm; st.w = tw; st.show.to(1); api.say('看答案：绿色区域就是「算估对」的误差范围。', 'green'); });
      return t + 1.6;
    }
    function update() {
      if (st.mAnim) { const [a, b, t0] = st.mAnim, k = ease((now() - t0) / 0.9); st.m = I.lerp(a, b, k); if (k >= 1) st.mAnim = null; }
      if (st.wAnim) { const [a, b, t0] = st.wAnim, k = ease((now() - t0) / 0.9); st.w = I.lerp(a, b, k); if (k >= 1) st.wAnim = null; }
    }
    function down(x, y, api) {
      if (goBtn.hit(x, y)) { goBtn.press(); return true; }
      const Aq = Ax(api.q);
      if (Math.abs(x - Aq.X(st.m)) < 40 && y > Aq.y - 10 && y < Aq.y + 90) { st.drag = 'm'; return true; }
      if (Math.abs(x - Aq.X(st.m + st.w)) < 34 && Math.abs(y - BY) < 50) { st.drag = 'w'; return true; }
      return true;
    }
    function move(x, y, api) {
      const Aq = Ax(api.q);
      if (st.drag === 'm') st.m = clamp(Math.round(Aq.unX(x) * 10) / 10, Aq.lo, Aq.hi);
      if (st.drag === 'w') st.w = clamp(Math.round((Aq.unX(x) - st.m) * 10) / 10, 0.2, Aq.hi - Aq.lo);
    }
    function up() { st.drag = null; }
    function cursor(x, y, api) { const Aq = Ax(api.q); if (goBtn.hit(x, y)) return 'pointer'; if (Math.abs(x - Aq.X(st.m)) < 40 && y > Aq.y - 10 && y < Aq.y + 90) return 'ew-resize'; if (Math.abs(x - Aq.X(st.m + st.w)) < 34 && Math.abs(y - BY) < 50) return 'ew-resize'; return null; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      const Aq = Ax(q), kd = clamp(st.dots.x, 0, 1) * a, ks = clamp(st.show.x, 0, 1) * a;
      C.drawAxis(c, Aq, { step: q.lv === 5 ? 5 : 1, major: q.lv === 5 ? 10 : 2, unit: q.lv === 5 ? '分钟' : '', alpha: kd, avoid: [Aq.X(st.m), ks > 0.3 ? Aq.X(q.m) : null] });
      const showDots = q.lv <= 3 || ks > 0.01;
      if (showDots) { const rr = q.v.length > 25 ? 8 : 11, ps = C.stack(Aq, q.v, rr, { gap: 1 }); q.v.forEach((v, i) => C.dot(c, ps[i][0], ps[i][1], rr, 'sky', { alpha: (q.lv <= 3 ? kd : ks), sh: 0, lw: 1.6 })); if (api.hint() && q.lv <= 3) [...new Set(q.v)].forEach(x => { const n = q.v.filter(y => y === x).length; text(c, String(n), Aq.X(x), Aq.y - n * (2 * rr + 1) - 20, { size: 20, color: I.mix('cobalt', 'ink', 0.3), alpha: kd }); }); }
      if (q.lv === 4 && ks < 0.99) {
        const cnt = [...Array(10)].map((_, i) => q.v.filter(v => v === i).length);
        c.save(); c.globalAlpha *= kd * (1 - ks);
        card(c, 930, 560, 1300, 150, { fill: 'paper', r: 20, sh: 0.6, seed: 3010 });
        text(c, '数', 330, 525, { size: 28, weight: 600 }); text(c, '个数', 330, 595, { size: 28, weight: 600 });
        cnt.forEach((n, i) => { text(c, String(i), 430 + i * 118, 525, { size: 30 }); text(c, String(n), 430 + i * 118, 595, { size: 30, weight: 600 }); });
        c.restore();
      }
      if (q.lv === 5 && ks < 0.99) { c.save(); c.globalAlpha *= kd * (1 - ks); card(c, 930, 560, 1300, 110, { fill: 'cream', r: 30, sh: 0.6, seed: 3011 }); text(c, q.say, 930, 562, { size: 34, weight: 600 }); c.restore(); }
      // 揭晓：真的平均数和括号，绿色是算对的范围
      if (ks > 0.01 && q.lv <= 4) {
        const T = tol(q);
        c.save(); c.globalAlpha *= ks * 0.35; c.fillStyle = I.col('mint');
        c.fillRect(Aq.X(q.m - T.m), Aq.y - 6, Aq.X(q.m + T.m) - Aq.X(q.m - T.m), 12);
        c.fillRect(Aq.X(q.m + q.s - T.w), BY - 40, Aq.X(q.m + q.s + T.w) - Aq.X(q.m + q.s - T.w), 80);
        c.restore();
        C.fulcrum(c, Aq.X(q.m), Aq.y + 10, { k: ks, size: 22, fill: 'mint' });
        c.save(); c.globalAlpha *= ks; c.setLineDash([10, 7]); c.strokeStyle = I.col('green'); c.lineWidth = 3.4; c.beginPath(); c.moveTo(Aq.X(q.m - q.s), BY + 40); c.lineTo(Aq.X(q.m - q.s), BY + 26); c.lineTo(Aq.X(q.m + q.s), BY + 26); c.lineTo(Aq.X(q.m + q.s), BY + 40); c.stroke(); c.restore();
        text(c, `精确值：平均数 ${f1(q.m)}，左右各一个标准差 ${f1(q.s)}`, Aq.X(q.m), BY + 64, { size: 24, color: I.mix('green', 'ink', 0.35), alpha: ks });
      }
      if (ks > 0.01 && q.lv === 5) { c.save(); c.globalAlpha *= ks * 0.35; c.fillStyle = I.col('mint'); c.fillRect(Aq.X(q.peak - 6), Aq.y - 6, Aq.X(q.peak + 6) - Aq.X(q.peak - 6), 12); c.fillRect(Aq.X(q.tail - 10), BY - 40, Aq.X(q.tail + 10) - Aq.X(q.tail - 10), 80); c.restore(); }
      // 你估的：三角和括号
      const xm = Aq.X(st.m), xw = Aq.X(st.m + st.w), xl = Aq.X(st.m - (q.lv === 5 ? 0 : st.w));
      C.fulcrum(c, xm, Aq.y + 10, { k: a, size: 26 });
      text(c, q.lv === 5 ? '大多数' : '你估的平均数', xm, Aq.y + 82, { size: 24, color: K.soft(0.3), alpha: a });
      c.save(); c.globalAlpha *= a;
      I.line(c, [[xl, BY + 14], [xl, BY], [xw, BY], [xw, BY + 14]], 'coral', 4.4, 3020);
      // 第 27 条：三角往上的虚线遇到字和卡就断开（「算出来：……」那行、第 4、5 关的数表卡和那句话），不从字上穿过去
      const gaps = []; if (ks > 0.01 && q.lv <= 4) gaps.push([BY + 44, BY + 80]); if (q.lv === 4 && ks < 0.99) gaps.push([480, 640]); if (q.lv === 5 && ks < 0.99) gaps.push([500, 620]);
      let y0 = BY + 18; const yEnd = Aq.y - 10;
      c.strokeStyle = I.rgba('coral', 0.4); c.setLineDash([6, 6]); c.lineWidth = 2;
      gaps.sort((u, v) => u[0] - v[0]).concat([[yEnd, yEnd]]).forEach(([g0, g1]) => { if (g0 > y0) { c.beginPath(); c.moveTo(xm, y0); c.lineTo(xm, Math.min(g0, yEnd)); c.stroke(); } y0 = Math.max(y0, g1); });
      c.setLineDash([]);
      const hp = new Path2D(); hp.arc(xw, BY, 16, 0, 7); S.shadow(c, hp, 0.5); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(hp);
      text(c, q.lv === 5 ? '最长到这儿' : '平均数左右各一个标准差', (xl + xw) / 2, BY - 54, { size: 24, color: I.mix('coral', 'ink', 0.35) });
      c.restore();
    }
    function icon(c, lv) {
      c.save(); c.scale(0.8, 0.8);
      const v = lv === 2 ? [3, 4, 4, 5, 5, 6, 12] : lv === 3 ? [1, 1, 2, 2, 2, 3, 4, 6, 9] : [3, 4, 4, 5, 5, 5, 6, 6, 7];
      const Ai = C.Axis(-150, 150, 60, 0, 12); C.drawAxis(c, Ai, { step: 1, major: 4, labels: false });
      const ps = C.stack(Ai, v, 9); v.forEach((x, i) => C.dot(c, ps[i][0], ps[i][1], 9, 'sky', { sh: 0, lw: 1.4 }));
      C.fulcrum(c, Ai.X(K.mean(v)), 66, { size: 14 });
      c.restore();
    }
    const page = GAME.make({
      key: 'r2full-m10-est', name: '估一估', sound: false,
      what: '目标：看到一批数，【不算公式先估】平均数在哪、标准差大概多大。',
      how: lv => lv === 5 ? '玩法：读完这句话，拖三角标出大多数人的位置，拉黄点标出最长耗时，再点「看答案」。' : '玩法：拖三角估平均数，拉黄点调好括号宽度，再点「看答案」。',
      levels: LEVELS, main: 6,
      doneText: '扫一眼数据就能估出中心大概在哪、散得多开；就算有极端值或长尾巴，也知道平均数会往哪边偏。',
      hintText: () => '每摞点上方标出这一摞有几个',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, move, up, cursor, icon, update, btns: [goBtn, extra],
      msgY: 912, pipY: 968, nextBtn: [1650, 880],
      finalIcon: c => icon(c, 0),
    });
    const oe = page.enter; page.enter = d => { extra.show(true, d + 0.6); oe(d); };
    page.test.est = { st, gen, tol, judge };
    return page;
  })();

  // ================================================================ 配一配
  const MATCH = (() => {
    const LEVELS = [
      { pre: '平均数', n: 6, add: '四堆点、四张标签。四堆散得一样开，只看平均数，把每张标签拖到对应那一堆。' },
      { pre: '标准差', n: 6, add: '这次四堆平均数全一样，标签上写的是标准差，比比谁更散、谁更挤。' },
      { pre: '平均数、标准差', n: 6, add: '平均数和标准差全都不一样，两个条件要一起看。' },
      { pre: '平均数、中位数', n: 6, add: '标签写的是平均数和中位数，有些堆里藏着极端值，留神看！' },
      { pre: '平均数、中位数', n: 6, add: '动手造数据！只许挪动一个点，让平均数变小、中位数保持不变，弄好点「造好了」。' },
      { pre: '平均数、标准差', n: 6, add: '动手造数据！保持平均数不动，把标准差压到原来的一半左右，弄好点「造好了」。' },
    ];
    const A = C.Axis(380, 1160, 0, 0, 14), ROWS = [420, 545, 670, 795], R = 9;
    const TRAY_X = 1700;
    const BA = C.Axis(360, 1560, 780, 0, 14);
    const st = { labels: [], drag: -1, grab: [0, 0], pts: [], orig: [], pd: -1, res: new Val(0, 6), wrongs: [] };
    const doneBtn = mkBtn('造好了', 1700, 880, () => { if (API && API.phase === 'ask') judgeMake(API); });
    let API = null;
    const T9 = [-2, -1, -1, 0, 0, 0, 1, 1, 2];
    function gen(lv) {
      if (lv <= 3) {
        let piles;
        if (lv === 0) { const ms = K.shuffle([3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4); piles = ms.map(m => T9.map(t => m + t)); }
        else if (lv === 1) { piles = [0.5, 1, 1.75, 2.75].map(sc => T9.map(t => 7 + Math.round(t * sc * 2) / 2)); }
        else if (lv === 2) { const m = K.shuffle([4, 5, 9, 10]).slice(0, 2); piles = [[m[0], 0.5], [m[0], 2], [m[1], 0.5], [m[1], 2]].map(([mm, sc]) => T9.map(t => mm + Math.round(t * sc * 2) / 2)); }
        else { const d = K.rnd(0, 2), B = [5, 6, 6, 7, 7, 7, 8, 8, 9].map(x => x + d); piles = [B, B.map((x, i) => i === 8 ? 14 : x), B.map((x, i) => i === 0 ? 0 : x), B.map(x => x + 2)]; }
        const lab = p => lv === 0 ? `平均数 ${f1(K.mean(p))}` : lv === 1 ? `标准差 ${f1(K.sd(p))}` : lv === 2 ? `平均数 ${f1(K.mean(p))}，标准差 ${f1(K.sd(p))}` : `平均数 ${f1(K.mean(p))}，中位数 ${f1(K.median(p))}`;
        const order = K.shuffle([0, 1, 2, 3]);
        return { lv, piles: order.map(i => piles[i]), labels: K.shuffle([0, 1, 2, 3]).map(j => ({ pile: j, text: lab(piles[order[j]]) })), key: lv + piles.map(p => p.join()).join('|') + order.join() };
      }
      if (lv === 4) { const v = K.shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 7).sort((a, b) => a - b); return { lv, v, key: 'm' + v.join() }; }
      const m = K.rnd(5, 9), sc = K.pick([1, 1.5]); const v = [-3, -2, -1, 0, 1, 2, 3].map(t => m + t * sc);
      return { lv, v: v.map(x => Math.round(x * 2) / 2), key: 's' + m + sc };
    }
    function show(q, api) {
      API = api; st.res.snap(0); st.wrongs = [];
      if (q.lv <= 3) { st.labels = q.labels.map((l, i) => ({ ...l, row: -1, pos: new Vec(TRAY_X, ROWS[i], 8), vis: new Val(0, 9, 0.7), flash: new Val(0, 8) })); st.labels.forEach((l, i) => l.vis.to(1, 0.25 + i * 0.07)); doneBtn.show(false); }
      else { st.labels = []; st.pts = q.v.map(v => ({ v, pos: new Vec(BA.X(v), BA.y - 20, 9) })); st.orig = q.v.slice(); doneBtn.show(true, 0.5); }
    }
    function hide() { st.labels.forEach(l => l.vis.to(0)); doneBtn.show(false); st.res.to(0); }
    const vals = () => st.pts.map(p => p.v);
    function judgeMake(api) {
      const q = api.q, v = vals(), o = st.orig;
      if (q.lv === 4) { const moved = v.filter((x, i) => Math.abs(x - o[i]) > 1e-9).length; api.submit(moved === 1 && K.mean(v) < K.mean(o) - 1e-9 && Math.abs(K.median(v) - K.median(o)) < 1e-9, { moved }); }
      else { const t = K.sd(o) / 2; api.submit(Math.abs(K.mean(v) - K.mean(o)) <= 0.15 && Math.abs(K.sd(v) - t) <= 0.2 * t, {}); }
    }
    function checkMatch(api) { st.wrongs = st.labels.map((l, i) => l.row === l.pile ? -1 : i).filter(i => i >= 0); api.submit(st.wrongs.length === 0, {}); }
    function reveal(q, ok, info, api) {
      doneBtn.show(false); st.res.to(1);
      if (q.lv <= 3) {
        if (ok) { api.say('答对啦！四张标签全配对了。', 'green'); return 0.8; }
        api.say('没全对：发红的标签放错了，看看它们回到正确位置。', 'peach');
        st.wrongs.forEach(i => st.labels[i].flash.to(1));
        api.at(1.2, () => st.labels.forEach(l => { l.flash.to(0); l.row = l.pile; l.pos.to(rowSlot(l.pile)); }));
        return 2.2;
      }
      const v = vals(), o = st.orig;
      if (q.lv === 4) {
        const msg = `平均数 ${f1(K.mean(o))} → ${f1(K.mean(v))}，中位数 ${f1(K.median(o))} → ${f1(K.median(v))}。`;
        if (ok) api.say('答对啦！' + msg, 'green');
        else api.say('没达到要求：' + msg + (info.moved !== 1 ? '只能动一个点。' : '') + '把最右边的点往左挪一点（别越过中间）就行。', 'peach');
        return 1.0;
      }
      const msg = `平均数 ${f1(K.mean(o))} → ${f1(K.mean(v))}，标准差 ${f1(K.sd(o))} → ${f1(K.sd(v))}（目标约 ${f1(K.sd(o) / 2)}）。`;
      api.say((ok ? '答对啦！' : '还差一点：') + msg + (ok ? '' : '把每个点都往平均数靠拢一半距离就行。'), ok ? 'green' : 'peach');
      if (!ok) api.at(1.0, () => { const m = K.mean(o); st.pts.forEach((p, i) => { p.v = Math.round((o[i] + m) / 2 * 2) / 2; }); });
      return 1.6;
    }
    const rowSlot = r => [1370, ROWS[r]];
    function demo(q, api) {
      let t = 0.6;
      if (q.lv <= 3) {
        st.labels.slice(0, 2).forEach(l => { api.hand.to([l.pos.x - 60, l.pos.y + 20], t); api.hand.down(t + 0.7); api.at(t + 0.8, () => l.pos.to(rowSlot(l.pile))); api.hand.to([rowSlot(l.pile)[0] - 60, rowSlot(l.pile)[1] + 20], t + 0.8); api.hand.up(t + 1.6); api.at(t + 1.6, () => { l.row = l.pile; }); t += 2.0; });
        api.at(t, () => { st.labels.forEach(l => { l.row = l.pile; l.pos.to(rowSlot(l.pile)); }); api.say('四张标签都放到了对应的那一堆上。', 'green'); });
        return t + 0.8;
      }
      const o = st.orig;
      if (q.lv === 4) { const p = st.pts[o.length - 1], to = Math.max(o[3], o[o.length - 1] - 2); api.hand.to([p.pos.x, p.pos.y + 20], t); api.hand.down(t + 0.7); api.at(t + 0.8, () => { p.v = to; }); api.hand.to([BA.X(to), p.pos.y + 20], t + 0.8); api.hand.up(t + 1.6); t += 2.0; }
      else { const m = K.mean(o); st.pts.forEach((p, i) => { if (o[i] === m) return; const to = Math.round((o[i] + m) / 2 * 2) / 2; api.hand.to([BA.X(o[i]), BA.y], t); api.hand.down(t + 0.5); api.at(t + 0.6, () => { p.v = to; }); api.hand.to([BA.X(to), BA.y], t + 0.6); api.hand.up(t + 1.1); t += 1.3; }); }
      api.hand.to([doneBtn.pos.x, doneBtn.pos.y + 10], t); api.hand.press(t + 0.8); api.at(t + 1.0, () => api.say(q.lv === 4 ? '只挪最右边那个点：平均数降了，中位数没动。' : '每个点都往平均数靠拢一半：平均数不动，标准差刚好减半。', 'green'));
      return t + 1.4;
    }
    function down(x, y, api) {
      const q = api.q;
      if (doneBtn.hit(x, y)) { doneBtn.press(); return true; }
      if (q.lv <= 3) { for (let i = st.labels.length - 1; i >= 0; i--) { const l = st.labels[i], w = S.measure(l.text, 26) + 44; if (Math.abs(x - l.pos.x) < w / 2 && Math.abs(y - l.pos.y) < 30) { st.drag = i; st.grab = [x - l.pos.x, y - l.pos.y]; l.row = -1; l.pos.X.w = 30; l.pos.Y.w = 30; return true; } } return true; }
      for (let i = 0; i < st.pts.length; i++) { const p = st.pts[i]; if (Math.hypot(x - p.pos.x, y - p.pos.y) < 28) { st.pd = i; return true; } }
      return true;
    }
    function move(x, y, api) {
      if (st.drag >= 0) { st.labels[st.drag].pos.to([x - st.grab[0], y - st.grab[1]]); return; }
      if (st.pd >= 0) st.pts[st.pd].v = clamp(Math.round(BA.unX(x) * 2) / 2, 0, 14);
    }
    function up(x, y, api) {
      if (st.drag >= 0) {
        const l = st.labels[st.drag]; st.drag = -1; l.pos.X.w = 8; l.pos.Y.w = 8;
        let row = -1; ROWS.forEach((ry, r) => { if (Math.abs(l.pos.y - ry) < 62 && l.pos.x > 300 && l.pos.x < 1560) row = r; });
        if (row >= 0) { const other = st.labels.find(o => o !== l && o.row === row); if (other) { other.row = -1; other.pos.to([TRAY_X, other.pos.Y.target]); } l.row = row; l.pos.to(rowSlot(row)); }
        else l.pos.to([TRAY_X, l.pos.y]);
        if (st.labels.every(o => o.row >= 0)) api.at(0.45, () => { if (api.phase === 'ask' && st.labels.every(o => o.row >= 0)) checkMatch(api); });
      }
      st.pd = -1;
    }
    function cursor(x, y, api) {
      if (doneBtn.hit(x, y)) return 'pointer';
      if (api.q.lv <= 3) { for (const l of st.labels) { const w = S.measure(l.text, 26) + 44; if (Math.abs(x - l.pos.x) < w / 2 && Math.abs(y - l.pos.y) < 30) return 'grab'; } return null; }
      for (const p of st.pts) if (Math.hypot(x - p.pos.x, y - p.pos.y) < 28) return 'ew-resize';
      return null;
    }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      if (q.lv <= 3) {
        ROWS.forEach((ry, r) => {
          const Ar = { ...A, y: ry + 40, X: A.X, unX: A.unX };
          c.save(); c.globalAlpha *= a;
          card(c, 770, ry, 900, 116, { fill: 'paper', r: 18, sh: 0.4, lw: 2.2, seed: 3030 + r });
          C.drawAxis(c, Ar, { step: 1, major: 2, labels: r === 3, avoid: clamp(st.res.x, 0, 1) > 0.01 ? A.X(K.mean(q.piles[r])) : null });   // 第 27 条：刻度字只写在最下一排（上面几排的字会被下一张卡压住；四排同一把尺子）
          const ps = C.stack(Ar, q.piles[r], R, { gap: 1 }); q.piles[r].forEach((v, i) => C.dot(c, ps[i][0], ps[i][1], R, 'sky', { sh: 0, lw: 1.4 }));
          const kr = clamp(st.res.x, 0, 1);
          if (kr > 0.01) { const p = q.piles[r]; c.globalAlpha *= kr; C.fulcrum(c, A.X(K.mean(p)), Ar.y + 4, { size: 12 }); if (q.lv === 3) C.medLine(c, A.X(K.median(p)), Ar.y, 70); if (q.lv === 1 || q.lv === 2) { const m = K.mean(p), s = K.sd(p); C.bracket(c, A.X(m - s), A.X(m + s), ry - 46, { color: 'coral', lw: 2.6 }); } }
          c.restore();
        });
        st.labels.forEach((l, i) => {
          const v = clamp(l.vis.x, 0, 1.1) * a; if (v < 0.01) return;
          const fl = clamp(l.flash.x, 0, 1);
          pill(c, l.text, l.pos.x, l.pos.y, { size: 26, fill: fl > 0.5 ? 'blush' : 'cream', scale: v, sh: st.drag === i ? 1.2 : 0.6, seed: 3040 + i, alpha: Math.min(1, v) });
        });
        text(c, '标签', TRAY_X, 350, { size: 24, color: K.soft(0.45), alpha: a });
      } else {
        C.drawAxis(c, BA, { step: 1, major: 2, alpha: a, avoid: BA.X(K.mean(vals())) });
        st.orig.forEach(v => C.dot(c, BA.X(v), BA.y - 20, 18, I.mix('ink', 'bg', 0.85), { alpha: a * 0.6, sh: 0, lw: 1 }));
        const v = vals(), ps = C.stack(BA, v, 18);
        st.pts.forEach((p, i) => { p.pos.to(ps[i]); C.dot(c, p.pos.x, p.pos.y, 18, Math.abs(p.v - st.orig[i]) > 1e-9 ? 'peach' : 'sky', { alpha: a }); });
        C.fulcrum(c, BA.X(K.mean(v)), BA.y + 6, { k: a, size: 20, label: '平均数' });
        if (q.lv === 4) C.medLine(c, BA.X(K.median(v)), BA.y, 300, { k: a, label: '中位数' });
        else { const m = K.mean(v), s = K.sd(v), m0 = K.mean(st.orig), s0 = K.sd(st.orig); C.bracket(c, BA.X(m0 - s0), BA.X(m0 + s0), 440, { color: I.mix('ink', 'bg', 0.6), k: a, label: '原来：左右各一个标准差', size: 22 }); C.bracket(c, BA.X(m - s), BA.X(m + s), 520, { color: 'coral', k: a, label: '现在', size: 22 }); }
        pill(c, q.lv === 4 ? '目标：只挪一个点，让平均数变小、中位数不动' : '目标：平均数不动，把标准差压到一半左右', 960, 336, { size: 30, fill: 'cream', alpha: a, seed: 3050 });
        text(c, '灰点是原来的位置', 360, 640, { size: 22, color: K.soft(0.45), alpha: a, align: 'left' });   // 第 27 条：挪到左上空处，不和刻度字、下面的「这次没对上」挤在一起
      }
    }
    function icon(c, lv) {
      c.save(); c.scale(0.8, 0.8);
      [-50, 50].forEach((y, j) => { const Ai = C.Axis(-150, 150, y, 0, 12); C.drawAxis(c, Ai, { step: 1, major: 4, labels: false }); const v = j ? [6, 7, 7, 8, 8, 8, 9, 9, 10] : [2, 3, 3, 4, 4, 4, 5, 5, 6]; const ps = C.stack(Ai, v, 6); v.forEach((x, i) => C.dot(c, ps[i][0], ps[i][1], 6, 'sky', { sh: 0, lw: 1 })); });
      pill(c, '平均数 4', 160, -60, { size: 22, fill: 'cream', seed: 3051 });
      c.restore();
    }
    const page = GAME.make({
      key: 'r2full-m10-match', name: '配一配', sound: false,
      what: '目标：一眼分清平均数、中位数、标准差【各自管点图的哪方面】。',
      how: lv => lv <= 3 ? '玩法：把右边的标签拖到对应的那一堆点旁，四张放完自动揭晓。' : '玩法：左右拖动蓝点（自动贴合整格或半格），调好后点「造好了」。',
      levels: LEVELS, main: 6,
      doneText: '看一堆点就能大概说出平均数、中位数在哪、散得多开，还能亲手挪点按要求改指标。',
      hintText: lv => lv <= 3 ? '标清每堆下方的刻度数字' : '灰点记着原来的位置',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, move, up, cursor, icon, btns: [doneBtn],
      msgY: 912, pipY: 968, nextBtn: [1650, 912],
      finalIcon: c => icon(c, 0),
    });
    page.test.match = { st, gen, checkMatch, judgeMake, vals };
    return page;
  })();

  // ================================================================ 变一变
  const CHANGE = (() => {
    const LEVELS = [
      { pre: '平均数、中位数、极差、方差', n: 6, add: '抽一张变化牌（全员加几，或全员乘 2），判断四个指标各怎么变。' },
      { pre: '平均数、中位数、极差、方差', n: 6, add: '花样变多了：添一个数、去掉两头、向中心靠拢，或者两组合一组。' },
      { pre: '平均数、中位数、极差、方差', n: 6, add: '连环变化！两张牌按顺序做，先算第一张，再算第二张。' },
      { pre: '平均数、中位数、极差、方差', n: 6, add: '不给点图了，只看公式「新数据 = 原数据 × a + b」。乘 a 四个量一起缩伸（方差变 a² 倍），加 b 只搬动中心。' },
      { pre: '平均数、中位数、极差、方差', n: 6, timer: 20, add: '限时综合战！前面各种变化牌随机混出，每题 20 秒倒计时。' },
    ];
    const A = C.Axis(360, 1560, 560, 0, 16);
    const Q = ['平均数', '中位数', '极差', '方差'], CH = ['变大', '不变', '变小'];
    const COLX = [420, 780, 1140, 1500];
    const st = { pick: [-1, -1, -1, -1], mv: new Val(0, 6), t0: 0, res: new Val(0, 6) };
    let API = null;
    const stat = v => [K.mean(v), K.median(v), K.range(v), K.variance(v)];
    const dirOf = (a, b) => Math.abs(b - a) < 1e-9 ? 1 : b > a ? 0 : 2;
    const CARDS = {
      add: a => ({ name: `每个数都加 ${a}`, f: v => v.map(x => x + a), why: '整排点一起往右搬家：中心跟着挪，散开宽窄一点没变。' }),
      mul: () => ({ name: '每个数都乘 2', f: v => v.map(x => x * 2), why: '每个点离 0 的距离全翻倍：中心翻倍，点与点也被拉宽（极差 2 倍，方差 4 倍）。' }),
      addMean: () => ({ name: '添一个等于平均数的数', f: v => v.concat([K.mean(v)]), why: '新点刚好落在支点上：平均数不动；它离平均数为 0，拉低了整体方差。' }),
      addFar: () => ({ name: '添一个极端大数（16）', f: v => v.concat([16]), why: '加进一个极端大数：平均数被拉偏，极差、方差猛增；中位数最多挪一点。' }),
      trim: () => ({ name: '去掉最大和最小的各一个', f: v => { const s = v.slice().sort((x, y) => x - y); return s.slice(1, -1); }, why: '砍掉最大和最小：正中间不变所以中位数不变，首尾跨度（极差）不会变大。' }),
      shrink: () => ({ name: '每个数都往平均数靠近一半', f: v => { const m = K.mean(v); return v.map(x => (x + m) / 2); }, why: '全员往支点靠拢一半：平均数不动，极差减半，方差变成四分之一。' }),
      merge: w => ({ name: `再来一组：${w.join('、')}，两组合成一组`, f: v => v.concat(w), extra: w, why: '两批数合到一块后，按新的一整组重新算。' }),
    };
    function baseData() { let v; do { v = Array.from({ length: 5 }, () => K.rnd(1, 7)); } while (new Set(v).size < 3); return v; }
    function gen(lv) {
      const v = baseData();
      let cards;
      const pickL2 = () => { const k = K.pick(['addMean', 'addFar', 'trim', 'shrink', 'merge']); return k === 'merge' ? CARDS.merge(Array.from({ length: 3 }, () => K.rnd(1, 12))) : CARDS[k](); };
      if (lv === 0) cards = [K.chance(0.5) ? CARDS.add(K.rnd(2, 6)) : CARDS.mul()];
      else if (lv === 1) cards = [pickL2()];
      else if (lv === 2) cards = K.chance(0.5) ? [CARDS.mul(), CARDS.add(K.rnd(1, 3))] : [CARDS.add(K.rnd(1, 3)), CARDS.mul()];
      else if (lv === 3) { const a = K.pick([2, 3]), b = K.rnd(1, 4); cards = [{ name: `新数据 = 原数据 × ${a} + ${b}`, f: x => x.map(y => y * a + b), why: `乘 ${a} 让平均数、中位数、极差变 ${a} 倍，方差变 ${a * a} 倍；再加 ${b} 只让平均数和中位数跟着加。` }]; }
      else cards = [K.pick([() => CARDS.add(K.rnd(2, 5)), () => CARDS.mul(), pickL2, pickL2])()];
      let w = v; cards.forEach(cd => { w = cd.f(w); });
      const s0 = stat(v), s1 = stat(w);
      return { lv, v, w, cards, ans: s0.map((x, i) => dirOf(x, s1[i])), s0, s1, key: v.join() + cards.map(c0 => c0.name).join() };
    }
    function show(q, api) { API = api; st.pick = [-1, -1, -1, -1]; st.mv.snap(0); st.res.snap(0); st.t0 = now(); }
    function hide() { st.res.to(0); }
    function reveal(q, ok, info, api) {
      st.mv.to(1, 0.2); st.res.to(1, 0.2);
      const line = Q.map((n, i) => `${n}${CH[q.ans[i]]}`).join('，');
      if (ok) api.say(`答对啦！${line}。`, 'green');
      else api.say(info.timeout ? `时间到了。答案是${line}。${q.cards[q.cards.length - 1].why}` : `没全对，答案是${line}。${q.cards.length === 1 ? q.cards[0].why : '分两步想：先' + q.cards[0].name + '，再' + q.cards[1].name + '。'}`, 'peach');
      return 1.4;
    }
    function demo(q, api) {
      let t = 0.6;
      q.ans.forEach((ai, i) => { const [x, y] = btnXY(i, ai); api.hand.to([x, y + 14], t); api.hand.press(t + 0.7); api.at(t + 0.8, () => { st.pick[i] = ai; }); t += 1.1; });
      api.at(t, () => { st.mv.to(1); st.res.to(1); api.say(`四个指标选好后，点会动起来：${Q.map((n, i) => n + CH[q.ans[i]]).join('，')}。`, 'green'); });
      return t + 1.6;
    }
    const btnXY = (i, j) => [COLX[i], 720 + j * 62];
    function down(x, y, api) {
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const [bx, by] = btnXY(i, j); if (Math.abs(x - bx) < 80 && Math.abs(y - by) < 26) { st.pick[i] = j; if (st.pick.every(p => p >= 0)) api.at(0.4, () => { if (api.phase === 'ask' && st.pick.every(p => p >= 0)) api.submit(st.pick.every((p, k) => p === api.q.ans[k]), {}); }); return true; } }
      return true;
    }
    function cursor(x, y) { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const [bx, by] = btnXY(i, j); if (Math.abs(x - bx) < 80 && Math.abs(y - by) < 26) return 'pointer'; } return null; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      const km = clamp(st.mv.x, 0, 1);
      const hidePic = q.lv === 3 && km < 0.5;
      pill(c, (q.cards.length > 1 ? '变化牌：先「' + q.cards[0].name + '」，再「' + q.cards[1].name + '」' : '变化牌：' + q.cards[0].name), 960, 350, { size: 32, fill: 'cream', alpha: a, seed: 3060, weight: 600 });
      if (hidePic) { text(c, `原来的数：${q.v.join('、')}`, 960, 470, { size: 40, weight: 600, alpha: a }); text(c, '（这关不给点图，靠脑子想）', 960, 530, { size: 26, color: K.soft(0.4), alpha: a }); }
      else {
        C.drawAxis(c, A, { step: 1, major: 2, alpha: a });
        const v0 = q.v.concat(q.cards.some(cd => cd.extra) ? q.cards.find(cd => cd.extra).extra : []), wv = q.w;
        // 原来的点 → 新的点（按排好的顺序一一对应；多出来的长出来、少了的淡下去）
        const s0 = q.v.slice().sort((x, y) => x - y), s1 = wv.slice().sort((x, y) => x - y);
        const p0 = C.stack(A, s0, 13, { gap: 1 }), p1 = C.stack(A, s1, 13, { gap: 1 });
        if (km < 0.99) s0.forEach((v, i) => C.dot(c, p0[i][0], p0[i][1], 13, 'sky', { alpha: a * (1 - km), sh: 0, lw: 1.6 }));
        if (km > 0.01) s1.forEach((v, i) => { const j = Math.min(i, s0.length - 1); C.dot(c, I.lerp(p0[j][0], p1[i][0], ease(km)), I.lerp(p0[j][1], p1[i][1], ease(km)), 13, 'peach', { alpha: a * Math.min(1, km * 1.5), sh: 0, lw: 1.6 }); });
        const ex = q.cards.find(cd => cd.extra);
        if (ex && km < 0.5) { const pe = C.stack(A, ex.extra, 13, { y: A.y - 120 }); ex.extra.forEach((v, i) => C.dot(c, pe[i][0], pe[i][1], 13, 'mint', { alpha: a * (1 - km * 2), sh: 0, lw: 1.6 })); }
        void v0;
      }
      const kr = clamp(st.res.x, 0, 1) * a;
      Q.forEach((n, i) => {
        text(c, n, COLX[i], 640, { size: 32, weight: 600, alpha: a });   // 第 27 条：量名和提示小字上提，不压第一排按钮的上沿
        if (api.hint()) text(c, ['支点在哪', '正中间那个', '最大减最小', '散得多开'][i], COLX[i], 673, { size: 20, color: I.mix('cobalt', 'ink', 0.3), alpha: a });
        if (kr > 0.01) text(c, `${f1(q.s0[i])} → ${f1(q.s1[i])}`, COLX[i] + 120, 640, { size: 22, alpha: kr, color: K.soft(0.3), align: 'left' });
        CH.forEach((ch, j) => {
          const [x, y] = btnXY(i, j), on = st.pick[i] === j, right = kr > 0.5 && q.ans[i] === j;
          card(c, x, y, 150, 50, { fill: on ? 'cream' : 'paper', r: 25, sh: on ? 0.7 : 0.3, lw: 2.2, seed: 3070 + i * 3 + j, alpha: a });
          text(c, ch, x, y + 1, { size: 26, weight: on ? 600 : 400, alpha: a });
          if (right) { c.save(); c.globalAlpha *= kr; I.dashed(c, I.closed(I.rrectPts(x - 84, y - 33, 168, 66, 33), 0), 'green', 3, 10, 6, 3090 + i); c.restore(); }
        });
      });
    }
    function icon(c) { pill(c, '每个数都乘 2', 0, -40, { size: 30, fill: 'cream', seed: 3095 }); text(c, '平均数　变大 / 不变 / 变小', 0, 40, { size: 26 }); }
    const page = GAME.make({
      key: 'r2full-m10-change', name: '变一变', sound: false,
      what: '目标：一整批数【一起变化】时，一眼判断平均数、中位数、极差、方差怎么动。',
      how: lv => lv === 3 ? '玩法：看清公式，给四个指标分别选「变大 / 不变 / 变小」，选完自动揭晓。' : '玩法：看清变化牌，给四个指标分别选「变大 / 不变 / 变小」，选完自动揭晓。',
      levels: LEVELS, main: 5,
      doneText: '遇到加几、乘几、添数、去两头，不用硬算就知道四个指标怎么变，高考 5 分选择题稳稳拿。',
      hintText: () => '四个指标下方标出各自管什么',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, cursor, icon,
      msgY: 920, pipY: 970, nextBtn: [1650, 920], timerAt: () => [960, 405, 520],
      finalIcon: c => icon(c),
    });
    page.test.change = { st, gen, stat, CARDS };
    return page;
  })();

  // ================================================================ 抓一抓
  const GRAB = (() => {
    const LEVELS = [
      { pre: '样本和总体、平均数', n: 4, k: 5, maxW: 3, add: '先拉括号猜范围：每把抓 5 个球，平均数大多会落在哪一段？点「抓 20 把」，有 14 把以上落进括号就过关（最宽 3）。' },
      { pre: '样本和总体、平均数', n: 4, k: 20, maxW: 1.5, add: '每把改成抓 20 个球！抓得多，各把平均数挤得更紧，括号最宽也缩到 1.5。' },
      { pre: '样本和总体、标准差', n: 4, k: 5, maxW: 4, spread: true, add: '换了一罐更散的球（1 到 9 一样多），每把抓 5 个，括号最宽放宽到 4。' },
      { pre: '样本和总体', n: 4, k: 10, maxW: 2.5, cover: true, adv: true, add: '进阶挑战：罐子盖住了！只凭抓出的一把（10 个球），拉括号框住整罐平均数（最宽 2.5），再揭开验证。' },
    ];
    const JX = 330, JY = 610, JW = 360, JH = 400;
    const A = C.Axis(740, 1720, 790, 0, 10), BY = 670;   // 第 27 条：整块上提 30，「整罐 x」签不和下面两行的「这次没对上」叠在一起
    const st = { L: 3, R: 5, drag: null, means: [], t0: -9, pick: [], cov: new Val(1, 6), res: new Val(0, 6) };
    const grabBtn = mkBtn('抓 20 把', 1600, 470, () => { if (API && API.phase === 'ask') api0(); });
    let API = null;
    function api0() { API.submit(evalQ(API.q), {}); }
    function jar(lv, d) { const base = LEVELS[lv].spread ? [...Array(99)].map((_, i) => 1 + (i % 9)).concat([5]) : M10P.JAR1; return base.map(v => v + d); }
    function gen(lv) {
      const d = K.rnd(-1, 1), J = jar(lv, d), m = K.mean(J);
      const draws = Array.from({ length: 20 }, () => K.mean(Array.from({ length: LEVELS[lv].k }, () => K.pick(J))));
      const one = Array.from({ length: LEVELS[lv].k }, () => K.pick(J));
      return { lv, d, J, m, draws, one, key: 'g' + lv + d + draws.join() };
    }
    function evalQ(q) {
      if (LEVELS[q.lv].cover) return st.L <= q.m + 1e-9 && st.R >= q.m - 1e-9;
      return q.draws.filter(x => x >= st.L - 1e-9 && x <= st.R + 1e-9).length >= 14;
    }
    function show(q, api) {
      API = api; st.means = []; st.res.snap(0); st.cov.snap(LEVELS[q.lv].cover ? 1 : 0);
      st.L = 1; st.R = 2; grabBtn.label = LEVELS[q.lv].cover ? '揭开罐子' : '抓 20 把'; grabBtn.w = S.measure(grabBtn.label, 32, 600) + 64; grabBtn.show(true, 0.4);
      st.balls = q.J.slice(0, 100).map(v => ({ v, col: ['sky', 'mint', 'peach', 'pink', 'yellow'][((v % 5) + 5) % 5] }));
    }
    function hide() { grabBtn.show(false); st.res.to(0); }
    function reveal(q, ok, info, api) {
      grabBtn.show(false); st.t0 = now(); st.res.to(1);
      if (LEVELS[q.lv].cover) {
        st.cov.to(0, 0.2);
        api.at(0.9, () => api.say(ok ? `答对啦！整罐平均数是 ${f1(q.m)}，刚好落进你的括号里。` : `没框住：整罐平均数是 ${f1(q.m)}。只抓一把难免偏一点，括号要留足余量。`, ok ? 'green' : 'peach'));
        return 1.4;
      }
      st.means = q.draws.slice();
      const inN = q.draws.filter(x => x >= st.L - 1e-9 && x <= st.R + 1e-9).length;
      api.at(1.9, () => api.say(ok ? `答对啦！20 把里有 ${inN} 把落进括号。` : `差一点：20 把里只有 ${inN} 把落进括号（需要 14 把）。它们都围着整罐平均数 ${f1(q.m)} 打转，括号对准那儿。`, ok ? 'green' : 'peach'));
      return 2.2;
    }
    function demo(q, api) {
      const L = LEVELS[q.lv], c0 = LEVELS[q.lv].cover ? K.mean(q.one) : q.m, w = L.maxW;
      let t = 0.6;
      api.hand.to([A.X(st.L), BY], t); api.hand.down(t + 0.6); api.at(t + 0.7, () => { st.anim = ['L', st.L, c0 - w / 2, now()]; }); api.hand.to([A.X(c0 - w / 2), BY], t + 0.7); api.hand.up(t + 1.5); t += 1.9;
      api.hand.to([A.X(st.R), BY], t); api.hand.down(t + 0.6); api.at(t + 0.7, () => { st.anim = ['R', st.R, c0 + w / 2, now()]; }); api.hand.to([A.X(c0 + w / 2), BY], t + 0.7); api.hand.up(t + 1.5); t += 1.9;
      api.hand.to([grabBtn.pos.x, grabBtn.pos.y + 10], t); api.hand.press(t + 0.8);
      api.at(t + 0.9, () => { st.L = c0 - w / 2; st.R = c0 + w / 2; reveal(q, true, {}, api); });
      return t + 3.2;
    }
    function update() { if (st.anim) { const [k, a0, b, t0] = st.anim, e = ease((now() - t0) / 0.8); st[k] = I.lerp(a0, b, e); if (e >= 1) st.anim = null; } }
    function down(x, y, api) {
      if (grabBtn.hit(x, y)) { grabBtn.press(); return true; }
      if (Math.abs(y - BY) < 50) { if (Math.abs(x - A.X(st.L)) < 34) { st.drag = 'L'; return true; } if (Math.abs(x - A.X(st.R)) < 34) { st.drag = 'R'; return true; } }
      return true;
    }
    function move(x, y, api) {
      if (!st.drag) return;
      const L = LEVELS[api.lv], v = clamp(Math.round(A.unX(x) * 10) / 10, A.lo, A.hi);
      if (st.drag === 'L') st.L = clamp(v, Math.max(A.lo, st.R - L.maxW), st.R - 0.2);
      else st.R = clamp(v, st.L + 0.2, Math.min(A.hi, st.L + L.maxW));
    }
    function up() { st.drag = null; }
    function cursor(x, y) { if (grabBtn.hit(x, y)) return 'pointer'; if (Math.abs(y - BY) < 50 && (Math.abs(x - A.X(st.L)) < 34 || Math.abs(x - A.X(st.R)) < 34)) return 'ew-resize'; return null; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      const L = LEVELS[q.lv];
      C.drawJar(c, JX, JY, JW, JH, st.balls || [], { alpha: a, cover: clamp(st.cov.x, 0, 1) });
      text(c, `每把抓 ${L.k} 个（抓完放回去）`, JX, JY + JH / 2 + 46, { size: 26, weight: 600, alpha: a });
      C.drawAxis(c, A, { step: 1, major: 1, alpha: a, avoid: (clamp(st.res.x, 0, 1) > 0.01 || (api.hint() && !L.cover)) ? A.X(q.m) : null });
      text(c, L.cover ? '整罐的平均数在哪一段？' : '每一把的平均数', 740, 470, { size: 26, color: K.soft(0.3), align: 'left', alpha: a });
      if (L.cover) {
        const ov = K.mean(q.one);
        q.one.forEach((v, i) => { C.dot(c, 780 + i * 46, 540, 18, 'yellow', { alpha: a, sh: 0.3, lw: 1.8 }); text(c, fmt(v), 780 + i * 46, 541, { size: 18, weight: 600, alpha: a }); });
        text(c, `这一把的平均数 ${f1(ov)}`, 1260, 540, { size: 26, align: 'left', alpha: a });
        C.dot(c, A.X(ov), A.y - 16, 13, 'yellow', { alpha: a });
      }
      // 括号
      const xl = A.X(st.L), xr = A.X(st.R);
      c.save(); c.globalAlpha *= a; c.fillStyle = I.rgba('coral', 0.12); c.fillRect(xl, BY, xr - xl, A.y - BY);
      I.line(c, [[xl, BY + 14], [xl, BY], [xr, BY], [xr, BY + 14]], 'coral', 4.4, 3100);
      for (const x of [xl, xr]) { const hp = new Path2D(); hp.arc(x, BY, 16, 0, 7); S.shadow(c, hp, 0.5); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(hp); }
      text(c, `${f1(st.L)} 到 ${f1(st.R)}，宽 ${f1(st.R - st.L)}（最宽 ${L.maxW}）`, (xl + xr) / 2, BY - 34, { size: 24, color: I.mix('coral', 'ink', 0.35) });
      c.restore();
      // 抓出来的 20 个平均数一个一个落下来
      const T = now() - st.t0, ps = C.stack(A, st.means, 9, { gap: 1 });
      st.means.forEach((v, i) => { const k = clamp((T - i * 0.08) / 0.35, 0, 1); if (k < 0.01) return; const inn = v >= st.L - 1e-9 && v <= st.R + 1e-9; C.dot(c, I.lerp(JX, ps[i][0], ease(k)), I.lerp(JY - 200, ps[i][1], ease(k)), 9, inn ? 'mint' : 'coral', { alpha: a, sh: 0, lw: 1.4 }); });
      const kr = clamp(st.res.x, 0, 1) * a;
      if (kr > 0.01 || (api.hint() && !L.cover)) C.fulcrum(c, A.X(q.m), A.y + 6, { k: Math.max(kr, api.hint() && !L.cover ? a : 0), size: 16, label: `整罐 ${f1(q.m)}` });
    }
    function icon(c) { C.drawJar(c, -110, 0, 160, 180, M10P.JAR1.slice(0, 40).map(v => ({ v })), {}); const Ai = C.Axis(30, 200, 60, 1, 9); C.drawAxis(c, Ai, { labels: false }); [4.6, 5, 5.2, 4.8, 5.4].forEach((v, i) => C.dot(c, Ai.X(v), 48 - (i % 2) * 14, 6, 'mint', { sh: 0, lw: 1 })); }
    const page = GAME.make({
      key: 'r2full-m10-grab', name: '抓一抓', sound: false,
      what: '目标：用一把（样本）猜整罐（总体），心里有数会差多远，感受【抓得越多越稳】。',
      how: lv => LEVELS[lv].cover ? '玩法：只看这一把，拖两个黄点框出整罐平均数范围，再点「揭开罐子」。' : '玩法：拖两个黄点框出每把平均数的落点范围，再点「抓 20 把」。',
      levels: LEVELS, main: 3,
      advLabel: '进阶：盲猜整罐',
      doneText: '明白一把的平均数会围着整罐平均数晃，对误差范围心里有数，也懂每把抓越多晃得越小。',
      hintText: lv => LEVELS[lv].cover ? '数轴上标出这一把的平均数（黄点）' : '数轴上先标出整罐的真实平均数',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, move, up, cursor, icon, update, btns: [grabBtn],
      msgY: 920, pipY: 970, nextBtn: [1650, 920],
      finalIcon: c => icon(c),
    });
    page.test.grab = { st, gen, evalQ, LEVELS };
    return page;
  })();

  // ================================================================ 选一选
  const PICK = (() => {
    const O1 = ['看中心：平均谁更高', '看分散：谁更稳'], O2 = O1.concat(['看最坏的情况']), O3 = O2.concat(['看抽了多少样本']), O5 = ['看平均数', '看中位数'];
    const LEVELS = [
      { pre: '两个问题，五个指标', n: 6, add: '看一个生活里的真实场景，先判断该比「中心」还是比「稳不稳」。' },
      { pre: '两个问题，五个指标', n: 6, add: '新增选项「看最坏的情况」：有些事平时怎样无所谓，最怕的就是最糟那一次。' },
      { pre: '样本和总体', n: 6, add: '新增选项「看抽了多少样本」：拿几个人就代表所有人？样本太少根本靠不住。' },
      { pre: '两个问题，五个指标', n: 6, add: '同样两份数据，只要你的目的变了，最好的选择也会完全反过来！' },
      { pre: '中位数、五个指标', n: 6, add: '该看平均数还是中位数？小心藏在里面的极端大数。' },
    ];
    const D = (name, vals) => ({ name, vals });
    const POOL = [
      [
        { q: '小林要从两条路里挑一条每天上学。两条路平均都要 20 分钟：一条每天差不多，一条有时 10 分钟、有时 35 分钟。他最怕迟到，主要该比什么？', o: O1, a: 1, d: [D('第一条', [19, 20, 21, 20, 20]), D('第二条', [10, 35, 15, 25, 15])], why: '两条路平均用时一样，差在稳不稳：第一条更稳，不容易迟到。' },
        { q: '两个班这次数学考试，想知道哪个班整体考得更好，主要该比什么？', o: O1, a: 0, d: [D('一班', [70, 75, 80, 85, 90]), D('二班', [62, 70, 76, 80, 92])], why: '比整体水平看中心：一班平均 80，二班平均 76。' },
        { q: '射箭队派人比赛，只要稳稳射到 8 环以上就晋级。甲平均 8.6 环、发挥很稳；乙平均 8.8 环、时高时低。主要该比什么？', o: O1, a: 1, d: [D('甲', [8.4, 8.6, 8.8, 8.5, 8.7]), D('乙', [7.2, 9.8, 8.0, 10, 9.0])], why: '要稳稳过线，比的是谁更稳（分散）：甲次次都在 8 环以上。' },
        { q: '两家面包店都标着每个重 100 克。想知道哪家给的分量更足，主要该比什么？', o: O1, a: 0, d: [D('东家', [98, 99, 97, 100, 98]), D('西家', [101, 100, 102, 100, 101])], why: '分量足不足看中心：东家平均 98.4 克，西家平均 100.8 克。' },
        { q: '两台机器灌装饮料，平均都是 500 毫升。想挑一台每瓶装得最均匀的，主要该比什么？', o: O1, a: 1, d: [D('A 机', [499, 500, 501, 500, 500]), D('B 机', [490, 510, 495, 505, 500])], why: '平均一样，要每瓶均匀，比的是分散程度。' },
        { q: '想知道今年七月是不是比去年七月更热，主要该比每天最高气温的什么？', o: O1, a: 0, d: [D('去年', [30, 32, 31, 33, 29]), D('今年', [32, 34, 33, 35, 31])], why: '比整体热不热看中心：今年平均高了 2 度。' },
      ],
      [
        { q: '明天大考绝对不能迟到，出门只留了 30 分钟。两条路平均都是 20 分钟：最堵的时候一条 25 分钟，一条 40 分钟。主要该看什么？', o: O2, a: 2, d: [D('第一条', [18, 20, 25, 19, 18]), D('第二条', [12, 15, 40, 18, 15])], why: '绝不能迟到要看最坏的情况：第二条最堵要 40 分钟，会误考。' },
        { q: '学校小卖部每天进面包，想保证基本不卖断货，主要该看每天销量的什么？', o: O2, a: 2, d: [D('每天卖出', [40, 45, 38, 60, 42])], why: '不想卖断货，得照需求最多的那天备货：看最坏的情况。' },
        { q: '比较两个班这次的平均成绩谁更高，主要该看什么？', o: O2, a: 0, d: [D('一班', [72, 80, 85, 78, 75]), D('二班', [70, 74, 79, 77, 73])], why: '比平均成绩，直接看中心。' },
        { q: '冬天出门旅游一周，决定带多厚的衣服，主要该看这一周气温的什么？', o: O2, a: 2, d: [D('一周气温', [5, 3, -6, 4, 2])], why: '衣服得扛得住最冷那天，要看最坏的情况。' },
        { q: '两位选手平均都是 8 环，想派一个发挥更稳的上场，主要该看什么？', o: O2, a: 1, d: [D('甲', [7.8, 8, 8.2, 8, 8]), D('乙', [6, 10, 7, 9, 8])], why: '平均一样，要稳，看分散程度。' },
        { q: '医生想知道某种药，普通病人吃了大概多久起效，主要该看什么？', o: O2, a: 0, d: [D('见效小时', [2, 3, 3, 4, 3])], why: '问「普通病人大概多久」，看中心。' },
      ],
      [
        { q: '两个工厂抽检零件：甲厂只抽了 5 个都合格，乙厂抽了 500 个有 2 个不合格。判断谁更可靠前，先该看什么？', o: O3, a: 3, d: null, why: '只抽 5 个太少，说明不了什么，得先看抽了多少样本。' },
        { q: '有人问了 3 个同学都说爱吃辣，就下结论「全校都爱吃辣」。这话靠不靠谱，先该看什么？', o: O3, a: 3, d: null, why: '才问了 3 个人就代表全校，样本太少了。' },
        { q: '两种灯泡各抽了 50 个测寿命，想知道哪种平均更耐用，主要该看什么？', o: O3, a: 0, d: [D('甲种（百小时）', [10, 11, 12, 11, 10]), D('乙种（百小时）', [12, 13, 12, 14, 13])], why: '样本量够了，比平均寿命直接看中心。' },
        { q: '新闻说「抽查了 2 家店都没涨价」，就说全市物价没涨。先该看什么？', o: O3, a: 3, d: null, why: '全市那么多店才抽 2 家，样本太少靠不住。' },
        { q: '两批零件平均尺寸都合格，想挑一批大小最整齐的，主要该看什么？', o: O3, a: 1, d: [D('第一批', [9.9, 10, 10.1, 10, 10]), D('第二批', [9.5, 10.5, 9.8, 10.2, 10])], why: '挑最整齐、误差最小的，看分散程度。' },
        { q: '电梯标「限载 13 人」，设计承重时要看乘客体重的什么？', o: O3, a: 2, d: null, why: '电梯安全得扛得住最重的那批人，看最坏的情况。' },
      ],
      [
        { q: '甲平均 8 环、很稳；乙平均 8.5 环、时高时低。只要射到 7 环就能晋级，求稳派谁？', o: ['派甲', '派乙'], a: 0, d: [D('甲', [7.8, 8, 8.2, 8, 8]), D('乙', [6.5, 10, 7, 9.5, 9.5])], why: '求稳看分散：甲次次过 7 环，乙有时会掉到 7 环以下。' },
        { q: '还是这俩人（甲平均 8 环很稳；乙平均 8.5 环波动大）。现在大比分落后，最后一箭必须射 10 环才能翻盘，派谁？', o: ['派甲', '派乙'], a: 1, d: [D('甲', [7.8, 8, 8.2, 8, 8]), D('乙', [6.5, 10, 7, 9.5, 9.5])], why: '搏极限高分：甲几乎射不到 10 环，乙波动大反倒有机会冲一冲。' },
        { q: '两条路：A 每天稳稳 25 分钟；B 平均 20 分钟，但偶尔堵到 40 分钟。明天大考只留 30 分钟，绝不能迟到，走哪条？', o: ['走 A', '走 B'], a: 0, d: [D('A', [24, 25, 26, 25, 25]), D('B', [15, 16, 40, 15, 14])], why: '绝不能迟到要防最坏情况：B 一旦堵车 40 分钟就来不及了。' },
        { q: '还是这两条路（A 每天稳稳 25 分钟；B 平均 20 分钟，偶尔堵到 40）。平时通勤想一年下来总用时最少，走哪条？', o: ['走 A', '走 B'], a: 1, d: [D('A', [24, 25, 26, 25, 25]), D('B', [15, 16, 40, 15, 14])], why: '算一整年的总耗时看中心：B 平均省 5 分钟。' },
        { q: '两所学校近五年最低分平均都是 600：A 校在 598 到 602 之间，B 校在 585 到 616 之间。你考了 605 想求稳，报哪所？', o: ['报 A 校', '报 B 校'], a: 0, d: [D('A 校', [598, 601, 600, 599, 602]), D('B 校', [585, 616, 590, 614, 595])], why: '605 高过 A 校近五年每一年，五年全都能稳进。' },
        { q: '还是这两所学校（A 校 598–602，B 校 585–616）。你考了 596，比平均低一点，报哪所机会大？', o: ['报 A 校', '报 B 校'], a: 1, d: [D('A 校', [598, 601, 600, 599, 602]), D('B 校', [585, 616, 590, 614, 595])], why: 'A 校五年都够不着；B 校波动大，反倒有三年进得去。' },
      ],
      [
        { q: '一家公司招聘写「平均月薪 1 万」，其实老板一个人拿得特别多。想知道普通员工大概拿多少，该看什么？', o: O5, a: 1, d: [D('月薪（千元）', [4, 5, 5, 6, 6, 7, 40])], why: '老板工资把平均拉高了，看中位数才知道普通员工的真实水平。' },
        { q: '一个班的身高分布很均匀，没有特别高或特别矮的。想用一个数代表全班身高，通常看什么？', o: O5, a: 0, d: [D('身高（厘米）', [150, 155, 158, 160, 162, 165, 170])], why: '分布对称、没极端值时，平均数和中位数差不多，习惯看平均数。' },
        { q: '一个小区的房价里混着几套天价豪宅。想知道普通房子大概多少钱，该看什么？', o: O5, a: 1, d: [D('房价（百万）', [2, 2.5, 3, 3, 3.5, 12, 15])], why: '豪宅会把平均价拉高，看中位数更贴近普通房。' },
        { q: '这一周每天气温都很平稳，没有反常降温或暴热。想说这周平均有多暖和，看什么？', o: O5, a: 0, d: [D('气温', [18, 20, 21, 19, 22, 20, 21])], why: '没有极端值，直接看平均数就行。' },
        { q: '同学们一周刷手机的时间，大多是一两小时，但有两个人刷了二十多小时。想知道普通同学刷多久，看什么？', o: O5, a: 1, d: [D('小时', [1, 1, 2, 2, 2, 3, 22, 25])], why: '混进了两个极端大数，看中位数不被带偏。' },
        { q: '聚餐一共花了 600 元，要算 AA 制每人平摊多少钱，看什么？', o: O5, a: 0, d: null, why: '平摊总账必须看平均数：总花销 ÷ 人数。' },
      ],
    ];
    const decks = POOL.map(() => []);
    const st = { pick: -1, res: new Val(0, 6), cardV: new Val(0, 8, 0.7) };
    function gen(lv) { if (!decks[lv].length) decks[lv] = K.shuffle(POOL[lv].map((_, i) => i)); const i = decks[lv].pop(); return { lv, ...POOL[lv][i], key: lv + '-' + i }; }
    const optXY = (q, j) => { const n = q.o.length, w = n >= 4 ? 380 : n === 3 ? 470 : 560; return [960 + (j - (n - 1) / 2) * (w + 24), 620, w]; };
    function show(q) { st.pick = -1; st.res.snap(0); st.cardV.snap(0); st.cardV.to(1); }
    function hide() { st.cardV.to(0); st.res.to(0); }
    function reveal(q, ok, info, api) { st.res.to(1, 0.2); api.say((ok ? '答对啦！' : `差一点，该选「${q.o[q.a]}」：`) + q.why, ok ? 'green' : 'peach'); return 1.2; }
    function demo(q, api) { const [x, y] = optXY(q, q.a); api.hand.to([x, y + 14], 0.6); api.hand.press(1.4); api.at(1.5, () => { st.pick = q.a; st.res.to(1); api.say(q.why, 'green'); }); return 2.4; }
    function down(x, y, api) { const q = api.q; for (let j = 0; j < q.o.length; j++) { const [bx, by, w] = optXY(q, j); if (Math.abs(x - bx) < w / 2 && Math.abs(y - by) < 40) { st.pick = j; api.submit(j === q.a, {}); return true; } } return true; }
    function cursor(x, y, api) { const q = api.q; for (let j = 0; j < q.o.length; j++) { const [bx, by, w] = optXY(q, j); if (Math.abs(x - bx) < w / 2 && Math.abs(y - by) < 40) return 'pointer'; } return null; }
    function draw(c, a, t, api) {
      const q = api.q; if (!q) return;
      const kc = clamp(st.cardV.x, 0, 1.1) * a;
      K.grow(c, 960, 430, kc, () => { card(c, 960, 430, 1660, 180, { fill: 'cream', r: 30, sh: 0.9, seed: 3200 }); K.para(c, q.q, 170, 372, 1580, { size: 32, weight: 600, lh: 1.4 }); });
      if (api.hint() && st.res.x < 0.01) text(c, '「整体 / 一般」→ 看中心；「稳 / 差不多」→ 看分散；「绝不能 / 最冷」→ 看最坏情况；「只问几个」→ 看样本量；极端值 → 中位数', 960, 700, { size: 22, color: I.mix('cobalt', 'ink', 0.3), alpha: a });
      const kr = clamp(st.res.x, 0, 1) * a;
      q.o.forEach((o, j) => {
        const [x, y, w] = optXY(q, j), on = st.pick === j;
        card(c, x, y, w, 76, { fill: on ? 'cream' : 'paper', r: 38, sh: on ? 0.9 : 0.5, seed: 3210 + j, alpha: a });
        text(c, o, x, y + 1, { size: 28, weight: on ? 600 : 400, alpha: a });
        if (kr > 0.5 && j === q.a) { c.save(); c.globalAlpha *= kr; I.dashed(c, I.closed(I.rrectPts(x - w / 2 - 10, y - 48, w + 20, 96, 46), 0), 'green', 3.4, 12, 8, 3220); c.restore(); }
      });
      if (kr > 0.01 && q.d) {
        const all = q.d.flatMap(r => r.vals), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08 || 1;
        q.d.forEach((r, j) => {
          const y = 760 + j * 66, Ar = C.Axis(560, 1500, y, lo - pad, hi + pad);
          c.save(); c.globalAlpha *= kr;
          c.fillStyle = I.col(I.mix('ink', 'bg', 0.8)); c.fillRect(Ar.x0, y, Ar.x1 - Ar.x0, 2);
          text(c, r.name, 540, y - 10, { size: 24, align: 'right', weight: 600 });
          r.vals.forEach(v => C.dot(c, Ar.X(v), y - 12, 11, 'sky', { sh: 0, lw: 1.4 }));
          const m = K.mean(r.vals); C.fulcrum(c, Ar.X(m), y + 2, { size: 10 });
          text(c, `平均 ${f1(m)}`, 1520, y - 10, { size: 22, align: 'left', color: K.soft(0.3) });
          c.restore();
        });
        text(c, '示意数据', 1780, 760, { size: 20, color: K.soft(0.45), alpha: kr, align: 'right' });
      }
    }
    function icon(c) { card(c, 0, -40, 320, 90, { fill: 'cream', r: 30, sh: 0.4, seed: 3230 }); text(c, '该看什么？', 0, -38, { size: 32, weight: 600 }); ['中心', '分散'].forEach((s, j) => pill(c, s, -80 + j * 160, 60, { size: 26, seed: 3231 + j })); }
    const page = GAME.make({
      key: 'r2full-m10-pick', name: '选一选', sound: false,
      what: '目标：碰上生活里的真实问题，先判断【该看哪个指标】，再拿主意。',
      how: () => '玩法：读上面的生活场景，点一个你觉得该看（或该选）的选项，再看数据和理由。',
      levels: LEVELS, main: 5,
      doneText: '以后拿主意前会先问一句：这事该看平均、看稳不稳、看最坏情况，还是先看样本够不够；有极端值时知道换中位数。',
      hintText: () => '题干下方给出关键词速查提示',
      gen: lv => gen(lv), show, hide, demo, reveal, draw, down, cursor, icon,
      msgY: 900, pipY: 968, nextBtn: [1650, 960], msgAt: () => 900,
      finalIcon: c => icon(c),
    });
    page.test.pick = { st, gen, POOL };
    return page;
  })();

  return { EST, MATCH, CHANGE, GRAB, PICK };
})();
