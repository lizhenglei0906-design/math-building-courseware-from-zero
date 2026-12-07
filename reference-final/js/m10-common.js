// M10 共用：数轴、点、叠层、支点、中位数线、括号、固定种子的随机数。所有位置由数据算出。
'use strict';

const M10C = (() => {
  const S = STAGE, I = INK, K = KIT, { text, card, pill, clamp } = S;
  const fmt = K.fmt;

  function Axis(x0, x1, y, lo, hi) {
    return { x0, x1, y, lo, hi, X: v => x0 + (v - lo) / (hi - lo) * (x1 - x0), unX: x => lo + (x - x0) / (x1 - x0) * (hi - lo), get u() { return (x1 - x0) / (hi - lo); } };
  }
  function drawAxis(c, A, { alpha = 1, step = 1, major = 5, unit = '', labels = true, avoid = null, fmtL = fmt } = {}) {
    if (alpha < 0.01) return;
    c.save(); c.globalAlpha *= alpha;
    I.arrow(c, [[A.x0 - 20, A.y], [A.x1 + 40, A.y]], 'ink', 3.6, 2001, 16);
    c.fillStyle = I.col('ink');
    const n = Math.round((A.hi - A.lo) / step);
    for (let i = 0; i <= n; i++) {
      const v = A.lo + i * step, x = A.X(v), big = Math.abs(((v - A.lo) / major) - Math.round((v - A.lo) / major)) < 1e-6;
      c.fillRect(x - 1.5, A.y - (big ? 10 : 6), 3, big ? 20 : 12);
      // 第 27 条：支点三角立在轴上时，正下方那个刻度字会被三角压住——avoid 给三角的 x（可以是几个），那个字让出来不画
      if (big && labels) { const av = avoid == null ? [] : [].concat(avoid).filter(v => v != null); const near = av.length ? Math.min(...av.map(ax => clamp((Math.abs(x - ax) - 24) / 16, 0, 1))) : 1; if (near > 0.01) text(c, fmtL(v), x, A.y + 36, { size: 28, color: K.soft(0.35), alpha: near }); }
    }
    if (unit) text(c, unit, A.x1 + 58, A.y + 36, { size: 26, color: K.soft(0.45), align: 'left' });
    c.restore();
  }
  // 叠层：靠得比一个点还近就往上叠
  function stack(A, vals, r, { y = A.y, gap = 2 } = {}) {
    const order = vals.map((v, i) => i).sort((p, q) => vals[p] - vals[q] || p - q), placed = [], out = [];
    for (const i of order) {
      const x = A.X(vals[i]); let l = 0;
      while (placed.some(p => p.l === l && Math.abs(p.x - x) < 2 * r + gap - 0.5)) l++;
      placed.push({ x, l }); out[i] = [x, y - r - 3 - l * (2 * r + gap)];
    }
    return out;
  }
  function dot(c, x, y, r, fill = 'sky', { alpha = 1, sh = 0.45, lw = 2.6 } = {}) {
    if (alpha < 0.01 || r < 0.3) return;
    c.save(); c.globalAlpha *= alpha;
    const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2);
    if (sh) S.shadow(c, p, sh);
    c.fillStyle = I.col(fill); c.fill(p); c.lineWidth = lw; c.strokeStyle = I.col('ink'); c.stroke(p);
    c.restore();
  }
  function fulcrum(c, x, y, { k = 1, label = null, size = 26, fill = 'yellow' } = {}) {
    if (k < 0.01) return;
    c.save(); c.globalAlpha *= Math.min(1, k); c.translate(x, y); c.scale(Math.min(1.1, k), Math.min(1.1, k));
    const pts = [[0, 0], [-size, size * 1.7], [size, size * 1.7]];
    S.shadow(c, I.polyPath(pts), 0.6); I.poly(c, pts, { fill, lw: 3, seed: 2010 });
    if (label) pill(c, label, 0, size * 1.7 + 34, { size: 28, fill: 'cream', seed: 2011 });
    c.restore();
  }
  function medLine(c, x, y, h, { k = 1, label = null } = {}) {
    if (k < 0.01) return;
    c.save(); c.globalAlpha *= Math.min(1, k);
    c.strokeStyle = I.col('green'); c.lineWidth = 4.5; c.setLineDash([13, 8]); c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x, y - h); c.stroke(); c.setLineDash([]);
    I.poly(c, [[x, y - h + 4], [x - 14, y - h - 20], [x + 14, y - h - 20]], { fill: 'green', lw: 2.4, seed: 2012 });
    if (label) pill(c, label, x, y - h - 52, { size: 28, fill: 'foam', seed: 2013 });
    c.restore();
  }
  function bracket(c, xa, xb, y, { color = 'cobalt', label = null, k = 1, up = true, size = 26, lw = 3.6 } = {}) {
    if (k < 0.01) return;
    c.save(); c.globalAlpha *= Math.min(1, k);
    const d = up ? 12 : -12;
    I.line(c, [[xa, y + d], [xa, y], [xb, y], [xb, y + d]], color, lw, 2014);
    if (label) text(c, label, (xa + xb) / 2, y - (up ? 22 : -26), { size, weight: 600, color: I.mix(color, 'ink', 0.3) });
    c.restore();
  }
  // 固定种子的随机数（示意数据每次一样）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gaussR(r) { let u = 0, v = 0; while (!u) u = r(); while (!v) v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  // 一个装着数的罐子（样本和总体、抓一抓）
  function drawJar(c, x, y, w, h, balls, { alpha = 1, cover = 0, hi = null } = {}) {
    c.save(); c.globalAlpha *= alpha;
    const pts = I.rrectPts(x - w / 2, y - h / 2, w, h, 40);
    S.shadow(c, I.polyPath(pts), 0.9);
    I.poly(c, pts, { fill: I.mix('ice', 'paper', 0.3), lw: 3.4, seed: 2020 });
    I.poly(c, I.rrectPts(x - w * 0.36, y - h / 2 - 26, w * 0.72, 34, 12), { fill: 'cream', lw: 3, seed: 2021 });
    balls.forEach((b, i) => {
      if (b.out) return;
      const bx = x - w / 2 + 34 + (i % 10) * ((w - 68) / 9), by = y + h / 2 - 34 - Math.floor(i / 10) * ((h - 70) / 9);
      dot(c, bx, by, 15, hi && hi.has(i) ? 'yellow' : b.col || 'sky', { sh: 0, lw: 1.8 });
      text(c, fmt(b.v), bx, by + 1, { size: 16, weight: 600 });
    });
    if (cover > 0.01) { c.save(); c.globalAlpha *= cover; I.poly(c, I.rrectPts(x - w / 2 - 6, y - h / 2 - 30, w + 12, h + 36, 40), { fill: I.mix('lilac', 'paper', 0.4), lw: 3, seed: 2022 }); text(c, '罐子盖着', x, y, { size: 32, weight: 600 }); c.restore(); }
    c.restore();
  }
  const jarXY = (x, y, w, h, i) => [x - w / 2 + 34 + (i % 10) * ((w - 68) / 9), y + h / 2 - 34 - Math.floor(i / 10) * ((h - 70) / 9)];
  return { Axis, drawAxis, stack, dot, fulcrum, medLine, bracket, rng, gaussR, drawJar, jarXY, fmt };
})();
