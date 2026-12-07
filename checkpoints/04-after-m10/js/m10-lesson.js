// M10 挂课：19 页，页序按结构稿 r2。
'use strict';

window.M10LESSON = (SEC, thumb) => {
  const K = KIT, C = M10C, P = M10P, G = M10G, I = INK;
  const mini = (vals, extra) => (c, x, y) => {
    const A = C.Axis(x - 130, x + 130, y + 50, 0, 12); C.drawAxis(c, A, { labels: false, step: 1, major: 4 });
    const ps = C.stack(A, vals, 8); vals.forEach((v, i) => C.dot(c, ps[i][0], ps[i][1], 8, 'sky', { sh: 0, lw: 1.2 }));
    if (extra) extra(c, A);
  };
  const ov = OVERVIEW.make({
    title: '练一练：5 个小游戏',
    lead: '每个游戏专练一个直觉。点卡片直接玩，点下面的数字可以选关。',
    games: [
      { name: '估一估', what: '先不算数，凭眼力估出平均数在哪、散得多开。', tag: '用到：点图、平均数、标准差', page: G.EST, anim: mini([3, 4, 4, 5, 5, 5, 6, 6, 7], (c, A) => C.fulcrum(c, A.X(5), A.y + 4, { size: 12 })) },
      { name: '配一配', what: '摸清平均数、中位数、标准差各自管哪一块。', tag: '用到：平均数、中位数、标准差', page: G.MATCH, anim: mini([2, 3, 3, 4, 4, 4, 5, 11], (c, A) => C.medLine(c, A.X(4), A.y, 50)) },
      { name: '变一变', what: '整组数一起变，四个指标怎么跟着动？', tag: '用到：平均数、中位数、极差、方差', page: G.CHANGE, anim: (c, x, y) => { STAGE.pill(c, '每个数都乘 2', x, y - 10, { size: 26, fill: 'cream' }); } },
      { name: '抓一抓', what: '从手里这一把猜整罐，心里有数会差多远。', tag: '用到：样本和总体', page: G.GRAB, anim: (c, x, y) => C.drawJar(c, x, y + 10, 150, 150, P.JAR1.slice(0, 30).map(v => ({ v })), {}) },
      { name: '选一选', what: '碰上生活里的真实问题，先想清楚该看哪个数。', tag: '用到：五个指标、中位数、样本', page: G.PICK, anim: (c, x, y) => { STAGE.pill(c, '该看什么？', x, y - 10, { size: 26, fill: 'cream' }); } },
    ],
  });
  void I; void K;
  return KIT.lesson({
    id: 'm10', title: '看懂一批数据｜既看大概在哪儿，也看稳不稳、散不散', color: 'peach', secNames: SEC,
    pages: [P.p0, P.p1, P.p2, P.p3, P.p3b, P.p4, P.p5, M10MED, P.p7, P.p8, P.p9, P.p10, P.p11, P.p12, ov, G.EST, G.MATCH, G.CHANGE, G.GRAB, G.PICK, P.p19],
    thumb,
  });
};
