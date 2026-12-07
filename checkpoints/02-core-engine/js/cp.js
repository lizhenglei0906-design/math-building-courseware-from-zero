// 概念页、说明页共用的分步壳（完整版新增，照样品「中位数」页的做法抽出来）：
// - 标题一句、说明一句（PLAY.head）；当前这一步的一句话（换步时旧的往上淡出、新的往下淡入）；右下角小圆点表示第几步。
// - 翻页钩子：→ / 空格 / 翻页笔先走完本页的步再翻页，← 先倒回本页的步（壳 deck.js 里的 step 钩子）。
// - 每一步只改目标值，过渡交给弹簧或定长补间，倒回也是顺着动回去（制作规则 §8）。
// - 最多一处拖或点（spec.drag），不计分、不判对错。
'use strict';

const CP = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, { W, H, Val, Vec, text, card, pill, clamp } = S;

  // spec: { sec, title, lead, caps: [句子 | (s) => 句子], setStep(s, prev, intro), init(), update(dt, s), draw(c, a, t, s),
  //         drag: { at(s), hit(x, y), down(x, y), move(x, y), up(), cursor }, zone(x, y, s), capY, capSize, btns, back(s) }
  function page(spec) {
    const n = Math.max(1, spec.caps ? spec.caps.length : (spec.nstep || 1));
    const st = { s: 0, t0: -9, cap: { now: 0, old: -1, t0: -9 }, drag: false };
    const capY = spec.capY || 318;
    function setStep(s, intro = false) {
      const prev = st.s; st.s = s; st.t0 = S.clock.now;
      if (st.cap.now !== s) { st.cap.old = st.cap.now; st.cap.now = s; st.cap.t0 = S.clock.now; }
      if (spec.setStep) spec.setStep(s, prev, intro);
    }
    const capOf = i => { const c = spec.caps && spec.caps[i]; return typeof c === 'function' ? c(st) : (c || ''); };
    function drawCaption(c, a) {
      const T = st.cap, k = I.easeIO((S.clock.now - T.t0) / 0.6);
      // 这一步的关键字（【】）：新句子落定以后，马克笔从左往右划出来（约半秒）
      const km = I.easeIO((S.clock.now - T.t0 - 0.45) / 0.5);
      const at = (i, off, al) => {
        if (i < 0 || al < 0.01) return;
        const s = capOf(i); if (!s) return;
        K.para(c, s, 130, capY - 22 + off, spec.capW || 1660, { size: spec.capSize || 34, weight: 600, color: I.mix('ink', 'cobalt', 0.25), alpha: al * a, lh: 1.35, k: i === T.now ? km : 1 });
      };
      at(T.old, -24 * k, 1 - k);
      at(T.now, 24 * (1 - k), k);
    }
    function drawPips(c, a) {
      if (n < 2) return;
      for (let i = 0; i < n; i++) {
        const x = 1760 - (n - 1 - i) * 30, on = i === st.s;
        c.save(); c.globalAlpha *= a;
        c.beginPath(); c.arc(x, 1010, on ? 9 : 6, 0, Math.PI * 2);
        c.fillStyle = I.col(i <= st.s ? 'peach' : 'paper'); c.fill(); c.lineWidth = 2.2; c.strokeStyle = I.col('ink'); c.stroke();
        c.restore();
      }
    }
    const D = spec.drag;
    const canDrag = () => D && (!D.at || D.at(st.s));
    const pg = {
      sec: spec.sec, btns: spec.btns || [], st, spec,
      get step_() { return st.s; },
      init() { st.s = 0; st.drag = false; if (spec.init) spec.init(); },
      enter(d, prev) {
        if (prev != null && prev > pg.idx && n > 1) { setStep(n - 1); return; }
        st.cap = { now: 0, old: -1, t0: S.clock.now + d };
        setStep(0, true);
        if (spec.enter) spec.enter(d, prev);
      },
      leave(i) { st.drag = false; if (spec.leave) spec.leave(i); },
      update(dt, on) { if (spec.update) spec.update(dt, st.s, on); },
      draw(c, a, t) {
        P.head(c, a, spec.title, spec.lead ? [spec.lead] : []);
        if (spec.caps) drawCaption(c, a);
        spec.draw(c, a, t, st.s);
        drawPips(c, a);
      },
      step(d) {
        if (st.drag) return true;
        const m = st.s + d;
        if (m < 0 || m >= n) return false;
        setStep(m);
        return true;
      },
      down(x, y) {
        if (canDrag() && D.hit(x, y)) { st.drag = true; if (D.down) D.down(x, y); return true; }
        if (spec.click && spec.click(x, y, st.s)) return true;
        return false;
      },
      move(x, y) { if (st.drag && D.move) D.move(x, y); },
      up(x, y) { if (st.drag) { st.drag = false; if (D.up) D.up(x, y); } else if (spec.release) spec.release(x, y); },
      zone(x, y) { return spec.zone ? spec.zone(x, y, st.s) : false; },
      cursor(x, y) {
        if (canDrag() && D.hit(x, y)) return D.cursor || 'grab';
        return spec.cursor ? spec.cursor(x, y, st.s) : null;
      },
      key(k) { return spec.key ? spec.key(k, st.s) : false; },
      get dragging() { return st.drag; },
      goStep(s) { setStep(clamp(s, 0, n - 1)); },
      get n() { return n; },
    };
    return pg;
  }

  // 一张会动的小卡：底卡 + 标题 + 一句话（说明页常用）
  function infoCard(c, x, y, w, h, { title = '', body = '', fill = 'paper', k = 1, seed = 1, titleSize = 34, bodySize = 28, pad = 28, titleColor = 'ink', top = null } = {}) {
    if (k <= 0.01) return;
    K.grow(c, x, y, Math.min(1, k), () => {
      card(c, x, y, w, h, { fill, r: 26, sh: 0.9, seed });
      let yy = top != null ? y - h / 2 + top : y - h / 2 + pad + titleSize * 0.6;
      if (title) { text(c, title, x - w / 2 + pad, yy, { size: titleSize, weight: 600, align: 'left', color: titleColor }); yy += titleSize * 0.85; }
      if (body) K.para(c, body, x - w / 2 + pad, yy, w - 2 * pad, { size: bodySize, color: K.soft(0.2), lh: 1.42 });
    });
  }

  // 从一个时刻起的进度：0 → 1（dur 秒），开头可延时
  const since = (t0, d = 0, dur = 0.6) => clamp((S.clock.now - t0 - d) / dur, 0, 1);

  // 表格：rows 是数组的数组；cols 是 [{w, title, align}]；画在 (x, y) 起
  function table(c, x, y, cols, rows, { size = 26, head = 28, rowH = 64, k = 1, fills = null, line = K.soft(0.6), each = null } = {}) {
    const tw = cols.reduce((s, col) => s + col.w, 0);
    c.save(); c.globalAlpha *= clamp(k, 0, 1);
    card(c, x + tw / 2, y + (rowH * (rows.length + 1)) / 2, tw + 24, rowH * (rows.length + 1) + 18, { fill: 'paper', r: 22, sh: 0.8, seed: 501 });
    let cx = x;
    cols.forEach(col => { text(c, col.title, cx + 14, y + rowH / 2, { size: head, weight: 600, align: 'left' }); cx += col.w; });
    rows.forEach((r, j) => {
      const ry = y + rowH * (j + 1);
      const kk = each ? each(j) : 1;
      if (kk < 0.01) return;
      c.save(); c.globalAlpha *= kk;
      if (fills && fills[j]) { c.fillStyle = I.col(fills[j]); c.fillRect(x - 6, ry + 4, tw + 12, rowH - 8); }
      c.fillStyle = I.col(line); c.fillRect(x, ry, tw, 2);
      let xx = x;
      r.forEach((cell, i) => {
        const col = cols[i];
        if (Array.isArray(cell)) S.rich(c, xx + 14, ry + rowH / 2, cell, size, { align: 'left' });
        else {
          const lines = K.wrap(String(cell), col.w - 24, size);
          const lh = size * 1.25, y0 = ry + rowH / 2 - (lines.length - 1) * lh / 2;
          lines.forEach((ln, q) => text(c, ln, xx + 14, y0 + q * lh, { size, align: 'left', color: col.color || 'ink', weight: col.weight || 400 }));
        }
        xx += col.w;
      });
      c.restore();
    });
    c.restore();
  }

  return { page, infoCard, since, table };
})();
