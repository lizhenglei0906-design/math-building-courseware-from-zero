// F04 样品页：训练游戏「转一转，认出来」（结构稿 r2 的 F04-11）。按计划 B5 的益智游戏套路：
// 顶上一句「练什么」、一句「怎么玩」；每关第一题前有一只半透明的手演示一遍；一种主操作（点选）；
// 每关固定题数，星数和门槛写在关卡卡片上；对了有「对了」的声音、东西转过去叠上；错了不打叉，让东西自己演为什么；
// 每关打完出结算卡（过关有「过关」的声音）；六关全过出一张总结卡；第 7、8 关是进阶（找规律），可选。
// 判同全部由点集算出（F4S.polyKey / 立体积木的朝向），不靠手摆。
'use strict';

const F04TURN = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, F = F4S, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const PI = Math.PI;

  // ---------------------------------------------------------------- 关卡表（结构稿 r2「转一转」关卡表；年龄是参考，试玩后调）
  const LEVELS = [
    { age: '4–5 岁', n: 4, mode: 'flat', nc: 3, add: '只顺时针转四分之一圈，另外两个选项是完全不同的形状。' },
    { age: '5–6 岁', n: 4, mode: 'flat', nc: 3, add: '角度变多了：除了顺时针，还会转半圈，或者逆时针转四分之一圈。' },
    { age: '5–7 岁', n: 4, mode: 'flat', nc: 3, add: '小心陷阱：选项里混进了翻过面的图形！翻过面的怎么转都叠不上，不算对。' },
    { age: '6–8 岁', n: 6, mode: 'flat', nc: 4, add: '升级难度：会出现斜着转（每次八分之一圈），选项也变成 4 个。' },
    { age: '7–9 岁', n: 6, mode: 'cube', nc: 3, add: '换成立体积木啦！只绕着竖轴转，看看转过去是右边哪一个。' },
    { age: '7–9 岁', n: 6, mode: 'flat', nc: 4, timer: 9, add: '限时挑战：每题都有倒计时条，走完前要选出来，其余和第 4 关一样。' },
    { age: '7–9 岁', n: 6, mode: 'seq1', nc: 4, adv: true, add: '进阶找规律：每往后一格就多转四分之一圈，问号那一格该是哪一个？' },
    { age: '8–9 岁', n: 6, mode: 'seq2', nc: 4, adv: true, add: '进阶找规律：「转四分之一圈」和「左右翻面」轮流来，问号那格该是哪一个？' },
  ];
  const MAIN = 6;                                          // 前 6 关算「这个游戏打完了」；7、8 是进阶
  const NAME = '转一转，认出来';
  const WHAT = '目标：不动手，在脑子里把图形转过来认出它，【分清「转」和「翻」】。';
  const HOW = {
    flat: '玩法：左边图形转一转会变成右边哪一个？直接点它。',
    flip: '玩法：左边图形转一转会变成右边哪一个？点它（翻过面的不算）。',
    cube: '玩法：左边积木绕竖轴转一转会变成哪一个？点它（镜像反的不算）。',
    seq: '玩法：找出这一排的变化规律，点出问号那一格该放哪一个。',
  };
  const howOf = lv => LEVELS[lv].mode === 'cube' ? HOW.cube : LEVELS[lv].mode.startsWith('seq') ? HOW.seq : lv >= 2 ? HOW.flip : HOW.flat;
  const DONE_TEXT = '你现在已经能做到：看一眼就知道图形转完长什么样，翻过面的也能一眼排掉。';

  // ---------------------------------------------------------------- 版面
  const SAMPLE = { x: 440, y: 600, w: 400, u: 46, uc: 52 };
  const CAND = n => n === 3 ? { xs: [1010, 1320, 1630], y: 600, w: 270, u: 38, uc: 42 } : { xs: [900, 1150, 1400, 1650], y: 600, w: 232, u: 32, uc: 36 };
  const SEQ = { y: 515, w: 182, gap: 26, u: 30 };
  const SEQC = { xs: [630, 850, 1070, 1290], y: 800, w: 196, u: 30 };
  const MSG_Y = 870, PIP_Y = 948;
  const YAW0 = 0.62;

  // ---------------------------------------------------------------- 状态
  const store = P.store('r2-f04-turn', LEVELS.length);
  const st = {
    lv: 0, qi: 0, wrong: 0, res: [], phase: 'idle', q: null, lastKey: '', pick: -1,
    demoSeen: Array(LEVELS.length).fill(false), hint: Array(LEVELS.length).fill(false), fails: Array(LEVELS.length).fill(0),
    msg: { s: '', t0: -9, old: '', tone: 'ink' }, showRule: new Val(0, 6), started: false,
  };
  const sc = P.script();
  const sheet = new P.Sheet();
  const snd = new P.SoundBtn(1838, 64);
  const timer = new K.Timer(9);
  // 左边那一块（换题时缩下去、新的长出来）
  const smpCard = new Val(0, 8, 0.7);                      // 左边那张卡（找规律两关收起来）
  const smp = { k: new Val(0, 9, 0.7), ang: new P.Tween(0), fx: new P.Tween(1), yaw: new P.Tween(YAW0), t0: -9 };
  // 候选卡
  const cards = [0, 1, 2, 3].map(() => ({ vis: new Val(0, 9, 0.68), t0: -9, ring: new Val(0, 8), dim: new Val(0, 6) }));
  // 演示和揭晓用的那一块：从左边那块上「拿起来」，飞过去、转过去叠上（同一时刻只有它一块在飞）
  const gh = { vis: new Val(0, 10, 0.7), pos: new Vec(SAMPLE.x, SAMPLE.y, 6), ang: new P.Tween(0), fx: new P.Tween(1), sx: new P.Tween(1), sc: new P.Tween(1), yaw: new P.Tween(YAW0), mx: new P.Tween(1), alpha: new Val(1, 6), from: 'sample' };
  const hand = { vis: new Val(0, 6), pos: new Vec(1500, 1020, 4.5), press: new Val(0, 14) };
  const pips = { vis: new Val(0, 7) };

  // ---------------------------------------------------------------- 出题
  const r8m = r => ((r % 8) + 8) % 8;
  const okey = o => o.name + '|' + (o.mode === 'cube' ? `${(o.k % 4 + 4) % 4},${o.m}` : F.polyKey(F.LIB[o.name], r8m(o.r8), o.f));
  const others2 = name => K.shuffle(Object.keys(F.LIB).filter(n => n !== name && F.LIB[n].length >= 4));
  function genFlat(lv) {
    const name = K.pick(F.CHIRAL), base = 2 * K.rnd(0, 3);
    const delta = lv === 0 ? 2 : lv === 1 ? K.pick([4, 6]) : lv === 2 ? K.pick([2, 4, 6]) : K.rnd(1, 7);
    const angs = lv <= 2 ? [0, 2, 4, 6] : [0, 1, 2, 3, 4, 5, 6, 7];
    const ans = { mode: 'flat', name, r8: r8m(base + delta), f: 0, ok: true };
    const list = [ans], ot = others2(name);
    const add = o => { if (!list.some(q => okey(q) === okey(o))) { list.push(o); return true; } return false; };
    if (lv <= 1) { add({ mode: 'flat', name: ot[0], r8: K.pick(angs), f: 0 }); add({ mode: 'flat', name: ot[1], r8: K.pick(angs), f: 0 }); }
    else if (lv === 2) { add({ mode: 'flat', name, r8: K.pick(angs), f: 1, mirror: true }); add({ mode: 'flat', name: ot[0], r8: K.pick(angs), f: K.rnd(0, 1) }); }
    else {
      while (!add({ mode: 'flat', name, r8: K.pick(angs), f: 1, mirror: true }));
      while (!add({ mode: 'flat', name, r8: K.pick(angs), f: 1, mirror: true }));
      add({ mode: 'flat', name: ot[0], r8: K.pick(angs), f: K.rnd(0, 1) });
    }
    return { mode: 'flat', name, base: { r8: base, f: 0 }, delta, cands: K.shuffle(list) };
  }
  function genCube() {
    const name = K.pick(F.CHIRAL3), cs = F.CUBES[name], k0 = K.rnd(0, 3), d = K.pick([1, 2, 3]);
    const ot = K.shuffle(Object.keys(F.CUBES).filter(n => n !== name && !F.sameByYaw(F.CUBES[n], cs) && !F.sameByYaw(F.CUBES[n], F.mirror3(cs))));
    const list = [{ mode: 'cube', name, k: (k0 + d) % 4, m: 0, ok: true }, { mode: 'cube', name, k: K.rnd(0, 3), m: 1, mirror: true }, { mode: 'cube', name: ot[0], k: K.rnd(0, 3), m: 0 }];
    return { mode: 'cube', name, base: { k: k0, m: 0 }, delta: d, cands: K.shuffle(list) };
  }
  // 朝向的算法：(r8, f) 表示「先左右翻 f 次，再顺时针转 r8 × 45°」。转 δ：(r8 + δ, f)；在屏幕上左右翻：(−r8, 1 − f)
  const rotO = (o, d) => ({ r8: r8m(o.r8 + d), f: o.f });
  const flipO = o => ({ r8: r8m(-o.r8), f: 1 - o.f });
  function genSeq(lv) {
    const name = K.pick(F.CHIRAL), cs = F.LIB[name];
    let cells, ops, ans, wrongs;
    if (lv === 6) {
      const s = 2 * K.rnd(0, 3), d = K.pick([2, -2]);
      cells = [0, 1, 2].map(i => ({ r8: r8m(s + i * d), f: 0 })); ops = [d, d, d];
      ans = { r8: r8m(s + 3 * d), f: 0 };
      wrongs = [{ r8: r8m(s + 2 * d), f: 0 }, { r8: r8m(s + 3 * d), f: 1 }, { r8: r8m(s + 4 * d), f: 0 }, { r8: r8m(s + 3 * d + 4), f: 0 }];
    } else {
      const s = 2 * K.rnd(0, 3);
      cells = [{ r8: s, f: 0 }]; ops = ['r', 'f', 'r', 'f'];
      for (let i = 0; i < 3; i++) cells.push(ops[i] === 'r' ? rotO(cells[i], 2) : flipO(cells[i]));
      ans = flipO(cells[3]);
      wrongs = [rotO(cells[3], 2), cells[3], rotO(ans, 4), { r8: ans.r8, f: 1 - ans.f }, rotO(ans, 2)];
    }
    const list = [{ mode: 'flat', name, ...ans, ok: true }];
    for (const w of wrongs) { if (list.length >= 4) break; const o = { mode: 'flat', name, ...w }; if (!list.some(q => okey(q) === okey(o))) list.push(o); }
    return { mode: 'seq', kind: lv === 6 ? 'turn' : 'alt', name, cells, ops, ans, cands: K.shuffle(list) };
  }
  function gen(lv) {
    const m = LEVELS[lv].mode;
    const f = () => m === 'cube' ? genCube() : m.startsWith('seq') ? genSeq(lv) : genFlat(lv);
    const key = q => q.name + JSON.stringify(q.cands.map(okey));
    return K.fresh(f, key, st.lastKey);
  }
  const ansIdx = () => st.q.cands.findIndex(o => o.ok);

  // ---------------------------------------------------------------- 文字提示（换句话时旧的往上淡出、新的往下淡入）
  function say(s, tone = 'ink') { if (st.msg.s === s) return; st.msg.old = st.msg.s; st.msg.s = s; st.msg.tone = tone; st.msg.t0 = S.clock.now; }
  const FR = { 1: '八分之一圈', 2: '四分之一圈', 3: '八分之三圈', 4: '半圈' };
  const shortD = d => { d = r8m(d); return d > 4 ? d - 8 : d; };
  const turnDesc = d => d === 4 || d === -4 ? '转了半圈' : (d > 0 ? '顺时针转了' : '逆时针转了') + FR[Math.abs(d)];
  const yawDesc = k => ({ 1: '绕竖轴转了四分之一圈', 2: '绕竖轴转了半圈', 3: '绕竖轴倒着转了四分之一圈' })[k];

  // ---------------------------------------------------------------- 一关的流程
  function openCard(lv, d = 0) {
    sc.cancel(); timer.stop(); hideGame();
    st.lv = lv; st.phase = 'sheet';
    sheet.open(store.isOpen(lv) ? 'card' : 'locked', { lv }, d);
    smpCard.to(LEVELS[lv].mode.startsWith('seq') ? 0 : 1, d);
    layoutButtons(d);
  }
  function startLevel() {
    sheet.close(); hideButtons();
    const lv = st.lv;
    st.qi = 0; st.wrong = 0; st.res = Array(LEVELS[lv].n).fill(0); st.started = true;
    pips.vis.to(1, 0.3);
    if (!st.demoSeen[lv]) { st.demoSeen[lv] = true; sc.at(0.35, () => newQ(true)); }
    else sc.at(0.35, () => newQ(false));
  }
  function hideGame() { smp.k.to(0); cards.forEach(cd => { cd.vis.to(0); cd.ring.to(0); cd.dim.to(0); }); gh.vis.to(0); hand.vis.to(0); st.showRule.to(0); say(''); }
  // 新的一题：旧的缩下去，新的长出来
  function newQ(demo) {
    sc.cancel(); timer.stop();
    const had = !!st.q;
    cards.forEach(cd => { cd.vis.to(0); cd.ring.to(0); cd.dim.to(0); });
    smp.k.to(0); gh.vis.to(0); st.showRule.to(0);
    st.phase = 'swap'; st.pick = -1;
    sc.at(had ? 0.35 : 0.05, () => {
      st.q = gen(st.lv); st.lastKey = st.q.name + JSON.stringify(st.q.cands.map(okey));
      const q = st.q;
      if (q.mode === 'flat') { smp.ang.snap(q.base.r8 * PI / 4); smp.fx.snap(1); }
      if (q.mode === 'cube') smp.yaw.snap(YAW0 + q.base.k * PI / 2);
      smp.k.to(1);
      q.cands.forEach((_, i) => cards[i].vis.to(1, 0.12 + i * 0.07));
      if (q.mode === 'seq' && st.hint[st.lv]) st.showRule.to(1, 0.4);
      if (demo) runDemo();
      else { st.phase = 'ask'; say(st.qi === 0 ? '轮到你了。' : ''); if (LEVELS[st.lv].timer) sc.at(0.6, () => timer.start(LEVELS[st.lv].timer, () => answer(-1))); }
    });
  }
  // 第一题前：一只半透明的手做一遍（不算分）；点一下画面就跳过
  function runDemo() {
    st.phase = 'demo';
    const i = ansIdx(), [cx, cy] = candXY(i);
    say('先看一遍怎么玩。');
    hand.pos.snap([1560, 1060]); hand.vis.to(1, 0.3); hand.pos.to([cx + 10, cy + 20], 0.5);
    sc.at(1.9, () => { hand.press.to(1); });
    sc.at(2.15, () => { hand.press.to(0); reveal(i, { demo: true }); });
  }
  function skipDemo() { if (st.phase !== 'demo') return; sc.cancel(); hand.vis.to(0); gh.vis.to(0); say(''); newQ(false); }

  // ---------------------------------------------------------------- 点了一个（或时间到）
  function answer(i) {
    if (st.phase !== 'ask') return;
    timer.stop();
    st.phase = 'anim'; st.pick = i;
    if (i >= 0) cards[i].t0 = S.clock.now;
    reveal(i, {});
  }
  const candGeo = () => st.q.mode === 'seq' ? SEQC : CAND(st.q.cands.length);
  const candXY = i => { const g = candGeo(); return [g.xs[i], g.y]; };
  // 揭晓：让那一块自己飞过去、转过去
  function reveal(i, { demo = false }) {
    const q = st.q, ai = ansIdx(), right = i === ai;
    if (q.mode === 'seq') return revealSeq(i, { demo });
    const g = candGeo(), ratio = (q.mode === 'cube' ? g.uc / SAMPLE.uc : g.u / SAMPLE.u);
    // 那一块从左边那块上拿起来
    gh.pos.snap([SAMPLE.x, SAMPLE.y]); gh.sc.snap(1); gh.alpha.snap(1); gh.fx.snap(smp.fx.value); gh.sx.snap(1); gh.mx.snap(1);
    gh.ang.snap(smp.ang.value); gh.yaw.snap(smp.yaw.value); gh.vis.snap(0.01); gh.vis.to(1);
    let t = 0.15;
    const flyTo = (j, d) => { const [x, y] = candXY(j); sc.at(d, () => { gh.pos.to([x, y]); gh.sc.to(ratio, 0.8); }); };
    // 转：按排好的时间表算（pa 记下排到这一步时它的角度，单位：平面八分之一圈、立体四分之一圈），转固定角度用定长 easeIO
    const cube = q.mode === 'cube', per = cube ? 4 : 8, unit = cube ? PI / 2 : PI / 4, base0 = cube ? YAW0 : 0, tw = cube ? gh.yaw : gh.ang;
    let pa = Math.round(((cube ? smp.yaw.value : smp.ang.value) - base0) / unit);
    const turnTo = (o, d, fixed = null) => {
      let dd = (((cube ? o.k : o.r8) - pa) % per + per) % per; if (dd > per / 2) dd -= per;
      const dur = fixed || Math.max(0.5, (cube ? 0.8 : 0.4) * Math.abs(dd)), to = pa + dd; pa = to;
      sc.at(d, () => tw.to(base0 + to * unit, dur));
      return dur;
    };
    const fullTurn = (d, dur) => { const to = pa + per; pa = to; sc.at(d, () => tw.to(base0 + to * unit, dur)); };
    const ans = q.cands[ai];
    const land = (j, d, good) => sc.at(d, () => {
      cards[j].t0 = S.clock.now; cards[j].ring.to(1);
      if (good) { const g2 = candGeo(); K.star(candXY(j)[0] + g2.w / 2 - 6, candXY(j)[1] - g2.w / 2 + 6); K.ring(candXY(j)[0], candXY(j)[1], 'mint', 120); if (!demo) P.SND.ok(); }
    });
    const desc = cube ? yawDesc(q.delta) : turnDesc(shortD(q.delta));
    if (right || demo) {
      say(demo ? '先看一遍怎么玩。' : '');
      flyTo(ai, t); const dur = turnTo(ans, t + 0.15);
      t += 0.15 + Math.max(0.8, dur) + 0.2;
      land(ai, t, true);
      sc.at(t, () => say(demo ? `它${desc}，就是这个。` : `答对啦！它${desc}，就是这个。`, 'green'));
      if (demo) { sc.at(t + 1.7, () => { hand.vis.to(0); gh.vis.to(0); say('轮到你了。'); }); sc.at(t + 2.1, () => newQ(false)); return; }
      sc.at(t, () => record(true));
      sc.at(t + 1.5, () => { gh.vis.to(0); nextQ(); });
      return;
    }
    // 没对上（含时间到）：不打叉；这一题算进正确率
    P.SND.soft();
    record(false);
    if (i < 0) {
      say('时间到了，这题算错。看看它怎么转：', 'peach');
    } else {
      const o = q.cands[i];
      flyTo(i, t); t += 0.75; gh.alpha.to(0.78);
      sc.at(t, () => say(o.mirror ? '没对上，看它转一整圈试试：' : '没对上，形状不一样。看它转一整圈：', 'peach'));
      fullTurn(t, 2.0);                                   // 转一整圈：叠不上
      t += 2.2;
      if (o.mirror) {
        sc.at(t, () => say(cube ? '转一整圈也对不上，它是照镜子反过来的：' : '转一整圈也叠不上，它是翻过面的：', 'peach'));
        t += turnTo(o, t) + 0.15;
        sc.at(t, () => { if (cube) gh.mx.to(-1, 0.7); else gh.fx.to(-1, 0.7); }); t += 0.9;
        sc.at(t, () => { cards[i].t0 = S.clock.now; say(cube ? '反过来才对得上，所以它不是转出来的。' : '翻过来才叠上，所以它不是转出来的。', 'peach'); });
        t += 1.6;
        sc.at(t, () => { if (cube) gh.mx.to(1, 0.6); else gh.fx.to(1, 0.6); });
      } else {
        sc.at(t, () => say('转一整圈也叠不上，不是这块。', 'peach')); t += 1.2;
      }
    }
    // 演对的那一个
    sc.at(t, () => gh.alpha.to(1));
    flyTo(ai, t); const dur = turnTo(ans, t + 0.15);
    t += 0.15 + Math.max(0.8, dur) + 0.2;
    land(ai, t, false);
    sc.at(t, () => { say(`正确答案是这个：它${desc}。`, 'green'); if (i >= 0) cards[i].dim.to(1); });
    sc.at(t + 0.6, () => { st.phase = 'wait'; layoutButtons(); });
  }
  function revealSeq(i, { demo = false }) {
    const q = st.q, ai = ansIdx(), right = i === ai, n = q.cells.length;
    const cx = k => seqX(k, n + 1);
    // 新的一格从最后一格里长出来，按规律变一下，滑进问号那一格
    const lastO = q.cells[n - 1];
    gh.from = 'seq'; gh.pos.snap([cx(n - 1), SEQ.y]); gh.sc.snap(1); gh.alpha.snap(1); gh.ang.snap(lastO.r8 * PI / 4); gh.fx.snap(lastO.f ? -1 : 1); gh.sx.snap(1); gh.vis.snap(0.01); gh.vis.to(1);
    let t = 0.2;
    sc.at(t, () => gh.pos.to([cx(n), SEQ.y]));
    const op = q.ops[n - 1];
    sc.at(t + 0.2, () => { if (op === 'f') gh.sx.to(-1, 0.7); else { const dd = op === 'r' ? 2 : op; gh.ang.to(gh.ang.value + dd * PI / 4, 0.8); } });   // 「左右翻」是在屏幕上翻（sx），「转」是顺时针转（seq 里两样不会在同一步）
    t += 1.2;
    const rule = q.kind === 'turn' ? '每一格都比前一格多转四分之一圈' : '转一下、翻一下，轮流来';
    if (right || demo) {
      sc.at(t, () => { cards[ai].t0 = S.clock.now; cards[ai].ring.to(1); K.star(cx(n) + SEQ.w / 2 - 6, SEQ.y - SEQ.w / 2 + 6); K.ring(SEQC.xs[ai], SEQC.y, 'mint', 110); if (!demo) P.SND.ok(); say(demo ? `规律是「${rule}」，问号那格就是它。` : `答对啦！${rule}。`, 'green'); });
      if (demo) { sc.at(t + 2.2, () => { hand.vis.to(0); gh.vis.to(0); say('轮到你了。'); }); sc.at(t + 2.6, () => newQ(false)); return; }
      sc.at(t, () => record(true));
      sc.at(t + 1.6, () => { gh.vis.to(0); nextQ(); });
      return;
    }
    P.SND.soft(); record(false);
    st.showRule.to(1);
    sc.at(0, () => say(i < 0 ? '时间到了，这题算错。' : `没对上，规律是「${rule}」。问号那格长这样：`, 'peach'));
    sc.at(t, () => { cards[ai].t0 = S.clock.now; cards[ai].ring.to(1); if (i >= 0) cards[i].dim.to(1); });
    sc.at(t + 0.6, () => { st.phase = 'wait'; layoutButtons(); });
  }
  function record(ok) { st.res[st.qi] = ok ? 1 : -1; if (!ok) st.wrong++; }
  function nextQ() {
    st.qi++;
    if (st.qi >= LEVELS[st.lv].n) return finishLevel();
    newQ(false);
  }
  function finishLevel() {
    const lv = st.lv, s = P.RULE.stars(st.wrong);
    store.record(lv, s);
    if (s >= P.RULE.pass) st.fails[lv] = 0; else st.fails[lv]++;
    st.phase = 'sheet'; timer.stop();
    sc.at(0.2, () => { hideGame(); pips.vis.to(0); });
    sc.at(0.45, () => { sheet.open('result', { lv, stars: s, right: st.res.filter(v => v > 0).length, n: LEVELS[lv].n }); layoutButtons(); if (s >= P.RULE.pass) P.SND.pass(); });
  }

  // ---------------------------------------------------------------- 按钮（卡片上的、「下一题」）
  const mk = (label, fill, on, size = 36) => new Btn({ x: 960, y: 900, w: S.measure(label, size, 600) + 72, h: 84, fill, label, size, seed: 950 + label.length, on });
  const B = {
    start: mk('开始', 'yellow', () => startLevel()),
    next: mk('下一关', 'yellow', () => openCard(Math.min(LEVELS.length - 1, st.lv + 1))),
    retry: mk('再玩一次', 'paper', () => openCard(st.lv)),
    retryMain: mk('再玩一次', 'yellow', () => openCard(st.lv)),
    skip: mk('直接开下一关', 'paper', () => { store.unlock(st.lv + 1); openCard(st.lv + 1); }, 30),
    back: mk('回上一关练练', 'paper', () => openCard(Math.max(0, st.lv - 1)), 30),
    hint: mk('开提示，再试一次', 'cream', () => { st.hint[st.lv] = true; openCard(st.lv); }, 30),
    done: mk('看看学会了什么', 'yellow', () => { sheet.open('final', {}); layoutButtons(); }),
    adv: mk('去玩进阶关：找规律', 'yellow', () => openCard(MAIN), 32),
    again: mk('从头再玩一遍', 'paper', () => openCard(0), 32),
    first: mk('回到第 1 关', 'paper', () => openCard(0), 32),
    open: mk('直接解锁这一关', 'yellow', () => { store.unlock(st.lv); openCard(st.lv); }, 32),
    nextQ: mk('下一题', 'yellow', () => { B.nextQ.show(false); nextQ(); }),
  };
  const BTNS = Object.values(B);
  function hideButtons() { BTNS.forEach(b => b.show(false)); }
  function row(list, y, d = 0.35) {
    const ws = list.map(b => b.w), gap = 36, tot = ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1);
    let x = W / 2 - tot / 2;
    list.forEach((b, i) => { b.pos.snap([x + b.w / 2, y]); x += b.w + gap; b.show(true, d + i * 0.08); });
  }
  function layoutButtons(dd = 0) {
    hideButtons();
    const lv = st.lv;
    if (st.phase === 'wait') { B.nextQ.pos.snap([1690, MSG_Y]); B.nextQ.show(true); return; }
    if (!sheet.up) return;
    const k = sheet.kind, D = sheet.data;
    // 第 27 条：按钮整个落在卡里面（卡高 680，底在 900）
    if (k === 'card') row([B.start], 828, dd + 0.35);
    else if (k === 'locked') row([B.open, B.first], 828, dd + 0.35);
    else if (k === 'final') row([B.adv, B.again], 846, dd + 0.35);
    else if (k === 'result') {
      const pass = D.stars >= P.RULE.pass, stuck = !pass && st.fails[lv] >= 2;
      if (pass) {
        if (lv === MAIN - 1) row([B.done, B.retry], 828, 1.2);
        else if (lv < LEVELS.length - 1) row([B.next, B.retry], 828, 1.2);
        else row([B.retryMain, B.first], 828, 1.2);
      } else if (stuck) row(lv > 0 ? [B.retryMain, B.back, B.hint] : [B.retryMain, B.hint], 828, 1.0);
      else row(lv < LEVELS.length - 1 ? [B.retryMain, B.skip] : [B.retryMain], 828, 1.0);
    }
  }

  // ---------------------------------------------------------------- 画：上面一条（标题、练什么、怎么玩、关卡条、声音）
  const STRIP = { x0: 1268, y: 60, w: 54, gap: 8 };
  const tileX = i => STRIP.x0 + i * (STRIP.w + STRIP.gap) + (i >= MAIN ? 14 : 0);
  function drawStrip(c, a) {
    K.fade(c, K.seg(a, 0.4, 0.9), () => {
      for (let i = 0; i < LEVELS.length; i++) {
        const x = tileX(i), on = i === st.lv && st.started, open = store.isOpen(i);
        const fill = on ? (LEVELS[i].adv ? 'lilac' : 'yellow') : open ? (LEVELS[i].adv ? 'mist' : 'paper') : I.mix('paper', 'bg', 0.5);
        c.save(); if (!open) c.globalAlpha *= 0.55;
        card(c, x, STRIP.y - 6, STRIP.w, STRIP.w, { fill, r: 12, sh: on ? 0.7 : 0.35, lw: 2.4, seed: 970 + i });
        text(c, String(i + 1), x, STRIP.y - 4, { size: 28, weight: 600 });
        const b = store.best(i);
        for (let s = 0; s < 3; s++) { const sx = x + (s - 1) * 15, sy = STRIP.y + 36; if (s < b) K.drawStar(c, sx, sy, 7, 'yellow', 975 + s); else { c.fillStyle = I.mix('ink', 'bg', 0.75); c.beginPath(); c.arc(sx, sy, 2.6, 0, 7); c.fill(); } }
        c.restore();
      }
      text(c, '进阶', (tileX(MAIN) + tileX(LEVELS.length - 1)) / 2, STRIP.y + 60, { size: 22, color: K.soft(0.4) });
      snd.draw(c);
    });
  }
  function stripHit(x, y) { if (Math.abs(y - (STRIP.y - 6)) > STRIP.w / 2 + 6) return -1; for (let i = 0; i < LEVELS.length; i++) if (Math.abs(x - tileX(i)) <= STRIP.w / 2 + 3) return i; return -1; }

  // ---------------------------------------------------------------- 画：左边那一块、候选、那一块飞的过程
  function drawSample(c, a) {
    const q = st.q, k = clamp(smp.k.x, 0, 1.2) * a;
    K.grow(c, SAMPLE.x, SAMPLE.y, clamp(smpCard.x, 0, 1.1) * a, () => {
      const [sx, sy] = S.squashAt(smp.t0, 0.45, 0.14);
      c.save(); c.translate(SAMPLE.x, SAMPLE.y); c.scale(sx, sy); c.translate(-SAMPLE.x, -SAMPLE.y);
      card(c, SAMPLE.x, SAMPLE.y, SAMPLE.w, SAMPLE.w, { fill: 'cream', r: 30, sh: 1, seed: 1001 });
      if (st.hint[st.lv] && st.phase === 'ask') { c.save(); c.globalAlpha *= 0.8; const pts = []; for (let j = 0; j <= 24; j++) { const u = -PI * 0.75 + j / 24 * PI * 0.5; pts.push([SAMPLE.x + 165 * Math.cos(u), SAMPLE.y + 165 * Math.sin(u)]); } I.arrow(c, pts, 'cobalt', 4.5, 1002, 13); text(c, '点一下，帮你转一转', SAMPLE.x, SAMPLE.y + SAMPLE.w / 2 + 34, { size: 26, color: K.soft(0.35) }); c.restore(); }
      c.restore();
    });
    if (k < 0.01 || !q || q.mode === 'seq') return;
    if (q.mode === 'cube') F.drawCubes(c, F.CUBES[q.name], SAMPLE.x, SAMPLE.y + 10, SAMPLE.uc * Math.min(1, k), { yaw: smp.yaw.value, fill: F.CUBE_COL[q.name], alpha: Math.min(1, k) });
    else F.drawShape(c, F.LIB[q.name], SAMPLE.x, SAMPLE.y, SAMPLE.u, { fill: F.COLORS[q.name], ang: smp.ang.value, fx: smp.fx.value, sc: Math.min(1, k), sh: 0.8, seed: 1003, alpha: Math.min(1, k) });
  }
  function drawCand(c, o, x, y, g, k, alpha = 1) {
    const q = st.q;
    if (o.mode === 'cube') F.drawCubes(c, F.CUBES[o.name], x, y + 8, g.uc * k, { yaw: YAW0 + o.k * PI / 2, mx: o.m ? -1 : 1, fill: F.CUBE_COL[q.name], alpha, sh: 0.5 });
    else F.drawShape(c, F.LIB[o.name], x, y, g.u, { fill: F.COLORS[q.name], ang: o.r8 * PI / 4, fx: o.f ? -1 : 1, sc: k, sh: 0.55, seed: 1010, alpha });
  }
  function drawCards(c, a) {
    const q = st.q; if (!q) return;
    const g = candGeo();
    q.cands.forEach((o, i) => {
      const cd = cards[i], v = clamp(cd.vis.x, 0, 1.2) * a; if (v < 0.01) return;
      const [x, y] = candXY(i), on = st.pick === i;
      const [sx, sy] = S.squashAt(cd.t0, 0.45, 0.16);
      c.save(); c.translate(x, y); c.scale(v * sx, v * sy); c.translate(-x, -y);
      c.globalAlpha *= Math.min(1, v) * (1 - 0.5 * clamp(cd.dim.x, 0, 1));
      card(c, x, y, g.w, g.w, { fill: on ? 'cream' : 'paper', r: 24, sh: on ? 1.1 : 0.7, seed: 1020 + i });
      drawCand(c, o, x, y, g, 1);
      const r = clamp(cd.ring.x, 0, 1);
      if (r > 0.01) { c.save(); c.globalAlpha *= r; I.dashed(c, I.closed(I.rrectPts(x - g.w / 2 - 12, y - g.w / 2 - 12, g.w + 24, g.w + 24, 30), 0), 'green', 3.6, 12, 8, 1030 + i); c.restore(); }
      c.restore();
    });
  }
  function drawGhost(c, a) {
    const q = st.q, v = clamp(gh.vis.x, 0, 1.2) * a; if (!q || v < 0.01) return;
    c.save(); c.globalAlpha *= Math.min(1, v) * clamp(gh.alpha.x, 0, 1);
    const [x, y] = gh.pos.p, s = gh.sc.value;
    if (q.mode === 'cube') F.drawCubes(c, F.CUBES[q.name], x, y + 10 * s, SAMPLE.uc * s, { yaw: gh.yaw.value, mx: gh.mx.value, fill: F.CUBE_COL[q.name], sh: 1.3 });
    else {
      const u = q.mode === 'seq' ? SEQ.u : SAMPLE.u;
      F.drawShape(c, F.LIB[q.name], x, y, u, { fill: F.COLORS[q.name], ang: gh.ang.value, fx: gh.fx.value, sx: gh.sx.value, sc: s, sh: 1.4, seed: 1040 });
    }
    c.restore();
  }
  // 找规律那两关：一排格子
  const seqX = (k, n) => 960 + (k - (n - 1) / 2) * (SEQ.w + SEQ.gap);
  function drawSeq(c, a) {
    const q = st.q; if (!q || q.mode !== 'seq') return;
    const n = q.cells.length, tot = n + 1, k = clamp(smp.k.x, 0, 1.2) * a; if (k < 0.01) return;
    for (let i = 0; i < tot; i++) {
      const x = seqX(i, tot), last = i === n;
      K.grow(c, x, SEQ.y, Math.min(1, k * 1.1 - i * 0.04), () => {
        card(c, x, SEQ.y, SEQ.w, SEQ.w, { fill: last ? 'paper' : 'cream', r: 22, sh: last ? 0.4 : 0.8, seed: 1050 + i });
        if (last) { if (gh.vis.x < 0.5) text(c, '?', x, SEQ.y + 4, { size: 96, weight: 600, color: K.soft(0.35) }); }
        else { const o = q.cells[i]; F.drawShape(c, F.LIB[q.name], x, SEQ.y, SEQ.u, { fill: F.COLORS[q.name], ang: o.r8 * PI / 4, fx: o.f ? -1 : 1, sh: 0.6, seed: 1060 + i }); }
      });
    }
    // 规律：格子之间一个小记号（提示开着、或者揭晓的时候才出现）
    const r = clamp(st.showRule.x, 0, 1) * a;
    if (r > 0.01) for (let i = 0; i < n; i++) {
      const x = (seqX(i, tot) + seqX(i + 1, tot)) / 2, y = SEQ.y - SEQ.w / 2 - 34, op = q.ops[i];
      c.save(); c.globalAlpha *= r;
      if (op === 'f') { I.arrow(c, [[x - 4, y], [x - 30, y]], 'pink', 4, 1070 + i, 11); I.arrow(c, [[x + 4, y], [x + 30, y]], 'pink', 4, 1080 + i, 11); c.fillStyle = I.col('ink'); c.fillRect(x - 1.5, y - 16, 3, 32); }
      else { const d = op === 'r' ? 1 : Math.sign(op), pts = []; for (let j = 0; j <= 20; j++) { const u = -PI / 2 - d * PI * 0.4 + d * (j / 20) * PI * 0.8; pts.push([x + 22 * Math.cos(u), y + 10 + 22 * Math.sin(u)]); } I.arrow(c, pts, 'cobalt', 4, 1090 + i, 11); text(c, '¼', x, y - 30, { size: 26, weight: 600 }); }
      c.restore();
    }
  }
  function drawHand(c, a) {
    const v = clamp(hand.vis.x, 0, 1) * a; if (v < 0.01) return;
    P.ghostHand(c, hand.pos.x, hand.pos.y, { press: clamp(hand.press.x, 0, 1), alpha: 0.55 * v });
  }
  function drawMsg(c, a) {
    const M = st.msg, k = I.easeIO((S.clock.now - M.t0) / 0.45);
    const col = M.tone === 'green' ? I.mix('green', 'ink', 0.4) : M.tone === 'peach' ? I.mix('coral', 'ink', 0.45) : 'ink';
    const y = st.q && st.q.mode === 'seq' ? 640 : MSG_Y;
    if (M.old) text(c, M.old, 960, y - 20 * k, { size: 36, weight: 600, alpha: a * (1 - k), color: col });
    if (M.s) text(c, M.s, 960, y + 20 * (1 - k), { size: 36, weight: 600, alpha: a * k, color: col });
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
  // ---------------------------------------------------------------- 画：盖在上面的卡
  const ICON = (c, lv, t) => {
    const T = t % 3.2, u = K.ease90((T - 0.6) / 0.8);
    c.save();
    if (lv === 0 || lv === 1) {
      const tot = lv === 0 ? PI / 2 : PI;
      F.drawShape(c, F.LIB.L, 0, 0, 26, { fill: 'sky', ang: u * tot, sh: 0.5 });
      const pts = []; for (let j = 0; j <= 24; j++) { const a = -PI / 2 + j / 24 * tot; pts.push([86 * Math.cos(a), 86 * Math.sin(a)]); } I.arrow(c, pts, 'cobalt', 4.5, 1201, 13);
    } else if (lv === 2) {
      F.drawShape(c, F.LIB.L, -60, 0, 24, { fill: 'sky', sh: 0.5 }); F.drawShape(c, F.LIB.L, 60, 0, 24, { fill: 'sky', fx: -1, sh: 0.5 });
      c.fillStyle = I.col('ink'); c.fillRect(-1.5, -60, 3, 120); I.arrow(c, [[-14, -74], [-48, -74]], 'pink', 4, 1202, 11); I.arrow(c, [[14, -74], [48, -74]], 'pink', 4, 1203, 11);
    } else if (lv === 3 || lv === 5) {
      F.drawShape(c, F.LIB.L, 0, -4, 26, { fill: 'sky', ang: PI / 4 + u * PI / 4, sh: 0.5 });
      if (lv === 5) { c.fillStyle = I.col('peach'); c.beginPath(); c.roundRect(-90, 78, 180 * (1 - (T / 3.2)), 18, 9); c.fill(); c.lineWidth = 2.2; c.strokeStyle = I.col('ink'); c.beginPath(); c.roundRect(-94, 74, 188, 26, 13); c.stroke(); }
    } else if (lv === 4) {
      F.drawCubes(c, F.CUBES.A, 0, 4, 34, { yaw: YAW0 + u * PI / 2, fill: 'sky', sh: 0.5 });
    } else {
      [0, 1, 2].forEach(j => { const o = lv === 6 ? { r8: 2 * j, f: 0 } : [{ r8: 0, f: 0 }, { r8: 2, f: 0 }, { r8: 6, f: 1 }][j]; F.drawShape(c, F.LIB.L, -100 + j * 66, 0, 13, { fill: 'sky', ang: o.r8 * PI / 4, fx: o.f ? -1 : 1, sh: 0.3 }); });
      card(c, 100, 0, 56, 56, { fill: 'paper', r: 10, sh: 0.3, lw: 2.2, seed: 1204 }); text(c, '?', 100, 3, { size: 38, weight: 600, color: K.soft(0.35) });
    }
    c.restore();
  };
  function drawSheet(c, a, t) {
    const k = sheet.kind; if (!k) return;
    const D = sheet.data || {}, lv = D.lv != null ? D.lv : st.lv, L = LEVELS[lv];
    if (k === 'card' || k === 'locked') {
      const f = sheet.frame(c, a, 1140, 680); if (!f) return;
      text(c, `第 ${lv + 1} 关`, -500, -232, { size: 60, weight: 600, align: 'left' });
      pill(c, `适合 ${L.age}`, -500 + S.measure(`第 ${lv + 1} 关`, 60, 600) + 30 + (S.measure(`适合 ${L.age}`, 30) + 44) / 2, -230, { size: 30, fill: 'ice', seed: 1210 });
      if (L.adv) pill(c, '可选进阶', 400, -230, { size: 30, fill: 'mist', seed: 1211 });
      c.save(); c.translate(380, -40); ICON(c, lv, t); c.restore();
      K.para(c, L.add, -500, -160, 700, { size: 38, weight: 600 });
      if (k === 'locked') K.para(c, '这一关还没解锁，上一关拿到 2 颗星就能玩。', -500, 30, 1000, { size: 32, color: K.soft(0.25) });
      else {
        K.para(c, P.RULE.text(L.n), -500, 40, 1000, { size: 30, color: K.soft(0.25) });
        if (L.adv) text(c, '进阶关不算在必过关卡里，想挑战再玩。', -500, 150, { size: 28, align: 'left', color: K.soft(0.4) });
        if (st.hint[lv]) text(c, L.mode.startsWith('seq') ? '已开提示：格子之间标出了每一步的变化规律。' : '已开提示：点一下左边图形，它会帮你转四分之一圈。', -500, L.adv ? 190 : 150, { size: 28, align: 'left', color: I.mix('cobalt', 'ink', 0.3) });
      }
      f.done();
    } else if (k === 'result') {
      const f = sheet.frame(c, a, 1180, 680); if (!f) return;
      const pass = D.stars >= P.RULE.pass, stuck = !pass && st.fails[lv] >= 2;
      text(c, `第 ${lv + 1} 关打完了`, 0, -240, { size: 52, weight: 600 });
      text(c, `${D.n} 道题答对了 ${D.right} 道`, 0, -172, { size: 36, color: K.soft(0.2) });
      P.stars(c, 0, -80, 3, D.stars, { r: 44, gap: 120, t0: sheet.t0 + 0.35 });
      const tt = S.clock.now - sheet.t0;
      K.fade(c, K.seg(tt, 1.0, 1.4), () => {
        if (pass && lv < LEVELS.length - 1 && lv !== MAIN - 1) {
          text(c, '下一关怎么玩：', -500, 30, { size: 30, align: 'left', color: K.soft(0.35) });
          K.para(c, LEVELS[lv + 1].add.replace(/^这一关多了：|^进阶找规律：|^升级难度：|^限时挑战：/, ''), -500, 60, 840, { size: 32 });
          c.save(); c.translate(440, 90); c.scale(0.7, 0.7); ICON(c, lv + 1, t); c.restore();
        } else if (pass && lv === MAIN - 1) K.para(c, '六关全通啦！先看看你练出了什么本事，再决定要不要挑战进阶关。', -500, 50, 1000, { size: 32 });
        else if (pass) K.para(c, '进阶关也拿下啦！可以再刷一次，或者回到第 1 关给小一点的孩子玩。', -500, 50, 1000, { size: 32 });
        else if (stuck) K.para(c, '连续两次没拿到 2 颗星，先回上一关找找手感，或者开着提示再试一次' + (L.mode.startsWith('seq') ? '（提示：标出每一步怎么变）。' : '（提示：点左边图形可以转着看）。'), -500, 30, 1000, { size: 32 });
        else K.para(c, '还差一点点！拿到 2 颗星就能解锁下一关，再玩一次会换新题。', -500, 40, 1000, { size: 32 });
      });
      f.done();
    } else if (k === 'final') {
      const f = sheet.frame(c, a, 1300, 700, { fill: 'cream' }); if (!f) return;
      text(c, `「${NAME}」六关全通关！`, 0, -270, { size: 56, weight: 600 });
      let tot = 0; for (let i = 0; i < MAIN; i++) tot += store.best(i);
      text(c, `前六关共拿到 ${tot} 颗星（满分 18 颗）`, 0, -200, { size: 34, color: K.soft(0.2) });
      K.para(c, DONE_TEXT, -560, -140, 1120, { size: 36 });
      c.save(); c.translate(0, 80);
      F.drawShape(c, F.LIB.F, -220, 0, 30, { fill: 'pink', ang: K.ease90(((t % 3) - 0.5) / 0.8) * PI / 2, sh: 0.6 });
      F.drawShape(c, F.LIB.F, 0, 0, 30, { fill: 'pink', ang: PI / 2, sh: 0.6 });
      F.drawShape(c, F.LIB.F, 220, 0, 30, { fill: 'pink', ang: PI / 2, fx: -1, sh: 0.6, alpha: 0.5 });
      text(c, '=', -110, 0, { size: 60, weight: 600 }); text(c, '≠', 110, 0, { size: 60, weight: 600 });
      c.restore();
      f.done();
    }
  }

  // ---------------------------------------------------------------- 页
  const PAGE = {
    sec: 2, btns: BTNS,
    init() { st.lv = firstLevel(); st.q = null; st.started = false; st.phase = 'idle'; },
    enter(d) {
      snd.vis.to(1, d + 0.5);
      if (PAGE.want != null) { const w = PAGE.want; PAGE.want = null; openCard(w, d + 0.55); return; }
      if (st.phase === 'idle' || st.phase === 'sheet') openCard(st.lv, d + 0.55);
    },
    // 完整版：离页时停在关卡卡片上（回来不会卡在半道）；总览页可以指定进哪一关
    leave() { sc.cancel(); timer.stop(); if (st.phase !== 'sheet' && st.phase !== 'idle') { st.phase = 'sheet'; hideGame(); pips.vis.to(0); sheet.open('card', { lv: st.lv }); layoutButtons(); } },
    want: null, openAt(lv) { PAGE.want = lv; }, store, game: true,
    update(dt, on) {
      if (!on) return;
      sc.tick(); timer.update(dt);
    },
    draw(c, a, t) {
      P.head(c, a * (1 - 0.92 * clamp(sheet.vis.x, 0, 1)), NAME, [WHAT, howOf(st.lv)]);   // 第 27 条：卡片盖上来时标题区淡掉
      drawStrip(c, a);
      const ga = a;
      drawSample(c, ga);
      drawSeq(c, ga);
      drawCards(c, ga);
      drawGhost(c, ga);
      drawHand(c, ga);
      drawMsg(c, ga);
      drawPips(c, ga);
      if (st.q && st.q.mode !== 'seq') timer.draw(c, SAMPLE.x, SAMPLE.y - SAMPLE.w / 2 - 30, 340);
      else timer.draw(c, 960, 380, 520);
      drawSheet(c, a, t);
    },
    down(x, y) {
      if (snd.hit(x, y)) { snd.flip(); return true; }
      const si = stripHit(x, y);
      if (si >= 0) { openCard(si); return true; }
      if (sheet.up) return true;
      if (st.phase === 'demo') { skipDemo(); return true; }
      if (st.phase === 'ask' && st.q) {
        const g = candGeo();
        for (let i = 0; i < st.q.cands.length; i++) { const [cx, cy] = candXY(i); if (Math.abs(x - cx) < g.w / 2 + 6 && Math.abs(y - cy) < g.w / 2 + 6) { answer(i); return true; } }
        if (st.hint[st.lv] && st.q.mode !== 'seq' && Math.abs(x - SAMPLE.x) < SAMPLE.w / 2 && Math.abs(y - SAMPLE.y) < SAMPLE.w / 2) {
          smp.t0 = S.clock.now;
          if (st.q.mode === 'cube') smp.yaw.to(smp.yaw.value + PI / 2, 0.8); else smp.ang.to(smp.ang.value + PI / 2, 0.8);
          return true;
        }
      }
      return y > 110 && y < 985;                     // 游戏区里点空也不翻页
    },
    cursor(x, y) {
      if (snd.hit(x, y) || stripHit(x, y) >= 0) return 'pointer';
      if (st.phase === 'ask' && st.q && !sheet.up) {
        const g = candGeo();
        for (let i = 0; i < st.q.cands.length; i++) { const [cx, cy] = candXY(i); if (Math.abs(x - cx) < g.w / 2 && Math.abs(y - cy) < g.w / 2) return 'pointer'; }
        if (st.hint[st.lv] && st.q.mode !== 'seq' && Math.abs(x - SAMPLE.x) < SAMPLE.w / 2 && Math.abs(y - SAMPLE.y) < SAMPLE.w / 2) return 'pointer';
      }
      return null;
    },
    test: { st, B, answer, openCard, startLevel, store, sheet, ansIdx, gen, LEVELS, skipDemo,
      finish(lv, wrong) { sc.cancel(); st.lv = lv; st.wrong = wrong; st.res = Array(LEVELS[lv].n).fill(1).map((v, i) => i < wrong ? -1 : 1); finishLevel(); } },
  };
  function firstLevel() { for (let i = 0; i < MAIN; i++) if (store.best(i) < P.RULE.pass) return Math.max(0, store.isOpen(i) ? i : 0); return 0; }

  return PAGE;
})();
