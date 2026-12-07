// 训练总览页（三课共用，完整版新增）：每个游戏一张卡，写「练什么」、参考年龄或用到前面哪些概念、已经得了几颗星；
// 点卡片进这个游戏（从还没过的那一关开始），点卡片下面的数字直接从那一关开始。F04 这一页还有大人用的声音开关。
'use strict';

const OVERVIEW = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, { W, H, Val, text, card, pill, clamp } = S;

  // games: [{ name, what, tag, page, levels: n, main, color, anim(c, x, y, t) }]
  function make({ title, lead, games, sound = false, sec = 2 }) {
    const n = games.length, CW = n === 4 ? 390 : 322, GAP = n === 4 ? 26 : 20, CH = 560, CY = 612;
    const cx = i => W / 2 + (i - (n - 1) / 2) * (CW + GAP);
    const vis = games.map(() => new Val(0, 8, 0.7));
    const snd = sound ? new P.SoundBtn(1230, 948) : null;
    const tile = (i, j) => { const g = games[i], m = g.page.spec ? g.page.spec.levels.length : (g.levels || 6); const tw = Math.min(40, (CW - 40) / m - 6); return [cx(i) - (m - 1) / 2 * (tw + 6) + j * (tw + 6), CY + CH / 2 - 52, tw]; };
    const nLv = g => g.page.spec ? g.page.spec.levels.length : g.levels;
    const mainOf = g => g.page.spec ? (g.page.spec.main || nLv(g)) : g.main;
    function openGame(i, lv = null) {
      const g = games[i], st = g.page.store;
      if (lv == null) { lv = 0; for (let j = 0; j < mainOf(g); j++) if (st.best(j) < P.RULE.pass) { lv = st.isOpen(j) ? j : 0; break; } }
      g.page.openAt(lv);
      DECK.go(g.page.idx);
    }
    const pg = {
      sec, btns: [],
      init() {},
      enter(d) { vis.forEach((v, i) => { v.snap(0); v.to(1, d + 0.25 + i * 0.09); }); if (snd) snd.vis.to(1, d + 0.7); },
      leave() {},
      update() {},
      draw(c, a, t) {
        P.head(c, a, title, [lead]);
        games.forEach((g, i) => {
          const k = clamp(vis[i].x, 0, 1.15) * a; if (k < 0.01) return;
          const x = cx(i), st = g.page.store, m = nLv(g), mn = mainOf(g);
          K.grow(c, x, CY, k, () => {
            card(c, x, CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 1700 + i });
            c.save(); c.beginPath(); c.rect(x - CW / 2 + 10, CY - CH / 2 + 10, CW - 20, 180); c.clip();
            if (g.anim) g.anim(c, x, CY - CH / 2 + 106, t);
            c.restore();
            text(c, g.name, x - CW / 2 + 26, CY - CH / 2 + 222, { size: n === 4 ? 34 : 31, weight: 600, align: 'left' });
            K.para(c, g.what, x - CW / 2 + 26, CY - CH / 2 + 252, CW - 52, { size: 24, color: K.soft(0.2), lh: 1.4 });
            const tg = g.tag; K.para(c, tg, x - CW / 2 + 26, CY + CH / 2 - 184, CW - 52, { size: 22, color: K.soft(0.4), lh: 1.35 });
            let tot = 0; for (let j = 0; j < mn; j++) tot += st.best(j);
            K.drawStar(c, x - CW / 2 + 40, CY + CH / 2 - 100, 14, 'yellow', 1710 + i);
            text(c, `拿到 ${tot} / ${mn * 3} 颗星`, x - CW / 2 + 62, CY + CH / 2 - 99, { size: 22, align: 'left', color: K.soft(0.25) });
            for (let j = 0; j < m; j++) {
              const [tx, ty, tw] = tile(i, j), open = st.isOpen(j), b = st.best(j), adv = j >= mn;
              c.save(); if (!open) c.globalAlpha *= 0.5;
              card(c, tx, ty, tw, tw, { fill: b >= P.RULE.pass ? (adv ? 'mist' : 'cream') : 'paper', r: 9, sh: 0.3, lw: 2.2, seed: 1720 + j });
              text(c, String(j + 1), tx, ty + 1, { size: 22, weight: 600 });
              for (let s = 0; s < b; s++) K.drawStar(c, tx + (s - 1) * 11, ty + tw / 2 + 10, 5, 'yellow', 1730 + s);
              c.restore();
            }
          });
        });
        if (snd) {
          c.save(); c.globalAlpha *= a;
          snd.draw(c);
          text(c, '音效：答对「叮咚」响，过关有音乐', 1280, 950, { size: 26, align: 'left', color: K.soft(0.3) });
          c.restore();
        }
        if (!snd) text(c, '星星只存在这台电脑里，换电脑或清缓存会清空。', 960, 950, { size: 24, color: K.soft(0.45), alpha: a });
        else text(c, '星星只存在这台电脑里。', 260, 950, { size: 24, color: K.soft(0.45), alpha: a, align: 'left' });
      },
      down(x, y) {
        if (snd && snd.hit(x, y)) { snd.flip(); return true; }
        for (let i = 0; i < n; i++) {
          const g = games[i], m = nLv(g);
          for (let j = 0; j < m; j++) { const [tx, ty, tw] = tile(i, j); if (Math.abs(x - tx) <= tw / 2 + 3 && Math.abs(y - ty) <= tw / 2 + 3) { openGame(i, j); return true; } }
          if (Math.abs(x - cx(i)) < CW / 2 && Math.abs(y - CY) < CH / 2) { openGame(i); return true; }
        }
        return false;
      },
      cursor(x, y) {
        if (snd && snd.hit(x, y)) return 'pointer';
        for (let i = 0; i < n; i++) if (Math.abs(x - cx(i)) < CW / 2 && Math.abs(y - CY) < CH / 2) return 'pointer';
        return null;
      },
    };
    return pg;
  }
  return { make };
})();
