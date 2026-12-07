// M10 的说明页和概念页（结构稿 r2 的 M10-1 到 M10-5、M10-7 到 M10-12、M10-19；M10-6 中位数页在 m10-median.js）。
// 页面稿：_plan/PAGES-M10-r2.md。示意数据都在屏上标「示意数据」；真题只放 EXAM-CHECK 核过的。
'use strict';

const M10P = (() => {
  const S = STAGE, I = INK, K = KIT, P = PLAY, C = M10C, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;
  const fmt = K.fmt, ease = I.easeIO, seg = K.seg, now = () => S.clock.now, PI = Math.PI;
  const loopT = (t, L) => ((t % L) + L) % L;
  const tagDemo = (c, x, y, a = 1) => pill(c, '示意数据', x, y, { size: 24, fill: 'paper', alpha: a, seed: 2100 });

  // ================================================================ M10-0 开场全局总览
  const p0 = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const barV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 630, CW = 540, CH = 470;
    const COLS = [
      { tag: '练的是什么', col: 'peach', body: '把零散数字看成一个整体：先看中心在哪，再看散得多开，顺手揪出离谱值。' },
      { tag: '一路用到哪儿', col: 'sky', body: '生活里避开平均数坑；理化生实验判误差、AI 洗数据；高考通向概率统计大题。' },
      { tag: '这节课怎么走', col: 'mint', body: '先看真实场景和真题，再用木板、正方形和罐子摸透五个量，最后进游戏练准眼力。' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '开场先看大局：为什么要学会「看懂一批数据」？',
      lead: '不管是做选择、做科学实验、搞 AI 还是考高考，你面对的往往不是一个数，而是【一整批数】。',
      caps: [
        '先看【它解决什么】：面对一堆数字，不急着死算，先一眼看清【中心、宽窄和异常值】。',
        '再看【一路用在哪】：生活决策、理化生实验、AI 数据处理，再到高考统计与概率大题都靠它。',
        '再看【这节课怎么学】：先建立点图与直方图直觉，搞清五个核心指标，再用 5 个游戏练眼力。',
        '有了这份「分布感」，你再看任何成绩表、图表或大题，都不会被【孤零零的平均数】带偏。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        barV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.25 : 0);
      },
      draw(c, a, t) {
        COLS.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 2050 + i });
            const pw = S.measure(d.tag, 30, 600) + 44;
            pill(c, d.tag, XS[i] - CW / 2 + 28 + pw / 2, CY - CH / 2 + 44, { size: 30, fill: d.col, seed: 2055 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 16, CY - CH / 2 + 78, CW - 32, 232); c.clip();
            if (i === 0) animDist(c, XS[i], CY - 42, t);
            else if (i === 1) animUses(c, XS[i], CY - 42, t);
            else animRoad(c, XS[i], CY - 42, t);
            c.restore();
            K.para(c, d.body, XS[i] - CW / 2 + 32, CY + 92, CW - 64, { size: 26, lh: 1.42 });
          });
        });
        const kb = clamp(barV.x, 0, 1) * a;
        if (kb > 0.01) {
          c.save(); c.globalAlpha *= kb;
          const msg = '下面先看生活和 AI 里的真实场景，再看看高考从 5 分题到综合大题到底怎么考。';
          card(c, 960, 934, Math.min(1660, S.measure(msg, 26, 600) + 72), 64, { fill: 'cream', r: 32, sh: 0.6, seed: 2060 });
          text(c, msg, 960, 936, { size: 26, weight: 600 });
          c.restore();
        }
      },
    });
    // 图 1：点图在紧和散之间呼吸，直观看到「中心 + 宽窄 + 离谱点」
    function animDist(c, x, y, t) {
      const T = loopT(t, 5.2), sp = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(T / 5.2 * 2 * PI));
      const A = C.Axis(x - 205, x + 205, y + 48, 0, 10);
      C.drawAxis(c, A, { labels: false, step: 1, major: 5 });
      const offs = [-2.2, -1.4, -0.7, -0.2, 0, 0.2, 0.7, 1.4, 2.2];
      const vals = offs.map(d => 4.6 + d * sp);
      const ps = C.stack(A, vals, 11, { gap: 1 });
      vals.forEach((v, i) => C.dot(c, ps[i][0], ps[i][1], 11, 'sky', { sh: 0.25, lw: 2 }));
      // 一个偶尔闪现的极端异常点
      const outA = seg(T, 2.4, 3.0) * (1 - seg(T, 4.3, 4.8));
      if (outA > 0.01) {
        C.dot(c, A.X(9.4), A.y - 14, 12, 'coral', { alpha: outA, sh: 0.3, lw: 2 });
        text(c, '离谱值', A.X(9.4), A.y - 42, { size: 18, weight: 600, color: I.mix('coral', 'ink', 0.25), alpha: outA });
      }
      C.fulcrum(c, A.X(4.6), A.y + 4, { size: 14 });
      text(c, '中心', A.X(4.6), A.y + 44, { size: 19, weight: 600, color: K.soft(0.25) });
      C.bracket(c, A.X(4.6 - 2.2 * sp), A.X(4.6 + 2.2 * sp), y - 62, { color: 'cobalt', label: sp > 0.75 ? '散得开' : '聚得紧', size: 20, lw: 3 });
    }
    // 图 2：生活、理科实验/AI、高考三层应用场景
    function animUses(c, x, y, t) {
      const act = Math.floor(loopT(t, 4.8) / 1.6);
      const rows = [
        ['生活决策', '报志愿 · 挑方案 · 看薪资波动', 'cream'],
        ['实验与 AI', '理化误差 · 剔坏点 · 数据标准化', 'ice'],
        ['高考数学', '5 分小题 · 正态分布 · 概率大题', 'mist'],
      ];
      rows.forEach(([h, b, col], i) => {
        const ry = y - 64 + i * 66, on = i === act;
        card(c, x, ry, 468, 52, { fill: on ? col : 'paper', r: 16, sh: on ? 0.7 : 0.35, lw: 2.4, seed: 2065 + i });
        text(c, h, x - 216, ry + 1, { size: 20, weight: 600, align: 'left' });
        text(c, b, x - 102, ry + 1, { size: 18, align: 'left', color: K.soft(0.25) });
      });
    }
    // 图 3：三步学习路线
    function animRoad(c, x, y, t) {
      const act = Math.floor(loopT(t, 4.5) / 1.5);
      const R = [['① 看场景', '生活与高考', 'cream'], ['② 摸透概念', '图里看五个量', 'ice'], ['③ 动手练', '5 游戏 + 真题', 'foam']];
      R.forEach(([a0, b0, col], i) => {
        const rx = x + (i - 1) * 162, on = i === act;
        c.save(); c.translate(rx, y + (on ? -6 : 0));
        card(c, 0, 0, 134, 126, { fill: on ? col : 'paper', r: 20, sh: on ? 0.8 : 0.4, lw: 2.6, seed: 2070 + i });
        text(c, a0, 0, -22, { size: 22, weight: 600 });
        text(c, b0, 0, 18, { size: 18, color: K.soft(0.3) });
        c.restore();
        if (i < 2) I.arrow(c, [[rx + 70, y], [rx + 92, y]], K.soft(0.35), 3.4, 2075 + i, 9);
      });
    }
    return pg;
  })();

  // ================================================================ M10-1 看一批数
  const p1 = (() => {
    const V = [0, 1, 2, 3].map(() => new Val(0, 6));
    const st = { t0: 0, line: 175, s: 0 };
    // 场景 1：两所学校近五年最低分（示意数据）
    const SA = [598, 601, 600, 599, 602], SB = [585, 616, 590, 614, 595];
    const A1 = C.Axis(420, 1500, 0, 580, 620);
    // 场景 2：一串数流进数轴，最后混进一个很远的
    const r2 = C.rng(7), D2 = Array.from({ length: 30 }, () => Math.round(clamp(10 + 2.6 * C.gaussR(r2), 3, 17)));
    const A2 = C.Axis(260, 1560, 840, 0, 30);
    // 场景 3：200 个人（示意数据，固定种子）：个子（厘米）、上学或上班路上的分钟数、几点睡
    const r3 = C.rng(2026), PEOPLE = Array.from({ length: 200 }, () => ({
      h: Math.round(clamp(166 + 8 * C.gaussR(r3), 145, 192)),
      m: Math.round(clamp(Math.exp(3.3 + 0.5 * C.gaussR(r3)), 5, 120)),
      z: Math.round(clamp(23 + 0.8 * C.gaussR(r3), 21, 26) * 2) / 2,
    }));
    const A3 = C.Axis(200, 980, 880, 145, 195);
    const stdOn = [new Val(0, 6), new Val(0, 6)];
    const pass = p => p.h >= st.line && (stdOn[0].target < 0.5 || p.m <= 30) && (stdOn[1].target < 0.5 || p.z <= 23);
    const hint = new Val(0, 6); let touched = false;
    const pg = CP.page({
      sec: 0,
      title: '看懂一批数据：人拿主意、AI 算东西，都要先做这步',
      lead: '面对一堆数据别急着下结论，先看【中心在哪】、【散得多开】、有没有特别离谱的数。',
      caps: [
        '生活里做决定：报志愿看录取线、选专业看薪资。光看平均数很容易踩坑，还得看【波动大不大】、有没有极端高数把平均拉偏。',
        '电脑和 AI 吃进一大堆数据前，也得先过这关：先把数据拉到同一中心、按【分散程度】缩一缩；要是混进了极端值，改用【中位数】才稳。',
        '你定下的门槛，会筛掉多少人？找对象、招人、挑房子都一样。拖一拖这条红线：门槛定在【尾巴上】，够得着的人本来就没几个。',
        '条件一多，剩下的就更少。不是说不能提要求，而是心里得清楚每条门槛【卡在这批人的哪一段】。',
        '这节课就讲透怎么看一批数据：【中心在哪】、【散得多开】、有没有特别离谱的数。',
      ],
      init() { st.line = 175; touched = false; },
      setStep(s, prev) {
        st.t0 = now(); st.s = s;
        const sc = s <= 1 ? s : s <= 3 ? 2 : 3;
        V.forEach((v, i) => v.to(i === sc ? 1 : 0, i === sc && prev !== s ? 0.35 : 0));
        stdOn[0].to(s === 3 ? 1 : 0, s === 3 ? 0.3 : 0); stdOn[1].to(s === 3 ? 1 : 0, s === 3 ? 0.9 : 0);
        hint.to(s === 2 && !touched ? 1 : 0, 0.8);
      },
      drag: {
        at: s => s === 2 || s === 3,
        hit: (x, y) => Math.abs(x - A3.X(st.line)) < 30 && y > 520 && y < 900,
        down() { touched = true; hint.to(0); },
        move(x) { st.line = clamp(Math.round(A3.unX(x)), 150, 190); },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => (s === 2 || s === 3) && y > 450 && x < 1050,
      draw(c, a, t, s) {
        // 场景 1
        const k1 = clamp(V[0].x, 0, 1) * a;
        if (k1 > 0.01) {
          c.save(); c.globalAlpha *= k1;
          [[SA, 'A 校：每年差不多', 560, 'sky'], [SB, 'B 校：忽高忽低', 760, 'peach']].forEach(([D, nm, y, col], j) => {
            const A = { ...A1, y, X: A1.X };
            C.drawAxis(c, { ...A1, y, X: A1.X }, { step: 5, major: 10, unit: '分', alpha: 1, avoid: seg(now() - st.t0, 1.8, 2.3) > 0.05 ? A1.X(600) : null });
            text(c, nm, 130, y - 40, { size: 30, weight: 600, align: 'left' });
            D.forEach((v, i) => { const k = seg(now() - st.t0, 0.3 + i * 0.12 + j * 0.4, 0.7 + i * 0.12 + j * 0.4); C.dot(c, A.X(v), y - 18 - (1 - k) * 160, 15, col, { alpha: k }); });
            C.fulcrum(c, A.X(600), y + 6, { k: seg(now() - st.t0, 1.8, 2.3), size: 18 });
            text(c, '平均 600', A.X(600) + 30, y + 40, { size: 24, align: 'left', color: K.soft(0.3), alpha: seg(now() - st.t0, 1.8, 2.3) });
          });
          tagDemo(c, 1700, 420);
          c.restore();
        }
        // 场景 2
        const k2 = clamp(V[1].x, 0, 1) * a;
        if (k2 > 0.01) {
          c.save(); c.globalAlpha *= k2;
          const T = now() - st.t0, n = Math.min(D2.length, Math.floor(T / 0.08));
          const far = T > 4.6, vals = D2.slice(0, n).concat(far ? [29] : []);
          C.drawAxis(c, A2, { step: 1, major: 5, avoid: vals.length > 2 && seg(T, 2.5, 3.1) > 0.05 ? A2.X(K.mean(vals)) : null });
          const ps = C.stack(A2, vals, 11);
          vals.forEach((v, i) => { const k = clamp((T - i * 0.08) / 0.4, 0, 1), fx = i === D2.length ? clamp((T - 4.6) / 0.8, 0, 1) : k; C.dot(c, I.lerp(1750, ps[i][0], ease(fx)), I.lerp(430, ps[i][1], ease(fx)), 11, i === D2.length ? 'peach' : 'sky', { sh: 0.3 }); });
          if (vals.length > 2) {
            const m = K.mean(vals), sd = K.sd(vals), md = K.median(vals), kk = seg(T, 2.5, 3.1);
            C.fulcrum(c, A2.X(m), A2.y + 6, { k: kk, label: '平均数', size: 20 });
            C.bracket(c, A2.X(m - sd), A2.X(m + sd), 640, { k: kk, label: '散得多开（标准差）', color: 'cobalt' });
            C.medLine(c, A2.X(md), A2.y, 260, { k: seg(T, 3.4, 3.9), label: '中位数' });
            const kf = seg(T, 5.4, 5.9);
            if (kf > 0.01) { pill(c, '混进一个极端大数：平均数被拉跑了，中位数几乎不动', 1080, 520, { size: 28, fill: 'blush', alpha: kf, seed: 2101 }); }
          }
          text(c, '标准差和中位数，后面几页马上细讲', 260, 940, { size: 24, color: K.soft(0.4), align: 'left' });
          c.restore();
        }
        // 场景 3
        const k3 = clamp(V[2].x, 0, 1) * a;
        if (k3 > 0.01) {
          c.save(); c.globalAlpha *= k3;
          C.drawAxis(c, A3, { step: 5, major: 10, unit: '厘米' });
          text(c, '个子', 200, 460, { size: 28, weight: 600, align: 'left' });
          const hs = PEOPLE.map(p => p.h), ps = C.stack(A3, hs, 5.5, { gap: 1 });
          PEOPLE.forEach((p, i) => C.dot(c, ps[i][0], ps[i][1], 5.5, pass(p) ? 'coral' : I.mix('sky', 'paper', 0.4), { sh: 0, lw: 1.2 }));
          const lx = A3.X(st.line);
          c.save(); c.strokeStyle = I.col('coral'); c.lineWidth = 5; c.beginPath(); c.moveTo(lx, A3.y + 10); c.lineTo(lx, 500); c.stroke(); c.restore();
          const hp = new Path2D(); hp.arc(lx, 500, 16, 0, 7); S.shadow(c, hp, 0.5); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(hp);
          pill(c, `标准一：个子不低于 ${st.line} 厘米`, 1420, 430, { size: 26, fill: 'blush', seed: 2102 });
          pill(c, '标准二：路上不超过 30 分钟', 1420, 482, { size: 26, fill: 'ice', seed: 2103, alpha: clamp(stdOn[0].x, 0, 1) });
          pill(c, '标准三：晚上 11 点前睡', 1420, 534, { size: 26, fill: 'mist', seed: 2104, alpha: clamp(stdOn[1].x, 0, 1) });
          let left = 0;
          PEOPLE.forEach((p, i) => { const ok = pass(p); if (ok) left++; C.dot(c, 1130 + (i % 20) * 30, 610 + Math.floor(i / 20) * 27, 10, ok ? 'coral' : I.mix('ink', 'bg', 0.82), { sh: 0, lw: 1.2 }); });
          text(c, `200 个人里，全都满足的只剩 ${left} 个`, 1415, 905, { size: 32, weight: 600 });
          tagDemo(c, 1760, 905);
          const kh = clamp(hint.x, 0, 1); if (kh > 0.01) P.ghostHand(c, lx + Math.sin(t * 2.2) * 20, 512, { alpha: 0.55 * kh });
          c.restore();
        }
        // 场景 4：收拢
        const k4 = clamp(V[3].x, 0, 1.1) * a;
        if (k4 > 0.01) ['中心在哪', '散得多开', '有没有极端值'].forEach((s0, i) => K.grow(c, 520 + i * 440, 640, Math.min(1, k4 * 1.2 - i * 0.1), () => { card(c, 520 + i * 440, 640, 380, 200, { fill: ['cream', 'ice', 'blush'][i], r: 30, sh: 1, seed: 2105 + i }); text(c, s0, 520 + i * 440, 642, { size: 38, weight: 600 }); }));
      },
    });
    pg.test = { st, PEOPLE, pass, D2 };
    return pg;
  })();

  // ================================================================ M10-2 两所学校，报哪所
  const p2 = (() => {
    const SA = [598, 601, 600, 599, 602], SB = [585, 616, 590, 614, 595];
    const A = C.Axis(560, 1700, 0, 580, 620);
    const ROW = [600, 820];
    const st = { pick: -1, t0: 0, score: new P.Tween(605) };
    const dropV = new Val(0, 6), lineV = new Val(0, 6);
    const SCH = [{ nm: 'A 校', D: SA, col: 'sky' }, { nm: 'B 校', D: SB, col: 'peach' }];
    const pg = CP.page({
      sec: 0,
      title: '先试一题：这两所学校，你会报哪一所？',
      lead: '两所学校近五年最低录取分，平均都是 600 分（示意数据），今年你考了 605 分。',
      caps: [
        '先凭直觉选一所：点一下 A 校或 B 校。',
        '把五年分数线摊开看：A 校【年年差不多】，B 校【一年高一年低】。',
        '如果你考了 605 分：报 A 校五年都能稳进，报 B 校只有三年够得上。',
        '要是只考了 596 分呢？A 校一年也进不去，B 校反倒有三年机会。【平均一样、波动不同】，选法就完全反过来。',
      ],
      init() { st.pick = -1; st.score.snap(605); },
      setStep(s, prev) {
        st.t0 = now();
        dropV.to(s >= 1 ? 1 : 0); lineV.to(s >= 2 ? 1 : 0, s === 2 ? 0.3 : 0);
        st.score.to(s >= 3 ? 596 : 605, 1.2, ease, s === 3 ? 0.3 : 0);
      },
      click(x, y, s) { if (s !== 0) return false; for (let i = 0; i < 2; i++) if (Math.abs(x - 270) < 150 && Math.abs(y - ROW[i]) < 80) { st.pick = i; pg.goStep(1); return true; } return false; },
      cursor(x, y, s) { if (s === 0) for (let i = 0; i < 2; i++) if (Math.abs(x - 270) < 150 && Math.abs(y - ROW[i]) < 80) return 'pointer'; return null; },
      draw(c, a, t, s) {
        const kd = clamp(dropV.x, 0, 1) * a, kl = clamp(lineV.x, 0, 1) * a, sc = st.score.value;
        SCH.forEach((S0, i) => {
          const y = ROW[i];
          card(c, 270, y, 290, 140, { fill: st.pick === i ? 'cream' : 'paper', r: 26, sh: st.pick === i ? 1.1 : 0.7, seed: 2110 + i, alpha: a });
          text(c, S0.nm, 270, y - 22, { size: 40, weight: 600, alpha: a });
          text(c, '近五年平均 600 分', 270, y + 30, { size: 24, color: K.soft(0.3), alpha: a });
          if (st.pick === i) text(c, '你选的', 270, y - 86, { size: 24, color: I.mix('cobalt', 'ink', 0.3), alpha: a });
          C.drawAxis(c, { ...A, y: y + 30 }, { step: 5, major: 10, unit: '分', alpha: kd });
          let inN = 0;
          S0.D.forEach((v, j) => {
            const k = seg(now() - st.t0, 0.2 + j * 0.12 + i * 0.3, 0.6 + j * 0.12 + i * 0.3) * (s >= 1 ? 1 : 0);
            const ok = sc >= v - 1e-9; if (ok) inN++;
            C.dot(c, A.X(v), y + 12 - (1 - k) * 150, 16, kl > 0.5 ? (ok ? 'mint' : I.mix(S0.col, 'paper', 0.5)) : S0.col, { alpha: k * a });
          });
          if (kl > 0.01) text(c, `${inN} 年进得去`, 1700, y - 52, { size: 30, weight: 600, alpha: kl, align: 'right', color: I.mix('green', 'ink', 0.35) });
        });
        if (kl > 0.01) {
          const x = A.X(sc);
          c.save(); c.globalAlpha *= kl; c.strokeStyle = I.col('coral'); c.lineWidth = 4; c.setLineDash([10, 7]); c.beginPath(); c.moveTo(x, 520); c.lineTo(x, 880); c.stroke(); c.restore();
          pill(c, `你的分 ${Math.round(sc)}`, x, 495, { size: 28, fill: 'blush', alpha: kl, seed: 2112 });
          text(c, '红线左边的年份，你的分数够得上，就能录上。', 1130, 935, { size: 24, color: K.soft(0.4), alpha: kl });
        }
        text(c, '提示：真实报志愿还要看省排名；这里只想说明，不能光看平均分，波动大小同样关键。', 130, 960, { size: 22, color: K.soft(0.45), alpha: a * (s >= 3 ? 1 : 0), align: 'left' });
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ M10-3 高考里怎么考它（只放核过的）
  const p3 = (() => {
    const v = [0, 1, 2].map(() => new Val(0, 6));
    const COLS = [{ w: 300, title: '卷' }, { w: 130, title: '题号' }, { w: 110, title: '题型' }, { w: 100, title: '分值' }, { w: 1000, title: '考什么' }];
    const ROWS = [
      ['2023 年新课标Ⅰ卷', '第 9 题', '多选', '5 分', '一组数去掉最大和最小两个后，平均数、中位数、标准差、极差哪些不变'],
      ['2024 年新课标Ⅱ卷', '第 4 题', '单选', '5 分', '给 100 块稻田亩产量的频数表，判断中位数、比例、极差、平均数四句话哪句对'],
      ['2025 年全国二卷', '第 1 题', '单选', '5 分', '求 2、8、14、16、20 的平均数'],
      ['2026 年全国一卷 *', '第 1 题', '单选', '5 分', '求 6、8、4、5、12 的中位数'],
    ];
    const ORIG = '原题：为了解推动出口后的亩收入（单位：万元）情况，从该种植区抽取样本，得到推动出口后亩收入的样本均值 x̄ = 2.1，样本方差 s² = 0.01，已知该种植区以往的亩收入 X 服从正态分布 N(1.8, 0.1²)，假设推动出口后的亩收入 Y 服从正态分布 N(x̄, s²)，则（　）（若随机变量 Z 服从正态分布 N(μ, σ²)，P(Z < μ + σ) ≈ 0.8413）　A. P(X > 2) > 0.2　B. P(X > 2) < 0.5　C. P(Y > 2) > 0.5　D. P(Y > 2) < 0.8';
    const pg = CP.page({
      sec: 0,
      title: '高考里怎么考这部分内容',
      lead: '先看看近年真题长什么样。表里的平均数、中位数、极差这些词，后面一页页讲透。',
      caps: ['', '', ''], capY: 9999,
      setStep(s, prev) { v.forEach((x, i) => x.to(i <= s ? 1 : 0, prev < s && i === s ? 0.15 : 0)); },
      draw(c, a) {
        const k0 = clamp(v[0].x, 0, 1) * a;
        if (k0 > 0.01) {
          text(c, '直接考本课知识的真题', 130, 292, { size: 30, weight: 600, align: 'left', alpha: k0 });
          CP.table(c, 140, 330, COLS, ROWS, { size: 25, head: 26, rowH: 56, k: k0 });
          text(c, '* 题面据公开真题整理', 1790, 330 + 56 * 5 + 28, { size: 22, align: 'right', color: K.soft(0.45), alpha: k0 });
        }
        const k1 = clamp(v[1].x, 0, 1) * a;
        if (k1 > 0.01) {
          c.save(); c.globalAlpha *= k1;
          text(c, '拿本课知识当跳板的真题', 130, 668, { size: 30, weight: 600, align: 'left' });
          card(c, 960, 800, 1660, 210, { fill: 'paper', r: 24, sh: 0.8, seed: 2120 });
          text(c, '2024 年新课标Ⅰ卷　第 9 题　多选　6 分', 160, 722, { size: 26, weight: 600, align: 'left' });
          K.para(c, ORIG, 160, 745, 980, { size: 20, lh: 1.38, color: K.soft(0.15) });
          K.para(c, '怎么联系上本课？题里的样本均值 x̄ 就是平均数，样本方差 s² 就是方差。出题人拿它们直接当正态分布的中心和宽窄：中心 2.1，σ = √0.01 = 0.1（方差开根号就是标准差）。看懂这一步，就能往下算。', 1170, 735, 600, { size: 23, lh: 1.4, color: I.mix('cobalt', 'ink', 0.35) });
          c.restore();
        }
        const k2 = clamp(v[2].x, 0, 1) * a;
        if (k2 > 0.01) { c.save(); c.globalAlpha *= k2; card(c, 960, 952, 1660, 64, { fill: 'cream', r: 32, sh: 0.5, seed: 2121 }); text(c, '上面 5 分题只是最基础的门槛——下一页看看高考综合大题和理科、AI 里，这份分布感有多重要。', 960, 954, { size: 25, weight: 600 }); c.restore(); }
      },
    });
    return pg;
  })();

  // ================================================================ M10-3b 不止 5 分题：高考大题与理科/AI 里的深度应用
  const p3b = (() => {
    const cards3 = [0, 1, 2].map(() => new Val(0, 7, 0.7));
    const barV = new Val(0, 6);
    const XS = [370, 960, 1550], CY = 630, CW = 540, CH = 470;
    const COLS = [
      { tag: '概率统计综合题', col: 'lilac', body: '拿样本均值和标准差直接建正态分布、做抽检和方案决策，大题常占十几分。' },
      { tag: '理化生实验误差', col: 'mint', body: '物理测数据、生物看性状：一眼分清正常波动和离谱坏数据，判断实验稳不稳。' },
      { tag: 'AI 标准化与决策', col: 'peach', body: 'AI 训练按均值和标准差对齐特征；现实做选择靠波动区间算清风险底线。' },
    ];
    const pg = CP.page({
      sec: 0,
      title: '不止 5 分选择题：高考综合题和理科里真正怎么用',
      lead: '算对平均数只是起点；真正拉分的是【拿分布做推断】、【在波动里判误差】和【统一尺子作比较】。',
      caps: [
        '【高考概率统计综合题】：拿直方图和样本均值、方差接上正态分布、抽检决策，一道大题能占十几分。',
        '【理化生实验与误差分析】：多次测量总有起伏，得靠分布直觉揪出坏数据、判断实验稳不稳。',
        '【AI 与真实决策】：算法先把不同单位的数据按均值和标准差对齐，现实里也靠波动范围控风险。',
        '真正厉害的不是会背公式，而是看到数据就能在脑子里【长出分布的形状】，心里马上算出把握。',
      ],
      setStep(s, prev) {
        cards3.forEach((v, i) => v.to(i <= s ? 1 : 0, prev < s && i === s ? 0.1 : 0));
        barV.to(s >= 3 ? 1 : 0, s === 3 && prev < 3 ? 0.25 : 0);
      },
      draw(c, a, t) {
        COLS.forEach((d, i) => {
          const k = clamp(cards3[i].x, 0, 1.15) * a; if (k < 0.01) return;
          K.grow(c, XS[i], CY, k, () => {
            card(c, XS[i], CY, CW, CH, { fill: 'paper', r: 30, sh: 1, seed: 2123 + i });
            const pw = S.measure(d.tag, 30, 600) + 44;
            pill(c, d.tag, XS[i] - CW / 2 + 28 + pw / 2, CY - CH / 2 + 44, { size: 30, fill: d.col, seed: 2126 + i, weight: 600 });
            c.save(); c.beginPath(); c.rect(XS[i] - CW / 2 + 16, CY - CH / 2 + 78, CW - 32, 232); c.clip();
            if (i === 0) animBell(c, XS[i], CY - 42, t);
            else if (i === 1) animLab(c, XS[i], CY - 42, t);
            else animNorm(c, XS[i], CY - 42, t);
            c.restore();
            K.para(c, d.body, XS[i] - CW / 2 + 32, CY + 92, CW - 64, { size: 26, lh: 1.42 });
          });
        });
        const kb = clamp(barV.x, 0, 1) * a;
        if (kb > 0.01) {
          c.save(); c.globalAlpha *= kb;
          const msg = '把这节课的「中心 + 波动 + 抽样」练成眼力，后面学正态分布、概率大题和理化实验都会顺手很多。';
          card(c, 960, 934, Math.min(1660, S.measure(msg, 25, 600) + 64), 64, { fill: 'cream', r: 32, sh: 0.6, seed: 2129 });
          text(c, msg, 960, 936, { size: 25, weight: 600 });
          c.restore();
        }
      },
    });
    // 数学精确图 1：直方图过渡到正态密度曲线 + μ ± σ 面积阴影
    function animBell(c, x, y, t) {
      const T = loopT(t, 6.0);
      const curveK = ease((T - 0.35) / 0.85) * (1 - ease((T - 5.4) / 0.5));
      const shadeK = seg(T, 1.4, 2.1) * (1 - seg(T, 5.1, 5.4));
      const baseY = y + 66, w = 390, H0 = 128;
      const gx = z => x + z * (w / 6.4);
      const gy = z => baseY - H0 * Math.exp(-0.5 * z * z);
      // 横轴
      I.arrow(c, [[x - 210, baseY], [x + 215, baseY]], 'ink', 2.4, 2240, 9);
      // 9 根精确取自高斯密度的直方柱
      for (let i = -4; i <= 4; i++) {
        const zc = i * 0.65, bh = H0 * Math.exp(-0.5 * zc * zc);
        const bx = gx(zc - 0.325), bw = gx(zc + 0.325) - bx;
        c.fillStyle = I.rgba('ice', 0.9); c.fillRect(bx, baseY - bh, bw, bh);
        c.strokeStyle = I.rgba('ink', 0.4); c.lineWidth = 1.6; c.strokeRect(bx, baseY - bh, bw, bh);
      }
      // μ ± σ 概率面积阴影
      if (shadeK > 0.01) {
        c.save(); c.fillStyle = I.rgba('mint', 0.58 * shadeK);
        c.beginPath(); c.moveTo(gx(-1), baseY);
        for (let i = 0; i <= 40; i++) { const z = -1 + 2 * i / 40; c.lineTo(gx(z), gy(z)); }
        c.lineTo(gx(1), baseY); c.closePath(); c.fill(); c.restore();
      }
      // 正态曲线（精确由 exp(-z²/2) 计算）
      if (curveK > 0.01) {
        c.save(); c.globalAlpha *= curveK;
        c.strokeStyle = I.col('cobalt'); c.lineWidth = 3.8; c.beginPath();
        for (let i = 0; i <= 80; i++) { const z = -3.1 + 6.2 * i / 80; i ? c.lineTo(gx(z), gy(z)) : c.moveTo(gx(z), gy(z)); }
        c.stroke();
        c.strokeStyle = I.rgba('coral', 0.7); c.lineWidth = 2.2; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(gx(0), baseY); c.lineTo(gx(0), gy(0) - 8); c.stroke(); c.setLineDash([]);
        c.restore();
      }
      text(c, 'μ − σ', gx(-1), baseY + 24, { size: 18, color: K.soft(0.35) });
      text(c, 'μ', gx(0), baseY + 24, { size: 19, weight: 600, color: 'coral' });
      text(c, 'μ + σ', gx(1), baseY + 24, { size: 18, color: K.soft(0.35) });
      text(c, shadeK > 0.3 ? '约 68% 落在 μ ± σ 内' : '样本分布 → 正态曲线', x, y - 92, { size: 20, weight: 600, color: 'cobalt' });
    }
    // 数学精确图 2：理化生实验测量散点对照 + 圈出异常坏数据
    function animLab(c, x, y, t) {
      const T = loopT(t, 5.6);
      const ringK = seg(T, 1.2, 1.9) * (1 - seg(T, 4.8, 5.2));
      const A1 = C.Axis(x - 118, x + 205, y - 16, 9.2, 10.6);
      const A2 = C.Axis(x - 118, x + 205, y + 62, 9.2, 10.6);
      // 真实值虚线 9.8
      c.save(); c.strokeStyle = I.rgba('green', 0.55); c.lineWidth = 2.4; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(A1.X(9.8), y - 76); c.lineTo(A1.X(9.8), y + 78); c.stroke(); c.setLineDash([]); c.restore();
      text(c, '真值', A1.X(9.8), y - 92, { size: 18, weight: 600, color: I.mix('green', 'ink', 0.25) });
      C.drawAxis(c, A1, { labels: false, step: 0.2, major: 0.6 });
      C.drawAxis(c, A2, { labels: false, step: 0.2, major: 0.6 });
      text(c, '实验甲', x - 148, y - 20, { size: 20, weight: 600, align: 'right' });
      text(c, '实验乙', x - 148, y + 58, { size: 20, weight: 600, align: 'right' });
      [9.72, 9.78, 9.81, 9.84, 9.87].forEach(v => C.dot(c, A1.X(v), A1.y - 16, 9.5, 'mint', { sh: 0.2, lw: 2 }));
      [9.42, 9.65, 9.88, 10.05].forEach(v => C.dot(c, A2.X(v), A2.y - 16, 9.5, 'sky', { sh: 0.2, lw: 2 }));
      // 异常坏点 10.52
      const bx = A2.X(10.52), by = A2.y - 16;
      C.dot(c, bx, by, 10.5, 'coral', { sh: 0.2, lw: 2 });
      if (ringK > 0.01) {
        c.save(); c.globalAlpha *= ringK;
        I.dashed(c, I.ellPts(bx, by, 21, 21), 'coral', 2.8, 7, 5, 2245);
        text(c, '坏数据', bx, by - 36, { size: 18, weight: 600, color: I.mix('coral', 'ink', 0.2) });
        c.restore();
      }
      text(c, '比稳不稳，再揪坏数据', x + 42, y + 98, { size: 19, color: K.soft(0.3) });
    }
    // 数学精确图 3：AI 特征标准化——两条不同中心、不同宽窄的分布齐刷刷对齐到 0 中心、单位标准差
    function animNorm(c, x, y, t) {
      const T = loopT(t, 6.2);
      const u = ease((T - 1.1) / 1.5) * (1 - ease((T - 4.8) / 1.0));
      const baseY = y + 66, ux = 56, H0 = 112;
      I.arrow(c, [[x - 210, baseY], [x + 215, baseY]], 'ink', 2.4, 2250, 9);
      c.save(); c.strokeStyle = I.rgba('ink', 0.25); c.lineWidth = 2; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(x, baseY); c.lineTo(x, y - 72); c.stroke(); c.setLineDash([]); c.restore();
      text(c, '0', x, baseY + 24, { size: 19, weight: 600, color: K.soft(0.35) });
      // 曲线 A：原始 (μ = -1.7, σ = 0.55) → 标准化后 (0, 1)
      // 曲线 B：原始 (μ = +1.4, σ = 1.45) → 标准化后 (0, 1)
      const drawCurve = (m0, s0, col, fill) => {
        const mu = I.lerp(m0, 0, u), sg = I.lerp(s0, 1.0, u);
        const amp = H0 * Math.min(1.15, 0.85 / sg);
        c.save();
        c.fillStyle = I.rgba(fill, 0.32); c.beginPath(); c.moveTo(x - 205, baseY);
        for (let i = 0; i <= 80; i++) { const xx = -3.6 + 7.2 * i / 80, yy = amp * Math.exp(-0.5 * ((xx - mu) / sg) ** 2); c.lineTo(x + xx * ux, baseY - yy); }
        c.lineTo(x + 205, baseY); c.closePath(); c.fill();
        c.strokeStyle = I.col(col); c.lineWidth = 3.6; c.beginPath();
        for (let i = 0; i <= 80; i++) { const xx = -3.6 + 7.2 * i / 80, yy = amp * Math.exp(-0.5 * ((xx - mu) / sg) ** 2); i ? c.lineTo(x + xx * ux, baseY - yy) : c.moveTo(x + xx * ux, baseY - yy); }
        c.stroke(); c.restore();
      };
      drawCurve(-1.7, 0.58, 'cobalt', 'sky');
      drawCurve(1.4, 1.42, 'coral', 'peach');
      text(c, u > 0.5 ? '统一按 (x − x̄) ÷ s 对齐到同一尺子' : '两组原始特征：中心、宽窄全不同', x, y - 92, { size: 20, weight: 600, color: u > 0.5 ? 'cobalt' : K.soft(0.25) });
    }
    return pg;
  })();

  // ================================================================ M10-4 把一批数画成点
  const p4 = (() => {
    const DATA = [6, 7, 8, 8, 5, 9, 8, 7, 10, 8, 6, 9];
    const A = C.Axis(360, 1560, 860, 0, 10);
    const R = 22, chipXY = i => [960 + (i - 5.5) * 116, 450];
    const st = { t0: 0, extra: null, drag: false, touched: false, ex: new Vec(1640, 450, 9) };
    const hint = new Val(0, 6), modeV = new Val(0, 6), countV = new Val(0, 6), axV = new Val(0, 6);
    const vals = () => st.extra != null ? DATA.concat([st.extra]) : DATA;
    const pg = CP.page({
      sec: 1,
      title: '先把数据画成点图：每个数就是一个点',
      lead: '后面讲平均数、中位数、方差，全都从这张【点图】出发。相同的数往上叠。',
      caps: [
        '这是 12 个同学一次小测的分数（满分 10 分，示意数据）。',
        '把每个数变成数轴上的【一个点】：考几分就落在几上面，同分就往上叠。',
        '叠得越高，说明这个分数【出现得越多】。数数每一摞各有几个。',
        '最高那一摞是 8 分，一共 4 人：出现次数最多的数，叫做【众数】。',
        '试着把右上角第 13 个同学的分数拖到数轴上，看它落在哪一摞。',
      ],
      init() { st.extra = null; st.touched = false; st.ex.snap([1640, 450]); },
      setStep(s, prev) {
        st.t0 = now(); axV.to(1);
        if (s !== 4) { st.extra = null; st.ex.to([1640, 450]); }
        countV.to(s >= 2 ? 1 : 0); modeV.to(s >= 3 ? 1 : 0, s === 3 ? 0.3 : 0);
        hint.to(s === 4 && !st.touched ? 1 : 0, 0.5);
        st.fromChips = s === 1 && prev === 0;
      },
      drag: {
        at: s => s === 4,
        hit: (x, y) => st.extra == null && Math.hypot(x - st.ex.x, y - st.ex.y) < 50,
        down() { st.touched = true; hint.to(0); },
        move(x, y) { st.ex.X.w = 30; st.ex.Y.w = 30; st.ex.to([x, y]); },
        up() { st.ex.X.w = 9; st.ex.Y.w = 9; if (st.ex.y > 600) { st.extra = 7; } else st.ex.to([1640, 450]); },
      },
      zone: (x, y, s) => s === 4 && y > 380,
      draw(c, a, t, s) {
        C.drawAxis(c, A, { step: 1, major: 1, unit: '分', alpha: clamp(axV.x, 0, 1) * a });
        const T = now() - st.t0, v = vals(), ps = C.stack(A, v, R);
        // 数字签：第 1 步在上面；第 2 步一个一个落成点
        DATA.forEach((d, i) => {
          const [cx, cy] = chipXY(i);
          const k = s === 0 ? 1 : s === 1 ? clamp(1 - (T - i * 0.12) / 0.35, 0, 1) : 0;
          if (k > 0.01) pill(c, fmt(d), cx, cy, { size: 40, fill: 'ice', scale: k, alpha: a, minW: 80, seed: 2130 + i });
          const kd = s === 0 ? 0 : s === 1 ? clamp((T - i * 0.12 - 0.2) / 0.5, 0, 1) : 1;
          if (kd > 0.01) { const x = I.lerp(cx, ps[i][0], ease(kd)), y = I.lerp(cy, ps[i][1], ease(kd)); C.dot(c, x, y, R * Math.min(1, kd * 1.5), clamp(modeV.x, 0, 1) > 0.5 && d === 8 ? 'peach' : 'sky', { alpha: a }); }
        });
        if (st.extra != null) C.dot(c, ps[DATA.length][0], ps[DATA.length][1], R, 'mint', { alpha: a });
        else if (s === 4) { pill(c, '7', st.ex.x, st.ex.y, { size: 40, fill: 'foam', alpha: a, minW: 80, seed: 2150 }); text(c, '第 13 个同学', 1640, 390, { size: 24, color: K.soft(0.4), alpha: a }); }
        // 每一摞几个
        const kc = clamp(countV.x, 0, 1) * a;
        if (kc > 0.01) for (let x = 0; x <= 10; x++) { const n = v.filter(d => d === x).length; if (n) text(c, `${n} 个`, A.X(x), A.y - n * (2 * R + 2) - 26, { size: 24, color: K.soft(0.35), alpha: kc }); }
        const km = clamp(modeV.x, 0, 1) * a;
        if (km > 0.01) { const x = A.X(8); pill(c, '众数 8', x + 150, A.y - 4 * (2 * R + 2) - 30, { size: 30, fill: 'blush', alpha: km, seed: 2151 }); }
        if (s === 4) { const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, st.ex.x + 10 + Math.sin(t * 2) * 10, st.ex.y + 18 + Math.max(0, Math.sin(t * 2)) * 40, { alpha: 0.55 * kh }); }
      },
    });
    pg.test = { st, DATA };
    return pg;
  })();

  // ================================================================ M10-5 平均数：支点
  const BASE = [2, 3, 5, 6, 9];
  const p5 = (() => {
    const A = C.Axis(360, 1560, 860, 0, 10);
    const st = { f: new P.Tween(3), drag: false, touched: false };
    const tilt = new Val(0, 5, 0.6), distV = new Val(0, 6), fV = new Val(0, 6), formV = new Val(0, 6), boardV = new Val(0, 6), hint = new Val(0, 6);
    const BY = 690;                                           // 板的高度（支点尖）
    const pg = CP.page({
      sec: 1,
      title: '平均数：让整块木板刚好平衡的支点',
      lead: '把每个数想成同样重的小球放在木板上，支点顶在【平均数】的位置，板就平了。',
      caps: [
        '拿这 5 个数举例：2、3、5、6、9，把它们想成放在木板上的 5 个等重小球。',
        '如果把支点放在 3：右边球多、离得又远，木板立刻【往右歪】。',
        '把支点移到 5：木板稳稳平了！5 就是这组数的【平均数】。',
        '为什么正好平？左边两个球到支点的距离加起来是 3 + 2 = 5，右边是 1 + 4 = 5，【左右扯平】。',
        '用公式算也一样：【平均数 = 全部加起来 ÷ 个数】。平时常写成 x̄（读作「x 拔」）。',
        '左右拖一拖支点试试：放哪儿板就往哪边歪，只有拖到 5 才会完全平。',
      ],
      init() { st.f.snap(3); st.touched = false; },
      setStep(s, prev) {
        boardV.to(1); fV.to(s >= 1 ? 1 : 0);
        if (s === 1) st.f.to(3, 0.6); else if (s >= 2 && s <= 4) st.f.to(5, 1.2, ease, 0.2);
        distV.to(s === 3 ? 1 : 0, 0.4); formV.to(s >= 4 ? 1 : 0, 0.3);
        hint.to(s === 5 && !st.touched ? 1 : 0, 0.5);
      },
      update() { const f = st.f.value, tq = K.sum(BASE.map(v => v - f)); tilt.to(fV.target > 0.5 ? clamp(tq * 0.035, -0.22, 0.22) : 0); },
      drag: {
        at: s => s === 5,
        hit: (x, y) => Math.abs(x - A.X(st.f.value)) < 40 && y > BY - 10 && y < BY + 80,
        down() { st.touched = true; hint.to(0); },
        move(x) { st.f.snap(clamp(Math.round(A.unX(x) * 2) / 2, 0.5, 9.5)); },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => s === 5 && y > 450,
      draw(c, a, t, s) {
        C.drawAxis(c, A, { step: 1, major: 1, alpha: a });
        const f = st.f.value, fx = A.X(f), th = tilt.x, kb = clamp(boardV.x, 0, 1) * a;
        // 板绕支点尖转：板上每个点的位置
        const onB = v => { const dx = A.X(v) - fx; return [fx + dx * Math.cos(th), BY - 14 + dx * Math.sin(th)]; };
        if (kb > 0.01) {
          c.save(); c.globalAlpha *= kb;
          const L = onB(-0.3), Rr = onB(10.3);
          c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = I.col('ink'); c.beginPath(); c.moveTo(...L); c.lineTo(...Rr); c.stroke();
          c.lineWidth = 9; c.strokeStyle = I.col(I.mix('yellow', 'peach', 0.4)); c.beginPath(); c.moveTo(...L); c.lineTo(...Rr); c.stroke();
          BASE.forEach(v => { const [x, y] = onB(v); C.dot(c, x - 26 * Math.sin(th) * 0, y - 30, 22, 'sky'); text(c, fmt(v), x, y - 30, { size: 24, weight: 600 }); });
          c.restore();
        }
        C.fulcrum(c, fx, BY, { k: clamp(fV.x, 0, 1.1) * a, size: 30 });
        if (fV.x > 0.5) text(c, Math.abs(th) < 0.01 ? '平了' : th > 0 ? '往右歪' : '往左歪', fx, BY + 80, { size: 28, weight: 600, alpha: a, color: Math.abs(th) < 0.01 ? I.mix('green', 'ink', 0.3) : I.mix('coral', 'ink', 0.3) });
        // 距离
        const kd = clamp(distV.x, 0, 1) * a;
        if (kd > 0.01) BASE.forEach((v, i) => { if (v === 5) return; const y = 560 - (i % 2) * 40; C.bracket(c, A.X(Math.min(v, 5)), A.X(Math.max(v, 5)), y, { k: kd, label: fmt(Math.abs(v - 5)), color: v < 5 ? 'cobalt' : 'peach', size: 24 }); });
        if (kd > 0.01) { text(c, '左边 3 + 2 = 5', A.X(2.5), 470, { size: 30, weight: 600, alpha: kd, color: 'cobalt' }); text(c, '右边 1 + 4 = 5', A.X(7.5), 470, { size: 30, weight: 600, alpha: kd, color: I.mix('peach', 'ink', 0.4) }); }
        const kf = clamp(formV.x, 0, 1) * a;
        if (kf > 0.01) S.rich(c, 130, 420, [['平均数 x̄', I.mix('yellow', 'ink', 0.45), 600], [' = (2 + 3 + 5 + 6 + 9) ÷ 5 = 25 ÷ 5 = 5']], 38, { align: 'left', alpha: kf });
        if (s === 5) { pill(c, `支点在 ${fmt(f)}`, fx, BY + 126, { size: 26, fill: 'cream', alpha: a, seed: 2160 }); const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, fx + 18 + Math.sin(t * 2) * 30, BY + 30, { alpha: 0.55 * kh, rot: -Math.PI / 2 }); }
      },
    });
    pg.test = { st, tilt };
    return pg;
  })();

  // ================================================================ M10-7 极差
  const p7 = (() => {
    const A = C.Axis(300, 1600, 860, 0, 25);
    const st = { v: BASE.slice(), touched: false, t0: 0 };
    const dots = BASE.map(v => new Vec(A.X(v), 0, 7));
    const brV = new Val(0, 6), hint = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '极差：最大减最小，一秒算跨度',
      lead: '极差算起来最快，但它【只盯两头】；只要冒出一个极端数，极差就会猛涨。',
      caps: [
        '还是 2、3、5、6、9。【极差 = 最大值 − 最小值】 = 9 − 2 = 7。',
        '因为它【只看两头】，中间的点不管怎么挪，极差都纹丝不动。',
        '可只要两头有【一个点跑远】：把 9 改成 20，极差瞬间飙到 18。',
        '动手拖一拖最右边那个点，看极差怎么跟着变。',
      ],
      init() { st.v = BASE.slice(); st.touched = false; },
      setStep(s, prev) { st.t0 = now(); brV.to(1, prev < 0 ? 0.6 : 0); if (s <= 1) st.v = BASE.slice(); if (s === 2) st.v = [2, 3, 5, 6, 20]; if (s === 3 && prev < 3) st.v = [2, 3, 5, 6, 20]; hint.to(s === 3 && !st.touched ? 1 : 0, 0.5); },
      drag: {
        at: s => s === 3,
        hit: (x, y) => Math.hypot(x - A.X(st.v[4]), y - (A.y - 25)) < 45,
        down() { st.touched = true; hint.to(0); },
        move(x) { st.v[4] = clamp(Math.round(A.unX(x)), 6, 25); },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => s === 3 && y > 600,
      draw(c, a, t, s) {
        C.drawAxis(c, A, { step: 1, major: 5, alpha: a });
        const T = now() - st.t0;
        const v = st.v.map((x, i) => (s === 1 && i >= 1 && i <= 3) ? 2.5 + (6 * (0.5 + 0.5 * Math.sin(T * 1.3 + i * 2.1))) : x);
        v.forEach((x, i) => { dots[i].to([A.X(x), 0]); C.dot(c, dots[i].x, A.y - 25, 22, i === 4 ? 'peach' : 'sky', { alpha: a }); });
        const lo = Math.min(...v), hi = Math.max(...v), kb = clamp(brV.x, 0, 1) * a;
        C.bracket(c, A.X(lo), dots[4].x, A.y - 90, { k: kb, label: `极差 = ${fmt(hi)} − ${fmt(lo)} = ${fmt(hi - lo)}`, color: 'coral', size: 32 });
        if (s === 3) { const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, dots[4].x + 16 + Math.sin(t * 2) * 30, A.y - 24, { alpha: 0.55 * kh, rot: -Math.PI / 2 }); }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ M10-8 方差
  const SQC = ['cobalt', 'pink', 'mint', 'yellow', 'peach'];
  const p8 = (() => {
    const A = C.Axis(700, 1700, 900, 0, 10), u = A.u;           // 一格 100 像素，最大的正方形顶到 500
    const rodV = new Val(0, 6), sqV = BASE.map(() => new Val(0, 7, 0.7)), formV = new Val(0, 6);
    const st = { hi: -1, t0: 0 };
    const m = 5;
    const FX = 130, FY = 350;
    // 算式里每一项的位置（点算式那一项用）
    const terms = BASE.map((v, i) => `(${v} − 5)²`);
    function termBoxes() { const out = []; let x = FX + S.measure('方差 = [', 32, 600); terms.forEach((tm, i) => { const w = S.measure(tm, 32); out.push([x, x + w]); x += w + S.measure(' + ', 32); }); return out; }
    const pg = CP.page({
      sec: 1,
      title: '方差：把每个点离中心的距离画成正方形，再求面积平均',
      lead: '极差只看两头，方差【每个点都算在内】。点离中心越远，画出的正方形越大。',
      caps: [
        '第一步，量出每个点【离平均数 5 有多远】：分别是 3、2、0、1、4。',
        '第二步，拿每段距离【画成一个正方形】：面积分别是 9、4、0、1、16。越远的点，面积大得多。',
        '第三步，把所有面积【加起来求平均】：(9 + 4 + 0 + 1 + 16) ÷ 5 = 30 ÷ 5 = 6。这个 6 就是【方差】。',
        '点一下算式里的某一项，图上对应的方块就会亮；反过来点方块，算式也会跟着亮。',
      ],
      init() { st.hi = -1; },
      setStep(s, prev) { st.t0 = now(); rodV.to(1); sqV.forEach((v, i) => v.to(s >= 1 ? 1 : 0, s === 1 && prev < 1 ? i * 0.25 : 0)); formV.to(s >= 2 ? 1 : 0, 0.3); if (s < 3) st.hi = -1; },
      click(x, y, s) {
        if (s !== 3) return false;
        if (Math.abs(y - (FY + 60)) < 26) { const tb = termBoxes(); for (let i = 0; i < 5; i++) if (x >= tb[i][0] - 4 && x <= tb[i][1] + 4) { st.hi = i; return true; } }
        for (let i = 4; i >= 0; i--) { const v = BASE[i], d = Math.abs(v - m) * u, x0 = Math.min(A.X(v), A.X(m)); if (d > 0 && x >= x0 && x <= x0 + d && y >= A.y - d && y <= A.y) { st.hi = i; return true; } }
        return false;
      },
      cursor(x, y, s) { return s === 3 && y > FY + 30 ? 'pointer' : null; },
      zone: (x, y, s) => s === 3 && y > 380,
      draw(c, a, t, s) {
        C.drawAxis(c, A, { step: 1, major: 1, alpha: a, avoid: A.X(m) });
        const xm = A.X(m);
        c.save(); c.globalAlpha *= a; c.strokeStyle = I.col(I.mix('yellow', 'ink', 0.3)); c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(xm, A.y); c.lineTo(xm, A.y - 520); c.stroke(); c.restore();
        C.fulcrum(c, xm, A.y + 6, { k: a, size: 18 });
        BASE.forEach((v, i) => {
          const d = Math.abs(v - m) * u, x0 = Math.min(A.X(v), xm), k = clamp(sqV[i].x, 0, 1.1) * a, on = st.hi === i;
          if (d > 0 && k > 0.01) {
            c.save(); c.globalAlpha *= (st.hi >= 0 && !on ? 0.3 : 0.55) * Math.min(1, k);
            const hh = d * Math.min(1, k);
            c.fillStyle = I.col(SQC[i]); c.fillRect(x0, A.y - hh, d, hh);
            c.globalAlpha = a * (st.hi >= 0 && !on ? 0.4 : 1); c.lineWidth = on ? 5 : 2.6; c.strokeStyle = I.col('ink'); c.strokeRect(x0, A.y - hh, d, hh);
            c.restore();
            if (k > 0.9) text(c, `${fmt((v - m) ** 2)}`, v < m ? x0 + 22 : x0 + d - 22, A.y - d + 24, { size: 28, weight: 600, alpha: a * (st.hi >= 0 && !on ? 0.4 : 1) });
          }
          const kr = clamp(rodV.x, 0, 1) * a;
          if (d > 0 && kr > 0.01) { c.save(); c.globalAlpha *= kr; c.strokeStyle = I.col(SQC[i]); c.lineWidth = 7; c.beginPath(); c.moveTo(A.X(v), A.y - 4 - i * 0); c.lineTo(xm, A.y - 4); c.stroke(); c.restore(); }
          C.dot(c, A.X(v), A.y - 22, 20, on ? 'yellow' : 'sky', { alpha: a });
          if (clamp(rodV.x, 0, 1) > 0.5) text(c, fmt(Math.abs(v - m)), A.X(v), A.y + 70, { size: 26, color: I.mix(SQC[i], 'ink', 0.3), weight: 600, alpha: a });
        });
        text(c, '离 5 多远：', 600, A.y + 70, { size: 24, color: K.soft(0.4), alpha: a });
        const kf = clamp(formV.x, 0, 1) * a;
        if (kf > 0.01) {
          const parts = [['方差 = [', 'ink', 600]];
          terms.forEach((tm, i) => { parts.push([tm, st.hi === i ? I.mix(SQC[i], 'ink', 0.2) : 'ink', st.hi === i ? 600 : 400]); if (i < 4) parts.push([' + ']); });
          parts.push([' ] ÷ 5']);
          S.rich(c, FX, FY + 60, parts, 32, { align: 'left', alpha: kf });
          S.rich(c, FX, FY + 115, [['　　 = (9 + 4 + 0 + 1 + 16) ÷ 5 = 30 ÷ 5 = '], ['6', 'coral', 600]], 32, { align: 'left', alpha: kf });
        }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ M10-9 标准差
  const p9 = (() => {
    const A = C.Axis(360, 1560, 860, 0, 14), u = A.u;             // 第 27 条：轴上提 40，下面的尺子和「2.55 到 7.45」不贴着页码点
    const st = { v: BASE.slice(), touched: false, t0: 0 };
    const sqV = new Val(0, 6), sideV = new Val(0, 6), rulerV = new Val(0, 6), cmpV = new Val(0, 6), hint = new Val(0, 6);
    const pg = CP.page({
      sec: 1,
      title: '标准差：把平均正方形开根号，变回尺子',
      lead: '方差算的是面积，单位带着平方；开个根号【变回长度】，就能放回数轴当尺子量。',
      caps: [
        '刚才算出方差是 6，把面积为 6 的正方形画出来，它就代表「平均下来」那一块。',
        '这个正方形的边长，就是【标准差】：√6 ≈ 2.45。',
        '把这条边放回数轴【当尺子量】：从平均数 5 往左、往右各量一把，落在 2.55 到 7.45，大部分数都在这一带。',
        '它就像点离平均数的【典型距离】。直接平均距离是 (3 + 2 + 0 + 1 + 4) ÷ 5 = 2；标准差 2.45 略大，因为平方放大了远点的权重。',
        '把最右边的点往远拖，看看正方形和尺子怎么一起变大。',
      ],
      init() { st.v = BASE.slice(); st.touched = false; },
      setStep(s, prev) { st.t0 = now(); if (s < 4) st.v = BASE.slice(); sqV.to(1); sideV.to(s >= 1 ? 1 : 0); rulerV.to(s >= 2 ? 1 : 0, 0.3); cmpV.to(s === 3 ? 1 : 0, 0.3); hint.to(s === 4 && !st.touched ? 1 : 0, 0.5); },
      drag: {
        at: s => s === 4,
        hit: (x, y) => Math.hypot(x - A.X(st.v[4]), y - (A.y - 22)) < 45,
        down() { st.touched = true; hint.to(0); },
        move(x) { st.v[4] = clamp(Math.round(A.unX(x) * 2) / 2, 6, 14); },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => s === 4 && y > 600,
      draw(c, a, t, s) {
        C.drawAxis(c, A, { step: 1, major: 1, alpha: a, avoid: A.X(K.mean(st.v)) });
        const v = st.v, m = K.mean(v), vr = K.variance(v), sd = Math.sqrt(vr), xm = A.X(m);
        C.fulcrum(c, xm, A.y + 6, { k: a, size: 18 });
        v.forEach((x, i) => C.dot(c, A.X(x), A.y - 22, 20, i === 4 ? 'peach' : 'sky', { alpha: a }));
        // 平均下来的正方形：画在平均数右边
        const ks = clamp(sqV.x, 0, 1) * a, side = sd * u;
        if (ks > 0.01) {
          c.save(); c.globalAlpha *= ks;
          const x0 = xm, y0 = A.y - 60 - side;
          c.fillStyle = I.rgba('lilac', 0.45); c.fillRect(x0, y0, side, side); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.strokeRect(x0, y0, side, side);
          // 第 27 条：正方形装得下就写在里面，装不下（字比边长还宽）就写在正方形上面，不压边
          const lab = `面积 = 方差 = ${fmt(vr)}`, inside = S.measure(lab, 28, 600) < side - 28;
          text(c, lab, x0 + side / 2, inside ? y0 + side / 2 : y0 - 24, { size: 28, weight: 600 });
          const kd = clamp(sideV.x, 0, 1);
          if (kd > 0.01) { c.globalAlpha *= kd; c.strokeStyle = I.col('coral'); c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0 + side + 3); c.lineTo(x0 + side, y0 + side + 3); c.stroke(); text(c, `边长 = 标准差 = √${fmt(vr)} ≈ ${fmt(sd)}`, x0 + side + 20, y0 + side - 10, { size: 28, weight: 600, align: 'left', color: I.mix('coral', 'ink', 0.3) }); }
          c.restore();
        }
        const kr = clamp(rulerV.x, 0, 1) * a;
        if (kr > 0.01) { C.bracket(c, A.X(m - sd), A.X(m + sd), A.y + 70, { k: kr, up: false, color: 'coral', label: `${fmt(m - sd)} 到 ${fmt(m + sd)}`, size: 26 }); }
        const kc = clamp(cmpV.x, 0, 1) * a;
        if (kc > 0.01) { pill(c, '直接平均距离：2', 1400, 470, { size: 30, fill: 'ice', alpha: kc, seed: 2170 }); pill(c, '标准差：约 2.45', 1400, 530, { size: 30, fill: 'blush', alpha: kc, seed: 2171 }); }
        if (s === 4) { const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, A.X(v[4]) + 16 + Math.sin(t * 2) * 30, A.y - 22, { alpha: 0.55 * kh, rot: -Math.PI / 2 }); }
      },
    });
    pg.test = { st };
    return pg;
  })();

  // ================================================================ M10-10 两个问题，五个量
  const p10 = (() => {
    const v = [0, 1, 2, 3].map(() => new Val(0, 7, 0.7));
    const ITEMS = [
      [0, '平均数', '让木板刚好平衡的支点'], [0, '中位数', '排好队后正中间的数'],
      [1, '极差', '最大减最小，只看两头跨度'], [1, '方差', '距离画正方形，面积取平均'], [1, '标准差', '方差开根号，能放数轴当尺子'],
    ];
    const pg = CP.page({
      sec: 1,
      title: '两个问题，五个指标',
      lead: '形容一批数据就像形容一个人：光说身高不够，还得说胖瘦，一个数说不全。',
      caps: [
        '看一批数据，先问两个问题：大概集中在哪（【中心】）？彼此差得多远（【分散】，课本叫离散程度）？',
        '回答「中心在哪」用这两个：【平均数、中位数】。',
        '回答「散得多开」用这三个：【极差、方差、标准差】。',
        '选的时候留个心眼：有极端大数或一边拖长尾，【看中位数】；大致对称没极端值，【看平均数和标准差】。',
      ],
      setStep(s, prev) { v.forEach((x, i) => x.to(i <= s ? 1 : 0, prev < s && i === s ? 0.15 : 0)); },
      draw(c, a, t) {
        const k0 = clamp(v[0].x, 0, 1.1) * a;
        [['中心：这批数大概在哪？', 520, 'cream'], ['分散：彼此差得多开？', 1400, 'ice']].forEach(([s0, x, f], i) => K.grow(c, x, 455, k0, () => { card(c, x, 455, 760, 86, { fill: f, r: 30, sh: 0.9, seed: 2180 + i }); text(c, s0, x, 457, { size: 36, weight: 600 }); }));
        ITEMS.forEach(([col, nm, say], j) => {
          const k = clamp(v[col + 1].x, 0, 1.1) * a; if (k < 0.01) return;
          const x = col ? 1400 : 520, y = col ? 580 + (j - 2) * 112 : 590 + j * 130;
          K.grow(c, x, y, k, () => {
            card(c, x, y, 680, 100, { fill: 'paper', r: 22, sh: 0.6, seed: 2185 + j });
            text(c, nm, x - 310, y, { size: 34, weight: 600, align: 'left' });
            text(c, say, x - 160, y, { size: 26, align: 'left', color: K.soft(0.25) });
          });
        });
        const k3 = clamp(v[3].x, 0, 1.1) * a;
        if (k3 > 0.01) K.grow(c, 960, 935, k3, () => { card(c, 960, 935, 1660, 80, { fill: 'blush', r: 30, sh: 0.6, seed: 2190 }); text(c, '有极端值、或一边拖长尾：优先看中位数。　大致对称、没有极端值：看平均数和标准差。', 960, 937, { size: 28, weight: 600 }); });
      },
    });
    return pg;
  })();

  // ================================================================ M10-11 直方图
  const p11 = (() => {
    const r = C.rng(31), DATA = Array.from({ length: 100 }, () => Math.round(clamp(Math.exp(2.95 + 0.48 * C.gaussR(r)), 4, 69)));
    const A = C.Axis(300, 1500, 900, 0, 70), u = A.u;
    const BINS = [0, 1, 2, 3, 4, 5, 6].map(b => DATA.filter(v => v >= b * 10 && v < b * 10 + 10).length);
    const BH = 9;                                              // 每 1 个人柱子高 9 像素
    const st = { line: 30, touched: false, t0: 0 };
    const barV = new Val(0, 6), dotV = new Val(1, 6), hiV = new Val(0, 6), medV = new Val(0, 6), meanV = new Val(0, 6), hint = new Val(0, 6);
    const med = K.median(DATA), mean = K.mean(DATA);
    const pg = CP.page({
      sec: 1,
      title: '数据一多，点图就变成直方图',
      lead: '按区间一段段数人数，堆成柱子。柱子的【面积】，就是这一段占总体的比例。',
      caps: [
        '这是 100 位同学的上学通勤时间（示意数据）。点一多就叠得太高、挤成一团。',
        '改成每 10 分钟一段，把同段的点【堆成一根柱子】：柱子越高，落在这段的人越多。',
        `柱子面积代表【这段占多少】：10 到 20 分钟这一段有 ${BINS[1]} 人，正好占 ${BINS[1]}%。`,
        `中位数是把总面积【平分成左右两半】的竖线，落在了 ${fmt(med)} 分钟。`,
        `平均数是整块图形的【平衡支点】，在 ${fmt(mean)} 分钟。右边拖了长尾，把平均数往右拉过去了。`,
        '拖一拖红线，看左边面积占几成。左边刚好占 25% 的位置，叫做【第 25 百分位数】。',
      ],
      init() { st.line = 30; st.touched = false; },
      setStep(s, prev) { st.t0 = now(); dotV.to(s === 0 ? 1 : 0); barV.to(s >= 1 ? 1 : 0, s === 1 ? 0.3 : 0); hiV.to(s === 2 ? 1 : 0); medV.to(s >= 3 && s <= 4 ? 1 : 0); meanV.to(s >= 4 && s <= 4 ? 1 : 0); hint.to(s === 5 && !st.touched ? 1 : 0, 0.5); },
      drag: {
        at: s => s === 5,
        hit: (x, y) => Math.abs(x - A.X(st.line)) < 30 && y > 420 && y < 920,
        down() { st.touched = true; hint.to(0); },
        move(x) { st.line = clamp(Math.round(A.unX(x)), 0, 70); },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => s === 5 && y > 400,
      draw(c, a, t, s) {
        C.drawAxis(c, A, { step: 5, major: 10, unit: '分钟', alpha: a, avoid: meanV.x > 0.3 ? A.X(mean) : null });
        const kd = clamp(dotV.x, 0, 1) * a;
        if (kd > 0.01) { const ps = C.stack(A, DATA, 6, { gap: 1 }); DATA.forEach((v, i) => C.dot(c, ps[i][0], ps[i][1], 6, 'sky', { alpha: kd, sh: 0, lw: 1.2 })); }
        const kb = clamp(barV.x, 0, 1) * a;
        if (kb > 0.01) BINS.forEach((n, b) => {
          const x0 = A.X(b * 10), w = 10 * u, h = n * BH * clamp(barV.x, 0, 1);
          const hl = b === 1 ? clamp(hiV.x, 0, 1) : 0;
          c.save(); c.globalAlpha *= kb;
          c.fillStyle = I.col(I.mix('sky', 'coral', hl)); c.fillRect(x0, A.y - h, w, h); c.lineWidth = 2.6; c.strokeStyle = I.col('ink'); c.strokeRect(x0, A.y - h, w, h);
          text(c, `${n}`, x0 + w / 2, A.y - h - 22, { size: 26, color: K.soft(0.3) });
          if (hl > 0.01) text(c, `${n} 个，占 ${n}%`, x0 + w / 2, A.y - h - 64, { size: 30, weight: 600, alpha: hl, color: I.mix('coral', 'ink', 0.3) });
          c.restore();
        });
        C.medLine(c, A.X(med), A.y, 470, { k: clamp(medV.x, 0, 1) * a, label: `中位数 ${fmt(med)}` });
        C.fulcrum(c, A.X(mean), A.y + 6, { k: clamp(meanV.x, 0, 1) * a, label: `平均数 ${fmt(mean)}`, size: 22 });
        if (s === 5) {
          const x = A.X(st.line), left = DATA.filter(v => v < st.line).length;
          c.save(); c.globalAlpha *= a; c.strokeStyle = I.col('coral'); c.lineWidth = 5; c.beginPath(); c.moveTo(x, A.y + 10); c.lineTo(x, 450); c.stroke();
          const hp = new Path2D(); hp.arc(x, 450, 16, 0, 7); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(hp); c.restore();
          pill(c, `左边 ${left} 个，占 ${left}%`, x + 184, 412, { size: 30, fill: 'blush', alpha: a, seed: 2195 });
          const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, x - 14 + Math.sin(t * 2) * 20, 462, { alpha: 0.55 * kh, rot: Math.PI / 2 });
        }
        tagDemo(c, 1720, 900, a);
      },
    });
    pg.test = { st, DATA, BINS, med, mean };
    return pg;
  })();

  // ================================================================ M10-12 样本和总体
  const JAR_COUNTS = [4, 8, 12, 16, 20, 16, 12, 8, 4];             // 1–9 各几个，一共 100 个，平均 5
  const JAR1 = JAR_COUNTS.flatMap((n, i) => Array(n).fill(i + 1));
  const p12 = (() => {
    const JX = 360, JY = 640, JW = 400, JH = 440;
    const A = C.Axis(780, 1760, 595, 1, 9), A2 = C.Axis(780, 1760, 850, 1, 9);   // 第 27 条：上一排上提 25，它的括号字不碰下一排叠高的点
    const balls = K.shuffle(JAR1).map(v => ({ v, col: ['sky', 'mint', 'peach', 'pink', 'yellow'][v % 5] }));
    const st = { k: 5, rows: [[], []], pick: null, t0: 0, cur: 5 };
    let r = C.rng(5);
    const grab = (k) => { const idx = []; while (idx.length < k) idx.push(Math.floor(r() * 100)); return idx; };
    const hint = new Val(0, 6), row2V = new Val(0, 6);
    function fill(row, k, n) { st.rows[row] = Array.from({ length: n }, () => K.mean(grab(k).map(i => balls[i].v))); }
    const pg = CP.page({
      sec: 1,
      title: '样本和总体：抓一把，猜整罐',
      lead: '整罐球叫【总体】，抓出来的一把叫【样本】。每把结果会晃，但都围着整罐打转。',
      caps: [
        '罐子里装了 100 个写着数字的球，整罐平均数是 5。这一整罐叫做【总体】。',
        '闭眼抓一把 5 个球，这一把叫做【样本】。算出它的平均数，落到右边数轴上。',
        '连着抓 20 把：每把平均数都不太一样，但全都在【整罐平均数 5 附近】晃悠。',
        '改成每把抓 20 个，再抓 20 把：明显挤紧多了！【每把抓得越多】，猜得就越稳。',
        '拖一拖底部滑杆，改改每把抓几个，看看这堆点会变窄还是变宽。',
      ],
      init() { st.rows = [[], []]; st.k = 5; r = C.rng(5); },
      setStep(s, prev) {
        st.t0 = now(); r = C.rng(5 + s);
        if (s === 0) { st.rows = [[], []]; st.pick = null; }
        if (s === 1) { st.pick = grab(5); st.rows[0] = [K.mean(st.pick.map(i => balls[i].v))]; st.rows[1] = []; }
        if (s === 2) { st.pick = null; fill(0, 5, 20); st.rows[1] = []; }
        if (s >= 3 && prev < 3) { if (!st.rows[0].length) fill(0, 5, 20); fill(1, 20, 20); }
        if (s === 4 && prev < 4) { st.k = 20; }
        row2V.to(s >= 3 ? 1 : 0); hint.to(s === 4 ? 1 : 0, 0.5);
      },
      drag: {
        at: s => s === 4,
        hit: (x, y) => Math.abs(y - 980) < 30 && x > 760 && x < 1780,
        down() { hint.to(0); },
        move(x) { const k = clamp(Math.round(2 + (x - 800) / 940 * 38), 2, 40); if (k !== st.k) { st.k = k; r = C.rng(100 + k); fill(1, k, 20); } },
        cursor: 'ew-resize',
      },
      zone: (x, y, s) => s === 4 && y > 900,
      draw(c, a, t, s) {
        const T = now() - st.t0;
        C.drawJar(c, JX, JY, JW, JH, balls.map((b, i) => ({ ...b, out: false })), { alpha: a, hi: st.pick ? new Set(st.pick) : null });
        text(c, '总体：整罐，平均 5', JX, JY + JH / 2 + 46, { size: 26, weight: 600, alpha: a });
        C.drawAxis(c, A, { step: 1, major: 1, alpha: a * (s >= 1 ? 1 : 0.3), avoid: A.X(5) });
        text(c, s >= 3 ? '每把 5 个' : '每一把的平均数', 780, A.y - 235, { size: 26, align: 'left', alpha: a * (s >= 1 ? 1 : 0), color: K.soft(0.3) });
        C.fulcrum(c, A.X(5), A.y + 6, { k: a, size: 16 });
        const p0 = C.stack(A, st.rows[0], 10, { gap: 1 });
        st.rows[0].forEach((v, i) => { const k = clamp((T - i * 0.08) / 0.4, 0, 1); C.dot(c, I.lerp(JX, p0[i][0], ease(k)), I.lerp(JY - 200, p0[i][1], ease(k)), 10, 'sky', { alpha: a * k, sh: 0, lw: 1.6 }); });
        if (s >= 1 && st.rows[0].length) { const sp = st.rows[0], lo = Math.min(...sp), hi = Math.max(...sp); if (sp.length > 1) C.bracket(c, A.X(lo), A.X(hi), A.y + 64, { up: false, color: 'cobalt', k: a, label: `从 ${fmt(lo, 1)} 到 ${fmt(hi, 1)}`, size: 24 }); }
        const k2 = clamp(row2V.x, 0, 1) * a;
        if (k2 > 0.01) {
          C.drawAxis(c, A2, { step: 1, major: 1, alpha: k2, avoid: A2.X(5) });
          text(c, `每把 ${st.k} 个`, 780, A2.y - 110, { size: 26, align: 'left', alpha: k2, color: K.soft(0.3) });
          C.fulcrum(c, A2.X(5), A2.y + 6, { k: k2, size: 16 });
          // 第 27 条：这一堆叠得太高会顶到上一排括号下的「从 … 到 …」，那就把点缩小一点再叠（位置照旧由数据算）
          let r2 = 10, p1 = C.stack(A2, st.rows[1], r2, { gap: 1 });
          const top1 = Math.min(A2.y, ...p1.map(q => q[1])) - r2;
          if (top1 < A.y + 112) { r2 = Math.max(5, 10 * (A2.y - A.y - 112) / (A2.y - top1)); p1 = C.stack(A2, st.rows[1], r2, { gap: 1 }); }
          st.rows[1].forEach((v, i) => C.dot(c, p1[i][0], p1[i][1], r2, 'mint', { alpha: k2, sh: 0, lw: 1.6 }));
          const sp = st.rows[1]; if (sp.length > 1) { const lo = Math.min(...sp), hi = Math.max(...sp); C.bracket(c, A2.X(lo), A2.X(hi), A2.y + 64, { up: false, color: 'green', k: k2, label: `从 ${fmt(lo, 1)} 到 ${fmt(hi, 1)}`, size: 24 }); }
        }
        if (s === 4) {
          c.save(); c.globalAlpha *= a; c.fillStyle = I.col(I.mix('ink', 'bg', 0.8)); c.fillRect(800, 977, 940, 6);
          const hx = 800 + (st.k - 2) / 38 * 940; const hp = new Path2D(); hp.arc(hx, 980, 18, 0, 7); S.shadow(c, hp, 0.5); c.fillStyle = I.col('yellow'); c.fill(hp); c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.stroke(hp);
          text(c, '每把几个', 700, 982, { size: 24, color: K.soft(0.35), align: 'right' }); c.restore();
          const kh = clamp(hint.x, 0, 1) * a; if (kh > 0.01) P.ghostHand(c, hx - 16 + Math.sin(t * 2) * 30, 976, { alpha: 0.55 * kh, rot: Math.PI / 2 });
        }
      },
    });
    pg.test = { st, balls };
    return pg;
  })();

  // ================================================================ M10-19 高考题：先看后算
  const p19 = (() => {
    const CARDS = [
      { src: '2025 年全国二卷 第 1 题（单选，5 分）', q: '样本数据 2、8、14、16、20 的平均数是多少？', vals: [2, 8, 14, 16, 20], kind: 'mean',
        look: '先看图：把点落到数轴上，平衡支点大概在 12 附近。', calc: '再动笔：(2 + 8 + 14 + 16 + 20) ÷ 5 = 60 ÷ 5 = 12。' },
      { src: '2026 年全国一卷 第 1 题（单选，5 分；据公开卷整理）', q: '样本数据 6、8、4、5、12 的中位数是多少？选项：5、6、8、9。', vals: [6, 8, 4, 5, 12], kind: 'median',
        look: '先看图：排好队是 4、5、6、8、12，正中间就是 6。', calc: '再动笔：一共 5 个数，第 3 个就是中位数 6，选 B。' },
      { src: '2023 年新课标Ⅰ卷 第 9 题（多选，5 分）', q: '一组样本数据 x₁…x₆，x₁ 最小、x₆ 最大。去掉这两个以后：平均数相等？中位数相等？标准差不小于原来？极差不大于原来？', vals: [1, 3, 4, 6, 7, 12], kind: 'trim',
        look: '先看图：砍掉最左最右两个，正中间那俩没动；首尾跨度只会缩水。', calc: '再动笔：中位数仍是第 3、4 个的平均（B 对），极差不会变大（D 对）。选 BD。' },
      { src: '2024 年新课标Ⅱ卷 第 4 题（单选，5 分）', q: '100 块稻田亩产量（千克）的频数表：[900,950) 6，[950,1000) 12，[1000,1050) 18，[1050,1100) 空着，[1100,1150) 24，[1150,1200) 10。哪句对？A 中位数小于 1050；B 低于 1100 的超过 80%；C 极差介于 200 到 300；D 平均值介于 900 到 1000。', vals: null, kind: 'table',
        look: '先看图：空着那段是 100 − 70 = 30 块。前三段才 36 块没过半，中位数 ≥ 1050。', calc: '再动笔：低于 1100 的占 66%；按段中值算平均约 1067；极差在 200 到 300 之间。选 C。' },
    ];
    const st = { st: [0, 0, 0, 0] };
    const POS = [[540, 470], [1380, 470], [540, 790], [1380, 790]], CW = 800, CH = 300;
    const pg = CP.page({
      sec: 3,
      title: '带回去用：高考真题，先看图再动笔',
      lead: '遇到统计题，先在脑子里【画出点图】估个大概，再动笔算。点题卡切换「先看」和「再算」。',
      caps: [''], capY: 9999,
      init() { st.st = [0, 0, 0, 0]; },
      click(x, y) { for (let i = 0; i < 4; i++) if (Math.abs(x - POS[i][0]) < CW / 2 && Math.abs(y - POS[i][1]) < CH / 2) { st.st[i] = (st.st[i] + 1) % 3; return true; } return false; },
      cursor(x, y) { for (let i = 0; i < 4; i++) if (Math.abs(x - POS[i][0]) < CW / 2 && Math.abs(y - POS[i][1]) < CH / 2) return 'pointer'; return null; },
      zone: () => true,
      draw(c, a) {
        CARDS.forEach((Cd, i) => {
          const [x, y] = POS[i], s = st.st[i];
          c.save(); c.globalAlpha *= a;
          card(c, x, y, CW, CH, { fill: s ? 'paper' : 'cream', r: 26, sh: 0.9, seed: 2200 + i });
          text(c, Cd.src, x - CW / 2 + 26, y - CH / 2 + 30, { size: 22, align: 'left', color: K.soft(0.4) });
          K.para(c, Cd.q, x - CW / 2 + 26, y - CH / 2 + 52, CW - 52, { size: i === 3 ? 21 : 26, weight: 600, lh: 1.35 });
          if (s >= 1) {
            if (Cd.vals) {
              // 第 27 条：小点图上提到题目和下面那句之间；「先看 / 再算」那句换成会折行的一段，写在刻度字下面，不压刻度字、不出卡
              const A = C.Axis(x - CW / 2 + 60, x + CW / 2 - 60, y + 40, 0, Math.max(...Cd.vals) + 2);
              C.drawAxis(c, A, { step: 1, major: 5, avoid: Cd.kind === 'mean' ? A.X(12) : null });
              const ps = C.stack(A, Cd.vals, 10, { gap: 1 });
              Cd.vals.forEach((v, j) => C.dot(c, ps[j][0], ps[j][1], 10, Cd.kind === 'trim' && (v === 1 || v === 12) ? 'coral' : 'sky', { sh: 0, lw: 1.6 }));
              if (Cd.kind === 'mean') C.fulcrum(c, A.X(12), A.y + 4, { size: 14 });
              if (Cd.kind === 'median') C.medLine(c, A.X(6), A.y, 40);
              if (Cd.kind === 'trim') C.medLine(c, A.X(5), A.y, 40);
            }
            K.para(c, s === 1 ? Cd.look : Cd.calc, x - CW / 2 + 26, Cd.vals ? y + 94 : y + 70, CW - 52, { size: 21, lh: 1.25, color: s === 1 ? I.mix('cobalt', 'ink', 0.3) : I.mix('green', 'ink', 0.35), weight: 600 });
          } else text(c, '点一下：先看图', x + CW / 2 - 26, y + CH / 2 - 28, { size: 22, align: 'right', color: K.soft(0.45) });
          c.restore();
        });
        text(c, '注：第 3 题图里用 1、3、4、6、7、12 举个例子，帮你直观看到「去掉两头」的效果。', 960, 965, { size: 22, color: K.soft(0.45), alpha: a });
      },
    });
    return pg;
  })();

  return { p0, p1, p2, p3, p3b, p4, p5, p7, p8, p9, p10, p11, p12, p19, BASE, JAR1, JAR_COUNTS };
})();
