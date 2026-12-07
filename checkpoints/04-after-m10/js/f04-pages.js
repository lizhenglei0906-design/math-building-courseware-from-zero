// F04 的说明页和概念页（结构稿 r2 / r1 的 F04-1 到 F04-8、F04-14）。页面稿：_plan/PAGES-F04-r2.md。
// 每页：标题一句、说明一句；分步动画（翻页笔一下一步，← 倒回）；最多一处拖或点，不计分。
'use strict';

const F04P = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, F = F4S, D = F4D, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const PI = Math.PI, ease = I.easeIO, seg = K.seg;
  const Tw = P.Tween;
  const now = () => S.clock.now;
  const loopT = (t, L) => ((t % L) + L) % L;

  // ================================================================ F04-0 开场全局总览
  const p0 = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const barV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 630, CW = 540, CH = 470;
    const COLS = [
      { tag: '练的是什么', col: 'mint', body: '四个脑内动作：说清位置、脑中转图、整体拼拆、换角度看。' },
      { tag: '一路用到哪儿', col: 'lilac', body: '生活里拼图认路；上学后托起几何、函数翻折和高中物理空间想象。' },
      { tag: '这节课怎么走', col: 'yellow', body: '先看懂四种直觉，再玩 4 个游戏先猜后验，最后用家里实物接着练。' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '开场先看大局：这节课到底在打什么底子？',
      lead: '看着是在玩积木、认左右，其实是在练【大脑里操作空间】的底层能力。',
      caps: [
        '先看【它是什么】：不动手摆弄，光在脑子里就能想清位置、旋转、拼拆和别人的视角。',
        '再看【一路用在哪】：从生活认路、小学几何，一路撑起高中立体几何、函数翻折和物理。',
        '再看【这节课怎么学】：先看清四种动作，再用 4 个小游戏练熟，最后带回生活用实物玩。',
        '空间感不是靠天分，就像练肌肉一样，【小时候打好底，后面一路省力】。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        barV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.25 : 0);
      },
      draw(c, a, t) {
        COLS.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 550 + i });
            const pw = S.measure(d.tag, 30, 600) + 44;
            pill(c, d.tag, XS[i] - CW / 2 + 28 + pw / 2, CY - CH / 2 + 44, { size: 30, fill: d.col, seed: 555 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 16, CY - CH / 2 + 78, CW - 32, 232); c.clip();
            if (i === 0) animMind(c, XS[i], CY - 42, t);
            else if (i === 1) animLadder(c, XS[i], CY - 42, t);
            else animRoad(c, XS[i], CY - 42, t);
            c.restore();
            K.para(c, d.body, XS[i] - CW / 2 + 32, CY + 92, CW - 64, { size: 26, lh: 1.42 });
          });
        });
        const kb = clamp(barV.x, 0, 1) * a;
        if (kb > 0.01) {
          c.save(); c.globalAlpha *= kb;
          const msg = '下面先从生活小事入手，再看看小学到高考、再到物理，这项能力到底要用到多深。';
          card(c, 960, 934, Math.min(1660, S.measure(msg, 26, 600) + 72), 64, { fill: 'cream', r: 32, sh: 0.6, seed: 560 });
          text(c, msg, 960, 936, { size: 26, weight: 600 });
          c.restore();
        }
      },
    });
    // 图 1：脑内空间小舞台（虚线思维框里块在缓缓转，旁边两只小视角）
    function animMind(c, x, y, t) {
      const T = loopT(t, 4.8), rot = ease((T - 0.5) / 1.1) * PI / 2 + ease((T - 2.6) / 1.1) * PI / 2;
      card(c, x - 65, y + 6, 210, 170, { fill: 'cream', r: 24, sh: 0.5, lw: 2.6, seed: 561 });
      F.drawShape(c, F.LIB.L, x - 65, y + 6, 26, { fill: 'sky', ang: rot, sh: 0.5, seed: 562 });
      const arcPts = []; for (let j = 0; j <= 18; j++) { const u = -PI * 0.78 + j / 18 * PI * 0.52; arcPts.push([x - 65 + 78 * Math.cos(u), y + 6 + 78 * Math.sin(u)]); }
      I.arrow(c, arcPts, 'cobalt', 3.6, 563, 10);
      // 右侧上下两个小视角圆人
      D.pawnTop(c, x + 130, y - 42, PI, { color: 'pink', r: 22 });
      D.pawnTop(c, x + 130, y + 54, 0, { color: 'mint', r: 22 });
      I.dashed(c, [[x + 130, y - 14], [x + 130, y + 26]], 'coral', 2.8, 7, 5, 564);
    }
    // 图 2：从生活一路长到高中数学和物理的阶梯
    function animLadder(c, x, y, t) {
      const T = loopT(t, 4.5);
      const ST = [
        { dx: -155, dy: 44, w: 132, h: 66, col: 'foam', t1: '生活·小学', t2: '积木与认路' },
        { dx: 0, dy: 4, w: 136, h: 72, col: 'ice', t1: '初中几何', t2: '展开与视图' },
        { dx: 158, dy: -40, w: 148, h: 80, col: 'mist', t1: '高考·物理', t2: '翻折·立体·受力' },
      ];
      ST.forEach((b, i) => {
        const pulse = Math.sin(T / 4.5 * 2 * PI - i * 1.1) > 0.55 ? 1.04 : 1;
        c.save(); c.translate(x + b.dx, y + b.dy); c.scale(pulse, pulse);
        card(c, 0, 0, b.w, b.h, { fill: b.col, r: 16, sh: 0.5, lw: 2.4, seed: 565 + i });
        text(c, b.t1, 0, -14, { size: 20, weight: 600 });
        text(c, b.t2, 0, 14, { size: 17, color: K.soft(0.3) });
        c.restore();
      });
      I.arrow(c, [[x - 86, y + 36], [x - 72, y + 14]], 'cobalt', 3.6, 570, 10);
      I.arrow(c, [[x + 70, y - 4], [x + 82, y - 26]], 'cobalt', 3.6, 571, 10);
    }
    // 图 3：这节课三步路线
    function animRoad(c, x, y, t) {
      const act = Math.floor(loopT(t, 4.5) / 1.5);
      const R = [['① 看明白', '四种空间动作', 'foam'], ['② 练一练', '4 个小游戏', 'cream'], ['③ 带回去', '用真东西玩', 'blush']];
      R.forEach(([a0, b0, col], i) => {
        const rx = x + (i - 1) * 162, on = i === act;
        c.save(); c.translate(rx, y + (on ? -6 : 0));
        card(c, 0, 0, 134, 126, { fill: on ? col : 'paper', r: 20, sh: on ? 0.8 : 0.4, lw: 2.6, seed: 575 + i });
        text(c, a0, 0, -22, { size: 22, weight: 600 });
        text(c, b0, 0, 18, { size: 18, color: K.soft(0.3) });
        c.restore();
        if (i < 2) I.arrow(c, [[rx + 70, y], [rx + 92, y]], K.soft(0.35), 3.4, 578 + i, 9);
      });
    }
    return pg;
  })();

  // ================================================================ F04-1 这节课练什么，再试一题
  const p1 = (() => {
    const panels = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const tryV = new Val(0, 7, 0.7);
    const cands = [0, 1, 2].map(() => new Val(0, 8, 0.68));
    const st = { pick: -1, revealed: false, t0: -9 };
    const gh = { pos: new Vec(470, 640, 6), ang: new Tw(0), vis: new Val(0, 8) };
    const ring = new Val(0, 6);
    const SHAPE = 'F', SMP = { x: 470, y: 640, w: 360, u: 44 }, CX = [1010, 1300, 1590], CY = 640, CW = 250, CU = 32;
    // 对的是顺时针转 ¼ 圈；一张是翻过面的；一张是倒着转 ¼ 圈
    const OPTS = [{ r8: 2, f: 0, ok: true }, { r8: 2, f: 1 }, { r8: 6, f: 0 }];
    const ORDER = [1, 0, 2];                                  // 屏上从左到右：翻过面的、对的、倒着转的
    function reveal() {
      if (st.revealed) return; st.revealed = true; st.t0 = now();
      const ai = ORDER.indexOf(0);
      gh.pos.snap([SMP.x, SMP.y]); gh.ang.snap(0); gh.vis.snap(0.01); gh.vis.to(1);
      gh.pos.to([CX[ai], CY], 0.15);
      gh.ang.to(PI / 2, 0.9, I.easeIO, 0.3);
      ring.to(1, 1.3);
    }
    const pg = CP.page({
      sec: 0,
      title: '这节课练什么：在脑子里摆、转、换角度看',
      lead: '拼积木、收书包、看地图、认倒着的字，都靠先【在脑子里】转一转、摆一摆。',
      caps: [
        '拼积木时，手里还没放下去，脑子里早就先把积木【转正】了。',
        '看地图时，地图朝向和你走的路不一样，得在脑子里把它【转过来】。',
        '对面的人举起右手，站在你这边看，其实在你的【左边】。',
        '上学后图形印在纸上拿不起来，只能靠【脑子里转】。试一试：左边图形顺时针转四分之一圈，是右边哪张？点一下。',
        '刚才你在脑子里把它【转了一下】，这节课专门练这个本事。',
      ],
      init() { st.pick = -1; st.revealed = false; gh.vis.snap(0); ring.snap(0); },
      setStep(s, prev) {
        panels.forEach((v, i) => v.to(s <= 2 ? (i <= s ? 1 : 0) : 0, s <= 2 && prev < s && i === s ? 0.1 : i * 0.06));
        tryV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.45 : 0);
        cands.forEach((v, i) => v.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.65 + i * 0.08 : 0));
        if (s === 4) reveal();
        if (s < 4 && prev >= 4) { st.revealed = false; st.pick = -1; gh.vis.to(0); ring.to(0); }
      },
      click(x, y, s) {
        if (s !== 3 || st.revealed) return false;
        for (let i = 0; i < 3; i++) if (Math.abs(x - CX[i]) < CW / 2 && Math.abs(y - CY) < CW / 2) { st.pick = i; pg.goStep(4); return true; }
        return false;
      },
      zone: (x, y, s) => s === 3 && y > 420 && y < 860,
      cursor(x, y, s) { if (s === 3 && !st.revealed) for (let i = 0; i < 3; i++) if (Math.abs(x - CX[i]) < CW / 2 && Math.abs(y - CY) < CW / 2) return 'pointer'; return null; },
      draw(c, a, t, s) {
        const PX = [370, 960, 1550], PY = 620, PW = 500, PH = 400;
        // 三段生活小动画（循环）
        panels.forEach((v, i) => {
          const k = clamp(v.x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, PX[i], PY, k, () => {
            card(c, PX[i], PY, PW, PH, { fill: 'paper', r: 28, sh: 1, seed: 600 + i });
            c.save(); c.beginPath(); c.rect(PX[i] - PW / 2 + 8, PY - PH / 2 + 8, PW - 16, PH - 16); c.clip();
            if (i === 0) animBlock(c, PX[i], PY, t);
            else if (i === 1) animMap(c, PX[i], PY, t);
            else animHand(c, PX[i], PY, t);
            c.restore();
          });
        });
        // 试一题
        const kt = clamp(tryV.x, 0, 1.1) * a;
        if (kt > 0.01) {
          K.grow(c, SMP.x, SMP.y, kt, () => {
            card(c, SMP.x, SMP.y, SMP.w, SMP.w, { fill: 'cream', r: 30, sh: 1, seed: 610 });
            F.drawShape(c, F.LIB[SHAPE], SMP.x, SMP.y, SMP.u, { fill: F.COLORS[SHAPE], sh: 0.8, seed: 611 });
            const pts = []; for (let j = 0; j <= 24; j++) { const u = -PI * 0.78 + j / 24 * PI * 0.5; pts.push([SMP.x + 150 * Math.cos(u), SMP.y + 150 * Math.sin(u)]); }
            I.arrow(c, pts, 'cobalt', 4.5, 612, 13);
            text(c, '¼ 圈', SMP.x - 128, SMP.y - 150, { size: 28, weight: 600, color: 'cobalt' });
          });
          ORDER.forEach((oi, i) => {
            const k = clamp(cands[i].x, 0, 1.15) * a; if (k < 0.01) return;
            const o = OPTS[oi], dim = st.revealed && !o.ok && st.pick !== i ? 0.5 : 1;
            K.grow(c, CX[i], CY, k, () => {
              c.save(); c.globalAlpha *= dim;
              card(c, CX[i], CY, CW, CW, { fill: st.pick === i ? 'cream' : 'paper', r: 24, sh: 0.7, seed: 620 + i });
              F.drawShape(c, F.LIB[SHAPE], CX[i], CY, CU, { fill: F.COLORS[SHAPE], ang: o.r8 * PI / 4, fx: o.f ? -1 : 1, sh: 0.5, seed: 625 });
              c.restore();
            });
          });
          const r = clamp(ring.x, 0, 1) * a, ai = ORDER.indexOf(0);
          if (r > 0.01) { c.save(); c.globalAlpha *= r; I.dashed(c, I.closed(I.rrectPts(CX[ai] - CW / 2 - 12, CY - CW / 2 - 12, CW + 24, CW + 24, 30), 0), 'green', 3.6, 12, 8, 630); c.restore(); }
          const gv = clamp(gh.vis.x, 0, 1) * a;
          if (gv > 0.01) {
            const sc = I.lerp(1, CU / SMP.u, clamp((now() - st.t0 - 0.15) / 0.7, 0, 1));
            c.save(); c.globalAlpha *= gv * 0.9;
            F.drawShape(c, F.LIB[SHAPE], gh.pos.x, gh.pos.y, SMP.u, { fill: F.COLORS[SHAPE], ang: gh.ang.value, sc, sh: 1.2, seed: 631 });
            c.restore();
          }
          if (st.revealed) {
            const k2 = seg(now() - st.t0, 1.3, 1.8) * a;
            const msg = st.pick < 0 ? '答案是中间这张：它顺时针转了四分之一圈。' : ORDER[st.pick] === 0 ? '答对啦！它顺时针转了四分之一圈。' :
              ORDER[st.pick] === 1 ? '答案是中间这张。你选的那张翻过面了，怎么转都叠不上。' : '答案是中间这张。你选的那张是逆时针转的，方向反了。';
            text(c, msg, 1300, 860, { size: 32, weight: 600, alpha: k2, color: I.mix('green', 'ink', 0.4) });
          }
        }
      },
    });
    // 小动画 1：积木在半空转好，再落进槽里
    function animBlock(c, x, y, t) {
      const T = loopT(t, 4.4);
      const rot = ease((T - 0.7) / 0.8) * PI / 2, drop = ease((T - 1.8) / 0.7);
      const fade = 1 - seg(T, 3.9, 4.4);
      const slotY = y + 110, u = 34;
      c.save(); c.globalAlpha *= 0.85;
      I.poly(c, I.rrectPts(x - 190, slotY - 60, 380, 130, 14), { fill: I.mix('yellow', 'paper', 0.5), lw: 2.6, seed: 640 });
      c.restore();
      F.drawShape(c, F.LIB.L, x, slotY, u, { fill: 'paper', ang: PI / 2, sh: 0, dash: true, seed: 641 });
      c.save(); c.globalAlpha *= fade;
      F.drawShape(c, F.LIB.L, x, I.lerp(y - 90, slotY, drop), u, { fill: 'sky', ang: rot, sh: 1 - drop * 0.6, seed: 642 });
      c.restore();
    }
    // 小动画 2：地图转过来，和走的方向对齐
    function animMap(c, x, y, t) {
      const T = loopT(t, 4.4), r = (1 - ease((T - 1.0) / 1.0)) * PI / 2;
      c.save(); c.translate(x - 40, y + 10); c.rotate(r);
      card(c, 0, 0, 230, 230, { fill: I.mix('mint', 'paper', 0.6), r: 14, sh: 0.6, seed: 650 });
      c.fillStyle = I.col('paper'); c.fillRect(-115, -14, 230, 28); c.fillRect(-14, -115, 28, 230);
      c.fillStyle = I.col('ink'); c.fillRect(-115, -15, 230, 2); c.fillRect(-115, 13, 230, 2); c.fillRect(-15, -115, 2, 230); c.fillRect(13, -115, 2, 230);
      c.save(); c.translate(0, -70); I.poly(c, K.starPts(20), { fill: 'yellow', lw: 2.4, seed: 651 }); c.restore();
      I.arrow(c, [[0, 80], [0, 26]], 'coral', 6, 652, 16);
      c.restore();
      // 走路的方向：一直朝上
      I.arrow(c, [[x + 160, y + 120], [x + 160, y - 60]], 'cobalt', 6, 653, 18);
      text(c, '往前走', x + 160, y + 152, { size: 26, weight: 600 });
    }
    // 小动画 3：对面的人举起右手
    function animHand(c, x, y, t) {
      const T = loopT(t, 3.6), up = ease((T - 0.5) / 0.6) * (1 - ease((T - 2.9) / 0.5));
      D.pawn(c, x, y + 150, { s: 1.3, color: 'pink', raise: 'R', raiseK: up });
      const k = seg(T, 1.0, 1.4) * (1 - seg(T, 2.9, 3.2));
      if (k > 0.01) { pill(c, '他的右手', x - 110, y - 120, { size: 28, fill: 'blush', alpha: k, seed: 655 }); text(c, '在你眼里，其实是左边', x, y + 175, { size: 26, alpha: k, color: K.soft(0.25) }); }
    }
    pg.test = { st, OPTS, ORDER };
    return pg;
  })();

  // ================================================================ F04-2 这个本事，后面的数学一路都在用
  const p2 = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const examV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 610, CW = 540, CH = 520;
    const ST = [
      { name: '小学', say: '从不同方向看积木堆；把图形平移、旋转，或者像折纸一样翻过去。', col: 'mint' },
      { name: '初中', say: '正方体展开图折回去长什么样；从正面、侧面、上面看立体图形。', col: 'sky' },
      { name: '高中', say: '立体几何里把平面图形沿折痕折起来；函数图像平移翻折；看向量方向。', col: 'lilac' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '这个本事，从小学到高中一路都在用',
      lead: '很多数学题的第一步，都是先【在脑子里】把图形转一转、折一折、换个方向看。',
      caps: [
        '小学阶段：图形挪走、转一下、翻过去长什么样，得先【在脑子里想明白】。',
        '初中阶段：一张【展开图折回去】，能不能围成一个正方体。',
        '高中阶段：把平面图形【沿折痕折起来】，再算里面的角和距离。',
        '看似越学越难，最底下的功夫其实是【同一个本事】。这节课就从最底层练起。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        examV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.3 : 0);
      },
      draw(c, a, t, s) {
        ST.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 700 + i });
            pill(c, d.name, XS[i] - CW / 2 + 80, CY - CH / 2 + 50, { size: 34, fill: d.col, seed: 703 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 10, CY - CH / 2 + 90, CW - 20, 280); c.clip();
            if (i === 0) animMove(c, XS[i], CY - 50, t); else if (i === 1) animNet(c, XS[i], CY - 40, t); else animFold(c, XS[i], CY - 40, t);
            c.restore();
            K.para(c, d.say, XS[i] - CW / 2 + 34, CY + 120, CW - 68, { size: 28, lh: 1.42 });
          });
        });
        const ke = clamp(examV.x, 0, 1) * a;
        if (ke > 0.01) {
          c.save(); c.globalAlpha *= ke;
          const s1 = '上面只是最入门的缩影——下一页看看高考数学和物理，真正要用到多深。';
          card(c, 960, 935, S.measure(s1, 28) + 60, 64, { fill: 'cream', r: 32, sh: 0.6, seed: 710 });
          text(c, s1, 960, 937, { size: 28 });
          c.restore();
        }
      },
    });
    // 小学：一面小旗 平移 → 旋转 → 沿虚线翻过去
    function animMove(c, x, y, t) {
      const T = loopT(t, 7.5);
      const dx = ease(T / 1.2) * 110, rot = ease((T - 2.2) / 1.0) * PI / 2, fl = ease((T - 4.4) / 1.0);
      const reset = 1 - seg(T, 7.0, 7.5);
      c.save(); c.globalAlpha *= 0.5; F.drawShape(c, F.LIB.L, x - 130, y, 26, { fill: 'paper', sh: 0, dash: true, seed: 720 }); c.restore();
      c.fillStyle = I.mix('ink', 'bg', 0.5);
      for (let yy = y - 110; yy < y + 110; yy += 18) c.fillRect(x + 80, yy, 3, 10);
      c.save(); c.globalAlpha *= reset;
      const px = x - 130 + dx, mx = x + 80, fx = I.lerp(px, 2 * mx - px, fl);
      c.save(); c.translate(fx, y); c.scale(1 - 2 * fl, 1); c.translate(-fx, -y);
      F.drawShape(c, F.LIB.L, fx, y, 26, { fill: 'mint', ang: rot, sh: 0.6, seed: 721 });
      c.restore();
      c.restore();
      const lab = T < 2 ? '平移' : T < 4.2 ? '旋转' : '轴对称';
      text(c, lab, x - 180, y + 118, { size: 26, weight: 600, color: K.soft(0.3) });
    }
    // 初中：正方体展开图折回去
    function animNet(c, x, y, t) {
      const T = loopT(t, 6), th = ease((T - 0.8) / 2.2) * PI / 2 * (1 - ease((T - 4.6) / 1.0));
      const ct = Math.cos(th), sn = Math.sin(th), c2 = Math.cos(2 * th), s2 = Math.sin(2 * th);
      const faces = [
        { p: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], col: 'sky' },
        { p: [[0, 0, 0], [1, 0, 0], [1, -ct, sn], [0, -ct, sn]], col: 'mint' },
        { p: [[0, 1, 0], [1, 1, 0], [1, 1 + ct, sn], [0, 1 + ct, sn]], col: 'yellow' },
        { p: [[0, 0, 0], [0, 1, 0], [-ct, 1, sn], [-ct, 0, sn]], col: 'pink' },
        { p: [[1, 0, 0], [1, 1, 0], [1 + ct, 1, sn], [1 + ct, 0, sn]], col: 'peach' },
        { p: [[0, 1 + ct, sn], [1, 1 + ct, sn], [1, 1 + ct + c2, sn + s2], [0, 1 + ct + c2, sn + s2]], col: 'lilac' },
      ];
      const pr = q => D.proj([q[0] - 0.5, q[1] - 0.5, q[2]], { yaw: 0.55, pitch: 0.62, u: 70, x, y: y + 40 });
      const list = faces.map(f => { const pts = f.p.map(pr); return { pts, d: pts.reduce((s0, q) => s0 + q[2], 0) / 4 + f.p.reduce((s0, q) => s0 + q[2], 0) * 0.01, col: f.col }; }).sort((u, v) => v.d - u.d);
      c.lineJoin = 'round';
      for (const f of list) { const p = I.polyPath(f.pts.map(q => [q[0], q[1]])); c.fillStyle = I.col(f.col); c.fill(p); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke(p); }
    }
    // 高中：平面四边形沿一条线折起来
    function animFold(c, x, y, t) {
      const T = loopT(t, 6), ph = ease((T - 0.8) / 1.8) * PI / 3 * (1 - ease((T - 4.6) / 1.0));
      const fold = ([px, py]) => px < 1 ? [1 - (1 - px) * Math.cos(ph), py, (1 - px) * Math.sin(ph)] : [px, py, 0];
      const pr = q => D.proj([q[0] - 1.5, q[1] - 0.75, q[2]], { yaw: 0.25, pitch: 0.75, u: 80, x, y: y + 30 });
      const right = [[1, 0], [3, 0], [3, 1.5], [1, 1.5]].map(q => pr(fold(q)));
      const left = [[0, 0], [1, 0], [1, 1.5], [0, 1.5]].map(q => pr(fold(q)));
      c.lineJoin = 'round';
      for (const [pts, col] of [[right, 'ice'], [left, 'lilac']]) { const p = I.polyPath(pts.map(q => [q[0], q[1]])); c.fillStyle = I.col(col); c.fill(p); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke(p); }
      const e = pr([1, 0, 0]), f = pr([1, 1.5, 0]);
      c.save(); c.setLineDash([10, 7]); c.lineWidth = 3; c.strokeStyle = I.col('coral'); c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(f[0], f[1]); c.stroke(); c.restore();
      // 第 27 条：标签放到折线下端的下面，不压纸的边
      const lo = e[1] > f[1] ? e : f;
      text(c, '沿折痕折', lo[0], lo[1] + 30, { size: 24, color: I.mix('coral', 'ink', 0.3) });
    }
    return pg;
  })();

  // ================================================================ F04-2b 高考与理科真正考多深
  const p2b = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const examV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 630, CW = 540, CH = 470;
    const COLS = [
      { tag: '函数图像翻折', col: 'sky', body: '函数与导数题：在脑子里翻折、对称、平移曲线，一眼数清交点个数。' },
      { tag: '复杂三维立体', col: 'lilac', body: '立体几何大题与压轴：切截面、看异面垂直、展开求最短路、多角度建系。' },
      { tag: '高中物理空间', col: 'peach', body: '斜面受力旋转坐标系、光路反射、磁场三维方向，全靠脑内转空间。' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '到了高考和理科，远不止折一下纸那么简单',
      lead: '高考里的【图像翻折】、【复杂立体空间】和【物理受力与磁场】，都在调用这份底层能力。',
      caps: [
        '【函数图像翻折与变换】：高考函数导数题，经常要在脑子里把曲线翻上去、折对称再数交点。',
        '【复杂三维空间想象】：立体几何不只是折一下纸，还要在脑子里切截面、看隐藏垂线和空间关系。',
        '【高中物理也在考空间感】：斜面受力分析要转坐标系，磁场和光路更要在三维里换视角看方向。',
        '看着难度跨度很大，其实最底层的引擎，还是这节课练的【位置、旋转、拼拆、换视角】。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        examV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.25 : 0);
      },
      draw(c, a, t) {
        COLS.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 730 + i });
            const pw = S.measure(d.tag, 30, 600) + 44;
            pill(c, d.tag, XS[i] - CW / 2 + 28 + pw / 2, CY - CH / 2 + 44, { size: 30, fill: d.col, seed: 735 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 16, CY - CH / 2 + 78, CW - 32, 232); c.clip();
            if (i === 0) animFuncFlip(c, XS[i], CY - 42, t);
            else if (i === 1) animCubeSlice(c, XS[i], CY - 42, t);
            else animPhysicsSlope(c, XS[i], CY - 42, t);
            c.restore();
            K.para(c, d.body, XS[i] - CW / 2 + 32, CY + 92, CW - 64, { size: 26, lh: 1.42 });
          });
        });
        const ke = clamp(examV.x, 0, 1) * a;
        if (ke > 0.01) {
          c.save(); c.globalAlpha *= ke;
          const s1 = '比如 2025 年全国二卷第 17 题（15 分翻折立体）以及大量函数、物理综合题，第一步都在脑子里建图。';
          card(c, 960, 934, Math.min(1660, S.measure(s1, 25, 600) + 64), 64, { fill: 'cream', r: 32, sh: 0.6, seed: 740 });
          text(c, s1, 960, 936, { size: 25, weight: 600 });
          c.restore();
        }
      },
    });
    // 数学精确图 1：y = f(x) 沿 x 轴翻折成 y = |f(x)|，再扫一条横线 y = k 看交点（制作规则 §11）
    function animFuncFlip(c, x, y, t) {
      const T = loopT(t, 6.2);
      const flip = ease((T - 0.8) / 1.2) * (1 - ease((T - 5.3) / 0.7));
      const scan = seg(T, 2.3, 2.9) * (1 - seg(T, 5.0, 5.3));
      const ox = x - 6, oy = y + 48, ux = 64, uy = 42;
      // 坐标轴（顶留出上方标题区，零交叉）
      I.arrow(c, [[ox - 200, oy], [ox + 210, oy]], 'ink', 2.6, 741, 10);
      I.arrow(c, [[ox, oy + 52], [ox, oy - 106]], 'ink', 2.6, 742, 10);
      text(c, 'x', ox + 204, oy + 20, { size: 19, color: K.soft(0.35) });
      text(c, 'y', ox - 18, oy - 98, { size: 19, color: K.soft(0.35) });
      // 原函数 f(x) = 0.42*(x+2.0)*(x-0.15)*(x-2.05) - 0.12，精确采样并裁在安全视窗内
      const fn = xx => 0.42 * (xx + 2.0) * (xx - 0.15) * (xx - 2.05) - 0.12;
      // 原曲线虚线底稿（保留原负半部分位置）
      c.save(); c.strokeStyle = I.rgba('ink', 0.28); c.lineWidth = 2.4; c.setLineDash([6, 5]); c.beginPath();
      for (let i = 0; i <= 90; i++) { const xx = -2.32 + i / 90 * 4.68, yy = fn(xx), px = ox + xx * ux, py = oy - yy * uy; i ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke(); c.setLineDash([]);
      // 翻折后的曲线：负值部分从 y 平滑翻到 |y|
      c.strokeStyle = I.col('cobalt'); c.lineWidth = 3.8; c.beginPath();
      for (let i = 0; i <= 120; i++) {
        const xx = -2.32 + i / 120 * 4.68, y0 = fn(xx);
        const yy = y0 < 0 ? I.lerp(y0, -y0, flip) : y0;
        const px = ox + xx * ux, py = oy - yy * uy;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
      // 扫描横线 y = k 及精确交点高亮（交点个数直接汇总到上方无遮挡标题栏）
      let nRoots = 0;
      if (scan > 0.01) {
        const kv = 0.62, ky = oy - kv * uy;
        c.globalAlpha *= scan;
        c.strokeStyle = I.col('coral'); c.lineWidth = 2.6; c.setLineDash([8, 6]);
        c.beginPath(); c.moveTo(ox - 192, ky); c.lineTo(ox + 198, ky); c.stroke(); c.setLineDash([]);
        const roots = [];
        let prevX = -2.32, prevV = Math.abs(fn(prevX)) - kv;
        for (let i = 1; i <= 240; i++) {
          const xx = -2.32 + i / 240 * 4.68, v = Math.abs(fn(xx)) - kv;
          if (prevV * v <= 0) roots.push(prevX + (xx - prevX) * Math.abs(prevV) / (Math.abs(prevV) + Math.abs(v) + 1e-9));
          prevX = xx; prevV = v;
        }
        nRoots = roots.length;
        for (const rx of roots) {
          c.fillStyle = I.col('yellow'); c.strokeStyle = I.col('ink'); c.lineWidth = 2.2;
          c.beginPath(); c.arc(ox + rx * ux, ky, 6.5, 0, 7); c.fill(); c.stroke();
        }
      }
      c.restore();
      const topLab = scan > 0.35 ? `y = |f(x)| 与 y = k（${nRoots} 个交点）` : flip > 0.5 ? 'y = |f(x)|（下方曲线翻上去）' : '原函数图像 y = f(x)';
      text(c, topLab, x, y - 96, { size: 20, weight: 600, color: scan > 0.35 ? I.mix('coral', 'ink', 0.25) : 'cobalt' });
    }
    // 数学精确图 2：旋转中的正方体 + 中点正六边形三维截面（正交投影由坐标算出）
    function animCubeSlice(c, x, y, t) {
      const T = loopT(t, 7.2);
      const yaw = 0.55 + Math.sin(T / 7.2 * 2 * PI) * 0.48;
      const sliceK = ease((T - 0.6) / 1.1) * (1 - ease((T - 6.0) / 0.8));
      const pr = q => D.proj([q[0] - 0.5, q[1] - 0.5, q[2] - 0.5], { yaw, pitch: 0.42, u: 112, x, y: y + 4 });
      const V = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
      const P2 = V.map(pr);
      const EDGES = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
      // 正方体背面 3 个面的隐藏顶点：深度最大（离眼最远）的点
      let farI = 0; for (let i = 1; i < 8; i++) if (P2[i][2] > P2[farI][2]) farI = i;
      c.save(); c.lineJoin = 'round';
      // 先画背面虚线棱
      c.strokeStyle = I.rgba('ink', 0.35); c.lineWidth = 2.2; c.setLineDash([6, 5]);
      for (const [a0, b0] of EDGES) if (a0 === farI || b0 === farI) { c.beginPath(); c.moveTo(P2[a0][0], P2[a0][1]); c.lineTo(P2[b0][0], P2[b0][1]); c.stroke(); }
      c.setLineDash([]);
      // 六个棱中点组成的正六边形截面：x + y + z = 1.5
      if (sliceK > 0.01) {
        const HEX = [[0.5, 0, 1], [1, 0, 0.5], [1, 0.5, 0], [0.5, 1, 0], [0, 1, 0.5], [0, 0.5, 1]].map(q => pr([0.5 + (q[0] - 0.5) * sliceK, 0.5 + (q[1] - 0.5) * sliceK, 0.5 + (q[2] - 0.5) * sliceK]));
        const hp = I.polyPath(HEX.map(q => [q[0], q[1]]));
        c.fillStyle = I.rgba('mint', 0.62 * sliceK); c.fill(hp);
        c.strokeStyle = I.col('cobalt'); c.lineWidth = 3.2; c.stroke(hp);
        for (const q of HEX) { c.fillStyle = I.col('coral'); c.beginPath(); c.arc(q[0], q[1], 4.8, 0, 7); c.fill(); }
      }
      // 再画前面实线棱
      c.strokeStyle = I.col('ink'); c.lineWidth = 2.8;
      for (const [a0, b0] of EDGES) if (a0 !== farI && b0 !== farI) { c.beginPath(); c.moveTo(P2[a0][0], P2[a0][1]); c.lineTo(P2[b0][0], P2[b0][1]); c.stroke(); }
      c.restore();
      text(c, '平面切正方体 → 六边形截面', x, y + 104, { size: 20, weight: 600, color: I.mix('cobalt', 'ink', 0.25) });
    }
    // 数学精确图 3：物理斜面坐标系旋转与重力分解（角度与投影严格由 cos/sin 算出）
    function animPhysicsSlope(c, x, y, t) {
      const T = loopT(t, 6.2);
      const th = 25 * PI / 180;                                       // 斜面倾角 25°
      const rotK = ease((T - 0.7) / 1.1) * (1 - ease((T - 5.2) / 0.7));
      const decK = seg(T, 2.0, 2.6) * (1 - seg(T, 5.0, 5.3));
      const ax = x - 188, ay = y + 96, bx = x + 188, by = y + 96;
      const topY = by - Math.tan(th) * (bx - ax - 56);
      // 斜面三角形
      const ramp = [[ax + 28, ay], [bx - 28, ay], [bx - 28, topY]];
      I.poly(c, ramp, { fill: 'cream', lw: 2.8, seed: 745 });
      // 物块放在斜面中段，精确沿斜面贴合
      const mx = I.lerp(ax + 28, bx - 28, 0.54), my = I.lerp(ay, topY, 0.54);
      const nx = -Math.sin(th), ny = -Math.cos(th);                   // 垂直斜面向上法向量
      const cx = mx + nx * 22, cy = my + ny * 22;                     // 物块中心
      c.save(); c.translate(cx, cy); c.rotate(-th);
      card(c, 0, 0, 58, 40, { fill: 'sky', r: 8, sh: 0.35, lw: 2.6, seed: 746 });
      c.restore();
      // 旋转中的坐标系（缩短上端避开顶部标题区，零交叉）
      const ang = -th * rotK;
      c.save(); c.translate(cx, cy); c.rotate(ang);
      c.strokeStyle = I.rgba('cobalt', 0.65); c.lineWidth = 2.2; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(-100, 0); c.lineTo(96, 0); c.moveTo(0, -52); c.lineTo(0, 82); c.stroke();
      c.setLineDash([]);
      text(c, 'x′', 96, -15, { size: 17, weight: 600, color: 'cobalt' });
      text(c, 'y′', 15, -48, { size: 17, weight: 600, color: 'cobalt' });
      c.restore();
      // 重力 G 竖直向下（精确长度 84px）
      const G = 84;
      I.arrow(c, [[cx, cy], [cx, cy + G]], 'coral', 3.8, 747, 10);
      text(c, 'G', cx + 16, cy + G - 6, { size: 21, weight: 600, color: I.mix('coral', 'ink', 0.2) });
      // 分解后的 G1（沿斜面向下）、G2（垂直斜面向下）
      if (decK > 0.01) {
        c.save(); c.globalAlpha *= decK;
        const dx1 = -Math.cos(th) * G * Math.sin(th), dy1 = Math.sin(th) * G * Math.sin(th);
        const dx2 = Math.sin(th) * G * Math.cos(th), dy2 = Math.cos(th) * G * Math.cos(th);
        I.arrow(c, [[cx, cy], [cx + dx1, cy + dy1]], 'cobalt', 3.4, 748, 9);
        I.arrow(c, [[cx, cy], [cx + dx2, cy + dy2]], 'green', 3.4, 749, 9);
        c.strokeStyle = I.rgba('ink', 0.35); c.lineWidth = 1.8; c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(cx + dx1, cy + dy1); c.lineTo(cx, cy + G); c.lineTo(cx + dx2, cy + dy2); c.stroke();
        c.setLineDash([]);
        text(c, 'G₁', cx + dx1 - 24, cy + dy1 + 18, { size: 19, weight: 600, color: 'cobalt' });
        text(c, 'G₂', cx + dx2 + 24, cy + dy2 - 6, { size: 19, weight: 600, color: I.mix('green', 'ink', 0.25) });
        c.restore();
      }
      text(c, rotK > 0.5 ? '坐标系转正 → 受力一眼分清' : '斜面上的重力 G', x, y - 96, { size: 20, weight: 600, color: K.soft(0.25) });
    }
    return pg;
  })();

  // ================================================================ F04-3 这节课练四种本事
  const SKILLS = [
    { name: '说清东西在哪儿', say: '先选一样东西当参照，再说另一样在它里面、上面、前面还是旁边。', col: 'mint' },
    { name: '在脑子里转图', say: '不动手，光靠想就能知道图形转过去、翻过来长什么样。', col: 'sky' },
    { name: '拼起来、拆开看', say: '一眼看出几块能拼成什么，或者一块能不能放进缺口里。', col: 'yellow' },
    { name: '换个位置看', say: '想象坐到对面或旁边：他眼里是什么样，哪边是他的左右。', col: 'pink' },
  ];
  function skillAnim(c, i, x, y, t, s = 1) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (i === 0) {
      const T = loopT(t, 6), j = Math.floor(T / 2), u = ease((T % 2) / 0.6);
      const POS = [[-10, -36], [-150, 0], [10, 50]], WD = ['里面', '旁边', '前面'];
      const from = POS[(j + 2) % 3], to = POS[j];
      // 第 27 条：盒子往下挪 10、方位签往上挪，签不再压盒子的上沿
      D.boxBack(c, 0, 70, { color: 'peach' });
      const bx = I.lerp(from[0], to[0], u), by = I.lerp(from[1], to[1], u) + 60;
      if (j === 0) { D.item(c, 'ball', bx, by + 6, { s: 0.8 }); D.boxFront(c, 0, 70, { color: 'peach' }); }
      else { D.boxFront(c, 0, 70, { color: 'peach' }); D.item(c, 'ball', bx, by, { s: j === 2 ? 0.95 : 0.8 }); }
      pill(c, WD[j], 0, -110, { size: 28, fill: 'foam', seed: 750, alpha: seg(T % 2, 0.6, 0.9) });
    } else if (i === 1) {
      const T = loopT(t, 4);
      F.drawShape(c, F.LIB.L, 0, 0, 30, { fill: 'sky', ang: ease((T - 0.5) / 0.8) * PI / 2 + ease((T - 2.2) / 0.8) * PI / 2, sh: 0.6, seed: 751 });
      const pts = []; for (let k = 0; k <= 20; k++) { const u = -PI * 0.8 + k / 20 * PI * 0.5; pts.push([100 * Math.cos(u), 100 * Math.sin(u)]); }
      I.arrow(c, pts, 'cobalt', 4, 752, 12);
    } else if (i === 2) {
      const T = loopT(t, 4.6), k = ease((T - 0.6) / 1.2) * (1 - ease((T - 3.4) / 0.8));
      HOUSE.pieces.forEach((pc, j) => {
        const off = HOUSE.out[j];
        const cx = I.lerp(off[0], 0, k), cy = I.lerp(off[1], 0, k), r = I.lerp(off[2], 0, k);
        c.save(); c.translate(cx * 0.55, cy * 0.55); c.rotate(r);
        drawCells(c, pc.cells, 22, pc.col, -HOUSE.w / 2, -HOUSE.h / 2, 760 + j);
        c.restore();
      });
    } else {
      const T = loopT(t, 5), r = ease((T - 1.0) / 1.4) * PI * (1 - ease((T - 3.8) / 1.0));
      D.table(c, 0, 0, 150, r);
      const objs = [{ u: -0.45, v: 0.1, kind: 'cup', col: 'coral' }, { u: 0.45, v: -0.1, kind: 'ball', col: 'sky' }];
      c.save(); c.rotate(r);
      objs.forEach(o => D.drawTopObj(c, o, o.u * 55, -o.v * 55, 150, -r));
      c.restore();
      D.pawnTop(c, 98 * Math.sin(-r), 98 * Math.cos(r), r, { color: 'mint', r: 18 });
      D.pawnTop(c, -98 * Math.sin(-r), -98 * Math.cos(r), PI + r, { color: 'pink', r: 18 });
    }
    c.restore();
  }
  // 方格块
  function drawCells(c, cells, u, col, ox, oy, seed = 1, { alpha = 1, line = 'ink', fillA = 1 } = {}) {
    c.save(); c.globalAlpha *= alpha;
    const path = new Path2D();
    for (const [x, y] of cells) path.rect(ox + x * u, oy + y * u, u, u);
    c.fillStyle = I.col(col); c.globalAlpha *= fillA; c.fill(path); c.globalAlpha /= fillA;
    const pts = F.outline(cells).map(([x, y]) => [ox + x * u, oy + y * u]);
    I.poly(c, pts, { line, lw: 3, seed });
    c.lineWidth = 1.2; c.strokeStyle = I.rgba('ink', 0.35);
    for (const [x, y] of cells) c.strokeRect(ox + x * u, oy + y * u, u, u);
    c.restore();
  }
  // 一座小房子，由四块拼成（格子坐标）
  const HOUSE = {
    w: 4, h: 4,
    pieces: [
      { cells: [[1, 0], [2, 0], [1, 1], [2, 1]], col: 'coral' },
      { cells: [[0, 1], [0, 2], [0, 3], [1, 3]], col: 'sky' },
      { cells: [[3, 1], [3, 2], [3, 3], [2, 3]], col: 'mint' },
      { cells: [[1, 2], [2, 2]], col: 'yellow' },
    ],
    out: [[0, -150, 0.6], [-190, 30, -PI / 2], [190, 40, PI / 2], [0, 170, PI / 2]],
  };

  const p3 = (() => {
    const cs = [0, 1, 2, 3].map(() => new Val(0, 7, 0.7));
    const XS = [290, 737, 1183, 1630], CY = 640, CW = 400, CH = 560;
    const pg = CP.page({
      sec: 1,
      title: '这节课一共练四种本事',
      lead: '按孩子成长中大致学会的顺序排，每一种都是【脑子里的一个小动作】。',
      caps: [
        '第一种：【说清东西在哪儿】。听懂「把杯子放盒子旁边」、照图摆东西，都靠它。',
        '第二种：【在脑子里转图】。认倒着的字、拼图前先想怎么摆，都靠它。',
        '第三种：【拼起来、拆开看】。玩七巧板、装行李箱、几何添辅助线，都靠它。',
        '第四种：【换个位置看】。给对面的人指路、看地图、以后学三视图，都靠它。',
      ],
      setStep(s, prev) { cs.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0)); },
      draw(c, a, t) {
        SKILLS.forEach((d, i) => {
          const k = clamp(cs[i].x, 0, 1.15) * a; if (k < 0.01) return;
          if (i > 0) { c.save(); c.globalAlpha *= Math.min(1, k); I.arrow(c, [[XS[i - 1] + CW / 2 + 4, CY - 120], [XS[i] - CW / 2 - 4, CY - 120]], K.soft(0.4), 4, 780 + i, 12); c.restore(); }
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 770 + i });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 8, CY - CH / 2 + 8, CW - 16, 250); c.clip();
            skillAnim(c, i, XS[i], CY - CH / 2 + 140, t, 0.9);
            c.restore();
            c.fillStyle = I.col(d.col); c.beginPath(); c.arc(XS[i] - CW / 2 + 46, CY + 2, 20, 0, 7); c.fill(); c.lineWidth = 2.4; c.strokeStyle = I.col('ink'); c.stroke();
            text(c, String(i + 1), XS[i] - CW / 2 + 46, CY + 4, { size: 26, weight: 600 });
            text(c, d.name, XS[i] - CW / 2 + 78, CY + 2, { size: 34, weight: 600, align: 'left' });
            text(c, '脑子在干嘛：', XS[i] - CW / 2 + 30, CY + 62, { size: 24, align: 'left', color: K.soft(0.45) });
            K.para(c, d.say, XS[i] - CW / 2 + 30, CY + 82, CW - 60, { size: 28, lh: 1.42 });
          });
        });
      },
    });
    return pg;
  })();

  // ================================================================ F04-4 说清东西在哪儿
  const p4 = (() => {
    const GY = 800, BX = 640, SX = 1060;
    const SP = {                                                 // 球在各处的位置和说法
      in: { p: [BX + 14, GY - 72], w: '球在盒子里面', inside: true },
      on: { p: [SX, GY - D.STOOL.h - 10], w: '球在凳子上面' },
      under: { p: [SX - 8, GY], w: '球在凳子下面', under: true },
      front: { p: [BX - 10, GY + 70], w: '球在盒子前面', s: 1.15 },
      back: { p: [BX + 40, GY - 104], w: '球在盒子后面', back: true, s: 0.85 },
      sideL: { p: [BX - 175, GY], w: '球在盒子旁边' },
      sideR: { p: [SX + 175, GY], w: '球在凳子旁边' },
      mid: { p: [(BX + SX) / 2 + 20, GY], w: '球在盒子和凳子中间' },
    };
    const SEQ = ['in', 'on', 'front', 'sideR'];
    const ball = new Vec(...SP.in.p, 7);
    const sceneV = new Val(0, 6), kidV = new Val(0, 7, 0.7), raise = new Val(0, 6);
    const st = { spot: 'in', drag: false, touched: false };
    const hint = new Val(0, 6);
    function spotAt(x, y) {
      let best = null, bd = 1e9;
      for (const [k, v] of Object.entries(SP)) { const d = Math.hypot(x - v.p[0], (y - v.p[1]) * 1.2); if (d < bd) { bd = d; best = k; } }
      return bd < 95 ? best : null;
    }
    const pg = CP.page({
      sec: 1,
      title: '说清东西在哪儿：先找个参照物',
      lead: '同一个球在不同位置说法不同，得先说【拿谁当参照】；分左右，要看是【谁的左右】。',
      caps: [
        '拿盒子当参照：球在盒子【里面】。',
        '换凳子当参照：球在凳子【上面】。',
        '球在盒子【前面】：离你更近，把盒子挡住了一点。',
        '球在凳子【旁边】。',
        '再进一步：按【自己的身体】分左右。这个小朋友背对着我们，他举的是右手。',
        '动手拖一拖球，放到盒子、凳子周围试试，看看位置该怎么说。',
      ],
      init() { st.spot = 'in'; ball.snap(SP.in.p); },
      setStep(s, prev, intro) {
        sceneV.to(1, intro ? 0.3 : 0);
        if (s <= 3) { st.spot = SEQ[s]; ball.to(SP[st.spot].p, prev !== s ? 0.15 : 0); }
        kidV.to(s >= 4 ? 1 : 0, s === 4 && prev < 4 ? 0.2 : 0);
        raise.to(s >= 4 ? 1 : 0, s === 4 && prev < 4 ? 0.9 : 0);
        hint.to(s === 5 && !st.touched ? 1 : 0, 0.5);
        if (s === 4 && prev === 5) { st.spot = 'sideR'; ball.to(SP.sideR.p); }
      },
      drag: {
        at: s => s === 5,
        hit: (x, y) => Math.hypot(x - ball.x, y - (ball.y - 30)) < 55,
        down() { st.touched = true; hint.to(0); },
        move(x, y) { ball.X.w = 30; ball.Y.w = 30; ball.to([clamp(x, 200, 1400), clamp(y + 30, 520, 900)]); st.spot = spotAt(x, y + 30); },
        up() { ball.X.w = 7; ball.Y.w = 7; const sp = spotAt(ball.X.target, ball.Y.target); st.spot = sp; if (sp) ball.to(SP[sp].p); },
      },
      zone: (x, y, s) => s === 5 && y > 450 && y < 940 && x < 1450,
      draw(c, a, t, s) {
        const k = clamp(sceneV.x, 0, 1) * a; if (k < 0.01) return;
        c.save(); c.globalAlpha *= k;
        c.fillStyle = I.col(I.mix('ink', 'bg', 0.8)); c.fillRect(220, GY, 1180, 3);
        const sp = SP[st.spot] || {}, bs = (sp.s || 1) * 1.05, inside = sp.inside, back = sp.back, under = sp.under;
        const bx = ball.x, by = ball.y;
        const drawBall = () => D.item(c, 'ball', bx, by, { s: bs, lift: pg.dragging ? 10 : 0 });
        if (back) drawBall();
        D.boxBack(c, BX, GY, { color: 'peach' });
        if (inside) drawBall();
        D.boxFront(c, BX, GY, { color: 'peach' });
        if (under) drawBall();
        D.stool(c, SX, GY, { color: 'mint' });
        if (!inside && !back && !under) drawBall();
        // 第 27 条：「盒子」「凳子」挪到地面下 125，球放在盒子前面时不再压住它们
        text(c, '盒子', BX, GY + 125, { size: 26, color: K.soft(0.4) });
        text(c, '凳子', SX, GY + 125, { size: 26, color: K.soft(0.4) });
        c.restore();
        const w = st.spot ? SP[st.spot].w : '把球拖到盒子或凳子旁边试试';
        if (s <= 3 || s === 5) {
          const kk = s === 5 && !st.touched ? 0 : 1;
          pill(c, w, 810, 470, { size: 34, fill: st.spot ? 'foam' : 'paper', seed: 800, alpha: a * kk * k });
        }
        if (s === 5) { const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, ball.x + Math.sin(t * 2.4) * 20, ball.y - 10, { alpha: 0.55 * kh }); }
        // 小朋友：背对我们，举起右手
        const kk = clamp(kidV.x, 0, 1.1) * a;
        if (kk > 0.01) {
          K.grow(c, 1620, GY, kk, () => {
            D.pawn(c, 1620, GY, { s: 1.5, color: 'lilac', back: true, raise: 'R', raiseK: clamp(raise.x, 0, 1) });
            const kr = clamp(raise.x, 0, 1);
            pill(c, '右手', 1700, GY - 250, { size: 28, fill: 'cream', alpha: kr, seed: 801 });
            pill(c, '左手', 1470, GY - 50, { size: 28, fill: 'paper', alpha: kr, seed: 802 });
            text(c, '背对着我们时，他的右手和我们的在同一边。', 1580, GY + 75, { size: 24, color: K.soft(0.3), alpha: kr });
          });
        }
      },
    });
    pg.test = { st, SP, spotAt };
    return pg;
  })();

  // ================================================================ F04-5 在脑子里转
  const p5 = (() => {
    const X0 = 560, Y0 = 640, U = 56, MX = 1320;
    const shp = { ang: new Tw(0), fx: new Tw(1), pos: new Vec(X0, Y0, 6), vis: new Val(0, 8, 0.7) };
    const ghostV = new Val(0, 6), mirV = new Val(0, 7, 0.7), cubeV = new Val(0, 7, 0.7), seqV = new Val(0, 7, 0.7), knobV = new Val(0, 7, 0.7);
    const st = { knob: 0, t0: 0, touched: false };
    const hint = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '在脑子里转图：转出来还是它，翻过来就变了',
      lead: '不动手，在脑子里把图形转个角度。【转一转和翻个面，是两码事】。',
      caps: [
        '这块 L 形积木，顺时针转【四分之一圈】。',
        '再转四分之一圈，一共转了半圈。不管怎么转，它【还是原来那一块】。',
        '看右边这块：左边那块转一整圈，怎么转都【叠不上】。',
        '只有把它【翻个面】，才能完全叠上。翻过面的图形，光靠转是转不出来的。',
        '立体积木也一样：绕着竖轴转，【像照镜子一样反过来的】，怎么转都对不上。',
        '看这一排格子，每往后一格就【多转四分之一圈】。下一格长什么样，脑子里也能推出来。',
        '拖一拖右边的转盘，看看左边的积木怎么跟着转。',
      ],
      init() { st.knob = 0; st.touched = false; },
      setStep(s, prev) {
        st.t0 = now();
        const flat = s <= 3 || s === 6;
        shp.vis.to(flat ? 1 : 0);
        ghostV.to(s >= 0 && s <= 1 ? 1 : 0);
        mirV.to(s === 2 || s === 3 ? 1 : 0, s === 2 && prev < 2 ? 0.1 : 0);
        cubeV.to(s === 4 ? 1 : 0, s === 4 ? 0.3 : 0);
        seqV.to(s === 5 ? 1 : 0, s === 5 ? 0.3 : 0);
        knobV.to(s === 6 ? 1 : 0, s === 6 ? 0.2 : 0);
        hint.to(s === 6 && !st.touched ? 1 : 0, 0.6);
        if (s === 0) { shp.pos.to([X0, Y0]); shp.fx.snap(1); shp.ang.snap(prev > 0 ? shp.ang.value : 0); shp.ang.to(PI / 2, 0.9, ease, prev > 0 ? 0 : 0.6); }
        if (s === 1) { shp.pos.to([X0, Y0]); shp.fx.snap(1); shp.ang.to(PI, 0.9, ease, 0.2); }
        if (s === 2) { shp.fx.snap(1); shp.ang.snap(shp.ang.value); shp.pos.to([MX, Y0], 0.2); shp.ang.to(shp.ang.value + 2 * PI, 2.2, ease, 0.9); }
        if (s === 3) { shp.pos.to([MX, Y0]); shp.ang.snap(PI); shp.fx.to(-1, 0.8, ease, 0.3); }
        if (s === 6) { shp.pos.to([X0, Y0]); shp.fx.to(1, 0.5); shp.ang.to(st.knob, 0.6); }
      },
      drag: {
        at: s => s === 6,
        hit: (x, y) => { const d = Math.hypot(x - MX, y - Y0); return d > 60 && d < 190; },
        down() { st.touched = true; hint.to(0); },
        move(x, y) {
          const a0 = Math.atan2(y - Y0, x - MX) + PI / 2;
          let d = a0 - st.knob; d = ((d + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
          st.knob += d; shp.ang.snap(st.knob);
        },
        up() { const q = Math.round(st.knob / (PI / 2)) * PI / 2; st.knob = q; shp.ang.to(q, 0.35); },
      },
      zone: (x, y, s) => s === 6 && Math.hypot(x - MX, y - Y0) < 220,
      draw(c, a, t, s) {
        // 原来的样子（淡）
        const kg = clamp(ghostV.x, 0, 1) * a;
        if (kg > 0.01) { c.save(); c.globalAlpha *= kg * 0.4; F.drawShape(c, F.LIB.L, X0, Y0, U, { fill: 'paper', sh: 0, dash: true, seed: 820 }); c.restore(); }
        // 弧形箭头
        if (s <= 1) {
          const tot = (s + 1) * PI / 2, pts = [];
          for (let j = 0; j <= 30; j++) { const u = -PI / 2 + j / 30 * tot; pts.push([X0 + 210 * Math.cos(u), Y0 + 210 * Math.sin(u)]); }
          c.save(); c.globalAlpha *= a; I.arrow(c, pts, 'cobalt', 5, 821 + s, 15, seg(now() - st.t0, 0.1, 1.0)); c.restore();
          text(c, s === 0 ? '¼ 圈' : '½ 圈', X0 + 240, Y0 - 190, { size: 32, weight: 600, color: 'cobalt', alpha: a });
        }
        // 右边那一块（翻过面的）
        const km = clamp(mirV.x, 0, 1.1) * a;
        if (km > 0.01) K.grow(c, MX, Y0, km, () => {
          card(c, MX, Y0, 380, 380, { fill: 'paper', r: 28, sh: 0.8, seed: 823 });
          F.drawShape(c, F.LIB.L, MX, Y0, U, { fill: 'sky', ang: PI, fx: -1, sh: 0.5, seed: 824 });
        });
        // 块本身
        const kv = clamp(shp.vis.x, 0, 1.1) * a;
        if (kv > 0.01) { c.save(); c.globalAlpha *= Math.min(1, kv) * (s === 2 || s === 3 ? 0.82 : 1); F.drawShape(c, F.LIB.L, shp.pos.x, shp.pos.y, U, { fill: 'sky', ang: shp.ang.value, fx: shp.fx.value, sc: Math.min(1, kv), sh: 1, seed: 825 }); c.restore(); }
        if (s === 3) { const k3 = seg(now() - st.t0, 1.1, 1.5) * a; pill(c, '翻个面才叠上', MX, Y0 + 230, { size: 30, fill: 'foam', alpha: k3, seed: 826 }); }
        // 立体积木
        const kc = clamp(cubeV.x, 0, 1.1) * a;
        if (kc > 0.01) {
          const T = loopT(now() - st.t0, 5), yaw = 0.62 + Math.floor(T / 1.25) * PI / 2 + ease((T % 1.25 - 0.3) / 0.8) * PI / 2;
          K.grow(c, 700, Y0, kc, () => { card(c, 700, Y0, 440, 440, { fill: 'cream', r: 30, sh: 0.8, seed: 827 }); F.drawCubes(c, F.CUBES.A, 700, Y0 + 20, 58, { yaw, fill: 'sky' }); });
          K.grow(c, 1260, Y0, kc, () => { card(c, 1260, Y0, 440, 440, { fill: 'paper', r: 30, sh: 0.8, seed: 828 }); F.drawCubes(c, F.CUBES.A, 1260, Y0 + 20, 58, { yaw: 0.62, mx: -1, fill: 'sky' }); });
          text(c, '绕着竖轴转', 700, Y0 + 260, { size: 28, weight: 600, alpha: kc });
          text(c, '镜像反过来的，怎么转都变不成', 1260, Y0 + 260, { size: 28, weight: 600, alpha: kc });
        }
        // 一排格子
        const ks = clamp(seqV.x, 0, 1.1) * a;
        if (ks > 0.01) {
          const T = now() - st.t0, n = 4, xs = i => 960 + (i - 2) * 250;
          for (let i = 0; i < 5; i++) K.grow(c, xs(i), Y0, Math.min(1, ks * 1.1 - i * 0.05), () => {
            card(c, xs(i), Y0, 210, 210, { fill: i < n ? 'cream' : 'paper', r: 22, sh: 0.6, seed: 830 + i });
            if (i < 3) F.drawShape(c, F.LIB.L, xs(i), Y0, 32, { fill: 'sky', ang: i * PI / 2, sh: 0.5, seed: 835 });
            if (i === 4) text(c, '?', xs(i), Y0 + 4, { size: 90, weight: 600, color: K.soft(0.4) });
            if (i > 0 && i < 4) { const pts = []; for (let j = 0; j <= 16; j++) { const u = -PI * 0.9 + j / 16 * PI * 0.8; pts.push([(xs(i - 1) + xs(i)) / 2 + 20 * Math.cos(u), Y0 - 150 + 20 * Math.sin(u)]); } I.arrow(c, pts, 'cobalt', 4, 840 + i, 11); text(c, '¼', (xs(i - 1) + xs(i)) / 2, Y0 - 190, { size: 26, weight: 600 }); }
          });
          // 第 4 格从第 3 格长出来，转 ¼ 圈，滑进去
          const m = ease((T - 1.2) / 0.8), r = ease((T - 1.6) / 0.8);
          if (T > 1.2) F.drawShape(c, F.LIB.L, I.lerp(xs(2), xs(3), m), Y0, 32, { fill: 'sky', ang: 2 * PI / 2 + r * PI / 2, sh: 0.8, seed: 845, alpha: ks });
        }
        // 转钮
        const kk = clamp(knobV.x, 0, 1.1) * a;
        if (kk > 0.01) K.grow(c, MX, Y0, kk, () => {
          c.save(); c.lineWidth = 34; c.strokeStyle = I.col(I.mix('cobalt', 'paper', 0.75)); c.beginPath(); c.arc(MX, Y0, 125, 0, 7); c.stroke(); c.restore();
          c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.beginPath(); c.arc(MX, Y0, 142, 0, 7); c.stroke(); c.beginPath(); c.arc(MX, Y0, 108, 0, 7); c.stroke();
          const hx = MX + 125 * Math.sin(st.knob), hy = Y0 - 125 * Math.cos(st.knob);
          const hp = new Path2D(); hp.arc(hx, hy, 26, 0, 7); S.shadow(c, hp, 0.7); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.stroke(hp);
          text(c, '转盘', MX, Y0 + 180, { size: 30, weight: 600 });            // 第 27 条：写在转钮下面，提示的手不再压住它
          const kh = clamp(hint.x, 0, 1); if (kh > 0.01) P.ghostHand(c, hx + 6 + Math.sin(t * 2.2) * 16, hy + 8, { alpha: 0.55 * kh });
        });
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ F04-6 拼起来、拆开看
  const p6 = (() => {
    const HX = 560, HY = 640, U = 62;
    const ox = HX - HOUSE.w * U / 2, oy = HY - HOUSE.h * U / 2;
    const pcs = HOUSE.pieces.map(() => ({ off: new Vec(0, 0, 6), rot: new Val(0, 6) }));
    const houseV = new Val(0, 6), gapV = new Val(0, 7, 0.7);
    // 第 4–6 步：一个缺了一角的方块，缺口是 3 格的拐角
    const GX = 1300, GY = 650, GU = 62;
    const GAP = [[2, 0], [2, 1], [1, 1]];
    const FULL = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) FULL.push([x, y]);
    const BOARD = FULL.filter(([x, y]) => !GAP.some(g => g[0] === x && g[1] === y));
    const gox = GX - 1.5 * GU, goy = GY - 1.5 * GU;
    // 两块：直的三格（放不进）、拐角三格（转一下放得进）
    const DP = [
      { cells: [[0, 0], [1, 0], [2, 0]], col: 'peach', home: [1660, 470], rot: 0 },
      { cells: [[0, 0], [0, 1], [1, 1]], col: 'mint', home: [1660, 800], rot: 0 },
    ];
    const dp = DP.map(d => ({ pos: new Vec(...d.home, 8), rot: new Tw(0), r: 0, red: new Val(0, 8), placed: false }));
    const st = { t0: 0, drag: -1, grab: [0, 0], touched: false, msg: '' };
    const hint = new Val(0, 6);
    const rotCells = (cs, r) => F.rotC(cs, r);
    function fitAt(i, x, y) {
      // 块的左上角对齐到最近的格子，看是不是正好落在缺口里
      const cs = rotCells(DP[i].cells, dp[i].r);
      const bw = Math.max(...cs.map(q => q[0])) + 1, bh = Math.max(...cs.map(q => q[1])) + 1;
      const gx = Math.round((x - bw * GU / 2 - gox) / GU), gy = Math.round((y - bh * GU / 2 - goy) / GU);
      const abs = cs.map(([a, b]) => [a + gx, b + gy]);
      const inGap = abs.filter(([a, b]) => GAP.some(g => g[0] === a && g[1] === b)).length;
      return { gx, gy, abs, ok: inGap === GAP.length && abs.length === GAP.length, near: Math.abs(x - GX) < 260 && Math.abs(y - GY) < 260 };
    }
    const pg = CP.page({
      sec: 1,
      title: '拼起来、拆开看：几块合一块，整块拆几块',
      lead: '动手拼之前，先在脑子里【比划一下】：这块转一转，塞不塞得进缺口？',
      caps: [
        '这座小房子，其实是【四块积木拼出来的】。',
        '把它【拆开】：四块散开来，有的还转了方向。',
        '再【拼回去】：每块先在半空转正，再落回原位。',
        '看右边这个缺口，直的那块能放进去吗？试一下就发现：伸出框外了，【放不进】。',
        '拐角那块【转一下】，严丝合缝放进去了。',
        '把积木拖到缺口上比一比吧；轻点一下积木，它就会转四分之一圈。',
      ],
      init() { st.touched = false; dp.forEach((d, i) => { d.pos.snap(DP[i].home); d.r = 0; d.rot.snap(0); d.placed = false; }); },
      setStep(s, prev) {
        st.t0 = now();
        houseV.to(s <= 2 ? 1 : 0.35);
        const out = s === 1;
        pcs.forEach((p, i) => { const o = HOUSE.out[i]; p.off.to(out ? [o[0] * 1.2, o[1] * 0.9] : [0, 0], (out ? i * 0.12 : (3 - i) * 0.15)); p.rot.to(out ? o[2] : 0, out ? i * 0.12 : (3 - i) * 0.15 + 0.2); });
        gapV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.2 : 0);
        dp.forEach((d, i) => { d.placed = false; d.red.to(0); d.pos.to(DP[i].home); d.r = 0; d.rot.to(0, 0.3); });
        if (s === 3) {
          // 直的那块自己去试：飞到缺口上，伸出去的格子发红，退回来
          const f = fitAt(0, GX, GY - GU / 2);
          void f;
          sc.cancel();
          sc.at(0.8, () => dp[0].pos.to([GX, GY]));
          sc.at(1.6, () => dp[0].red.to(1));
          sc.at(3.0, () => { dp[0].red.to(0); dp[0].pos.to(DP[0].home); });
        }
        if (s === 4) {
          sc.cancel();
          sc.at(0.5, () => { dp[1].pos.to([GX + 0.5 * GU, GY - 0.5 * GU]); });
          sc.at(0.9, () => { dp[1].r = 3; dp[1].rot.to(-PI / 2, 0.7); });
          sc.at(1.8, () => { dp[1].placed = true; K.star(GX + 1.2 * GU, GY - 1.8 * GU); });
        }
        if (s === 5) { sc.cancel(); hint.to(st.touched ? 0 : 1, 0.6); } else hint.to(0);
      },
      update() { sc.tick(); },
      drag: {
        at: s => s === 5,
        hit(x, y) { for (let i = 1; i >= 0; i--) if (Math.hypot(x - dp[i].pos.x, y - dp[i].pos.y) < 110) { st.drag = i; st.grab = [x - dp[i].pos.x, y - dp[i].pos.y]; st.dx = x; st.dy = y; return true; } return false; },
        down() { st.touched = true; hint.to(0); dp[st.drag].placed = false; dp[st.drag].red.to(0); },
        move(x, y) { const d = dp[st.drag]; d.pos.X.w = 30; d.pos.Y.w = 30; d.pos.to([x - st.grab[0], y - st.grab[1]]); },
        up(x, y) {
          const i = st.drag, d = dp[i]; d.pos.X.w = 8; d.pos.Y.w = 8;
          if (Math.hypot(x - st.dx, y - st.dy) < 12) { d.r = (d.r + 1) % 4; d.rot.to(d.rot.value + PI / 2, 0.4); return; }
          const f = fitAt(i, d.pos.x, d.pos.y);
          if (f.ok) {
            const cs = rotCells(DP[i].cells, d.r), bw = Math.max(...cs.map(q => q[0])) + 1, bh = Math.max(...cs.map(q => q[1])) + 1;
            d.pos.to([gox + (f.gx + bw / 2) * GU, goy + (f.gy + bh / 2) * GU]); d.placed = true; K.star(GX + 1.2 * GU, GY - 1.8 * GU);
          } else if (f.near) { d.red.to(1); sc.at(1.0, () => { d.red.to(0); d.pos.to(DP[i].home); }); }
        },
      },
      zone: (x, y, s) => s === 5 && x > 1000 && y > 330,
      draw(c, a, t, s) {
        const kh = clamp(houseV.x, 0, 1) * a;
        HOUSE.pieces.forEach((pc, i) => {
          const p = pcs[i];
          const cx = ox + HOUSE.w * U / 2, cy = oy + HOUSE.h * U / 2;
          c.save(); c.globalAlpha *= kh;
          c.translate(cx + p.off.x, cy + p.off.y); c.rotate(p.rot.x); c.translate(-cx, -cy);
          drawCells(c, pc.cells, U, pc.col, ox, oy, 850 + i);
          c.restore();
        });
        const kg = clamp(gapV.x, 0, 1.1) * a;
        if (kg > 0.01) {
          K.grow(c, GX, GY, kg, () => {
            drawCells(c, BOARD, GU, I.mix('lilac', 'paper', 0.3), gox, goy, 860);
            c.save(); c.setLineDash([9, 7]); c.lineWidth = 2.6; c.strokeStyle = I.col(K.soft(0.35));
            const gp = F.outline(GAP).map(([x, y]) => [gox + x * GU, goy + y * GU]); c.beginPath(); gp.forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.stroke(); c.restore();
          });
          dp.forEach((d, i) => {
            const cs = DP[i].cells, bw = Math.max(...cs.map(q => q[0])) + 1, bh = Math.max(...cs.map(q => q[1])) + 1;
            c.save(); c.globalAlpha *= kg;
            c.translate(d.pos.x, d.pos.y); c.rotate(d.rot.value);
            drawCells(c, cs, GU, DP[i].col, -bw * GU / 2, -bh * GU / 2, 870 + i);
            const rd = clamp(d.red.x, 0, 1);
            if (rd > 0.01) {
              // 伸到缺口外面的格子标红
              const rc = rotCells(DP[i].cells, d.r), f = fitAt(i, d.pos.x, d.pos.y);
              c.rotate(-d.rot.value); c.translate(-d.pos.x, -d.pos.y);
              c.globalAlpha *= rd;
              f.abs.forEach(([gx, gy]) => { if (!GAP.some(g => g[0] === gx && g[1] === gy)) { c.fillStyle = I.rgba('coral', 0.6); c.fillRect(gox + gx * GU + 4, goy + gy * GU + 4, GU - 8, GU - 8); } });
              void rc;
            }
            c.restore();
          });
          if (s === 5) { const k5 = clamp(hint.x, 0, 1) * a; if (k5 > 0.01) P.ghostHand(c, dp[1].pos.x + Math.sin(t * 2.2) * 22, dp[1].pos.y + 10, { alpha: 0.55 * k5 }); }
        }
      },
    });
    const sc = P.script();
    pg.test = { dp, fitAt };
    return pg;
  })();

  // ================================================================ F04-7 换到别人的位置看
  const p7 = (() => {
    const TX = 560, TY = 650, TS = 330, R0 = 225;
    const OBJ = [{ u: -0.45, v: 0.05, kind: 'cup', col: 'coral', h: 1.0 }, { u: 0.45, v: -0.05, kind: 'ball', col: 'sky', h: 1 }];
    const rot = new Tw(0), tableV = new Val(0, 6), myV = new Val(0, 7, 0.7), hisV = new Val(0, 7, 0.7), frontV = new Val(0, 7, 0.7), dragV = new Val(0, 7, 0.7);
    const st = { his: PI, t0: 0, touched: false };
    const hint = new Val(0, 6);
    // 桌面坐标 → 屏幕（整张桌子转 r）
    const toScr = (u, v, r) => { const x = u * TS / 2, y = -v * TS / 2; return [TX + x * Math.cos(r) - y * Math.sin(r), TY + x * Math.sin(r) + y * Math.cos(r)]; };
    const seatPos = (ang, r) => { const u = -Math.sin(ang) * R0 / (TS / 2), v = -Math.cos(ang) * R0 / (TS / 2); return toScr(u, v, r); };
    function viewCard(c, x, y, ang, label, k, seed) {
      if (k < 0.01) return;
      K.grow(c, x, y, k, () => {
        card(c, x, y, 560, 260, { fill: 'paper', r: 24, sh: 0.8, seed });
        drawViewA(c, OBJ, ang, x, y - 6, 520);
        text(c, label, x - 250, y - 100, { size: 26, weight: 600, align: 'left' });
        text(c, '左', x - 240, y + 100, { size: 26, color: K.soft(0.4) }); text(c, '右', x + 240, y + 100, { size: 26, color: K.soft(0.4) });
      });
    }
    // 朝 ang 方向看（0 = 朝离我远的方向）的正视图
    function drawViewA(c, objs, ang, x, y, w) {
      const right = [Math.cos(ang), -Math.sin(ang)], fwd = [Math.sin(ang), Math.cos(ang)];
      const gy = y + w * 0.16;
      c.fillStyle = I.col(I.mix('ink', 'bg', 0.85)); c.fillRect(x - w * 0.44, gy, w * 0.88, 3);
      const list = objs.map(o => ({ o, h: o.u * right[0] + o.v * right[1], d: o.u * fwd[0] + o.v * fwd[1] })).sort((p, q) => q.d - p.d);
      for (const { o, h } of list) {
        const cx = x + h * w * 0.4;
        c.lineWidth = 2.6; c.strokeStyle = I.col('ink');
        if (o.kind === 'ball') { c.beginPath(); c.arc(cx, gy - 40, 40, 0, 7); c.fillStyle = I.col(o.col); c.fill(); c.stroke(); }
        else { c.beginPath(); c.moveTo(cx - 38, gy - 96); c.lineTo(cx - 30, gy); c.lineTo(cx + 30, gy); c.lineTo(cx + 38, gy - 96); c.closePath(); c.fillStyle = I.col(o.col); c.fill(); c.stroke(); }
      }
    }
    const pg = CP.page({
      sec: 1,
      title: '换个位置看：他看见的，和你不一样',
      lead: '坐到对面看同一张桌子，【左右会反过来】；他的左手，在你眼里在右边。',
      caps: [
        '从正上方看这张桌子：我坐下边，【他坐对面】，桌上摆着杯子和球。',
        '从我这边看过去：【杯子在左，球在右】。',
        '【换到他的座位】：把整张桌子转过来，他的座位就到了下边。',
        '从他那边看过去：球在左，杯子在右，和我看到的【正好相反】。',
        '回到我的座位。他面对我举起左手，在我这边看，其实是在【右边】。',
        '拖着他绕桌子走一走：他的左右跟着转，他看到的画面也跟着变。',
      ],
      init() { st.his = PI; st.touched = false; rot.snap(0); },
      setStep(s, prev) {
        st.t0 = now();
        tableV.to(s === 4 ? 0.35 : 1);
        myV.to(s >= 1 && s <= 3 ? 1 : 0, s === 1 && prev < 1 ? 0.3 : 0);
        if (s === 2 || s === 3) rot.to(PI, 1.6, ease, s === 2 && prev < 2 ? 0.2 : 0); else rot.to(0, s === 4 && prev === 3 ? 1.2 : 0.8);
        hisV.to(s === 3 ? 1 : 0, s === 3 && prev < 3 ? 0.3 : 0);
        frontV.to(s === 4 ? 1 : 0, s === 4 ? 0.6 : 0);
        dragV.to(s === 5 ? 1 : 0, s === 5 ? 0.3 : 0);
        if (s !== 5) st.his = PI;
        hint.to(s === 5 && !st.touched ? 1 : 0, 0.6);
      },
      drag: {
        at: s => s === 5,
        hit(x, y) { const [hx, hy] = seatPos(st.his, rot.value); return Math.hypot(x - hx, y - hy) < 60; },
        down() { st.touched = true; hint.to(0); },
        move(x, y) { st.his = Math.atan2(-(x - TX), y - TY); },
        up() { const q = Math.round(st.his / (PI / 2)) * PI / 2; st.his = q; },
      },
      zone: (x, y, s) => s === 5 && Math.hypot(x - TX, y - TY) < 360,
      draw(c, a, t, s) {
        const kt = clamp(tableV.x, 0, 1) * a, r = rot.value;
        c.save(); c.globalAlpha *= kt;
        D.table(c, TX, TY, TS, r);
        OBJ.forEach(o => { const [x, y] = toScr(o.u, o.v, r); D.drawTopObj(c, o, x, y, TS, 0); });
        const [mx, my] = seatPos(0, r), [hx, hy] = seatPos(st.his, r);
        D.pawnTop(c, mx, my, r, { color: 'mint', label: '我' });
        D.pawnTop(c, hx, hy, st.his + r, { color: 'pink', label: '他' });
        // 他的左右两个签
        if (s === 5) {
          const ang = st.his + r, rx = Math.cos(ang), ry = Math.sin(ang);
          pill(c, '他的左', hx - rx * 110, hy - ry * 110, { size: 24, fill: 'blush', seed: 880 });
          pill(c, '他的右', hx + rx * 110, hy + ry * 110, { size: 24, fill: 'paper', seed: 881 });
        }
        c.restore();
        viewCard(c, 1380, 520, 0, '我看到的', clamp(myV.x, 0, 1.1) * a, 882);
        viewCard(c, 1380, 830, PI, '他看到的', clamp(hisV.x, 0, 1.1) * a, 883);
        viewCard(c, 1380, 680, st.his, '他从这儿看到的', clamp(dragV.x, 0, 1.1) * a, 884);
        const kf = clamp(frontV.x, 0, 1.1) * a;
        if (kf > 0.01) K.grow(c, 1340, 900, kf, () => {
          const up = ease((now() - st.t0 - 1.2) / 0.6);
          D.pawn(c, 1340, 900, { s: 2.1, color: 'pink', raise: 'L', raiseK: up });
          // 第 27 条：签和小字挪到举起的手右边，不让胳膊和手压住字
          pill(c, '他的左手', 1600, 520, { size: 30, fill: 'blush', alpha: up, seed: 885 });
          text(c, '在我看来是右边', 1492, 590, { size: 28, alpha: up, color: K.soft(0.25), align: 'left' });
        });
        if (s === 5) { const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) { const [hx2, hy2] = seatPos(st.his + Math.sin(t * 1.6) * 0.25, r); P.ghostHand(c, hx2 + 20, hy2 + 24, { alpha: 0.55 * kh }); } }          // 指尖点在小人边上，不压「他」字
      },
    });
    pg.test = { st, OBJ };
    return pg;
  })();

  // ================================================================ F04-8 大人怎么陪
  const p8 = (() => {
    const rows = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const YS = [448, 643, 838], RH = 180;                     // 第 27 条：整体往下 18，这一步的那句话不贴着第一张卡
    const TXT = [
      ['先让孩子猜，再动手试', '先问一句「你猜转过去是哪张？」猜完再真转给他看。猜错了也没关系，试一下自己就懂了。'],
      ['做错了别讲大道理，让画面自己演', '让积木转过去比一比，孩子亲眼看到差在哪儿，比大人讲十遍都管用。'],
      ['观察孩子的手怎么动', '放上去一点点挪着试，说明还在摸索；在半空就转好再稳稳放下，说明真练出来了。'],
    ];
    const pg = CP.page({
      sec: 1,
      title: '家长怎么陪练：记住三件事',
      lead: '少讲道理，多让孩子【先猜再试】，亲眼看结果。',
      caps: ['第一件事：先猜再试。', '第二件事：错了别讲大道理。', '第三件事：左边是在桌上一点点挪着试；右边是【在半空就转好了】。'],
      setStep(s, prev) { rows.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0)); },
      draw(c, a, t) {
        TXT.forEach(([h, b], i) => {
          const k = clamp(rows[i].x, 0, 1.1) * a; if (k < 0.01) return;
          K.grow(c, 960, YS[i], k, () => {
            card(c, 960, YS[i], 1660, RH, { fill: 'paper', r: 28, sh: 0.9, seed: 900 + i });
            c.fillStyle = I.col(['mint', 'sky', 'yellow'][i]); c.beginPath(); c.arc(190, YS[i], 30, 0, 7); c.fill(); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.stroke();
            text(c, String(i + 1), 190, YS[i] + 2, { size: 34, weight: 600 });
            text(c, h, 250, YS[i] - 40, { size: 36, weight: 600, align: 'left' });
            K.para(c, b, 250, YS[i] - 4, i === 2 ? 760 : 960, { size: 28, color: K.soft(0.2) });
            c.save(); c.beginPath(); c.rect(1240, YS[i] - RH / 2 + 6, 540, RH - 12); c.clip();
            if (i === 0) animGuess(c, 1510, YS[i], t); else if (i === 1) animShow(c, 1510, YS[i], t); else animHands(c, 1300, YS[i], t);
            c.restore();
          });
        });
      },
    });
    function animGuess(c, x, y, t) {
      const T = loopT(t, 4);
      card(c, x - 120, y, 120, 120, { fill: 'cream', r: 16, sh: 0.4, seed: 910 });
      F.drawShape(c, F.LIB.L, x - 120, y, 18, { fill: 'sky', ang: ease((T - 1.6) / 0.7) * PI / 2, sh: 0.4, seed: 911 });
      const k = seg(T, 0.3, 0.7) * (1 - seg(T, 1.5, 1.8));
      if (k > 0.01) { c.save(); c.globalAlpha *= k; card(c, x + 70, y - 40, 150, 70, { fill: 'paper', r: 30, sh: 0.3, lw: 2.2, seed: 912 }); text(c, '是哪张？', x + 70, y - 38, { size: 26 }); c.restore(); }
      const k2 = seg(T, 2.4, 2.8); if (k2 > 0.01) pill(c, '验一下', x + 70, y + 40, { size: 26, fill: 'foam', alpha: k2, seed: 913 });
    }
    function animShow(c, x, y, t) {
      const T = loopT(t, 5);
      card(c, x + 120, y, 120, 120, { fill: 'paper', r: 16, sh: 0.4, seed: 914 });
      F.drawShape(c, F.LIB.L, x + 120, y, 18, { fill: 'sky', fx: -1, sh: 0.3, seed: 915 });
      const m = ease((T - 0.3) / 0.6), r = ease((T - 1.0) / 1.6) * 2 * PI, fl = ease((T - 2.9) / 0.7);
      c.save(); c.globalAlpha *= 0.8;
      F.drawShape(c, F.LIB.L, I.lerp(x - 120, x + 120, m), y, 18, { fill: 'sky', ang: r, fx: 1 - 2 * fl, sh: 0.6, seed: 916 });
      c.restore();
    }
    function animHands(c, x, y, t) {
      const T = loopT(t, 4.5);
      // 左：一点点挪着试
      // 第 27 条：两只手缩小、整组上提，手不压出卡底
      const gh = (hx, hy, o) => { c.save(); c.translate(hx, hy); c.scale(0.55, 0.55); P.ghostHand(c, 0, 0, o); c.restore(); };
      const sl = [x + 40, y + 8];
      F.drawShape(c, F.LIB.L, sl[0], sl[1], 15, { fill: 'paper', ang: PI / 2, sh: 0, dash: true, seed: 920 });
      const steps = Math.min(3, Math.floor(T / 1.0)), jig = Math.sin(T * 9) * 4;
      const ang = steps * PI / 6 + ease((T % 1.0) / 0.5) * PI / 6;
      F.drawShape(c, F.LIB.L, sl[0] + jig, sl[1] - 6, 15, { fill: 'sky', ang: Math.min(PI / 2, ang), sh: 0.5, seed: 921 });
      gh(sl[0] + 26 + jig, sl[1] + 4, { alpha: 0.5, press: 0.4 });
      text(c, '一点点挪着试', sl[0], y - 72, { size: 24, color: K.soft(0.3) });
      // 右：在半空转好再放
      const sr = [x + 330, y + 8];
      F.drawShape(c, F.LIB.L, sr[0], sr[1], 15, { fill: 'paper', ang: PI / 2, sh: 0, dash: true, seed: 922 });
      const rr = ease((T - 0.6) / 0.6) * PI / 2, dr = ease((T - 1.6) / 0.5);
      F.drawShape(c, F.LIB.L, sr[0], I.lerp(sr[1] - 44, sr[1], dr), 15, { fill: 'sky', ang: rr, sh: 0.8 - dr * 0.5, seed: 923 });
      gh(sr[0] + 22, I.lerp(sr[1] - 36, sr[1] + 4, dr), { alpha: 0.5 });
      text(c, '在半空转好再放', sr[0], y - 72, { size: 24, color: K.soft(0.3) });
    }
    return pg;
  })();

  // ================================================================ F04-14 离开屏幕接着玩
  const p14 = (() => {
    const cs = [0, 1, 2, 3].map(() => new Val(0, 7, 0.7));
    const noteV = new Val(0, 6);
    const POS = [[540, 445], [1380, 445], [540, 720], [1380, 720]];
    const CARDS = [
      ['照着摆一样', '用家里的杯子、玩具摆个小场景让孩子照着摆；熟练了就只用嘴说：「把小熊放杯子后面。」'],
      ['转一转，认出来', '剪块不对称的纸片，先猜转一下长什么样再真转；翻过来看看，为什么怎么转都叠不上。'],
      ['拼一拼，正好装满', '玩七巧板、拼图或收纳玩具时，鼓励孩子先想好这块怎么转，再落手放进去。'],
      ['换个位置看', '面对面坐着，桌上摆两三样东西，问问他：「我看见哪边是杯子？我左手边是谁？」再换座位验证。'],
    ];
    const pg = CP.page({
      sec: 3,
      title: '关掉屏幕，在家里接着玩',
      lead: '这四个游戏，在家都能用【身边的真东西】接着玩。',
      caps: ['', '', '', '', ''],
      capY: 9999,
      setStep(s, prev) { cs.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0)); noteV.to(s >= 4 ? 1 : 0, 0.2); },
      draw(c, a, t) {
        CARDS.forEach(([h, b], i) => {
          const k = clamp(cs[i].x, 0, 1.1) * a; if (k < 0.01) return;
          const [x, y] = POS[i];
          K.grow(c, x, y, k, () => {
            card(c, x, y, 800, 250, { fill: 'paper', r: 28, sh: 0.9, seed: 940 + i });
            c.save(); c.beginPath(); c.rect(x - 390, y - 115, 220, 230); c.clip(); skillAnim(c, [0, 1, 2, 3][i], x - 280, y + 10, t, 0.55); c.restore();
            text(c, h, x - 150, y - 80, { size: 34, weight: 600, align: 'left' });
            K.para(c, b, x - 150, y - 50, 520, { size: 26, color: K.soft(0.2) });
          });
        });
        const kn = clamp(noteV.x, 0, 1) * a;
        if (kn > 0.01) {
          c.save(); c.globalAlpha *= kn;
          card(c, 960, 935, 1660, 100, { fill: 'cream', r: 26, sh: 0.6, seed: 950 });
          K.para(c, '为什么还要拿真东西练？一项汇总了 29 篇研究的大调查（Hawes 等，2022）发现：练空间感能帮孩子提高数学成绩，而且拿实物动手练，效果比只在屏幕上练更好。屏幕方便刷题，真手感还得靠上手摆。', 160, 900, 1600, { size: 26, lh: 1.4 });
          c.restore();
        }
      },
    });
    return pg;
  })();

  return { p0, p1, p2, p2b, p3, p4, p5, p6, p7, p8, p14, SKILLS, skillAnim, drawCells, HOUSE };
})();
