// F04 样品用的形状库。方格形状部分从现课件 js/f04-a.js 原样拷来（形状、轮廓、转和翻的画法、点集比较判同）；
// 新加：小方块搭的立体积木（第 5 关），只绕竖直的轴转，正交投影，面由数据算出、干净线描边。
'use strict';

const F4S = (() => {
  const S = STAGE, I = INK, K = KIT;
  // ---------------------------------------------------------------- 方格形状
  const LIB = {
    L: [[0, 0], [0, 1], [0, 2], [1, 2]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], I4: [[0, 0], [0, 1], [0, 2], [0, 3]],
    F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], N: [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
    Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]], L5: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3]], U: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]], X: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]],
    V: [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]], W5: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]],
    I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], L3: [[0, 0], [0, 1], [1, 1]],
  };
  const CHIRAL = ['L', 'F', 'P', 'N', 'Y', 'L5'];                // 没有转得回去的对称，镜像不是它自己
  const COLORS = { L: 'sky', S: 'mint', T: 'lilac', O: 'yellow', I4: 'peach', F: 'pink', P: 'cobalt', N: 'green', Y: 'coral', L5: 'peach', U: 'lilac', X: 'yellow', V: 'mint', W5: 'sky', I2: 'yellow', I3: 'mint', L3: 'pink' };
  const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(([x, y]) => [x - mx, y - my]); };
  const rotC = (cs, r = 1) => { let o = cs; for (let i = 0; i < ((r % 4) + 4) % 4; i++) o = o.map(([x, y]) => [-y, x]); return norm(o); };   // 屏幕上顺时针 90°
  const flipC = cs => norm(cs.map(([x, y]) => [-x, y]));
  const keyC = cs => norm(cs).map(c => c.join(',')).sort().join(';');
  function variants(cs, flip = true) {
    const out = [], seen = new Set();
    for (const f of flip ? [0, 1] : [0]) for (let r = 0; r < 4; r++) { const v = rotC(f ? flipC(cs) : cs, r), k = keyC(v); if (!seen.has(k)) { seen.add(k); out.push({ cells: v, r, f }); } }
    return out;
  }
  // 外轮廓：去掉相邻格共用的边，剩下的边连成一圈，再去掉共线的点
  function outline(cs) {
    const E = new Map(), add = (a, b) => { const k = a + '>' + b, rk = b + '>' + a; if (E.has(rk)) E.delete(rk); else E.set(k, [a, b]); };
    for (const [x, y] of cs) { const p = (i, j) => `${x + i},${y + j}`; add(p(0, 0), p(1, 0)); add(p(1, 0), p(1, 1)); add(p(1, 1), p(0, 1)); add(p(0, 1), p(0, 0)); }
    const next = new Map(); for (const [a, b] of E.values()) next.set(a, b);
    const start = [...next.keys()][0], pts = [];
    let cur = start, guard = 0;
    do { pts.push(cur.split(',').map(Number)); cur = next.get(cur); } while (cur !== start && guard++ < 400);
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
      if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) !== 0) out.push(b);
    }
    return out;
  }
  const bbox = cs => { const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1]; };
  // 以格子中心的平均为心（转、翻都绕这一点）
  const center = cs => [cs.reduce((s, c) => s + c[0] + 0.5, 0) / cs.length, cs.reduce((s, c) => s + c[1] + 0.5, 0) / cs.length];
  // 一个形状在局部坐标里的轮廓点（单位：像素，绕中心）
  const _poly = new Map();
  function polyOf(cs, u) {
    const k = keyC(cs) + '|' + u; if (_poly.has(k)) return _poly.get(k);
    const n = norm(cs), [cx, cy] = center(n), pts = outline(n).map(([x, y]) => [Math.round((x - cx) * u * 100) / 100, Math.round((y - cy) * u * 100) / 100]);
    _poly.set(k, pts); return pts;
  }
  // 画：在 (x, y) 处，先翻（f）再转（ang，屏幕顺时针为正），尺度 sc。
  // sx：转完以后再在屏幕上左右翻（「先转、再左右翻」的动画用它；sx 从 1 弹到 −1）。
  function drawShape(c, cs, x, y, u, { fill = 'sky', ang = 0, fx = 1, sx = 1, sc = 1, alpha = 1, seed = 1, sh = 0.8, line = 'ink', lw = 3.2, dash = false } = {}) {
    if (alpha < 0.01 || sc < 0.01) return;
    const pts = polyOf(cs, u);
    const path = I.polyPath(pts);
    c.save(); c.globalAlpha *= alpha; c.translate(x, y);
    // 硬阴影的偏移按屏幕方向（光向不随形状转，也不随屏幕上的左右翻）
    if (sh && !dash) { c.save(); c.translate(I.SUN[0] * sh, I.SUN[1] * sh); c.scale(sx, 1); c.rotate(ang); c.scale(fx * sc, sc); c.fillStyle = S.shadowFill(); c.fill(path); c.restore(); }
    c.scale(sx, 1); c.rotate(ang); c.scale(fx * sc, sc);
    if (dash) { I.dashed(c, I.closed(pts, 0), line, 2.8, 10, 7, seed); c.restore(); return; }
    if (fill) { c.fillStyle = I.col(fill); c.fill(path); }
    if (line) I.drawStroke(c, I.stroke(I.closed(pts), lw / sc, seed), line);
    c.restore();
  }
  // 点集比较：屏幕上先翻再转 r8 × 45° 以后，轮廓点集是否一样（平移不计）
  function polyKey(cs, r8, f) {
    const pts = polyOf(cs, 1).map(([x, y]) => [f ? -x : x, y]);
    const th = r8 * Math.PI / 4, co = Math.cos(th), si = Math.sin(th);
    return pts.map(([x, y]) => [x * co - y * si, x * si + y * co]).map(([x, y]) => `${(Math.round(x * 1000) / 1000 + 0).toFixed(3)},${(Math.round(y * 1000) / 1000 + 0).toFixed(3)}`).sort().join(';').replace(/-0\.000/g, '0.000');
  }
  const sameOri = (cs, a, b) => polyKey(cs, a.r8, a.f) === polyKey(cs, b.r8, b.f);

  // ---------------------------------------------------------------- 立体积木：一组单位小方块 [x, y, z]（y 朝上），只绕竖直的轴转
  const CUBES = {
    A: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [2, 0, 1]],
    B: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], [2, 0, 0]],
    C: [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 0]],
    D: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 1], [1, 0, 2]],
    E: [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [0, 0, 1]],
    G: [[0, 0, 0], [0, 1, 0], [0, 2, 0], [1, 0, 0], [1, 0, 1]],
  };
  const CUBE_COL = { A: 'sky', B: 'mint', C: 'lilac', D: 'peach', E: 'pink', G: 'yellow' };
  const normC3 = cs => { const m = [0, 1, 2].map(k => Math.min(...cs.map(c => c[k]))); return cs.map(c => c.map((v, k) => v - m[k])); };
  const yaw90 = cs => normC3(cs.map(([x, y, z]) => [-z, y, x]));        // 绕竖轴转 90°（俯看逆时针）
  const mirror3 = cs => normC3(cs.map(([x, y, z]) => [-x, y, z]));      // 照镜子：左右反过来
  const key3 = cs => normC3(cs).map(c => c.join(',')).sort().join(';');
  // 只绕竖轴转的四个朝向里，有没有和 b 一样的
  function sameByYaw(a, b) { let v = a; const kb = key3(b); for (let i = 0; i < 4; i++) { if (key3(v) === kb) return true; v = yaw90(v); } return false; }
  // 镜像和它自己只靠绕竖轴转不能重合的积木，才拿来出「翻过面」的干扰项
  const CHIRAL3 = Object.keys(CUBES).filter(n => !sameByYaw(CUBES[n], mirror3(CUBES[n])));

  // 画：中心 (x, y)，单位边长 u；yaw 是绕竖轴转的角（弧度），mx 是左右镜像的程度（1 原样，−1 照镜子，中间是压扁的过程）
  const PITCH = 0.52;                                                   // 从斜上方看
  function drawCubes(c, cs, x, y, u, { yaw = 0, mx = 1, fill = 'sky', alpha = 1, sh = 0.7 } = {}) {
    if (alpha < 0.01) return;
    const n = cs.length, cen = [0, 1, 2].map(k => cs.reduce((s, q) => s + q[k] + 0.5, 0) / n);
    const set = new Set(cs.map(q => q.join(',')));
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
    // 模型坐标 → 屏幕：先镜像（x 乘 mx），再绕竖轴转，再往下俯视
    const proj = ([px, py, pz]) => {
      const ax = (px - cen[0]) * mx, ay = py - cen[1], az = pz - cen[2];
      const rx = ax * cy + az * sy, rz = -ax * sy + az * cy;
      const sy2 = ay * cp - rz * sp, depth = ay * sp + rz * cp;
      return [x + rx * u, y - sy2 * u, depth];
    };
    const rotN = ([nx, ny, nz]) => { const ax = nx * mx; const rx = ax * cy + nz * sy, rz = -ax * sy + nz * cy; return [rx, ny * cp - rz * sp, ny * sp + rz * cp]; };
    const FACES = [
      { n: [0, 1, 0], d: [0, 1, 0], q: [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], tone: 0.0 },
      { n: [0, -1, 0], d: [0, -1, 0], q: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], tone: 0.3 },
      { n: [1, 0, 0], d: [1, 0, 0], q: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], tone: 0.16 },
      { n: [-1, 0, 0], d: [-1, 0, 0], q: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], tone: 0.16 },
      { n: [0, 0, 1], d: [0, 0, 1], q: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], tone: 0.28 },
      { n: [0, 0, -1], d: [0, 0, -1], q: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], tone: 0.28 },
    ];
    const polys = [];
    for (const q of cs) for (const F of FACES) {
      if (set.has([q[0] + F.d[0], q[1] + F.d[1], q[2] + F.d[2]].join(','))) continue;   // 和邻居贴着的面不画
      const nn = rotN(F.n); if (nn[2] <= 1e-6) continue;                                // 背对着的面不画
      const pts = F.q.map(([a, b, d]) => proj([q[0] + a, q[1] + b, q[2] + d]));
      const dep = pts.reduce((s, p) => s + p[2], 0) / 4;
      // 侧面的明暗按它朝哪边定：朝右下（光来的反方向）暗一些
      const tone = F.n[1] === 1 ? 0 : F.n[1] === -1 ? 0.34 : 0.12 + 0.16 * (0.5 - 0.5 * nn[0]);
      polys.push({ pts, dep, tone });
    }
    polys.sort((a, b) => a.dep - b.dep);
    c.save(); c.globalAlpha *= alpha;
    if (sh) {                                                   // 落在纸上的硬阴影：所有面的并集往右下偏
      const all = new Path2D(); polys.forEach(p => all.addPath(I.polyPath(p.pts.map(v => [v[0], v[1]]))));
      S.shadow(c, all, sh);
    }
    c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = I.col('ink');
    for (const p of polys) {
      const path = I.polyPath(p.pts.map(v => [v[0], v[1]]));
      c.fillStyle = p.tone <= 0 ? I.mix(fill, 'paper', 0.35) : I.mix(fill, 'ink', p.tone * 0.6);
      c.fill(path); c.stroke(path);
    }
    c.restore();
  }

  return {
    LIB, CHIRAL, COLORS, norm, rotC, flipC, keyC, variants, outline, bbox, center, polyOf, drawShape, polyKey, sameOri,
    CUBES, CUBE_COL, CHIRAL3, yaw90, mirror3, key3, sameByYaw, drawCubes,
  };
})();
