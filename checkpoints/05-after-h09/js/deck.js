// 幻灯片壳：封面（有几课就几张课卡）→ 进课后 16:9 满幅翻页。
// r2 样品改动（只在新目录）：① 封面按课数排卡；② 翻页钩子：按「下一页」先问当前课 step(+1)，
//   返回 true 就是本页还有下一步、不翻页；「上一页」同理 step(−1)。底部圆点照旧直接跳页。
// 翻页：← → / PageUp PageDown / 空格 / 点空白处 / 右下角下一页；Esc 回封面。
// 正在拖、按互动件时，点击和按键都不翻页。
// 换页不清屏：每课的东西一直在场，换页只是改它们的目标位置和显隐，由弹簧补间（制作规则 §8）。
'use strict';

const DECK = (() => {
  const S = STAGE, I = INK, { W, H, g, Val, Vec, text, card, pill, Btn } = S;
  const LESSONS = [];
  const st = {
    mode: 'cover', L: null, cur: 0, prevSlide: -1, focus: 0,
    zoom: new Val(0, 6.2), coverVis: new Val(0, 5),
    cap: null, down: null, hover: null,
    tag: { now: null, old: null, t0: -9 },
  };
  const register = L => LESSONS.push(L);

  // ---------------------------------------------------------------- 封面布局
  const CARD = { w: 520, h: 470, y: 530 };
  const nL = () => LESSONS.length;
  const cardX = i => W / 2 + (i - (nL() - 1) / 2) * 590;
  const cardRect = i => [cardX(i) - CARD.w / 2, CARD.y - CARD.h / 2, CARD.w, CARD.h];
  const cardPop = [0, 1, 2, 3, 4, 5].map(() => new Val(0, 8, 0.6));
  const cardHover = [0, 1, 2, 3, 4, 5].map(() => new Val(0, 12));

  // ---------------------------------------------------------------- 外框按钮（上一页 / 下一页 / 回封面）
  const nav = {
    prev: new Btn({ x: 74, y: 1010, w: 76, h: 76, fill: 'paper', icon: (c) => chev(c, -1), on: () => prev() }),
    next: new Btn({ x: W - 74, y: 1010, w: 76, h: 76, fill: 'yellow', icon: (c) => chev(c, 1), on: () => next() }),
    home: new Btn({ x: 66, y: 64, w: 76, h: 76, fill: 'paper', icon: homeIcon, on: () => toCover() }),
  };
  function chev(c, d) { I.line(c, [[-8 * d, -16], [9 * d, 0], [-8 * d, 16]], 'ink', 5.5, 3); }
  function homeIcon(c) {
    for (let i = 0; i < 3; i++) {
      const x = -16 + i * 16;
      I.poly(c, I.rrectPts(x - 6, -12, 12, 24, 3), { fill: ['yellow', 'pink', 'sky'][i], lw: 2.2, seed: i });
    }
  }

  // ---------------------------------------------------------------- 导航
  function open(i, slide = 0, instant = false) {
    const L = LESSONS[i];
    st.L = L; st.mode = 'lesson'; st.focus = i; st.cur = slide; st.prevSlide = -1;
    L.init();
    st.zoom.to(1);
    if (instant) st.zoom.snap(1);
    L.go(slide, -1, instant ? 0 : 0.45);
    setTag(L, slide, true);
    for (const b of Object.values(nav)) b.show(true, instant ? 0 : 0.8);
    if (instant) for (const b of Object.values(nav)) b.vis.snap(1);
    syncNav();
    location.hash = `${L.id}/${slide + 1}`;
  }
  function toCover() {
    if (st.mode !== 'lesson') return;
    st.mode = 'leaving';
    for (const b of Object.values(nav)) b.show(false);
    st.zoom.to(0, 0.15);
    st.cap = null;
    history.replaceState(null, '', location.pathname);
  }
  function go(i) {
    const L = st.L;
    if (!L || st.mode !== 'lesson') return;
    i = S.clamp(i, 0, L.slides.length - 1);
    if (i === st.cur) return;
    st.prevSlide = st.cur; st.cur = i;
    L.go(i, st.prevSlide, 0);
    setTag(L, i);
    syncNav();
    history.replaceState(null, '', `#${L.id}/${i + 1}`);
  }
  // 翻页钩子：本页还有没走完的步，就先走一步，不翻页（翻页笔、键盘、点空白、右下角箭头都走这里）
  const next = () => {
    if (st.mode !== 'lesson') return;
    if (st.L.step && st.L.step(1)) { nav.next.t0 = S.clock.now; return; }
    if (st.cur < st.L.slides.length - 1) go(st.cur + 1); else nav.next.t0 = S.clock.now;
  };
  const prev = () => {
    if (st.mode !== 'lesson') return;
    if (st.L.step && st.L.step(-1)) { nav.prev.t0 = S.clock.now; return; }
    go(st.cur - 1);
  };
  function syncNav() {
    const L = st.L;
    nav.prev.enabled = true;
    nav.next.enabled = true;
  }
  function setTag(L, i, instant) {
    const sec = L.slides[i].sec, name = L.secNames[sec];
    const now = { sec, name, color: L.color };
    if (st.tag.now && st.tag.now.name === name) return;
    st.tag.old = instant ? null : st.tag.now; st.tag.now = now; st.tag.t0 = S.clock.now;
  }

  // ---------------------------------------------------------------- 页码点：按四件事 + 试一试分组
  function dotPos(L) {
    const n = L.slides.length, out = [];
    let x = 0, last = null;
    for (let i = 0; i < n; i++) {
      if (last !== null && L.slides[i].sec !== last) x += 26;
      out.push(x); x += 34; last = L.slides[i].sec;
    }
    const w = out[n - 1];
    return out.map(v => [W / 2 - w / 2 + v, 1030]);
  }

  // ---------------------------------------------------------------- 输入
  function hitNav(x, y) {
    if (st.mode !== 'lesson') return null;
    for (const b of Object.values(nav)) if (b.hit(x, y)) return { btn: b };
    const P = dotPos(st.L);
    for (let i = 0; i < P.length; i++) if (Math.hypot(x - P[i][0], y - P[i][1]) < 17) return { dot: i };
    return null;
  }
  function onDown(e) {
    if (e.button && e.button !== 0) return;
    const [x, y] = S.toDesign(e);
    st.down = { x, y, t: performance.now(), moved: 0 };
    if (st.mode === 'cover') {
      const i = coverHit(x, y);
      if (i >= 0) { cardPop[i].v = -3; st.cap = { cover: i }; }
      return;
    }
    if (st.mode !== 'lesson') return;
    const h = hitNav(x, y);
    if (h) { st.cap = { nav: h }; return; }
    if (st.L.down(x, y)) { st.cap = { lesson: true }; try { S.cv.setPointerCapture(e.pointerId); } catch (_) {} return; }
    st.cap = { blank: true };
  }
  function onMove(e) {
    const [x, y] = S.toDesign(e);
    if (st.down) st.down.moved = Math.max(st.down.moved, Math.hypot(x - st.down.x, y - st.down.y));
    if (st.cap && st.cap.lesson) { st.L.move(x, y); return; }
    st.hover = [x, y];
  }
  function onUp(e) {
    const [x, y] = S.toDesign(e);
    const cap = st.cap, d = st.down;
    st.cap = null; st.down = null;
    if (!cap) return;
    if (cap.cover !== undefined) { if (coverHit(x, y) === cap.cover) open(cap.cover); return; }
    if (cap.lesson) { st.L.up(x, y); return; }
    if (cap.nav) {
      const h = hitNav(x, y);
      if (h && h.btn && h.btn === cap.nav.btn) h.btn.press();
      else if (h && h.dot !== undefined && h.dot === cap.nav.dot) go(h.dot);
      return;
    }
    if (cap.blank && d && d.moved < 14 && performance.now() - d.t < 700) next();
  }
  function onKey(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key;
    if (st.mode === 'cover') {
      const n = nL();
      if (k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown') { st.focus = (st.focus + 1) % n; e.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') { st.focus = (st.focus + n - 1) % n; e.preventDefault(); }
      else if (k === 'Enter' || k === ' ') { open(st.focus); e.preventDefault(); }
      else if (/^[1-9]$/.test(k) && +k <= n) open(+k - 1);
      return;
    }
    if (st.mode !== 'lesson') return;
    if (st.cap && st.cap.lesson) return;              // 正在拖：不翻页
    if (st.L.key && st.L.key(k)) { e.preventDefault(); return; }
    if (['ArrowRight', 'PageDown', ' ', 'ArrowDown', 'Enter'].includes(k)) { next(); e.preventDefault(); }
    else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(k)) { prev(); e.preventDefault(); }
    else if (k === 'Home') { go(0); e.preventDefault(); }
    else if (k === 'End') { go(st.L.slides.length - 1); e.preventDefault(); }
    else if (k === 'Escape') { toCover(); e.preventDefault(); }
  }
  function coverHit(x, y) {
    for (let i = 0; i < nL(); i++) {
      const [rx, ry, rw, rh] = cardRect(i);
      if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) return i;
    }
    return -1;
  }
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', () => { if (st.cap && st.cap.lesson) st.L.up(-1e4, -1e4); st.cap = null; st.down = null; });
  window.addEventListener('keydown', onKey);
  window.addEventListener('contextmenu', e => e.preventDefault());

  // ---------------------------------------------------------------- 画
  const COVER_DECO = [
    ['dots', 150, 120, 'lilac'], ['zigzag', 1760, 150, 'coral'], ['squiggle', 220, 960, 'green'],
    ['tri', 1700, 950, 'sky'], ['ring', 960, 110, 'yellow'], ['plus', 1800, 560, 'cobalt'], ['blob', 90, 560, 'peach'],
  ];
  function drawDeco(c, list, alpha, t) {
    c.save(); c.globalAlpha *= alpha;
    for (const [kind, x, y, color] of list) {
      const by = Math.sin(t * 0.6 + x * 0.01) * 4;
      const D = I.deco;
      if (kind === 'dots') D.dots(c, x - 30, y - 18 + by, 5, 3, 14, 3.6, color);
      else if (kind === 'zigzag') D.zigzag(c, x, y + by, 90, 10, color, 4, 6.5, -8, 2);
      else if (kind === 'squiggle') D.squiggle(c, x, y + by, 100, 9, color, 2.5, 6.5, 6, 3);
      else if (kind === 'tri') D.tri(c, x, y + by, 22, color, 12 + t * 3);
      else if (kind === 'ring') D.ring(c, x, y + by, 16, color, 6, 4);
      else if (kind === 'plus') D.plus(c, x, y + by, 13, color, 6, 5);
      else if (kind === 'blob') D.blob(c, x, y + by, 20, color, 2);
    }
    c.restore();
  }

  function drawCover(c, z, t) {
    const a = 1 - z;
    drawDeco(c, COVER_DECO, a * st.coverVis.x, t);
    for (let i = 0; i < nL(); i++) {
      if (st.mode !== 'cover' && i === st.focus) continue;
      drawCard(c, i, a, t);
    }
  }
  function drawCard(c, i, alpha, t) {
    const L = LESSONS[i], pop = Math.max(0, cardPop[i].x), hv = cardHover[i].x;
    if (pop < 0.01 || alpha < 0.01) return;
    const [rx, ry, rw, rh] = cardRect(i);
    c.save();
    c.globalAlpha *= alpha;
    c.translate(rx + rw / 2, ry + rh / 2 - hv * 10); c.scale(pop * (1 + hv * 0.02), pop * (1 + hv * 0.02));
    card(c, 0, 0, rw, rh, { fill: 'paper', r: 30, sh: 1.4, seed: 11 + i });
    // 缩略画面
    c.save();
    c.beginPath(); c.rect(-rw / 2 + 16, -rh / 2 + 16, rw - 32, 300); c.clip();
    c.translate(0, -rh / 2 + 16 + 150);
    L.thumb(c, t);
    c.restore();
    I.line(c, [[-rw / 2 + 30, -rh / 2 + 322], [rw / 2 - 30, -rh / 2 + 322]], 'ink', 2.4, 7 + i);
    const nm = L.title, parts = nm.split('｜');
    text(c, parts[0], 0, rh / 2 - 92, { size: 44, weight: 600 });
    if (parts[1]) { const sz = Math.min(30, 30 * (rw - 50) / S.measure(parts[1], 30)); text(c, parts[1], 0, rh / 2 - 42, { size: sz, color: I.mix('ink', 'bg', 0.35) }); }
    if (st.focus === i && st.mode === 'cover' && st.kbd) I.deco.dots(c, -rw / 2 + 20, -rh / 2 - 26, 6, 1, 14, 4, L.color);
    c.restore();
  }

  function drawLessonFrame(c, z, t) {
    const L = st.L, i = st.focus;
    const [rx, ry, rw, rh] = cardRect(i);
    const e = z;
    const x = I.lerp(rx, 0, e), y = I.lerp(ry, 0, e), w = I.lerp(rw, W, e), h = I.lerp(rh, H, e);
    const s = w / W;
    c.save();
    if (z < 0.999) {
      const pts = I.rrectPts(x, y, w, h, I.lerp(30, 0, e));
      const p = I.polyPath(pts);
      S.shadow(c, p, 1.4 * (1 - e));
      c.fillStyle = I.col('bg'); c.fill(p);
      c.save(); c.clip(p);
    }
    // 卡片缩略图渐隐、课的第一页长出来
    const thumbA = 1 - I.smooth(e / 0.5);
    if (thumbA > 0.01) {
      c.save(); c.globalAlpha *= thumbA;
      c.translate(x + w / 2, y + 16 * (1 - e) + 150 * (h / rh) * (1 - e) + e * h / 2);
      L.thumb(c, t);
      c.restore();
    }
    c.save();
    c.translate(x, y); c.scale(s, h / H);
    c.globalAlpha *= I.smooth((e - 0.25) / 0.6);
    L.draw(c, t);
    c.restore();
    if (z < 0.999) {
      c.restore();
      I.drawStroke(c, I.stroke(I.closed(I.rrectPts(x, y, w, h, I.lerp(30, 0, e))), 3.4 * (1 - e), 11 + i), 'ink');
    }
    c.restore();
  }

  function drawChrome(c, t) {
    const L = st.L, a = st.zoom.x;
    if (!L || a < 0.05) return;
    c.save();
    c.globalAlpha *= I.smooth((a - 0.5) / 0.5);
    for (const b of Object.values(nav)) b.draw(c);
    // 节签：①它 ②图形 …
    const T = st.tag, k = I.easeIO((S.clock.now - T.t0) / 0.6);
    const tagAt = (tg, off, al) => {
      if (!tg || al < 0.01) return;
      const n = '①②③④⑤'[tg.sec];
      c.save(); c.globalAlpha *= al; c.translate(0, off);
      const w = S.measure(tg.name, 34) + 96;
      card(c, 130 + w / 2, 64, w, 62, { fill: 'paper', r: 31, sh: 0.6, lw: 2.6, seed: 31 });
      c.fillStyle = I.col(tg.color); c.beginPath(); c.arc(170, 64, 20, 0, Math.PI * 2); c.fill();
      text(c, n, 170, 66, { size: 30, color: 'paper', weight: 600 });
      text(c, tg.name, 202, 66, { size: 34, align: 'left' });
      c.restore();
    };
    tagAt(T.old, -40 * k, 1 - k);
    tagAt(T.now, 40 * (1 - k), k);
    // 页码点
    const P = dotPos(L);
    P.forEach(([x, y], i) => {
      const on = i === st.cur;
      c.beginPath(); c.arc(x, y, on ? 11 : 7.5, 0, Math.PI * 2);
      c.fillStyle = on ? I.col(L.color) : I.col('paper'); c.fill();
      c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke();
    });
    c.restore();
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
    S.clock.now += dt;
    const t = S.clock.now;
    S.stepAll(dt);
    if (st.mode === 'lesson' || st.mode === 'leaving') st.L.update(dt);
    if (st.mode === 'leaving' && st.zoom.x < 0.01 && st.zoom.target === 0) { st.mode = 'cover'; st.L = null; }
    // 封面卡片悬停
    for (let i = 0; i < nL(); i++) cardHover[i].to(st.mode === 'cover' && st.hover && coverHit(...st.hover) === i ? 1 : 0);

    const c = g;
    c.setTransform(S.k * S.dpr, 0, 0, S.k * S.dpr, 0, 0);
    c.fillStyle = I.col('bg'); c.fillRect(0, 0, W, H);
    const z = Math.max(0, Math.min(1, st.zoom.x));
    if (z < 0.999) drawCover(c, I.smooth(z * 1.6), t);
    if (st.L) drawLessonFrame(c, z, t);
    drawChrome(c, t);
    // 光标
    let cur = 'default';
    if (st.mode === 'cover' && st.hover && coverHit(...st.hover) >= 0) cur = 'pointer';
    else if (st.mode === 'lesson' && st.hover) {
      if (hitNav(...st.hover)) cur = 'pointer';
      else cur = st.L.cursor(...st.hover) || 'default';
    }
    if (st.cap && st.cap.lesson) cur = st.L.dragCursor ? st.L.dragCursor() : 'grabbing';
    if (S.cv.style.cursor !== cur) S.cv.style.cursor = cur;
    requestAnimationFrame(frame);
  }

  async function boot() {
    try {
      await Promise.all([document.fonts.load(`400 40px "LXGW WenKai"`, '数'), document.fonts.load(`600 40px "LXGW WenKai"`, '数')]);
    } catch (_) {}
    st.coverVis.to(1);
    cardPop.forEach((v, i) => v.to(1, 0.15 + i * 0.12));
    const m = /^#(\w+)\/(\d+)/.exec(location.hash);
    if (m) {
      const i = LESSONS.findIndex(L => L.id === m[1]);
      if (i >= 0) { cardPop.forEach(v => v.snap(1)); st.coverVis.snap(1); open(i, Math.max(0, +m[2] - 1), true); }
    }
    window.addEventListener('keydown', () => { st.kbd = true; }, { once: false });
    window.addEventListener('pointerdown', () => { st.kbd = false; });
    document.body.classList.add('ready');
    requestAnimationFrame(frame);
  }

  return {
    register, boot, open, go, next, prev, toCover, st, LESSONS, drawDeco,
    get cur() { return st.cur; }, get lesson() { return st.L; },
  };
})();
