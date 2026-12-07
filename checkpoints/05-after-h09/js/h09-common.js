// H09 共用：复平面（格子、实轴、虚轴）、箭头、点、复数写法和运算。点的位置全部由复数算出。
'use strict';

const H9C = (() => {
  const S = STAGE, I = INK, K = KIT, { text, card, pill, clamp } = S;
  const M = S.MINUS;
  // 复数：[a, b]
  const add = (z, w) => [z[0] + w[0], z[1] + w[1]];
  const mul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
  const conj = z => [z[0], -z[1]];
  const neg = z => [-z[0], -z[1]];
  const abs = z => Math.hypot(z[0], z[1]);
  const eq = (z, w) => Math.abs(z[0] - w[0]) < 1e-9 && Math.abs(z[1] - w[1]) < 1e-9;
  const div = (z, w) => { const d = w[0] * w[0] + w[1] * w[1]; return [(z[0] * w[0] + z[1] * w[1]) / d, (z[1] * w[0] - z[0] * w[1]) / d]; };
  const n = x => K.fmt(x, 2);
  // a + bi 的写法：负号 U+2212；系数是 1、−1 时不写 1
  function fz([a, b]) {
    a = Math.round(a * 100) / 100; b = Math.round(b * 100) / 100;
    const bi = Math.abs(b) === 1 ? 'i' : n(Math.abs(b)) + 'i';
    if (Math.abs(b) < 1e-9) return n(a);
    if (Math.abs(a) < 1e-9) return (b < 0 ? M : '') + bi;
    return `${n(a)} ${b < 0 ? M : '+'} ${bi}`;
  }
  const quad = ([a, b]) => a > 0 && b > 0 ? 1 : a < 0 && b > 0 ? 2 : a < 0 && b < 0 ? 3 : a > 0 && b < 0 ? 4 : 0;
  const QN = ['在轴上', '第一象限', '第二象限', '第三象限', '第四象限'];

  function Plane(cx, cy, u, nx = 5, ny = nx) { return { cx, cy, u, nx, ny, P: (a, b) => [cx + a * u, cy - b * u], inv: (x, y) => [(x - cx) / u, (cy - y) / u] }; }
  // near：画在轴上的点、旗子（复数列表）。第 27 条：哪个刻度字被这些点压着，就让出来不写（点本身已经标出了位置）
  function drawPlane(c, Pl, { alpha = 1, nums = true, grid = true, axes = true, labels = true, tf = null, near = null } = {}) {
    if (alpha < 0.01) return;
    c.save(); c.globalAlpha *= alpha;
    const { cx, cy, u, nx, ny } = Pl;
    if (grid) {
      c.lineWidth = 1.4; c.strokeStyle = I.rgba('ink', 0.12);
      for (let i = -nx; i <= nx; i++) { c.beginPath(); c.moveTo(cx + i * u, cy - ny * u); c.lineTo(cx + i * u, cy + ny * u); c.stroke(); }
      for (let j = -ny; j <= ny; j++) { c.beginPath(); c.moveTo(cx - nx * u, cy - j * u); c.lineTo(cx + nx * u, cy - j * u); c.stroke(); }
    }
    if (axes) {
      I.arrow(c, [[cx - nx * u - 20, cy], [cx + nx * u + 34, cy]], 'ink', 3.4, 4001, 15);
      I.arrow(c, [[cx, cy + ny * u + 20], [cx, cy - ny * u - 34]], 'ink', 3.4, 4002, 15);
      if (nums) {
        // near 里的一项：[a, b] 是一个点；[a0, b0, a1, b1] 是一支箭头（从 a0 + b0 i 到 a1 + b1 i），箭头从哪个刻度字上穿过，那个字也让出来
        const items = (near || []).filter(Boolean), pts = [], segPts = [];
        items.forEach(z => { if (z.length >= 4) { for (let k = 0; k <= 60; k++) { const f = k / 60; segPts.push(Pl.P(z[0] + (z[2] - z[0]) * f, z[1] + (z[3] - z[1]) * f)); } } else pts.push(Pl.P(z[0], z[1])); });
        const free = (x, y) => !pts.some(([px, py]) => Math.abs(px - x) < 30 && Math.abs(py - y) < 28) && !segPts.some(([px, py]) => Math.abs(px - x) < 16 && Math.abs(py - y) < 14);
        for (let i = -nx; i <= nx; i++) if (i && free(cx + i * u, cy + 24)) text(c, i < 0 ? M + Math.abs(i) : String(i), cx + i * u, cy + 24, { size: 20, color: K.soft(0.4) });
        for (let j = -ny; j <= ny; j++) if (j && free(cx - 24, cy - j * u)) text(c, (j < 0 ? M : '') + (Math.abs(j) === 1 ? '' : Math.abs(j)) + 'i', cx - 10, cy - j * u, { size: 20, color: K.soft(0.4), align: 'right' });
        if (free(cx - 18, cy + 22)) text(c, '0', cx - 12, cy + 22, { size: 20, color: K.soft(0.4), align: 'right' });
      }
      // 「实轴」「虚轴」两个字也一样：旗子、星星压着就让出来
      const freeL = (x, y) => !(near || []).filter(z => z && z.length < 4).map(z => Pl.P(z[0], z[1])).some(([px, py]) => Math.abs(px - x) < 50 && Math.abs(py - y) < 40);
      if (labels) { if (freeL(cx + nx * u + 68, cy + 32)) text(c, '实轴', cx + nx * u + 46, cy + 32, { size: 24, color: K.soft(0.35), align: 'left' }); if (freeL(cx + 36, cy - ny * u - 34)) text(c, '虚轴', cx + 14, cy - ny * u - 34, { size: 24, color: K.soft(0.35), align: 'left' }); }
    }
    c.restore();
  }
  function arrowZ(c, Pl, z, { from = [0, 0], color = 'cobalt', w = 5, k = 1, seed = 4010 } = {}) {
    if (k < 0.01) return;
    const [x0, y0] = Pl.P(...from), [x1, y1] = Pl.P(from[0] + z[0], from[1] + z[1]);
    if (Math.hypot(x1 - x0, y1 - y0) < 4) return;
    c.save(); c.globalAlpha *= Math.min(1, k); I.arrow(c, [[x0, y0], [x1, y1]], color, w, seed, 16); c.restore();
  }
  function dotZ(c, Pl, z, { color = 'yellow', r = 13, label = null, k = 1, lx = 18, ly = -24, size = 26 } = {}) {
    if (k < 0.01) return;
    const [x, y] = Pl.P(...z);
    c.save(); c.globalAlpha *= Math.min(1, k);
    const p = new Path2D(); p.arc(x, y, r, 0, 7); S.shadow(c, p, 0.4); c.fillStyle = I.col(color); c.fill(p); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke(p);
    if (label) { const [qx, qy] = labelAt(Pl, x, y, r, label, size, lx, ly); pill(c, label, qx, qy, { size, fill: 'paper', seed: 4011, sh: 0.3, lw: 2 }); }
    c.restore();
  }
  // 第 27 条：点的签不压点本身、不压两条轴和轴上的刻度字、不出格子。
  // 先按调用方给的方向（lx、ly 的正负：右上 / 右下 / 左上 / 左下）放在点旁边，和点留 6 像素；压到轴或出界就换一个角，都不行就挑压得最少的。
  function labelAt(Pl, x, y, r, label, size, lx, ly) {
    const pw = S.measure(label, size) + 44, ph = size * 1.55, g = r + 6;
    const sx = lx < 0 ? -1 : 1, sy = ly > 0 ? 1 : -1;
    const cand = [];
    for (const extra of [0, 20]) for (const d of [[sx, sy], [sx, -sy], [-sx, sy], [-sx, -sy]]) cand.push([d[0], d[1], extra]);
    const { cx, cy, u, nx, ny } = Pl;
    const hit = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));
    let best = null, bs = 1e9;
    for (const [dx, dy, extra] of cand) {
      const qx = x + dx * (g + pw / 2), qy = y + dy * (Math.max(ph / 2 - 6, Math.abs(ly) - 4) + extra);
      const L = qx - pw / 2, R = qx + pw / 2, T = qy - ph / 2, B = qy + ph / 2;
      let pen = 0;
      pen += hit(L, R, cx - 46, cx + 14) * hit(T, B, cy - ny * u - 40, cy + ny * u + 20);   // 竖轴和它左边的 i、2i…
      pen += hit(T, B, cy - 14, cy + 38) * hit(L, R, cx - nx * u - 30, cx + nx * u + 110);  // 横轴和它下面的数、「实轴」
      pen += Math.max(0, R - (cx + nx * u + 40)) * ph + Math.max(0, (cx - nx * u - 20) - L) * ph + Math.max(0, (cy - ny * u - 30) - T) * pw + Math.max(0, B - (cy + ny * u + 30)) * pw;
      if (pen < bs - 1e-6) { bs = pen; best = [qx, qy]; }
      if (pen <= 0) break;
    }
    return best;
  }
  // 第 27 条：在两条轴的刻度字外面画（圆弧、虚线、转着的格子纸穿过刻度字的地方让开，字不被线压住）
  function clipOutNums(c, Pl, { pad = 3 } = {}) {
    const { cx, cy, u, nx, ny } = Pl, p = new Path2D();
    p.rect(-100, -100, 2200, 1300);
    for (let i = -nx; i <= nx; i++) if (i) p.rect(cx + i * u - 15 - pad, cy + 12 - pad, 30 + 2 * pad, 24 + 2 * pad);
    for (let j = -ny; j <= ny; j++) if (j) p.rect(cx - 46 - pad, cy - j * u - 12 - pad, 38 + 2 * pad, 24 + 2 * pad);
    p.rect(cx - 26 - pad, cy + 10 - pad, 18 + 2 * pad, 24 + 2 * pad);
    c.clip(p, 'evenodd');
  }
  // 旗杆（给 drawPlane 的 near 用）：从旗子落的点往上 56 像素
  const pole = (Pl, z) => z ? [z[0], z[1], z[0], z[1] + 56 / Pl.u] : null;
  function flag(c, Pl, z, { k = 1, color = 'coral' } = {}) {
    if (k < 0.01) return;
    const [x, y] = Pl.P(...z);
    c.save(); c.globalAlpha *= Math.min(1, k); c.translate(x, y);
    c.lineWidth = 4; c.strokeStyle = I.col('ink'); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -52); c.stroke();
    I.poly(c, [[0, -52], [34, -42], [0, -30]], { fill: color, lw: 2.6, seed: 4012 });
    c.fillStyle = I.col('ink'); c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill();
    c.restore();
  }
  function starAt(c, Pl, z, { k = 1 } = {}) { if (k < 0.01) return; const [x, y] = Pl.P(...z); c.save(); c.globalAlpha *= Math.min(1, k); c.translate(x, y); I.poly(c, K.starPts(22), { fill: 'yellow', lw: 2.6, seed: 4013 }); c.restore(); }
  // 上标：e^(iθ) 这种
  function sup(c, x, y, parts, size = 40, { align = 'left', alpha = 1 } = {}) {
    // parts: [[字, 'b'|'s'], ...]（b 正常，s 上标）
    let w = 0; parts.forEach(([s0, t]) => { w += S.measure(s0, t === 's' ? size * 0.62 : size); });
    let cx = align === 'center' ? x - w / 2 : x;
    parts.forEach(([s0, t]) => { const sz = t === 's' ? size * 0.62 : size; text(c, s0, cx, t === 's' ? y - size * 0.38 : y, { size: sz, align: 'left', alpha, weight: 600 }); cx += S.measure(s0, sz); });
    return w;
  }
  return { add, mul, conj, neg, abs, eq, div, fz, quad, QN, Plane, drawPlane, arrowZ, dotZ, flag, starAt, sup, M, clipOutNums, pole };
})();
