// 训练游戏的统一壳（完整版新增）：把样品「转一转，认出来」里已经试玩通过的那套流程抽出来，给其余十一个游戏共用。
// 计划 B5 / 结构稿「训练游戏的统一规则」：
//   顶上一句「练什么」、一句「怎么玩」；每关第一次玩，第一题前一只半透明的手演示一遍（点画面跳过，不算分）；
//   每关固定题数；全对 3 星，错 1 题 2 星，错 2 题 1 星，2 星以上开下一关；关卡卡片上写「这一关多了什么」和规则；
//   对了：东西落进去、亮一颗小星（F04 有「对了」的声音）；错了：不打叉、不弹窗，明说「这次没对上」，画面演为什么，再给对的；
//   每关打完出结算卡（F04 过关有声音）；同一关连着两次不到 2 星，建议退回上一关或打开提示；主关全过出一张总结卡。
// 游戏自己只管：出题 gen、摆题 show、画 draw、自己的点和拖、揭晓 reveal（返回动画要几秒）、演示 demo。
'use strict';

const GAME = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;

  function make(spec) {
    const LV = spec.levels, MAIN = spec.main || LV.length, NL = LV.length;
    const store = P.store(spec.key, NL);
    const st = {
      lv: 0, qi: 0, wrong: 0, res: [], phase: 'idle', q: null, lastKey: '', started: false,
      demoSeen: Array(NL).fill(false), hint: Array(NL).fill(false), fails: Array(NL).fill(0),
      msg: { s: '', t0: -9, old: '', tone: 'ink' },
    };
    const sc = P.script();
    const sheet = new P.Sheet();
    const snd = spec.sound ? new P.SoundBtn(1838, 64) : null;
    const timer = new K.Timer(9);
    const hand = { vis: new Val(0, 6), pos: new Vec(1500, 1060, 4.5), press: new Val(0, 14) };
    const pips = { vis: new Val(0, 7) };
    const MSG_Y = spec.msgY || 880, PIP_Y = spec.pipY || 952;

    function say(s, tone = 'ink') { if (st.msg.s === s) return; st.msg.old = st.msg.s; st.msg.s = s; st.msg.tone = tone; st.msg.t0 = S.clock.now; }
    const sound = { ok() { if (spec.sound) P.SND.ok(); }, pass() { if (spec.sound) P.SND.pass(); }, soft() { if (spec.sound) P.SND.soft(); } };

    // 给游戏用的接口
    const api = {
      st, sc, say, timer, sound, store,
      get lv() { return st.lv; }, get q() { return st.q; }, get phase() { return st.phase; }, get level() { return LV[st.lv]; },
      hint: () => st.hint[st.lv],
      at: (sec, f) => sc.at(sec, f),
      submit(ok, info = {}) { answer(ok, info); },
      star(x, y) { K.star(x, y); K.ring(x, y, 'mint', 90); },
      hand: {
        to(p, d = 0) { sc.at(d, () => { if (hand.vis.target < 0.5) { hand.pos.snap([p[0] + 260, 1100]); hand.vis.to(1); } hand.pos.to(p); }); },
        press(d = 0) { sc.at(d, () => hand.press.to(1)); sc.at(d + 0.22, () => hand.press.to(0)); },
        down(d = 0) { sc.at(d, () => hand.press.to(1)); },
        up(d = 0) { sc.at(d, () => hand.press.to(0)); },
        off(d = 0) { sc.at(d, () => hand.vis.to(0)); },
        get pos() { return hand.pos.p; },
      },
    };

    // ---------------------------------------------------------------- 一关的流程
    function openCard(lv, d = 0) {
      sc.cancel(); timer.stop(); hideGame();
      st.lv = clamp(lv, 0, NL - 1); st.phase = 'sheet';
      sheet.open(store.isOpen(st.lv) ? 'card' : 'locked', { lv: st.lv }, d);
      layoutButtons(d);
    }
    function startLevel() {
      sheet.close(); hideButtons();
      const lv = st.lv;
      st.qi = 0; st.wrong = 0; st.res = Array(LV[lv].n).fill(0); st.started = true;
      pips.vis.to(1, 0.3);
      if (spec.startLevel) spec.startLevel(lv, api);
      const demo = !st.demoSeen[lv] && !!spec.demo; st.demoSeen[lv] = true;
      sc.at(0.35, () => newQ(demo));
    }
    function hideGame() { if (spec.hide) spec.hide(api); hand.vis.to(0); say(''); }
    function newQ(demo) {
      sc.cancel(); timer.stop();
      const had = !!st.q;
      if (had && spec.hide) spec.hide(api);
      st.phase = 'swap';
      sc.at(had ? 0.38 : 0.05, () => {
        const f = () => spec.gen(st.lv, api);
        st.q = K.fresh(f, q => q.key, st.lastKey); st.lastKey = st.q.key;
        spec.show(st.q, api, demo);
        if (demo) {
          st.phase = 'demo'; say('先看一遍怎么玩。');
          const dur = spec.demo(st.q, api) || 3;
          sc.at(dur + 1.4, () => { hand.vis.to(0); say('轮到你了。'); });
          sc.at(dur + 1.8, () => newQ(false));
        } else {
          st.phase = 'ask'; say(st.qi === 0 ? '轮到你了。' : (spec.askText ? spec.askText(st.q, api) : ''));
          const tm = LV[st.lv].timer;
          if (tm) sc.at(0.6, () => timer.start(tm, () => answer(false, { timeout: true })));
        }
      });
    }
    function skipDemo() { if (st.phase !== 'demo') return; sc.cancel(); hand.vis.to(0); say(''); newQ(false); }
    function answer(ok, info) {
      if (st.phase !== 'ask') return;
      timer.stop();
      st.phase = 'anim';
      st.res[st.qi] = ok ? 1 : -1; if (!ok) st.wrong++;
      if (!ok) sound.soft();
      const dur = spec.reveal(st.q, ok, info, api) || 1;
      if (ok) {
        sc.at(Math.max(0, dur - 0.05), () => sound.ok());
        sc.at(dur + (spec.okPause || 1.3), () => nextQ());
      } else sc.at(dur + 0.4, () => { st.phase = 'wait'; layoutButtons(); });
    }
    function nextQ() {
      st.qi++;
      if (st.qi >= LV[st.lv].n) return finishLevel();
      newQ(false);
    }
    function finishLevel() {
      const lv = st.lv, s = P.RULE.stars(st.wrong);
      store.record(lv, s);
      if (s >= P.RULE.pass) st.fails[lv] = 0; else st.fails[lv]++;
      st.phase = 'sheet'; timer.stop();
      sc.at(0.2, () => { hideGame(); pips.vis.to(0); });
      sc.at(0.45, () => { sheet.open('result', { lv, stars: s, right: st.res.filter(v => v > 0).length, n: LV[lv].n }); layoutButtons(); if (s >= P.RULE.pass) sound.pass(); });
    }

    // ---------------------------------------------------------------- 按钮
    const mk = (label, fill, on, size = 36) => new Btn({ x: 960, y: 900, w: S.measure(label, size, 600) + 72, h: 84, fill, label, size, seed: 950 + label.length, on });
    const B = {
      start: mk('开始', 'yellow', () => startLevel()),
      next: mk('下一关', 'yellow', () => openCard(Math.min(NL - 1, st.lv + 1))),
      retry: mk('再玩一次', 'paper', () => openCard(st.lv)),
      retryMain: mk('再玩一次', 'yellow', () => openCard(st.lv)),
      skip: mk('直接开下一关', 'paper', () => { store.unlock(st.lv + 1); openCard(st.lv + 1); }, 30),
      back: mk('回上一关练练', 'paper', () => openCard(Math.max(0, st.lv - 1)), 30),
      hint: mk('开提示，再试一次', 'cream', () => { st.hint[st.lv] = true; openCard(st.lv); }, 30),
      done: mk('看看学会了什么', 'yellow', () => { sheet.open('final', {}); layoutButtons(); }),
      adv: mk(spec.advLabel || '去玩进阶关', 'yellow', () => openCard(MAIN), 32),
      again: mk('从头再玩一遍', 'paper', () => openCard(0), 32),
      first: mk('回到第 1 关', 'paper', () => openCard(0), 32),
      open: mk('直接解锁这一关', 'yellow', () => { store.unlock(st.lv); openCard(st.lv); }, 32),
      nextQ: mk('下一题', 'yellow', () => { B.nextQ.show(false); nextQ(); }),
    };
    const BTNS = Object.values(B).concat(spec.btns || []);
    const SHEET_H = 680, SHEET_BTN_Y = 828;
    function hideButtons() { Object.values(B).forEach(b => b.show(false)); }
    function row(list, y, d = 0.35) {
      const ws = list.map(b => b.w), gap = 36, tot = ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1);
      let x = W / 2 - tot / 2;
      list.forEach((b, i) => { b.pos.snap([x + b.w / 2, y]); x += b.w + gap; b.show(true, d + i * 0.08); });
    }
    function layoutButtons(dd = 0) {
      hideButtons();
      const lv = st.lv;
      if (st.phase === 'wait') { const p = spec.nextBtn || [1690, MSG_Y]; B.nextQ.pos.snap(p); B.nextQ.show(true); return; }
      if (!sheet.up) return;
      const k = sheet.kind, D = sheet.data;
      // 第 27 条：按钮整个落在卡里面（卡底 y = 560 + 340 = 900；按钮高 84，中心 828 → 786…870）
      if (k === 'card') row([B.start], SHEET_BTN_Y, dd + 0.35);
      else if (k === 'locked') row([B.open, B.first], SHEET_BTN_Y, dd + 0.35);
      else if (k === 'final') row(MAIN < NL ? [B.adv, B.again] : [B.again], 846, dd + 0.35);
      else if (k === 'result') {
        const pass = D.stars >= P.RULE.pass, stuck = !pass && st.fails[lv] >= 2;
        if (pass) {
          if (lv === MAIN - 1) row([B.done, B.retry], SHEET_BTN_Y, 1.2);
          else if (lv < NL - 1) row([B.next, B.retry], SHEET_BTN_Y, 1.2);
          else row([B.retryMain, B.first], SHEET_BTN_Y, 1.2);
        } else if (stuck) row(lv > 0 ? [B.retryMain, B.back, B.hint] : [B.retryMain, B.hint], SHEET_BTN_Y, 1.0);
        else row(lv < NL - 1 ? [B.retryMain, B.skip] : [B.retryMain], SHEET_BTN_Y, 1.0);
      }
    }

    // ---------------------------------------------------------------- 画：关卡条
    const TW = 54, TG = 8;
    const stripRight = spec.sound ? 1790 : 1846;
    const tileX = i => stripRight - (NL - 1 - i) * (TW + TG) - (i < MAIN && MAIN < NL ? 14 : 0) - TW / 2;
    const STRIP_Y = 60;
    function drawStrip(c, a) {
      K.fade(c, K.seg(a, 0.4, 0.9), () => {
        for (let i = 0; i < NL; i++) {
          const x = tileX(i), on = i === st.lv && st.started, open = store.isOpen(i), adv = i >= MAIN;
          const fill = on ? (adv ? 'lilac' : 'yellow') : open ? (adv ? 'mist' : 'paper') : I.mix('paper', 'bg', 0.5);
          c.save(); if (!open) c.globalAlpha *= 0.55;
          card(c, x, STRIP_Y - 6, TW, TW, { fill, r: 12, sh: on ? 0.7 : 0.35, lw: 2.4, seed: 970 + i });
          text(c, String(i + 1), x, STRIP_Y - 4, { size: 28, weight: 600 });
          const b = store.best(i);
          for (let s = 0; s < 3; s++) { const sx = x + (s - 1) * 15, sy = STRIP_Y + 36; if (s < b) K.drawStar(c, sx, sy, 7, 'yellow', 975 + s); else { c.fillStyle = I.mix('ink', 'bg', 0.75); c.beginPath(); c.arc(sx, sy, 2.6, 0, 7); c.fill(); } }
          c.restore();
        }
        if (MAIN < NL) text(c, '进阶', (tileX(MAIN) + tileX(NL - 1)) / 2, STRIP_Y + 60, { size: 22, color: K.soft(0.4) });
        if (snd) snd.draw(c);
      });
    }
    function stripHit(x, y) { if (Math.abs(y - (STRIP_Y - 6)) > TW / 2 + 6) return -1; for (let i = 0; i < NL; i++) if (Math.abs(x - tileX(i)) <= TW / 2 + 3) return i; return -1; }

    function drawMsg(c, a) {
      const M = st.msg, k = I.easeIO((S.clock.now - M.t0) / 0.45);
      const col = M.tone === 'green' ? I.mix('green', 'ink', 0.4) : M.tone === 'peach' ? I.mix('coral', 'ink', 0.45) : 'ink';
      const y = spec.msgAt ? spec.msgAt(st.q) : MSG_Y;
      const w = st.phase === 'wait' ? 1380 : 1640, x = st.phase === 'wait' ? 140 : 960, al = st.phase === 'wait' ? 'left' : 'center';
      const one = (s, yy, alpha) => {
        const lines = K.wrap(s, w, 34, 600);
        lines.forEach((ln, i) => text(c, ln, x, yy + (i - (lines.length - 1) / 2) * 42, { size: 34, weight: 600, alpha, color: col, align: al }));
      };
      if (M.old) one(M.old, y - 20 * k, a * (1 - k));
      if (M.s) one(M.s, y + 20 * (1 - k), a * k);
    }
    function drawPips(c, a) {
      const v = clamp(pips.vis.x, 0, 1) * a; if (v < 0.01 || !st.res.length) return;
      const n = st.res.length;
      c.save(); c.globalAlpha *= v;
      for (let i = 0; i < n; i++) {
        const x = 960 + (i - (n - 1) / 2) * 58, r = st.res[i];
        if (r > 0) K.drawStar(c, x, PIP_Y, 18, 'yellow', 1100 + i);
        else {
          c.beginPath(); c.arc(x, PIP_Y, 13, 0, 7);
          c.fillStyle = I.col(r < 0 ? I.mix('lilac', 'paper', 0.4) : 'paper'); c.fill();
          c.lineWidth = i === st.qi && r === 0 ? 3.4 : 2.2; c.strokeStyle = I.col(i === st.qi && r === 0 ? 'cobalt' : 'ink'); c.stroke();
        }
      }
      c.restore();
    }
    function drawHand(c, a) {
      const v = clamp(hand.vis.x, 0, 1) * a; if (v < 0.01) return;
      P.ghostHand(c, hand.pos.x, hand.pos.y, { press: clamp(hand.press.x, 0, 1), alpha: 0.55 * v });
    }

    // ---------------------------------------------------------------- 画：盖在上面的卡
    const preText = L => L.age ? `适合 ${L.age}` : L.pre ? `用到：${L.pre}` : '';
    function drawSheet(c, a, t) {
      const k = sheet.kind; if (!k) return;
      const D = sheet.data || {}, lv = D.lv != null ? D.lv : st.lv, L = LV[lv];
      if (k === 'card' || k === 'locked') {
        const f = sheet.frame(c, a, 1180, SHEET_H); if (!f) return;
        text(c, `第 ${lv + 1} 关`, -520, -240, { size: 60, weight: 600, align: 'left' });
        const pt = preText(L);
        if (pt) { const pw = S.measure(pt, 28) + 44, px = -520 + S.measure(`第 ${lv + 1} 关`, 60, 600) + 30 + pw / 2; pill(c, pt, Math.min(px, 560 - pw / 2 - (L.adv ? 190 : 0)), -238, { size: 28, fill: 'ice', seed: 1210 }); }
        if (L.adv) pill(c, '可选进阶', 440, -238, { size: 28, fill: 'mist', seed: 1211 });
        // 小图放在右边一格里（中心 (400, −75)，缩到 0.9，约 ±130），左边的字都收在 x ≤ 220 以内，不从小图底下穿过去
        if (spec.icon) { c.save(); c.translate(400, -75); c.scale(0.9, 0.9); spec.icon(c, lv, t); c.restore(); }
        K.para(c, L.add, -520, -168, 740, { size: 36, weight: 600, lh: 1.4 });
        if (k === 'locked') K.para(c, '这一关还没解锁，上一关拿到 2 颗星就能玩。', -520, 70, 1040, { size: 30, color: K.soft(0.25) });
        else {
          K.para(c, P.RULE.text(L.n), -520, 70, 1040, { size: 28, color: K.soft(0.25) });
          if (L.timer) text(c, '这关要计时：时间条走完还没答，这题就算错。', -520, 175, { size: 26, align: 'left', color: K.soft(0.4) });
          else if (L.adv) text(c, `进阶关不算在必过关卡里，想挑战再玩。`, -520, 175, { size: 26, align: 'left', color: K.soft(0.4) });
          if (st.hint[lv] && spec.hintText) text(c, '已开提示：' + spec.hintText(lv), -520, 211, { size: 26, align: 'left', color: I.mix('cobalt', 'ink', 0.3) });
        }
        f.done();
      } else if (k === 'result') {
        const f = sheet.frame(c, a, 1180, SHEET_H); if (!f) return;
        const pass = D.stars >= P.RULE.pass, stuck = !pass && st.fails[lv] >= 2;
        text(c, `第 ${lv + 1} 关打完了`, 0, -240, { size: 52, weight: 600 });
        text(c, `${D.n} 道题答对了 ${D.right} 道`, 0, -172, { size: 36, color: K.soft(0.2) });
        P.stars(c, 0, -80, 3, D.stars, { r: 44, gap: 120, t0: sheet.t0 + 0.35 });
        const tt = S.clock.now - sheet.t0;
        K.fade(c, K.seg(tt, 1.0, 1.4), () => {
          if (pass && lv < NL - 1 && lv !== MAIN - 1) {
            text(c, '下一关怎么玩：', -520, 30, { size: 30, align: 'left', color: K.soft(0.35) });
            K.para(c, LV[lv + 1].add.replace(/^这一关多了：|^进阶：|^进阶挑战：|^升级难度：/, ''), -520, 62, 820, { size: 31 });
            if (spec.icon) { c.save(); c.translate(440, 90); c.scale(0.62, 0.62); spec.icon(c, lv + 1, t); c.restore(); }
          } else if (pass && lv === MAIN - 1) K.para(c, MAIN < NL ? `${MAIN} 关全通啦！先看看你练出了什么本事，再决定要不要挑战进阶关。` : `${MAIN} 关全通啦！来看看你练出了什么本事。`, -520, 50, 1040, { size: 32 });
          else if (pass) K.para(c, '进阶关也拿下啦！可以再玩一次，或者回到第 1 关。', -520, 50, 1040, { size: 32 });
          else if (stuck) K.para(c, '连续两次没拿到 2 颗星，先回上一关找找手感，或者开着提示再试一次' + (spec.hintText ? `（提示：${spec.hintText(lv)}）` : '') + '。', -520, 30, 1040, { size: 31 });
          else K.para(c, '还差一点点！拿到 2 颗星就能解锁下一关，再玩一次会换新题。', -520, 40, 1040, { size: 32 });
        });
        f.done();
      } else if (k === 'final') {
        const f = sheet.frame(c, a, 1300, 700, { fill: 'cream' }); if (!f) return;
        text(c, `「${spec.name}」${MAIN} 关全通关！`, 0, -270, { size: 54, weight: 600 });
        let tot = 0; for (let i = 0; i < MAIN; i++) tot += store.best(i);
        text(c, `前 ${MAIN} 关共拿到 ${tot} 颗星（满分 ${MAIN * 3} 颗）`, 0, -200, { size: 34, color: K.soft(0.2) });
        K.para(c, '你现在已经能做到：' + spec.doneText, -560, -140, 1120, { size: 34 });
        if (spec.finalIcon) { c.save(); c.translate(0, 120); spec.finalIcon(c, t); c.restore(); }
        f.done();
      }
    }

    // ---------------------------------------------------------------- 页
    const page = {
      sec: 2, btns: BTNS, game: true,
      init() { st.lv = firstLevel(); st.q = null; st.started = false; st.phase = 'idle'; if (spec.init) spec.init(api); },
      enter(d) {
        if (snd) snd.vis.to(1, d + 0.5);
        if (page.want != null) { const w = page.want; page.want = null; openCard(w, d + 0.55); return; }
        if (st.phase === 'idle' || st.phase === 'sheet') openCard(st.lv, d + 0.55);
      },
      leave() { sc.cancel(); timer.stop(); if (spec.leave) spec.leave(api); if (st.phase === 'anim' || st.phase === 'ask' || st.phase === 'demo' || st.phase === 'swap' || st.phase === 'wait') { st.phase = 'sheet'; sheet.open('card', { lv: st.lv }); hideGame(); pips.vis.to(0); layoutButtons(); } },
      update(dt, on) {
        if (!on) return;
        sc.tick(); timer.update(dt);
        if (spec.update) spec.update(dt, api);
      },
      draw(c, a, t) {
        // 第 27 条：关卡卡片、结算卡盖上来时，上面的标题和两句说明一起淡到几乎看不见，卡边不再从淡字上压过去
        P.head(c, a * (1 - 0.92 * clamp(sheet.vis.x, 0, 1)), spec.name, [spec.what, spec.how(st.lv)]);
        drawStrip(c, a);
        spec.draw(c, a, t, api);
        drawHand(c, a);
        drawMsg(c, a);
        drawPips(c, a);
        if (LV[st.lv].timer) { const tp = spec.timerAt ? spec.timerAt(st.q) : [960, 372, 520]; timer.draw(c, tp[0], tp[1], tp[2]); }
        drawSheet(c, a, t);
      },
      down(x, y) {
        if (snd && snd.hit(x, y)) { snd.flip(); return true; }
        const si = stripHit(x, y);
        if (si >= 0) { openCard(si); return true; }
        if (sheet.up) return true;
        if (st.phase === 'demo') { skipDemo(); return true; }
        if (st.phase === 'ask' && st.q && spec.down && spec.down(x, y, api)) return true;
        return y > 110 && y < 985;
      },
      move(x, y) { if (spec.move) spec.move(x, y, api); },
      up(x, y) { if (spec.up) spec.up(x, y, api); },
      cursor(x, y) {
        if ((snd && snd.hit(x, y)) || stripHit(x, y) >= 0) return 'pointer';
        if (st.phase === 'ask' && st.q && !sheet.up && spec.cursor) return spec.cursor(x, y, api);
        return null;
      },
      dragCursor() { return 'grabbing'; },
      // 总览页用：进页就开某一关
      want: null,
      openAt(lv) { page.want = lv; },
      store, spec, api,
      test: { st, B, openCard, startLevel, store, sheet, LEVELS: LV, skipDemo, api, newQ,
        finish(lv, wrong) { sc.cancel(); st.lv = lv; st.wrong = wrong; st.res = Array(LV[lv].n).fill(1).map((v, i) => i < wrong ? -1 : 1); finishLevel(); } },
    };
    function firstLevel() { for (let i = 0; i < MAIN; i++) if (store.best(i) < P.RULE.pass) return Math.max(0, store.isOpen(i) ? i : 0); return 0; }
    return page;
  }

  return { make };
})();
