// 三课挂到壳上：页序按结构稿 r2（F04 14 页、M10 19 页、H09 17 页）。四段节签：这节课讲什么 / 先看明白 / 练一练 / 带回去。
// 封面课卡的图示：数学大厦 44 个模块动图（已拍板），用素材包原代码按课卡尺寸逐帧重渲的帧表，卡上按时间放，就是会动的。
'use strict';

(() => {
  const K = KIT, SEC = ['这节课讲什么', '先看明白', '练一练', '带回去'];
  // 帧表：build/render_cover.py 生成（48 帧，一圈 4 秒，每帧 732 × 450，8 列）
  const FR = { n: 48, cols: 8, w: 732, h: 450, loop: 4 };
  function thumbOf(id) {
    const img = new Image(); img.src = `assets/${id}-cover-frames.webp`;
    return (c, t) => {
      if (!img.complete || !img.naturalWidth) return;
      const i = Math.floor(((t % FR.loop) / FR.loop) * FR.n) % FR.n;
      c.drawImage(img, (i % FR.cols) * FR.w, Math.floor(i / FR.cols) * FR.h, FR.w, FR.h, -244, -150, 488, 300);
    };
  }
  const tag = { mint: 'mint', peach: 'peach', lilac: 'lilac' };
  // 加练入口：链到数学大厦应用里已有的游戏（不改源工程），挂在训练页标题区右边
  function addExtra(page, name, hash, color) {
    const b = K.gameBtn({ x: 1600, y: 178, name, hash, color });
    page.btns = page.btns.concat([b]);         // 另起一个数组：页面自己的「全部按钮收起」不会把它也收起
    const oe = page.enter; page.enter = function (d, prev) { b.show(true, (d || 0) + 0.6); return oe.call(page, d, prev); };
  }
  addExtra(F04TURN, '转好再接', 'f04', 'mint');
  if (typeof H09G !== 'undefined') addExtra(H09G.GUESS, '搬一搬，转一转', 'h09', 'lilac');

  // ---------------------------------------------------------------- F04
  const A = F04P;
  const f04ov = OVERVIEW.make({
    title: '练一练：4 个小游戏',
    lead: '每个游戏专练一种空间感。点卡片直接玩，点下面的数字可以选关。',
    sound: true,
    games: [
      { name: '照着摆一样', what: '记住东西摆在哪儿，照着摆出一样的。', tag: '练「说清位置」· 适合 3–7 岁', page: F04PLACE, anim: (c, x, y, t) => A.skillAnim(c, 0, x, y, t, 0.7) },
      { name: '转一转，认出来', what: '在脑子里把图形转过来认出它，分清转和翻。', tag: '练「脑子里转图」· 适合 4–9 岁', page: F04TURN, levels: 8, main: 6, anim: (c, x, y, t) => A.skillAnim(c, 1, x, y, t, 0.8) },
      { name: '拼一拼，正好装满', what: '用几块积木把框填满，先想好再放进去。', tag: '练「拼和拆」· 适合 3–9 岁', page: F04FILL, anim: (c, x, y, t) => A.skillAnim(c, 2, x, y, t, 0.8) },
      { name: '换个位置看', what: '坐到别人座位上想想：他看见什么、哪边是他的左右。', tag: '练「换角度看」· 适合 5–9 岁', page: F04VIEW, anim: (c, x, y, t) => A.skillAnim(c, 3, x, y, t, 0.8) },
    ],
  });
  const f04 = K.lesson({
    id: 'f04', title: '形状与空间感｜在脑子里摆一摆、转一转、换个角度看', color: 'mint', secNames: SEC,
    pages: [A.p0, A.p1, A.p2, A.p2b, A.p3, A.p4, A.p5, A.p6, A.p7, A.p8, f04ov, F04PLACE, F04TURN, F04FILL, F04VIEW, A.p14],
    thumb: thumbOf('F04'),
  });
  DECK.register(f04);

  // ---------------------------------------------------------------- M10、H09（各自的文件里挂）
  if (window.M10LESSON) DECK.register(window.M10LESSON(SEC, thumbOf('M10')));
  if (window.H09LESSON) DECK.register(window.H09LESSON(SEC, thumbOf('H09')));
  void tag;
})();
