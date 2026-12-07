// F04 共用的小画法：小人（正面、背面、俯视）、盒子、凳子、四样小东西、桌子俯视图、一块一块的物体、三维小投影。
// 人物只用干净线（制作规则 §10），胳膊从身子两侧伸出；盒子、凳子可以手绘描边。所有位置由参数算出。
'use strict';

const F4D = (() => {
  const S = STAGE, I = INK, K = KIT, { text, card, pill, clamp } = S;
  const PI = Math.PI;

  // ---------------------------------------------------------------- 小人（正面 / 背面），脚底在 (x, y)；raise: 'L' / 'R' 举哪只手（他自己的左右）
  function pawn(c, x, y, { s = 1, color = 'sky', back = false, raise = null, raiseK = 1, alpha = 1, label = null } = {}) {
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.scale(s, s);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const ink = I.col('ink');
    // 身子
    const body = new Path2D(); body.moveTo(-34, 0); body.lineTo(-28, -88); body.quadraticCurveTo(0, -104, 28, -88); body.lineTo(34, 0); body.closePath();
    S.shadow(c, body, 0.5);
    c.fillStyle = I.col(color); c.fill(body); c.lineWidth = 3; c.strokeStyle = ink; c.stroke(body);
    // 胳膊：从肩膀伸出；面朝我们时他的右手在画面左边，背对时在画面右边
    const sideOf = h => (h === 'R') === !back ? -1 : 1;
    for (const h of ['L', 'R']) {
      const sx = sideOf(h), up = raise === h ? raiseK : 0;
      const sh = [sx * 27, -80];
      const down = [sx * 42, -30], upp = [sx * 46, -146];
      const end = [I.lerp(down[0], upp[0], up), I.lerp(down[1], upp[1], up)];
      c.lineWidth = 9; c.strokeStyle = ink; c.beginPath(); c.moveTo(...sh); c.lineTo(...end); c.stroke();
      c.lineWidth = 5; c.strokeStyle = I.col(color); c.beginPath(); c.moveTo(...sh); c.lineTo(...end); c.stroke();
      c.fillStyle = I.col('cream'); c.beginPath(); c.arc(end[0], end[1], 10, 0, 7); c.fill(); c.lineWidth = 2.6; c.strokeStyle = ink; c.stroke();
    }
    // 头
    c.fillStyle = I.col('cream'); c.beginPath(); c.arc(0, -124, 27, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke();
    if (back) { c.fillStyle = I.col('ink'); c.beginPath(); c.arc(0, -128, 25, PI * 1.05, PI * 1.95); c.fill(); }
    else { c.fillStyle = ink; c.beginPath(); c.arc(-9, -126, 3, 0, 7); c.arc(9, -126, 3, 0, 7); c.fill(); }
    c.restore();
    if (label) text(c, label, x, y + 30 * s, { size: 28, weight: 600, alpha });
  }

  // 俯视的小人：一个圆，朝向 ang（弧度，0 = 朝画面上方）一个小三角当鼻子
  function pawnTop(c, x, y, ang, { color = 'sky', r = 30, label = null, alpha = 1 } = {}) {
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(ang);
    const p = new Path2D(); p.arc(0, 0, r, 0, 7);
    S.shadow(c, p, 0.5); c.fillStyle = I.col(color); c.fill(p); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(p);
    c.fillStyle = I.col('ink'); c.beginPath(); c.moveTo(0, -r - 14); c.lineTo(-9, -r + 2); c.lineTo(9, -r + 2); c.closePath(); c.fill();
    c.restore();
    if (label) text(c, label, x, y + 2, { size: 26, weight: 600, alpha, color: 'paper' });
  }

  // ---------------------------------------------------------------- 盒子（敞口，斜着看）、凳子：底边中点在 (x, y)
  const BOX = { w: 170, h: 100, dx: 46, dy: -34 };
  function boxBack(c, x, y, { color = 'peach', alpha = 1 } = {}) {
    const { w, h, dx, dy } = BOX, l = x - w / 2, r = x + w / 2, t = y - h;
    c.save(); c.globalAlpha *= alpha;
    // 里面的后壁和右侧壁
    I.poly(c, [[l + dx, t + dy], [r + dx, t + dy], [r + dx, y + dy], [l + dx, y + dy]], { fill: I.mix(color, 'ink', 0.32), lw: 2.6, seed: 401 });
    I.poly(c, [[r, t], [r + dx, t + dy], [r + dx, y + dy], [r, y]], { fill: I.mix(color, 'ink', 0.18), lw: 2.6, seed: 402 });
    c.restore();
  }
  function boxFront(c, x, y, { color = 'peach', alpha = 1 } = {}) {
    const { w, h, dx, dy } = BOX, l = x - w / 2, r = x + w / 2, t = y - h;
    c.save(); c.globalAlpha *= alpha;
    I.poly(c, [[l, t], [l + dx, t + dy], [l + dx, y + dy], [l, y]], { fill: I.mix(color, 'ink', 0.1), lw: 2.6, seed: 403 });
    const f = I.rrectPts(l, t, w, h, 6);
    S.shadow(c, I.polyPath(f), 0.6);
    I.poly(c, f, { fill: color, lw: 3, seed: 404 });
    c.restore();
  }
  const STOOL = { w: 190, h: 118 };
  function stool(c, x, y, { color = 'mint', alpha = 1, part = 'all' } = {}) {
    const { w, h } = STOOL;
    c.save(); c.globalAlpha *= alpha;
    if (part !== 'seat') for (const lx of [-w / 2 + 22, w / 2 - 36]) I.poly(c, I.rrectPts(x + lx, y - h + 10, 14, h - 10, 4), { fill: I.mix(color, 'ink', 0.2), lw: 2.6, seed: 410 + (lx > 0) });
    if (part !== 'legs') { const sp = I.rrectPts(x - w / 2, y - h - 10, w, 22, 8); S.shadow(c, I.polyPath(sp), 0.5); I.poly(c, sp, { fill: color, lw: 3, seed: 412 }); }
    c.restore();
  }

  // ---------------------------------------------------------------- 四样小东西（底边中点在 (x, y)，大小 s）
  const ITEMS = {
    bear: { name: '小熊', draw(c, x, y, s) {
      const col = I.mix('peach', 'ink', 0.12);
      for (const ex of [-17, 17]) { c.beginPath(); c.arc(x + ex * s, y - 62 * s, 9 * s, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 2.4; c.strokeStyle = I.col('ink'); c.stroke(); }
      c.beginPath(); c.ellipse(x, y - 20 * s, 24 * s, 21 * s, 0, 0, 7); c.fillStyle = col; c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y - 50 * s, 19 * s, 0, 7); c.fill(); c.stroke();
      c.fillStyle = I.col('ink'); c.beginPath(); c.arc(x - 6 * s, y - 52 * s, 2.6 * s, 0, 7); c.arc(x + 6 * s, y - 52 * s, 2.6 * s, 0, 7); c.fill();
    } },
    ball: { name: '球', draw(c, x, y, s) {
      c.beginPath(); c.arc(x, y - 30 * s, 30 * s, 0, 7); c.fillStyle = I.col('sky'); c.fill(); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke();
      c.beginPath(); c.arc(x, y - 30 * s, 30 * s, -0.5, 0.5); c.lineTo(x, y - 30 * s); c.closePath(); c.fillStyle = I.col('yellow'); c.fill(); c.stroke();
    } },
    apple: { name: '苹果', draw(c, x, y, s) {
      c.beginPath(); c.arc(x - 10 * s, y - 28 * s, 22 * s, 0, 7); c.arc(x + 10 * s, y - 28 * s, 22 * s, 0, 7); c.fillStyle = I.col('coral'); c.fill();
      c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.beginPath(); c.arc(x - 10 * s, y - 28 * s, 22 * s, 0.9, 4.6); c.stroke(); c.beginPath(); c.arc(x + 10 * s, y - 28 * s, 22 * s, -1.45, 2.25); c.stroke();
      c.beginPath(); c.ellipse(x + 10 * s, y - 56 * s, 11 * s, 5 * s, -0.5, 0, 7); c.fillStyle = I.col('green'); c.fill(); c.stroke();
    } },
    star: { name: '星星', draw(c, x, y, s) {
      c.save(); c.translate(x, y - 30 * s); c.scale(s, s); I.poly(c, K.starPts(32), { fill: 'yellow', lw: 2.6, seed: 420 }); c.restore();
    } },
  };
  function item(c, kind, x, y, { s = 1, alpha = 1, lift = 0 } = {}) {
    if (alpha < 0.01) return;
    c.save(); c.globalAlpha *= alpha;
    if (lift > 0) { c.save(); c.globalAlpha *= 0.35; c.fillStyle = I.col('ink'); c.beginPath(); c.ellipse(x, y + lift * 0.6, 26 * s, 6 * s, 0, 0, 7); c.fill(); c.restore(); }
    ITEMS[kind].draw(c, x, y - lift, s);
    c.restore();
  }

  // ---------------------------------------------------------------- 俯视的桌子和桌上的东西（换个位置看）
  // 物体 o：{ u, v（桌面坐标，−1…1；u 向右，v 离我远），kind: 'cube4' 四面四色的盒子 | 'cup' | 'ball' | 'block' | 'cone', h（高）, col }
  const FACE = { S: 'sky', N: 'pink', W: 'yellow', E: 'mint' };          // 四面四色的盒子：朝我那面天蓝，对面粉，左黄，右薄荷
  function drawTopObj(c, o, x, y, sc, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const r = sc * (o.kind === 'ball' ? 0.13 : 0.14);
    if (o.kind === 'cube4') {
      const s = sc * 0.22;
      c.fillStyle = I.col('paper'); c.fillRect(-s, -s, 2 * s, 2 * s);
      const band = s * 0.34;
      const sides = [['S', [-s, s - band, 2 * s, band]], ['N', [-s, -s, 2 * s, band]], ['W', [-s, -s, band, 2 * s]], ['E', [s - band, -s, band, 2 * s]]];
      for (const [f, rr] of sides) { c.fillStyle = I.col(FACE[f]); c.fillRect(...rr); }
      c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.strokeRect(-s, -s, 2 * s, 2 * s);
    } else if (o.kind === 'block' || o.kind === 'tall') {
      const s = sc * 0.12;
      c.fillStyle = I.col(o.col); c.fillRect(-s, -s, 2 * s, 2 * s); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.strokeRect(-s, -s, 2 * s, 2 * s);
    } else {
      c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = I.col(o.col); c.fill(); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke();
      if (o.kind === 'cone') { c.fillStyle = I.col('ink'); c.beginPath(); c.arc(0, 0, 4, 0, 7); c.fill(); }
      if (o.kind === 'cup') { c.beginPath(); c.arc(0, 0, r * 0.62, 0, 7); c.stroke(); }
    }
    c.restore();
  }
  // 坐在 side 那一边的人看过去：右手方向、朝前方向（桌面坐标）
  const SIDE = {
    S: { right: [1, 0], fwd: [0, 1], ang: 0 },
    N: { right: [-1, 0], fwd: [0, -1], ang: PI },
    W: { right: [0, -1], fwd: [1, 0], ang: PI / 2 },
    E: { right: [0, 1], fwd: [-1, 0], ang: -PI / 2 },
  };
  // 从 side 看过去的样子（正视，不画近大远小）：画在一张卡里，中心 (x, y)，宽 w
  function drawView(c, objs, side, x, y, w, { alpha = 1, mirror = false } = {}) {
    const R = SIDE[side], gy = y + w * 0.28;
    c.save(); c.globalAlpha *= alpha;
    c.fillStyle = I.col(I.mix('ink', 'bg', 0.85)); c.fillRect(x - w * 0.44, gy, w * 0.88, 3);
    const list = objs.map(o => ({ o, h: (o.u * R.right[0] + o.v * R.right[1]) * (mirror ? -1 : 1), d: o.u * R.fwd[0] + o.v * R.fwd[1] }))
      .sort((a, b) => b.d - a.d);                                  // 远的先画，近的挡住远的
    const sc = w * 0.36;
    for (const { o, h } of list) {
      const cx = x + h * sc, hh = (o.h || 1) * w * 0.2;
      c.lineWidth = 2.6; c.strokeStyle = I.col('ink');
      if (o.kind === 'cube4') {
        const face = side;                                          // 坐在哪一边，看见的就是朝那一边的那一面
        const s2 = w * 0.17;
        c.fillStyle = I.col(FACE[face]); c.fillRect(cx - s2, gy - 2 * s2, 2 * s2, 2 * s2); c.strokeRect(cx - s2, gy - 2 * s2, 2 * s2, 2 * s2);
      } else if (o.kind === 'ball') {
        const r = w * 0.075; c.beginPath(); c.arc(cx, gy - r, r, 0, 7); c.fillStyle = I.col(o.col); c.fill(); c.stroke();
      } else if (o.kind === 'cone') {
        const r = w * 0.08; c.beginPath(); c.moveTo(cx - r, gy); c.lineTo(cx, gy - hh); c.lineTo(cx + r, gy); c.closePath(); c.fillStyle = I.col(o.col); c.fill(); c.stroke();
      } else if (o.kind === 'cup') {
        const r = w * 0.075; c.beginPath(); c.moveTo(cx - r, gy - hh); c.lineTo(cx - r * 0.8, gy); c.lineTo(cx + r * 0.8, gy); c.lineTo(cx + r, gy - hh); c.closePath(); c.fillStyle = I.col(o.col); c.fill(); c.stroke();
      } else {
        const r = w * 0.07; c.fillStyle = I.col(o.col); c.fillRect(cx - r, gy - hh, 2 * r, hh); c.strokeRect(cx - r, gy - hh, 2 * r, hh);
      }
    }
    c.restore();
  }
  function table(c, x, y, s, rot, { alpha = 1 } = {}) {
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot);
    const pts = I.rrectPts(-s / 2, -s / 2, s, s, 28);
    S.shadow(c, I.polyPath(pts), 0.9);
    I.poly(c, pts, { fill: I.mix('yellow', 'paper', 0.55), lw: 3.2, seed: 430 });
    c.restore();
  }

  // ---------------------------------------------------------------- 一点点三维：绕竖轴 yaw、从斜上方 pitch 看，正交投影
  function proj(p, { yaw = 0.6, pitch = 0.5, u = 40, x = 0, y = 0 } = {}) {
    const [X, Y, Z] = p;                                             // X 右，Y 向里，Z 向上
    const cx = X * Math.cos(yaw) - Y * Math.sin(yaw), cy = X * Math.sin(yaw) + Y * Math.cos(yaw);
    return [x + cx * u, y - Z * u * Math.cos(pitch) - cy * u * Math.sin(pitch), cy];
  }

  return { pawn, pawnTop, BOX, boxBack, boxFront, STOOL, stool, ITEMS, item, FACE, drawTopObj, SIDE, drawView, table, proj };
})();
