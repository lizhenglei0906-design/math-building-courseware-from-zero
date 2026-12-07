// F04 训练「拼一拼，正好装满」（结构稿 F04-12，选型卡 F-3）。主操作：拖放；点一下块转一转；要翻面的关有「翻面」按钮。
// 第 1–4 关：方格块拼满一个轮廓，题目由程序随机拼出来（一定拼得出）；第 5 关七巧板；第 6 关不许拖，看一眼点出哪两块正好装满。
// 判对：拼满了就对；每题可以放错几次（写在关卡卡片上），超过了这一题算没对上，画面演一遍怎么放。
'use strict';

const F04FILL = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, F = F4S, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const PI = Math.PI;

  const LEVELS = [
    { age: '3–4 岁', n: 4, tries: 2, add: '用两块拼图填满左边的框。框里画好了分界线，拼块也不用旋转。' },
    { age: '4–5 岁', n: 4, tries: 2, add: '变成三块拼图啦，有的需要先转方向。轻点一下拼块就能顺时针转四分之一圈。' },
    { age: '5–6 岁', n: 4, tries: 2, add: '框里的分界线藏起来了，只留外边框，试试自己找每块放哪儿。' },
    { age: '6–7 岁', n: 6, tries: 2, add: '这次有一块必须翻个面才放得进！先点中那块，再点「翻面」按钮。' },
    { age: '7–9 岁', n: 6, tries: 4, add: '七巧板登场！点一下转八分之一圈，平行四边形那块还能点「翻面」。' },
    { age: '7–9 岁', n: 6, tries: 0, add: '不许动手拖，纯靠脑子想：看一眼，点出哪两块合起来正好填满左边的框。' },
  ];
  const HOW = [
    '玩法：把右边的拼块拖进左边的框，正好填满就过关。',
    '玩法：把拼块拖进框里；轻点拼块可以旋转方向。',
    '玩法：把拼块拖进框里；轻点拼块可以旋转方向。',
    '玩法：拖进框里；轻点可旋转，先选中再按「翻面」能翻转。',
    '玩法：把七块都拖进左边的轮廓；轻点可旋转，平行四边形可以翻面。',
    '玩法：不动手拖，光看图！点出哪两块能正好拼满左边的框。',
  ];
  const COLS = ['sky', 'mint', 'peach', 'pink', 'yellow', 'lilac', 'coral'];

  // ---------------------------------------------------------------- 版面
  const BX = 560, BY = 590;                                   // 轮廓（板）的中心
  const U = 62;                                               // 方格边长
  const TRAY = { x0: 1040, x1: 1800, y0: 390, y1: 820 };

  // ---------------------------------------------------------------- 方格：拼出一个区域、判断能不能拼满
  const keyOf = (x, y) => x + ',' + y;
  const norm = cs => F.norm(cs);
  function variants(cs, flip) { return F.variants(cs, flip).map(v => v.cells); }
  function packRegion(names, maxW, maxH) {
    for (let tries = 0; tries < 400; tries++) {
      const occ = new Set(), pl = [];
      let ok = true;
      for (const name of names) {
        const v = K.pick(variants(F.LIB[name], false));
        if (!pl.length) { v.forEach(([x, y]) => occ.add(keyOf(x, y))); pl.push({ name, cells: v.map(q => q.slice()) }); continue; }
        const cands = [];
        for (const k of occ) {
          const [ox, oy] = k.split(',').map(Number);
          for (const [nx, ny] of [[ox + 1, oy], [ox - 1, oy], [ox, oy + 1], [ox, oy - 1]]) {
            if (occ.has(keyOf(nx, ny))) continue;
            for (const [cx, cy] of v) {
              const dx = nx - cx, dy = ny - cy, cs = v.map(([x, y]) => [x + dx, y + dy]);
              if (cs.every(([x, y]) => !occ.has(keyOf(x, y)))) cands.push(cs);
            }
          }
        }
        if (!cands.length) { ok = false; break; }
        const cs = K.pick(cands); cs.forEach(([x, y]) => occ.add(keyOf(x, y))); pl.push({ name, cells: cs });
      }
      if (!ok) continue;
      const all = pl.flatMap(p => p.cells), mx = Math.min(...all.map(c => c[0])), my = Math.min(...all.map(c => c[1]));
      pl.forEach(p => p.cells = p.cells.map(([x, y]) => [x - mx, y - my]));
      const w = Math.max(...all.map(c => c[0])) - mx + 1, h = Math.max(...all.map(c => c[1])) - my + 1;
      if (w <= maxW && h <= maxH && !hasHole(pl.flatMap(p => p.cells), w, h)) return { pl, w, h, region: pl.flatMap(p => p.cells) };
    }
    return null;
  }
  // 轮廓里不能有「洞」：从外圈往里灌，灌不到的空格就是洞
  function hasHole(cells, w, h) {
    const R = new Set(cells.map(([x, y]) => keyOf(x, y))), seen = new Set(), st0 = [[-1, -1]];
    while (st0.length) {
      const [x, y] = st0.pop(), k = keyOf(x, y);
      if (seen.has(k) || R.has(k) || x < -1 || y < -1 || x > w || y > h) continue;
      seen.add(k); st0.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = keyOf(x, y); if (!R.has(k) && !seen.has(k)) return true; }
    return false;
  }
  // 回溯：区域 region 能不能用 pieces（各自的格子）拼满；flip 允许翻面
  function canTile(region, pieces, flip) {
    const R = new Set(region.map(([x, y]) => keyOf(x, y)));
    const vs = pieces.map(p => variants(p, flip));
    const used = pieces.map(() => false), occ = new Set();
    const cellsSorted = region.slice().sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    function rec() {
      const first = cellsSorted.find(([x, y]) => !occ.has(keyOf(x, y)));
      if (!first) return used.every(Boolean);
      for (let i = 0; i < pieces.length; i++) {
        if (used[i]) continue;
        for (const v of vs[i]) {
          const a = v.slice().sort((p, q) => p[1] - q[1] || p[0] - q[0])[0];
          const dx = first[0] - a[0], dy = first[1] - a[1];
          const cs = v.map(([x, y]) => [x + dx, y + dy]);
          if (cs.every(([x, y]) => R.has(keyOf(x, y)) && !occ.has(keyOf(x, y)))) {
            cs.forEach(([x, y]) => occ.add(keyOf(x, y))); used[i] = true;
            if (rec()) return true;
            cs.forEach(([x, y]) => occ.delete(keyOf(x, y))); used[i] = false;
          }
        }
      }
      return false;
    }
    return rec();
  }

  // ---------------------------------------------------------------- 七巧板：标准正方形的拆法（单位：大正方形边长 4）
  const TG = {
    big: [[0, 0], [4, 0], [2, 2]], mid: [[4, 2], [4, 4], [2, 4]], small: [[4, 0], [4, 2], [3, 1]],
    sq: [[2, 2], [3, 1], [4, 2], [3, 3]], par: [[0, 4], [1, 3], [3, 3], [2, 4]],
  };
  const SQUARE = [
    { t: 'big', p: [[0, 0], [4, 0], [2, 2]] }, { t: 'big', p: [[0, 0], [2, 2], [0, 4]] },
    { t: 'small', p: [[4, 0], [4, 2], [3, 1]] }, { t: 'sq', p: [[2, 2], [3, 1], [4, 2], [3, 3]] },
    { t: 'small', p: [[2, 2], [3, 3], [1, 3]] }, { t: 'par', p: [[0, 4], [1, 3], [3, 3], [2, 4]] },
    { t: 'mid', p: [[4, 2], [4, 4], [2, 4]] },
  ];
  // 其余几张图：从正方形里把一两块整块挪到外面（挪出去的那块和别的块共一条边），所以一定拼得出
  const moved = (list, i, np) => list.map((s, j) => j === i ? { t: s.t, p: np } : s);
  const FIGS = [
    SQUARE,
    moved(SQUARE, 0, [[0, 4], [4, 4], [2, 6]]),                                       // 上面缺一个角，下面多一个尖：往下的箭头
    moved(SQUARE, 1, [[4, 0], [6, 2], [4, 4]]),                                       // 往右的箭头
    moved(moved(SQUARE, 0, [[0, 4], [4, 4], [2, 6]]), 1, [[4, 0], [6, 2], [4, 4]]),  // 两块都挪
    moved(SQUARE, 6, [[0, 0], [2, 0], [0, -2]]),                                      // 右下角挪到左上角上面
  ];
  const cen = pts => [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
  function tgPts(type, rot, flip, scale) {
    const base = TG[type], [cx, cy] = cen(base), a = rot * PI / 4, co = Math.cos(a), si = Math.sin(a);
    return base.map(([x, y]) => { let px = x - cx, py = y - cy; if (flip) px = -px; return [(px * co - py * si) * scale, (px * si + py * co) * scale]; });
  }
  const sameSet = (A, B, tol = 3) => A.length === B.length && A.every(p => B.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < tol));
  // 每块在标准拆法里的朝向，找出能落进某个槽的 rot / flip
  function fitSlot(type, rot, flip, slotPts) {
    const [sx, sy] = cen(slotPts), rel = slotPts.map(([x, y]) => [x - sx, y - sy]);
    return sameSet(tgPts(type, rot, flip, 1), rel, 0.02);
  }
  function solveSlot(type, slotPts) {
    for (let f = 0; f < 2; f++) for (let r = 0; r < 8; r++) if (fitSlot(type, r, f, slotPts)) return { rot: r, flip: f };
    return null;
  }

  // ---------------------------------------------------------------- 出题
  const POOLS = [['I2', 'I3', 'L3', 'O', 'L', 'T'], ['I2', 'I3', 'L3', 'L', 'T', 'S', 'O'], ['L3', 'L', 'T', 'S', 'I3', 'P', 'I4'], ['L', 'S', 'N', 'P', 'F']];
  function gen(lv) {
    if (lv <= 3) {
      for (let g = 0; g < 200; g++) {
        let names;
        if (lv === 0) names = K.shuffle(POOLS[0]).slice(0, 2);
        else if (lv === 3) names = [K.pick(POOLS[3])].concat(K.shuffle(POOLS[2]).slice(0, 2));
        else names = K.shuffle(POOLS[lv]).slice(0, 3);
        const R = packRegion(names, lv === 0 ? 4 : 5, 4); if (!R) continue;
        const pieces = R.pl.map((p, i) => {
          let cells = norm(p.cells), r = 0, f = 0;
          if (lv >= 1) r = K.rnd(lv === 1 ? 1 : 0, 3);
          if (lv === 3 && i === 0) f = 1;
          let given = cells; if (f) given = F.flipC(given); given = F.rotC(given, r);
          return { name: p.name, sol: p.cells, given: norm(given), col: COLS[i] };
        });
        if (lv === 1 && pieces.every(p => F.keyC(p.given) === F.keyC(norm(p.sol)))) continue;
        if (lv === 3) {
          const p0 = pieces[0];
          if (F.keyC(F.flipC(p0.given)) === F.keyC(p0.given) || F.variants(p0.given, false).some(v => F.keyC(v.cells) === F.keyC(norm(p0.sol)))) continue;
          if (canTile(R.region, pieces.map(p => p.given), false)) continue;     // 不翻面也拼得出来，就不算「要翻面」
        }
        return { mode: 'grid', region: R.region, w: R.w, h: R.h, pieces, key: names.join() + F.keyC(R.region) };
      }
    }
    if (lv === 4) {
      const fi = K.rnd(0, FIGS.length - 1), fig = FIGS[fi];
      const types = ['big', 'big', 'mid', 'small', 'small', 'sq', 'par'];
      const pieces = types.map((t, i) => ({ t, rot: K.rnd(0, 7), flip: t === 'par' ? K.rnd(0, 1) : 0, col: COLS[i] }));
      return { mode: 'tan', fig, fi, pieces, key: 'tan' + fi };
    }
    // 第 6 关：空 = 两块拼起来；另给两块干扰的，只有一对能拼满
    for (let g = 0; g < 400; g++) {
      const names = K.shuffle(['L', 'T', 'S', 'I3', 'L3', 'P', 'N', 'I4', 'O', 'Y', 'L5']).slice(0, 2);
      const R = packRegion(names, 4, 4); if (!R) continue;
      const others = K.shuffle(['L', 'T', 'S', 'I3', 'L3', 'P', 'N', 'I4', 'O', 'Y', 'L5', 'F', 'U', 'V']).filter(n => !names.includes(n)).slice(0, 2);
      const ps = names.map((n, i) => ({ name: n, cells: norm(R.pl[i].cells), ok: true })).concat(others.map(n => ({ name: n, cells: F.LIB[n] })));
      // 有时把一块对的换成它的镜像当干扰（看着像，翻过来才是）
      if (K.chance(0.4)) { const m = F.flipC(ps[0].cells); if (!F.variants(ps[0].cells, false).some(v => F.keyC(v.cells) === F.keyC(m))) ps[3] = { name: ps[0].name, cells: m, mirror: true }; }
      let good = 0;
      for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) if (ps[a].cells.length + ps[b].cells.length === R.region.length && canTile(R.region, [ps[a].cells, ps[b].cells], false)) good++;
      if (good !== 1) continue;
      const order = K.shuffle([0, 1, 2, 3]);
      const cands = order.map((j, i) => ({ ...ps[j], show: F.rotC(ps[j].cells, K.rnd(0, 3)), col: COLS[i] }));
      return { mode: 'pick', region: R.region, w: R.w, h: R.h, sol: R.pl, cands, key: 'pick' + F.keyC(R.region) + order.join() };
    }
  }

  // ---------------------------------------------------------------- 状态
  const st = { ps: [], drag: -1, grab: [0, 0], dn: null, sel: -1, miss: 0, picks: [], boardV: new Val(0, 8, 0.7), red: [], showSol: new Val(0, 6) };
  const flipBtn = new Btn({ x: 1420, y: 890, w: 170, h: 76, fill: 'cream', label: '翻面', size: 34, seed: 1401, on: () => flipSel() });
  let API = null;
  const boardOrigin = q => [BX - q.w * U / 2, BY - q.h * U / 2];
  function trayPos(i, n) {
    const cols = n > 4 ? 4 : n, row = Math.floor(i / cols), col = i % cols, nr = Math.ceil(n / cols);
    const cw = (TRAY.x1 - TRAY.x0) / cols, rh = (TRAY.y1 - TRAY.y0) / nr;
    return [TRAY.x0 + cw * (col + 0.5), TRAY.y0 + rh * (row + 0.5)];
  }
  const pickPos = i => [1230 + (i % 2) * 380, 492 + Math.floor(i / 2) * 226];   // 第 27 条：两排卡收在托盘里，选中时的虚线圈也不压托盘边
  function show(q, api, demo) {
    API = api;
    st.boardV.to(1); st.miss = 0; st.sel = -1; st.picks = []; st.red = []; st.showSol.snap(0);
    if (q.mode === 'grid') st.ps = q.pieces.map((p, i) => ({ cells: p.given.map(c => c.slice()), col: p.col, pos: new Vec(...trayPos(i, q.pieces.length), 8), rot: new P.Tween(0), placed: null, vis: new Val(0, 9, 0.7), home: trayPos(i, q.pieces.length) }));
    else if (q.mode === 'tan') st.ps = q.pieces.map((p, i) => ({ t: p.t, r: p.rot, f: p.flip, col: p.col, pos: new Vec(...trayPos(i, 7), 8), rot: new P.Tween(p.rot * PI / 4), fx: new P.Tween(p.flip ? -1 : 1), placed: -1, vis: new Val(0, 9, 0.7), home: trayPos(i, 7) }));
    else st.ps = q.cands.map((p, i) => ({ cells: p.show, col: p.col, pos: new Vec(...pickPos(i), 8), vis: new Val(0, 9, 0.7), home: pickPos(i), pick: new Val(0, 8) }));
    st.ps.forEach((p, i) => p.vis.to(1, 0.2 + i * 0.06));
    flipBtn.show((api.lv === 3 || api.lv === 4), 0.4);
  }
  function hide() { st.boardV.to(0); st.ps.forEach(p => p.vis.to(0)); flipBtn.show(false); st.showSol.to(0); }

  // ---------------------------------------------------------------- 方格块的几何
  const bb = cs => [Math.max(...cs.map(c => c[0])) + 1, Math.max(...cs.map(c => c[1])) + 1];
  function gridFit(q, i, x, y) {
    const p = st.ps[i], [bw, bh] = bb(p.cells), [ox, oy] = boardOrigin(q);
    const gx = Math.round((x - bw * U / 2 - ox) / U), gy = Math.round((y - bh * U / 2 - oy) / U);
    const abs = p.cells.map(([a, b]) => [a + gx, b + gy]);
    const R = new Set(q.region.map(([a, b]) => keyOf(a, b)));
    const occ = new Set(); st.ps.forEach((o, j) => { if (j !== i && o.placed) o.placed.forEach(([a, b]) => occ.add(keyOf(a, b))); });
    const bad = abs.filter(([a, b]) => !R.has(keyOf(a, b)) || occ.has(keyOf(a, b)));
    const near = Math.abs(x - BX) < q.w * U / 2 + 80 && Math.abs(y - BY) < q.h * U / 2 + 80;
    return { gx, gy, abs, ok: bad.length === 0, bad, near, cx: ox + (gx + bw / 2) * U, cy: oy + (gy + bh / 2) * U };
  }
  // 七巧板：在板上的槽（屏幕坐标）
  function tanGeo(q) {
    const all = q.fig.flatMap(s => s.p), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, sc = 62;
    return { sc, slots: q.fig.map(s => ({ t: s.t, pts: s.p.map(([x, y]) => [BX + (x - cx) * sc, BY + (y - cy) * sc]) })) };
  }
  function tanFit(q, i) {
    const p = st.ps[i], G = tanGeo(q), mine = tgPts(p.t, p.r, p.f, G.sc).map(([x, y]) => [x + p.pos.x, y + p.pos.y]);
    let best = -1;
    G.slots.forEach((s, j) => {
      if (s.t !== p.t || st.ps.some((o, k) => k !== i && o.placed === j)) return;
      const [sx, sy] = cen(s.pts); if (Math.hypot(sx - p.pos.x, sy - p.pos.y) > 75) return;
      const moved2 = mine.map(([x, y]) => [x - p.pos.x + sx, y - p.pos.y + sy]);
      if (sameSet(moved2, s.pts, 4)) best = j;
    });
    const near = Math.abs(p.pos.x - BX) < 260 && Math.abs(p.pos.y - BY) < 260;
    return { slot: best, near };
  }

  // ---------------------------------------------------------------- 操作
  function rotateSel(i) {
    const p = st.ps[i];
    if (API.q.mode === 'grid') { if (API.lv === 0) return; p.cells = norm(F.rotC(p.cells, 1)); p.rot.snap(-PI / 2); p.rot.to(0, 0.35); }
    else if (API.q.mode === 'tan') { p.r = (p.r + 1) % 8; p.rot.to(p.rot.b + PI / 4, 0.3); }
  }
  function flipSel() {
    const i = st.sel; if (i < 0 || !API || API.phase !== 'ask') return;
    const p = st.ps[i]; if (p.placed != null && p.placed !== -1 && API.q.mode === 'tan') return;
    if (API.q.mode === 'grid') { if (p.placed) return; p.cells = norm(F.flipC(p.cells)); p.fl = S.clock.now; }
    else if (API.q.mode === 'tan') { if (p.t !== 'par') return; p.f = 1 - p.f; p.fx.snap(p.f ? 1 : -1); p.fx.to(p.f ? -1 : 1, 0.4); }
  }
  function miss(api, i) {
    st.miss++;
    api.say(st.miss > LEVELS[api.lv].tries ? '' : api.q.mode === 'tan' ? `方向没对上，放不进去。还能再试 ${LEVELS[api.lv].tries - st.miss} 次。` : `红格子超出框外了，放不进去。还能再试 ${LEVELS[api.lv].tries - st.miss} 次。`, 'peach');
    if (st.miss > LEVELS[api.lv].tries) api.submit(false, { tooMany: true });
  }
  function down(x, y, api) {
    const q = api.q;
    if (flipBtn.hit(x, y)) { flipBtn.press(); return true; }
    if (q.mode === 'pick') {
      for (let i = 0; i < st.ps.length; i++) { const p = st.ps[i], [w, h] = bb(p.cells); if (Math.abs(x - p.pos.x) < w * 26 + 30 && Math.abs(y - p.pos.y) < h * 26 + 30) {
        const k = st.picks.indexOf(i); if (k >= 0) { st.picks.splice(k, 1); p.pick.to(0); } else { st.picks.push(i); p.pick.to(1); }
        if (st.picks.length === 2) { const ok = st.picks.every(j => q.cands[j].ok); api.at(0.3, () => api.submit(ok, {})); }
        return true;
      } }
      return true;
    }
    for (let i = st.ps.length - 1; i >= 0; i--) {
      const p = st.ps[i];
      if (hitPiece(q, i, x, y)) { st.drag = i; st.sel = i; st.grab = [x - p.pos.x, y - p.pos.y]; st.dn = [x, y]; p.pos.X.w = 30; p.pos.Y.w = 30; return true; }
    }
    return true;
  }
  function hitPiece(q, i, x, y) {
    const p = st.ps[i];
    if (q.mode === 'grid') { const [w, h] = bb(p.cells), sc = p.placed ? 1 : 0.8; const lx = (x - p.pos.x) / sc + w * U / 2, ly = (y - p.pos.y) / sc + h * U / 2; return p.cells.some(([a, b]) => lx >= a * U - 6 && lx <= (a + 1) * U + 6 && ly >= b * U - 6 && ly <= (b + 1) * U + 6); }
    const pts = tgPts(p.t, p.r, p.f, 62).map(([a, b]) => [a + p.pos.x, b + p.pos.y]);
    const path = I.polyPath(pts); S.g.save(); S.g.setTransform(1, 0, 0, 1, 0, 0); const inside = S.g.isPointInPath(path, x, y); S.g.restore();
    return inside || Math.hypot(x - p.pos.x, y - p.pos.y) < 30;
  }
  function move(x, y) { if (st.drag < 0) return; const p = st.ps[st.drag]; p.pos.to([x - st.grab[0], y - st.grab[1]]); if (p.placed && API.q.mode === 'grid' && Math.hypot(x - st.dn[0], y - st.dn[1]) > 10) p.placed = null; if (API.q.mode === 'tan' && Math.hypot(x - st.dn[0], y - st.dn[1]) > 10) p.placed = -1; }
  function up(x, y, api) {
    if (st.drag < 0) return;
    const i = st.drag, p = st.ps[i], q = api.q; st.drag = -1; p.pos.X.w = 8; p.pos.Y.w = 8;
    if (Math.hypot(x - st.dn[0], y - st.dn[1]) < 10) { if (!(p.placed && q.mode === 'grid') && !(q.mode === 'tan' && p.placed >= 0)) rotateSel(i); p.pos.to(p.placed ? [p.pos.X.target, p.pos.Y.target] : [p.pos.x, p.pos.y]); return; }
    if (q.mode === 'grid') {
      const f = gridFit(q, i, p.pos.x, p.pos.y);
      if (f.ok) { p.placed = f.abs; p.pos.to([f.cx, f.cy]); if (st.ps.every(o => o.placed)) api.at(0.35, () => api.submit(true, {})); }
      else if (f.near) { st.red = f.bad.map(c => c.slice()); st.redT = S.clock.now; p.placed = null; api.at(0.9, () => { st.red = []; p.pos.to(p.home); }); miss(api, i); }
      else { p.placed = null; p.pos.to(p.home); }
    } else {
      const f = tanFit(q, i);
      if (f.slot >= 0) { const s = tanGeo(q).slots[f.slot]; p.placed = f.slot; p.pos.to(cen(s.pts)); if (st.ps.every(o => o.placed >= 0)) api.at(0.35, () => api.submit(true, {})); }
      else if (f.near) { p.placed = -1; p.bad = S.clock.now; api.at(0.9, () => p.pos.to(p.home)); miss(api, i); }
      else { p.placed = -1; p.pos.to(p.home); }
    }
  }

  // ---------------------------------------------------------------- 揭晓、演示
  function reveal(q, ok, info, api) {
    if (q.mode === 'pick') {
      const sol = q.cands.map((c, j) => c.ok ? j : -1).filter(j => j >= 0);
      if (ok) { st.showSol.to(1); api.say('答对啦！这两块拼起来正好把框填满。', 'green'); api.star(BX, BY - 200); return 1.0; }
      api.say('差一点，这两块拼不满这个框。', 'peach');
      api.at(1.6, () => { st.picks.forEach(j => st.ps[j].pick.to(0)); sol.forEach(j => st.ps[j].pick.to(1)); st.showSol.to(1); api.say('正确答案是这两块，转一转正好填满。' + (q.cands.some(c => c.mirror) ? '有一块看着很像，其实是翻过面的。' : ''), 'green'); });
      return 2.6;
    }
    if (ok) { api.say('答对啦！严丝合缝，正好装满。', 'green'); api.star(BX, BY - 220); return 0.6; }
    api.say('放错次数用完了，看看怎么拼进去：', 'peach');
    let t = 0.8;
    if (q.mode === 'grid') {
      st.ps.forEach((p, i) => { api.at(t, () => { p.placed = null; p.pos.to(p.home); }); });
      t += 0.6;
      const [ox, oy] = boardOrigin(q);
      q.pieces.forEach((pc, i) => {
        api.at(t, () => { const p = st.ps[i]; p.cells = norm(pc.sol); const [bw, bh] = bb(p.cells), mn = [Math.min(...pc.sol.map(c => c[0])), Math.min(...pc.sol.map(c => c[1]))]; p.rot.snap(PI / 2); p.rot.to(0, 0.6); p.placed = pc.sol; p.pos.to([ox + (mn[0] + bw / 2) * U, oy + (mn[1] + bh / 2) * U]); });
        t += 0.8;
      });
    } else {
      const G = tanGeo(q), used = new Set();
      st.ps.forEach((p, i) => {
        const j = G.slots.findIndex((s, k) => s.t === p.t && !used.has(k)); used.add(j);
        const sol = solveSlot(p.t, q.fig[j].p);
        api.at(t, () => { p.r = sol.rot; p.f = sol.flip; p.rot.to(sol.rot * PI / 4, 0.5); p.fx.to(sol.flip ? -1 : 1, 0.4); p.placed = j; p.pos.to(cen(G.slots[j].pts)); });
        t += 0.4;
      });
    }
    api.at(t + 0.2, () => api.say('像这样放，正好装满。', 'green'));
    return t + 0.4;
  }
  function demo(q, api) {
    let t = 0.6;
    if (q.mode === 'pick') {
      const sol = q.cands.map((c, j) => c.ok ? j : -1).filter(j => j >= 0);
      sol.forEach(j => { api.hand.to([st.ps[j].pos.x + 10, st.ps[j].pos.y + 20], t); api.hand.press(t + 0.8); api.at(t + 0.9, () => st.ps[j].pick.to(1)); t += 1.4; });
      api.at(t, () => { st.showSol.to(1); api.say('这两块合起来，正好填满。', 'green'); });
      return t + 0.6;
    }
    const list = q.mode === 'grid' ? q.pieces.map((pc, i) => i) : [0, 5];
    const [ox, oy] = q.mode === 'grid' ? boardOrigin(q) : [0, 0];
    const G = q.mode === 'tan' ? tanGeo(q) : null, usedS = new Set();
    list.forEach(i => {
      const p = st.ps[i];
      let target, turns = 0, sol = null, j = -1;
      if (q.mode === 'grid') {
        const pc = q.pieces[i], want = F.keyC(norm(pc.sol));
        let cs = p.cells;
        if (!F.variants(cs, false).some(v => F.keyC(v.cells) === want)) {
          cs = norm(F.flipC(cs)); api.hand.to([flipBtn.pos.x + 10, flipBtn.pos.y + 20], t); t += 0.8; api.hand.press(t);
          api.at(t + 0.1, () => { p.cells = norm(F.flipC(p.cells)); flipBtn.t0 = S.clock.now; }); t += 0.5;
        }
        while (F.keyC(cs) !== want && turns < 4) { cs = norm(F.rotC(cs, 1)); turns++; }
        const [bw, bh] = bb(cs), mn = [Math.min(...pc.sol.map(c => c[0])), Math.min(...pc.sol.map(c => c[1]))];
        target = [ox + (mn[0] + bw / 2) * U, oy + (mn[1] + bh / 2) * U];
      } else {
        j = G.slots.findIndex((s, k) => s.t === p.t && !usedS.has(k)); usedS.add(j);
        sol = solveSlot(p.t, q.fig[j].p); turns = ((sol.rot - p.r) % 8 + 8) % 8; target = cen(G.slots[j].pts);
      }
      api.hand.to([p.pos.x + 10, p.pos.y + 20], t); t += 0.8;
      for (let k = 0; k < turns; k++) { api.hand.press(t); api.at(t + 0.1, () => { if (q.mode === 'grid') { p.cells = norm(F.rotC(p.cells, 1)); p.rot.snap(-PI / 2); p.rot.to(0, 0.3); } else { p.r = (p.r + 1) % 8; p.rot.to(p.r * PI / 4, 0.3); } }); t += 0.45; }
      if (sol && sol.flip !== p.f) { api.at(t, () => { p.f = sol.flip; p.fx.to(sol.flip ? -1 : 1, 0.4); }); t += 0.5; }
      api.hand.down(t); api.at(t + 0.15, () => p.pos.to(target)); api.hand.to([target[0] + 10, target[1] + 20], t + 0.15); api.hand.up(t + 1.0);
      api.at(t + 1.0, () => { if (q.mode === 'grid') { const pc = q.pieces[i]; p.placed = pc.sol; } else p.placed = j; });
      t += 1.3;
    });
    api.at(t, () => api.say(q.mode === 'grid' ? '正好装满啦。' : '剩下的几块，也是这样转好再放进去。', 'green'));
    return t + 0.6;
  }

  // ---------------------------------------------------------------- 画
  function cellsPath(cs, u, ox, oy) { const p = new Path2D(); for (const [x, y] of cs) p.rect(ox + x * u, oy + y * u, u, u); return p; }
  function drawPieceCells(c, cs, col, x, y, u, { rot = 0, alpha = 1, seed = 1, sh = 0.7, fl = 0 } = {}) {
    const [w, h] = bb(cs);
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); if (fl) c.scale(1 - 2 * fl, 1);
    const ox = -w * u / 2, oy = -h * u / 2;
    const pts = F.outline(cs).map(([a, b]) => [ox + a * u, oy + b * u]);
    if (sh) S.shadow(c, I.polyPath(pts), sh);
    c.fillStyle = I.col(col); c.fill(cellsPath(cs, u, ox, oy));
    c.lineWidth = 1.2; c.strokeStyle = I.rgba('ink', 0.28); for (const [a, b] of cs) c.strokeRect(ox + a * u, oy + b * u, u, u);
    I.poly(c, pts, { lw: 3, seed });
    c.restore();
  }
  function draw(c, a, t, api) {
    const q = api.q; if (!q) return;
    const kb = clamp(st.boardV.x, 0, 1.1) * a;
    // 托盘底
    c.save(); c.globalAlpha *= Math.min(1, kb);
    card(c, (TRAY.x0 + TRAY.x1) / 2, (TRAY.y0 + TRAY.y1) / 2, TRAY.x1 - TRAY.x0 + 30, TRAY.y1 - TRAY.y0 + 30, { fill: I.mix('yellow', 'paper', 0.75), r: 30, sh: 0.4, lw: 2.4, seed: 1410 });
    c.restore();
    if (q.mode === 'grid' || q.mode === 'pick') drawGridBoard(c, q, kb, api);
    else drawTanBoard(c, q, kb, api);
    // 块
    st.ps.forEach((p, i) => {
      const v = clamp(p.vis.x, 0, 1.1) * a; if (v < 0.01) return;
      if (q.mode === 'grid') {
        const sc = p.placed || st.drag === i ? 1 : 0.8;
        drawPieceCells(c, p.cells, p.col, p.pos.x, p.pos.y, U * sc * Math.min(1, v), { rot: p.rot.value, seed: 1420 + i, sh: st.drag === i ? 1.4 : p.placed ? 0.3 : 0.7 });
        if (st.sel === i && api.lv === 3 && !p.placed) { c.save(); c.globalAlpha *= 0.8; I.dashed(c, I.ellPts(p.pos.x, p.pos.y, 120, 100), 'cobalt', 3, 10, 7, 1430); c.restore(); }
        if (api.hint() && api.lv <= 3 && !p.placed && st.drag !== i) text(c, `${p.cells.length} 格`, p.pos.x, p.pos.y + bb(p.cells)[1] * U * 0.4 + 26, { size: 24, color: K.soft(0.35) });
      } else if (q.mode === 'tan') {
        const pts = tgPts(p.t, 0, 0, 62 * (p.placed >= 0 || st.drag === i ? 1 : 0.8) * Math.min(1, v));
        c.save(); c.translate(p.pos.x, p.pos.y); c.rotate(p.rot.value); c.scale(p.fx.value, 1);
        const bad = p.bad && S.clock.now - p.bad < 0.9;
        S.shadow(c, I.polyPath(pts), st.drag === i ? 1.3 : 0.6);
        I.poly(c, pts, { fill: bad ? 'coral' : p.col, lw: 3, seed: 1440 + i });
        c.restore();
        if (st.sel === i && p.t === 'par' && p.placed < 0) { c.save(); c.globalAlpha *= 0.8; I.dashed(c, I.ellPts(p.pos.x, p.pos.y, 110, 80), 'cobalt', 3, 10, 7, 1431); c.restore(); }
      } else {
        const kp = clamp(p.pick.x, 0, 1), [w, h] = bb(p.cells);
        K.grow(c, p.pos.x, p.pos.y, Math.min(1, v), () => {
          card(c, p.pos.x, p.pos.y, 300, 190, { fill: kp > 0.5 ? 'cream' : 'paper', r: 22, sh: 0.6 + kp * 0.5, seed: 1450 + i });
          drawPieceCells(c, p.cells, p.col, p.pos.x, p.pos.y, Math.min(40, 150 / Math.max(w, h)), { seed: 1455 + i, sh: 0.4 });
          if (kp > 0.01) { c.save(); c.globalAlpha *= kp; I.dashed(c, I.closed(I.rrectPts(p.pos.x - 162, p.pos.y - 107, 324, 214, 28), 0), 'cobalt', 3.4, 12, 8, 1460 + i); c.restore(); }
          if (api.hint()) text(c, `${p.cells.length} 格`, p.pos.x + 110, p.pos.y + 70, { size: 24, color: K.soft(0.35) });
        });
      }
    });
    // 伸出去的格子标红
    if (st.red.length && q.mode === 'grid') { const [ox, oy] = boardOrigin(q); c.save(); c.globalAlpha *= 0.65 * a; c.fillStyle = I.col('coral'); st.red.forEach(([x, y]) => c.fillRect(ox + x * U + 3, oy + y * U + 3, U - 6, U - 6)); c.restore(); }
    // 还能放错几次
    if (q.mode !== 'pick' && api.phase === 'ask') text(c, `这题还能放错 ${Math.max(0, LEVELS[api.lv].tries - st.miss)} 次`, BX, 872, { size: 26, color: K.soft(0.4), alpha: a });
    flipBtn.draw(c);
  }
  function drawGridBoard(c, q, k, api) {
    if (k < 0.01) return;
    const [ox, oy] = boardOrigin(q);
    K.grow(c, BX, BY, k, () => {
      card(c, BX, BY, Math.max(q.w, 4) * U + 120, Math.max(q.h, 4) * U + 120, { fill: 'paper', r: 30, sh: 0.9, seed: 1470 });
      c.fillStyle = I.col(I.mix('lilac', 'paper', 0.72)); c.fill(cellsPath(q.region, U, ox, oy));
      c.lineWidth = 1; c.strokeStyle = I.rgba('ink', 0.12); for (const [x, y] of q.region) c.strokeRect(ox + x * U, oy + y * U, U, U);
      const showLines = q.mode === 'grid' && (api.lv <= 1 || api.hint());
      if (showLines) q.pieces.forEach((pc, i) => { const pts = F.outline(pc.sol).map(([x, y]) => [ox + x * U, oy + y * U]); c.save(); c.globalAlpha *= 0.7; I.dashed(c, I.closed(pts, 0), I.mix('lilac', 'ink', 0.5), 2.6, 10, 7, 1480 + i); c.restore(); });
      const pts = F.outline(q.region).map(([x, y]) => [ox + x * U, oy + y * U]);
      I.poly(c, pts, { lw: 3.6, seed: 1490 });
      // 第 6 关：揭晓时把两块画进空里
      const ks = clamp(st.showSol.x, 0, 1);
      if (q.mode === 'pick' && ks > 0.01) q.sol.forEach((pc, i) => { c.save(); c.globalAlpha *= ks; c.fillStyle = I.col(COLS[i + 4]); c.fill(cellsPath(pc.cells, U, ox, oy)); I.poly(c, F.outline(pc.cells).map(([x, y]) => [ox + x * U, oy + y * U]), { lw: 3, seed: 1495 + i }); c.restore(); });
    });
  }
  function drawTanBoard(c, q, k, api) {
    if (k < 0.01) return;
    const G = tanGeo(q);
    K.grow(c, BX, BY, k, () => {
      card(c, BX, BY, 520, 520, { fill: 'paper', r: 30, sh: 0.9, seed: 1500 });
      // 外轮廓：先把每一块描粗，再整块填色，里面的线就被盖住了，只剩外圈
      c.save(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = I.col('ink');
      G.slots.forEach(s => { c.stroke(I.polyPath(s.pts)); });
      c.fillStyle = I.col(I.mix('lilac', 'paper', 0.72)); G.slots.forEach(s => { c.fill(I.polyPath(s.pts)); c.lineWidth = 1.4; c.strokeStyle = I.col(I.mix('lilac', 'paper', 0.72)); c.stroke(I.polyPath(s.pts)); });
      if (api.hint()) { c.lineWidth = 2; c.setLineDash([8, 6]); c.strokeStyle = I.rgba('ink', 0.35); G.slots.forEach(s => c.stroke(I.polyPath(s.pts))); }
      c.restore();
    });
  }
  function cursor(x, y, api) {
    if (flipBtn.hit(x, y)) return 'pointer';
    const q = api.q;
    if (q.mode === 'pick') { for (const p of st.ps) { const [w, h] = bb(p.cells); if (Math.abs(x - p.pos.x) < 150 && Math.abs(y - p.pos.y) < 95) return 'pointer'; void w; void h; } return null; }
    for (let i = st.ps.length - 1; i >= 0; i--) if (hitPiece(q, i, x, y)) return 'grab';
    return null;
  }
  function icon(c, lv, t) {
    c.save();
    if (lv <= 3) {
      const cs = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
      c.fillStyle = I.col(I.mix('lilac', 'paper', 0.7)); c.fill(cellsPath(cs, 40, -60, -40)); I.poly(c, F.outline(cs).map(([x, y]) => [-60 + x * 40, -40 + y * 40]), { lw: 3, seed: 1510 });
      const k = I.easeIO(((t % 3) - 0.5) / 1);
      drawPieceCells(c, [[0, 0], [1, 0], [0, 1]], 'sky', I.lerp(150, -40, k), I.lerp(-90, -20, k), 40, { rot: lv >= 1 ? (1 - k) * PI / 2 : 0, fl: lv === 3 ? clamp(1 - k * 2, 0, 1) * 0 : 0, sh: 0.5 });
      if (lv === 3) pill(c, '翻面', 120, 90, { size: 24, fill: 'cream', seed: 1511 });
    } else if (lv === 4) {
      SQUARE.forEach((s, i) => I.poly(c, s.p.map(([x, y]) => [(x - 2) * 34, (y - 2) * 34]), { fill: COLS[i], lw: 2.6, seed: 1520 + i }));
    } else {
      card(c, 0, 0, 220, 160, { fill: 'cream', r: 40, sh: 0.4, seed: 1530 });
      text(c, '先想', 0, 2, { size: 44, weight: 600 });
    }
    c.restore();
  }
  function finalIcon(c, t) {
    SQUARE.forEach((s, i) => I.poly(c, s.p.map(([x, y]) => [(x - 2) * 40 - 160, (y - 2) * 40]), { fill: COLS[i], lw: 2.6, seed: 1540 + i }));
    HOUSE_ICON(c, 160, 0);
  }
  function HOUSE_ICON(c, x, y) { F04P.HOUSE.pieces.forEach((pc, i) => F04P.drawCells(c, pc.cells, 34, pc.col, x - 68, y - 68, 1550 + i)); }

  const page = GAME.make({
    key: 'r2full-f04-fill', name: '拼一拼，正好装满', sound: true,
    what: '目标：在脑子里把几块拼成一块，一眼看出【放不放得进】缺口。',
    how: lv => HOW[lv], levels: LEVELS, main: 6,
    doneText: '拿起拼块前，脑子里就已经转好比好了，一放就进；光看一眼也知道哪几块能正好拼满。',
    hintText: lv => lv <= 3 ? '框里画出分界线，每块下方标出占几格' : lv === 4 ? '轮廓里画出每一块的虚线位置' : '每块下方标出占几格，两块加起来要和框一样多',
    msgY: 932, pipY: 978, nextBtn: [1650, 932],
    gen: lv => gen(lv), show, hide, demo, reveal, draw, down, move, up, cursor, icon, finalIcon, btns: [flipBtn],
    okPause: 1.4,
  });
  page.test.fill = { st, gen, canTile, packRegion, FIGS, solveSlot, tgPts, tanGeo, gridFit };
  return page;
})();
