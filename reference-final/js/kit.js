// 三课共用的小件（r2 样品：从现课件拷来，只加了 step 钩子）：随机、页面场景切换、关卡台阶点、辅助开关、图钉、时间条、星、选择键、加练入口。
// 只用 ink / stage 的 API；画布尺寸仍只在 stage.js 定义。
// 规矩（正稿「三课共用的骨架」）：每关先表态再揭晓；辅助先给后撤；题目随机生成；不计分、不排名；错了不打叉。
'use strict';

const KIT = (() => {
  const S = STAGE, I = INK, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const M = S.MINUS;

  // ---------------------------------------------------------------- 随机
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const real = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const chance = p => Math.random() < p;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function gauss() { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  // 不和上一题重复的随机：f() 产出题目，key(q) 给一个比较用的串
  function fresh(f, key, last, tries = 30) { let q = f(); for (let i = 0; i < tries && last && key(q) === last; i++) q = f(); return q; }

  // ---------------------------------------------------------------- 进度与生长
  const seg = (a, s, e) => I.smooth((a - s) / (e - s));
  // 以 (x, y) 为心长出来：k 从 0 到 1
  function grow(c, x, y, k, fn) {
    if (k <= 0.004) return;
    c.save(); c.globalAlpha *= Math.min(1, k * 1.6);
    c.translate(x, y); c.scale(k, k); c.translate(-x, -y);
    fn(); c.restore();
  }
  function fade(c, k, fn) { if (k <= 0.004) return; c.save(); c.globalAlpha *= Math.min(1, k); fn(); c.restore(); }
  const ease90 = x => I.easeIO(x);                       // 绕点转固定角度：定长 0.8 秒 easeIO，走弧不走弦

  // ---------------------------------------------------------------- 一课 = 若干页；每页自己管物件，跨页的东西放在 base 里由弹簧搬家
  // spec: { id, title, color, secNames, pages: [page], base: { init, update, draw, go }, thumb }
  // page: { sec, init?, enter(d0, prev)?, leave()?, update(dt)?, draw(c, a, t), down(x, y)?, move?, up?, cursor?, btns?: [Btn], key? }
  function lesson(spec) {
    const pages = spec.pages, base = spec.base || {};
    pages.forEach((p, i) => { p.vis = new Val(0, 5.2); p.btns = p.btns || []; p.idx = i; });
    let cur = 0, cap = null, pressed = null;
    const L = {
      id: spec.id, title: spec.title, color: spec.color, secNames: spec.secNames,
      slides: pages.map(p => ({ sec: p.sec })),
      pages,
      get cur() { return cur; },
      init() {
        cur = 0; cap = null;
        pages.forEach(p => { p.vis.snap(0); p.btns.forEach(b => b.vis.snap(0)); if (p.init) p.init(); });
        if (base.init) base.init();
        FX.length = 0;
      },
      go(i, prev, d0) {
        if (prev >= 0 && pages[prev]) {
          const P = pages[prev];
          P.vis.to(0); P.btns.forEach(b => b.show(false));
          if (P.leave) P.leave(i);
        }
        cur = i; cap = null;
        const p = pages[i], d = (d0 || 0) + (prev >= 0 ? 0.28 : 0);
        p.vis.to(1, d);
        if (base.go) base.go(i, prev, d);
        if (p.enter) p.enter(d, prev);
      },
      update(dt) {
        if (base.update) base.update(dt, cur);
        pages.forEach((p, i) => { if ((i === cur || p.vis.x > 0.002) && p.update) p.update(dt, i === cur); });
        stepFx(dt);
      },
      draw(c, t) {
        if (base.draw) base.draw(c, t, cur);
        pages.forEach((p, i) => {
          const a = clamp(p.vis.x, 0, 1.05);
          if (a > 0.003) { c.save(); p.draw(c, a, t, i === cur); c.restore(); }
        });
        pages.forEach(p => { if (p.vis.x > 0.01) p.btns.forEach(b => b.draw(c)); });
        drawFx(c);
      },
      down(x, y) {
        const p = pages[cur];
        for (const b of p.btns) if (b.hit(x, y)) { pressed = b; cap = 'btn'; return true; }
        if (p.down && p.down(x, y)) { cap = 'page'; return true; }
        return !!(p.zone && p.zone(x, y));
      },
      move(x, y) { if (cap === 'page' && pages[cur].move) pages[cur].move(x, y); },
      up(x, y) {
        if (cap === 'btn' && pressed) { if (pressed.hit(x, y)) pressed.press(); pressed = null; }
        else if (cap === 'page' && pages[cur].up) pages[cur].up(x, y);
        cap = null;
      },
      cursor(x, y) {
        const p = pages[cur];
        for (const b of p.btns) if (b.hit(x, y)) return 'pointer';
        return p.cursor ? p.cursor(x, y) : null;
      },
      dragCursor() { const p = pages[cur]; return cap === 'btn' ? 'pointer' : (p.dragCursor ? p.dragCursor() : 'grabbing'); },
      key(k) { const p = pages[cur]; return p.key ? p.key(k) : false; },
      // r2：翻页钩子。页面有 step(d) 并返回 true，就是这一下被本页的分步吃掉了，壳不翻页
      step(d) { const p = pages[cur]; return p.step ? !!p.step(d) : false; },
      thumb: spec.thumb,
    };
    return L;
  }

  // ---------------------------------------------------------------- 星和小闪光（不计分，只是对了的那一下）
  const FX = [];
  function star(x, y, color = 'yellow', size = 30) { FX.push({ kind: 'star', x, y, color, size, t: 0 }); }
  function ring(x, y, color = 'mint', r = 40) { FX.push({ kind: 'ring', x, y, color, r, t: 0 }); }
  function stepFx(dt) { for (const f of FX) f.t += dt; for (let i = FX.length - 1; i >= 0; i--) if (FX[i].t > 1.4) FX.splice(i, 1); }
  function starPts(r, r2 = r * 0.46) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r2 : r; pts.push([rr * Math.cos(a), rr * Math.sin(a)]); }
    return pts;
  }
  function drawStar(c, x, y, r, color = 'yellow', seed = 3, k = 1) {
    if (k <= 0.01) return;
    c.save(); c.translate(x, y); c.scale(k, k);
    const pts = starPts(r);
    S.shadow(c, I.polyPath(pts), 0.5);
    I.poly(c, pts, { fill: color, lw: 2.6, seed });
    c.restore();
  }
  function drawFx(c) {
    for (const f of FX) {
      if (f.kind === 'star') {
        const k = I.backOut(Math.min(1, f.t / 0.35)), a = 1 - I.smooth((f.t - 0.9) / 0.5);
        c.save(); c.globalAlpha *= a; drawStar(c, f.x, f.y - 30 * I.easeOut(f.t / 1.2), f.size, f.color, 7, k); c.restore();
      } else if (f.kind === 'ring') {
        const k = I.easeOut(f.t / 0.8), a = 1 - I.smooth(f.t / 0.9);
        c.save(); c.globalAlpha *= a; c.strokeStyle = I.col(f.color); c.lineWidth = 6 * (1 - k) + 1.5;
        c.beginPath(); c.arc(f.x, f.y, f.r * (0.6 + 0.8 * k), 0, Math.PI * 2); c.stroke(); c.restore();
      }
    }
  }

  // ---------------------------------------------------------------- 关卡台阶点（只画小台阶，不写「第几关」）
  class Ladder {
    constructor(n, { x = 1560, y = 70, color = 'yellow', onPick = null } = {}) {
      this.n = n; this.x = x; this.y = y; this.color = color; this.onPick = onPick;
      this.cur = 0; this.clear = Array(n).fill(0); this.sel = new Val(0, 10); this.t0 = -9;
    }
    get w() { return this.n * 40 - 6; }
    box(i) { const h = 18 + i * 7; return [this.x - this.w / 2 + i * 40, this.y + 26 - h, 34, h]; }
    hit(x, y) {
      for (let i = 0; i < this.n; i++) { const [bx, by, bw, bh] = this.box(i); if (x >= bx - 4 && x <= bx + bw + 4 && y >= this.y - 40 && y <= this.y + 34) return i; }
      return -1;
    }
    set(i) { this.cur = clamp(i, 0, this.n - 1); this.sel.to(this.cur); this.t0 = S.clock.now; }
    draw(c, a = 1) {
      if (a < 0.01) return;
      c.save(); c.globalAlpha *= a;
      for (let i = 0; i < this.n; i++) {
        const [bx, by, bw, bh] = this.box(i), on = i === this.cur;
        const [sx, sy] = on ? S.squashAt(this.t0, 0.45, 0.2) : [1, 1];
        c.save(); c.translate(bx + bw / 2, by + bh); c.scale(sx, sy);
        const pts = I.rrectPts(-bw / 2, -bh, bw, bh, 6);
        if (on) S.shadow(c, I.polyPath(pts), 0.5);
        I.poly(c, pts, { fill: on ? this.color : this.clear[i] ? I.mix(this.color, 'paper', 0.55) : 'paper', lw: 2.4, seed: 40 + i });
        if (this.clear[i]) drawStar(c, 0, -bh - 14, 9, 'yellow', 50 + i);
        c.restore();
      }
      c.restore();
    }
  }

  // ---------------------------------------------------------------- 开关（辅助）
  class Toggle {
    constructor({ x, y, label = '辅助', on = true, icon = null, onChange = null }) {
      Object.assign(this, { x, y, label, on, icon, onChange });
      this.vis = new Val(0, 10, 0.62); this.t0 = -9;
    }
    get w() { return this.icon ? 76 : S.measure(this.label, 30) + 90; }
    hit(x, y) { return this.vis.target > 0.5 && Math.abs(x - this.x) < this.w / 2 + 6 && Math.abs(y - this.y) < 34; }
    flip() { this.on = !this.on; this.t0 = S.clock.now; if (this.onChange) this.onChange(this.on); }
    draw(c) {
      const v = Math.max(0, this.vis.x); if (v < 0.01) return;
      const [sx, sy] = S.squashAt(this.t0, 0.45, 0.2);
      c.save(); c.translate(this.x, this.y); c.scale(v * sx, v * sy);
      card(c, 0, 0, this.w, 60, { fill: this.on ? 'cream' : 'paper', r: 30, sh: 0.6, lw: 2.6, seed: 61 });
      if (this.icon) { this.icon(c, this.on); }
      else {
        text(c, this.label, -this.w / 2 + 24, 2, { size: 30, align: 'left', color: this.on ? 'ink' : I.mix('ink', 'bg', 0.45) });
        const dx = this.w / 2 - 34;
        c.fillStyle = I.col(this.on ? 'green' : 'paper'); c.beginPath(); c.arc(dx, 0, 13, 0, Math.PI * 2); c.fill();
        c.lineWidth = 2.4; c.strokeStyle = I.col('ink'); c.stroke();
      }
      c.restore();
    }
  }
  // 眼睛图标（F04 给孩子的页上不写字，辅助开关用眼睛表示「看得见过程」）
  function eyeIcon(c, on) {
    c.save();
    c.lineWidth = 3; c.strokeStyle = I.col('ink');
    c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(0, -20, 22, 0); c.quadraticCurveTo(0, 20, -22, 0); c.closePath();
    c.fillStyle = I.col('paper'); c.fill(); c.stroke();
    if (on) { c.fillStyle = I.col('sky'); c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill(); c.stroke(); }
    else { c.beginPath(); c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); }
    c.restore();
  }

  // ---------------------------------------------------------------- 图钉：先按在你觉得它会落的地方
  function drawPin(c, x, y, { color = 'coral', k = 1, lift = 0 } = {}) {
    if (k <= 0.01) return;
    c.save(); c.translate(x, y); c.scale(k, k);
    const hx = 16, hy = -40 - lift;
    c.lineWidth = 4; c.strokeStyle = I.col('ink'); c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(hx * 0.8, hy * 0.8); c.stroke();
    const head = new Path2D(); head.arc(hx, hy, 17, 0, Math.PI * 2);
    S.shadow(c, head, 0.5 + lift / 20);
    c.fillStyle = I.col(color); c.fill(head);
    c.lineWidth = 3; c.stroke(head);
    c.fillStyle = I.col('paper'); c.beginPath(); c.arc(hx - 5, hy - 5, 4.5, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  // ---------------------------------------------------------------- 时间条：只画一根变短的条，不出数字
  class Timer {
    constructor(dur = 8) { this.dur = dur; this.t = 0; this.on = false; this.vis = new Val(0, 8); this.done = null; }
    start(dur, done) { this.dur = dur || this.dur; this.t = 0; this.on = true; this.done = done; this.vis.to(1); }
    stop() { this.on = false; this.vis.to(0); }
    update(dt) { if (!this.on) return; this.t += dt; if (this.t >= this.dur) { this.on = false; const f = this.done; this.done = null; this.vis.to(0, 0.3); if (f) f(); } }
    get left() { return clamp(1 - this.t / this.dur, 0, 1); }
    draw(c, x, y, w = 520) {
      const v = this.vis.x; if (v < 0.01) return;
      c.save(); c.globalAlpha *= Math.min(1, v);
      card(c, x, y, w + 16, 34, { fill: 'cream', r: 17, sh: 0.4, lw: 2.4, seed: 71 });
      const ww = (w - 8) * this.left;
      if (ww > 1) { c.fillStyle = I.col(this.left < 0.25 ? 'coral' : 'peach'); c.beginPath(); c.roundRect(x - w / 2 + 4, y - 10, ww, 20, 10); c.fill(); }
      c.restore();
    }
  }

  // ---------------------------------------------------------------- 选择键：一排纸片，先选一个再揭晓；揭晓时对的那张描一圈虚线，选的那张不打叉
  class Choice {
    constructor({ x, y, labels = [], w = 160, h = 80, gap = 24, size = 36, fill = 'paper', draw = null, vertical = false }) {
      Object.assign(this, { x, y, labels, w, h, gap, size, fill, drawItem: draw, vertical });
      this.n = labels.length; this.pick = -1; this.answer = -1; this.shown = false; this.vis = new Val(0, 8, 0.7); this.t0 = -9; this.lock = false;
    }
    setLabels(labels) { this.labels = labels; this.n = labels.length; this.reset(); }
    reset() { this.pick = -1; this.answer = -1; this.shown = false; this.lock = false; }
    pos(i) {
      const n = this.n;
      if (this.vertical) return [this.x, this.y + (i - (n - 1) / 2) * (this.h + this.gap)];
      return [this.x + (i - (n - 1) / 2) * (this.w + this.gap), this.y];
    }
    hit(x, y) {
      if (this.vis.target < 0.5 || this.lock) return -1;
      for (let i = 0; i < this.n; i++) { const [px, py] = this.pos(i); if (Math.abs(x - px) < this.w / 2 + 4 && Math.abs(y - py) < this.h / 2 + 4) return i; }
      return -1;
    }
    choose(i) { this.pick = i; this.t0 = S.clock.now; }
    reveal(ans) { this.answer = ans; this.shown = true; this.lock = true; }
    draw(c, a = 1) {
      const v = Math.max(0, this.vis.x) * a; if (v < 0.01) return;
      for (let i = 0; i < this.n; i++) {
        const [px, py] = this.pos(i), on = i === this.pick;
        const [sx, sy] = on ? S.squashAt(this.t0, 0.45, 0.2) : [1, 1];
        c.save(); c.translate(px, py - (on ? 6 : 0)); c.scale(v * sx, v * sy);
        const dim = this.shown && i !== this.answer && i !== this.pick;
        if (dim) c.globalAlpha *= 0.45;
        card(c, 0, 0, this.w, this.h, { fill: on ? 'cream' : this.fill, r: Math.min(22, this.h / 2), sh: on ? 1 : 0.6, lw: 2.8, seed: 80 + i });
        if (this.drawItem) this.drawItem(c, i, this.w, this.h);
        else text(c, this.labels[i], 0, 2, { size: this.size, weight: on ? 600 : 400 });
        if (this.shown && i === this.answer) {
          c.globalAlpha = Math.min(1, v);
          I.dashed(c, I.closed(I.rrectPts(-this.w / 2 - 12, -this.h / 2 - 12, this.w + 24, this.h + 24, 26), 0), 'green', 3.4, 12, 8, 90 + i);
        }
        c.restore();
      }
    }
  }

  // ---------------------------------------------------------------- 加练入口：只链到已有游戏，不改它的源码
  // 完整版：链到数学大厦应用里已有的三款游戏（不改源工程）。这一包放进「数学大厦应用/课堂/某包/」以后用 ../../F04/…；
  // 在工程目录里直接开时，退到同级的「数学大厦应用/」。
  const GAMES = { f04: 'F04/转好再接/index.html', m10: 'M10/支点在哪/index.html', h09: 'H09/搬一搬，转一转/index.html' };
  function gameURL(id) {
    let p = location.pathname; try { p = decodeURIComponent(p); } catch (_) {}
    return (p.includes('/课堂/') ? '../../' : '../数学大厦应用/') + GAMES[id];
  }
  function gameBtn({ x, y, name, hash, color = 'mint' }) {
    const w = S.measure(name, 32) + 150;
    return new Btn({
      x, y, w, h: 76, fill: 'paper', seed: 77,
      on: () => { try { window.open(gameURL(hash), '_blank'); } catch (_) {} },
      icon: c => {
        c.fillStyle = I.col(color); c.beginPath(); c.roundRect(-w / 2 + 18, -20, 40, 40, 10); c.fill();
        c.lineWidth = 2.4; c.strokeStyle = I.col('ink'); c.stroke();
        I.line(c, [[-w / 2 + 30, -8], [-w / 2 + 44, 0], [-w / 2 + 30, 8]], 'ink', 4, 3);
        text(c, '加练', -w / 2 + 70, 2, { size: 26, align: 'left', color: I.mix('ink', 'bg', 0.4) });
        text(c, name, -w / 2 + 128, 2, { size: 32, align: 'left', weight: 600 });
      },
    });
  }

  // ---------------------------------------------------------------- 字
  // 按宽度折行（中文按字断）
  // 中文按字断；连在一起的数字、字母（如 22、2024、5i、3.3%）当一个整体，不从中间断；收尾标点跟着前一个字走
  // 第 27 条：数字区间里的「–」「−」也算在整体里（「4–9 岁」「−3 − i」的数字不从中间断开）
  const WORD = /[0-9A-Za-z.%²√|–−]/, CLOSE = '，。、；：）」』？！,.)%';
  function tokens(s) {
    const out = [];
    for (const ch of s) {
      const last = out.length ? out[out.length - 1] : '';
      if (ch !== '\n' && last && last !== '\n' && ((WORD.test(ch) && WORD.test(last[last.length - 1])) || CLOSE.includes(ch))) out[out.length - 1] = last + ch;
      else out.push(ch);
    }
    return out;
  }
  function wrap(s, maxW, size = 36, weight = 400) {
    s = marks0(s).s;
    const out = []; let line = '', lineT = [], outT = [];
    const push = () => { out.push(line.replace(/ +$/, '')); outT.push(lineT); };
    for (const tk of tokens(s)) {
      if (tk === '\n') { push(); line = ''; lineT = []; continue; }
      if (S.measure(line + tk, size, weight) > maxW && line.trim()) {
        push(); line = tk === ' ' ? '' : tk; lineT = tk === ' ' ? [] : [tk];
        // 一个整体本身就比一行还宽：只好按字断
        while (S.measure(line, size, weight) > maxW && line.length > 1) { let k = line.length - 1; while (k > 1 && S.measure(line.slice(0, k), size, weight) > maxW) k--; out.push(line.slice(0, k)); outT.push([line.slice(0, k)]); line = line.slice(k); lineT = [line]; }
      } else { line += tk; lineT.push(tk); }
    }
    if (line) { out.push(line); outT.push(lineT); }
    // 最后一行只剩一两个字（如「差。」「了。」）：从上一行挪一个整体下来，免得孤零零一个字
    const n = out.length;
    if (n >= 2 && s.indexOf("\n") < 0) {                     // 有手动换行的字串不动
      const prevT = outT[n - 2].slice(), lastT = outT[n - 1].slice();
      const short = () => lastT.join('').replace(/[，。、；：）」』？！,.)%\s]/g, '').length < 4;
      for (let g = 0; g < 3 && short() && prevT.length > 8; g++) {
        const mv = prevT[prevT.length - 1];
        if (mv === ' ' || S.measure(mv + lastT.join(''), size, weight) > maxW) break;
        prevT.pop(); lastT.unshift(mv);
      }
      out[n - 2] = prevT.join('').replace(/ +$/, ''); out[n - 1] = lastT.join('');
    }
    return out;
  }

  // ---------------------------------------------------------------- 关键字（第 27 条）
  // 字串里用【】括起关键字。画的时候去掉括号：字压深一点（墨色），字下面垫一道浅黄的手绘马克笔，从左往右划出来。
  // 三课同一种做法、同一个颜色；一句话里最多一两处。马克笔只画在这一行字的行高里，不出字框，不压别的东西。
  const MK = I.mix('yellow', 'bg', 0.5);
  function marks0(s) {
    s = String(s);
    if (s.indexOf('【') < 0) return { s, r: [] };
    let out = '', st = -1; const r = [];
    for (const ch of s) { if (ch === '【') st = out.length; else if (ch === '】') { if (st >= 0) r.push([st, out.length]); st = -1; } else out += ch; }
    return { s: out, r };
  }
  const plain = s => marks0(s).s;
  // 一行字（已去掉括号）里 [from, from + 行长) 这一段，有没有关键字；有就先垫马克笔，再分段上色
  function markLine(c, ln, from, r, x, y, { size, color, align = 'left', weight = 400, alpha = 1, base = 'top', k = 1, kcol = 'ink' }) {
    const segs = r.map(([a, b]) => [Math.max(a, from) - from, Math.min(b, from + ln.length) - from]).filter(([a, b]) => b > a);
    if (!segs.length) { text(c, ln, x, y, { size, color, align, weight, alpha, base }); return; }
    const W0 = S.measure(ln, size, weight), x0 = align === 'center' ? x - W0 / 2 : align === 'right' ? x - W0 : x;
    const top = base === 'top' ? y : base === 'middle' ? y - size * 0.55 : y - size * 0.9;
    // window.__NOTXT 只给 build/audit_overlap.py 用：审查拍「不画字」那一帧时，马克笔算字的一部分，一起不画
    if (k > 0.01 && alpha > 0.01 && !window.__NOTXT) for (const [a, b] of segs) {
      const sx = x0 + S.measure(ln.slice(0, a), size, weight), sw = S.measure(ln.slice(a, b), size, weight);
      const yy = top + size * 0.76;
      // 在局部坐标里画（笔触按长度缓存，字跟着淡入淡出挪动时不重算）；k 是从左往右划出来的进度
      c.save(); c.globalAlpha *= alpha * 0.95; c.translate(sx, yy);
      I.line(c, [[-3, 1], [Math.round(sw) + 3, -1]], MK, Math.round(size * 0.5), 2100 + a, Math.min(1, k));
      c.restore();
    }
    let cx = x0, p = 0;
    const cut = []; segs.forEach(([a, b]) => { if (a > p) cut.push([p, a, false]); cut.push([a, b, true]); p = b; }); if (p < ln.length) cut.push([p, ln.length, false]);
    for (const [a, b, on] of cut) {
      const part = ln.slice(a, b);
      text(c, part, cx, y, { size, color: on ? kcol : color, align: 'left', weight, alpha, base });
      cx += S.measure(part, size, weight);
    }
  }
  // 单行字（可带【】）
  function mtext(c, s, x, y, { size = 40, color = 'ink', align = 'center', base = 'middle', weight = 400, alpha = 1, k = 1, kcol = 'ink' } = {}) {
    const m = marks0(s);
    if (!m.r.length) return text(c, m.s, x, y, { size, color, align, base, weight, alpha });
    markLine(c, m.s, 0, m.r, x, y, { size, color, align, weight, alpha, base, k, kcol });
    return S.measure(m.s, size, weight);
  }
  function para(c, s, x, y, maxW, { size = 36, lh = 1.45, color = 'ink', align = 'left', weight = 400, alpha = 1, k = 1, kcol = 'ink' } = {}) {
    const m = marks0(s);
    const lines = wrap(m.s, maxW, size, weight);
    let from = 0;
    lines.forEach((ln, i) => {
      const at = m.s.indexOf(ln, from); if (at >= 0) from = at;
      if (m.r.length) markLine(c, ln, from, m.r, x, y + i * size * lh, { size, color, align, weight, alpha, base: 'top', k, kcol });
      else text(c, ln, x, y + i * size * lh, { size, color, align, weight, alpha, base: 'top' });
      from += ln.length;
    });
    return lines.length * size * lh;
  }
  const soft = (k = 0.35) => I.mix('ink', 'bg', k);

  // ---------------------------------------------------------------- 台阶图上给大人的记号：还在用辅助 / 已经不用了（存在本机）
  function marks(id, n = 6) {
    const key = 'mb-marks-' + id;
    let m = Array(n).fill(0);
    try { const v = JSON.parse(localStorage.getItem(key) || 'null'); if (Array.isArray(v)) m = v.slice(0, n).concat(Array(Math.max(0, n - v.length)).fill(0)); } catch (_) {}
    return {
      get: i => m[i], set(i, v) { m[i] = v; try { localStorage.setItem(key, JSON.stringify(m)); } catch (_) {} },
      flip(i) { this.set(i, m[i] ? 0 : 1); },
    };
  }

  // ---------------------------------------------------------------- 统计
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => sum(a) / a.length;
  function median(a) { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  function variance(a) { const m = mean(a); return mean(a.map(v => (v - m) ** 2)); }   // 除以 n（这一课不讲 n 还是 n − 1）
  const sd = a => Math.sqrt(variance(a));
  const range = a => Math.max(...a) - Math.min(...a);

  // 数字写法：负号用 U+2212，去掉多余的 0
  function fmt(x, d = 2) {
    if (!isFinite(x)) return '';
    let r = Math.round(x * 10 ** d) / 10 ** d;
    if (Object.is(r, -0) || Math.abs(r) < 1e-12) r = 0;
    return (r < 0 ? M : '') + String(Math.abs(r));
  }

  return {
    rnd, real, pick, chance, shuffle, gauss, fresh, seg, grow, fade, ease90,
    lesson, FX, star, ring, drawStar, starPts, Ladder, Toggle, eyeIcon, drawPin, Timer, Choice, gameBtn, GAMES, gameURL,
    wrap, para, mtext, plain, marks0, MK, soft, marks, sum, mean, median, variance, sd, range, fmt, M,
  };
})();
