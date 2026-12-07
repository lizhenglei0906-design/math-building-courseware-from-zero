// r2 样品新增的公用件：页标题区、星数和门槛、关卡卡片、结算卡、离线声音、第一题演示用的半透明手。
// 规则照计划 B5 / 结构稿「三课共用」：全对 3 星，错 1 题 2 星，错 2 题 1 星；2 星以上开下一关。
// 只用 ink / stage / kit 的 API；画布尺寸仍只在 stage.js 定义。
'use strict';

const PLAY = (() => {
  const S = STAGE, I = INK, K = KIT, { W, H, Val, Vec, Btn, text, card, pill, clamp } = S;

  // ---------------------------------------------------------------- 页标题区：标题一句、说明一句（位置固定，避开左上节签和右上关卡条）
  function head(c, a, title, lines = [], { x = 130, y = 158, maxW = 1660 } = {}) {
    K.fade(c, K.seg(a, 0.15, 0.55), () => K.mtext(c, title, x, y, { size: 48, weight: 600, align: 'left' }));
    lines.forEach((ln, i) => K.fade(c, K.seg(a, 0.3 + i * 0.1, 0.75 + i * 0.1), () => {
      if (Array.isArray(ln)) S.rich(c, x, y + 58 + i * 46, ln, 32, { align: 'left' });
      // 说明句里的关键字（【】）：字压成墨色，底下浅黄马克笔，页面长出来以后再划
      else K.mtext(c, ln, x, y + 58 + i * 46, { size: 32, align: 'left', color: K.soft(0.22), k: K.seg(a, 0.8, 1.0) });
    }));
  }

  // ---------------------------------------------------------------- 星数和门槛
  const RULE = {
    stars: wrong => wrong <= 0 ? 3 : wrong === 1 ? 2 : wrong === 2 ? 1 : 0,
    pass: 2,
    text: n => `一共 ${n} 题：全对拿 3 颗星，错 1 题拿 2 颗星，错 2 题拿 1 颗星。拿到 2 颗星就能解锁下一关。`,
  };
  // 每关最好成绩存在这台电脑的浏览器里（换电脑、清缓存就没了）
  function store(key, n) {
    let best = Array(n).fill(0), open = Array(n).fill(0);
    try {
      const v = JSON.parse(localStorage.getItem(key) || 'null');
      if (v && Array.isArray(v.best)) { best = v.best.slice(0, n).concat(Array(Math.max(0, n - v.best.length)).fill(0)); open = (v.open || []).slice(0, n).concat(Array(Math.max(0, n - (v.open || []).length)).fill(0)); }
    } catch (_) {}
    open[0] = 1;
    const save = () => { try { localStorage.setItem(key, JSON.stringify({ best, open })); } catch (_) {} };
    return {
      best: i => best[i], isOpen: i => !!open[i],
      record(i, s) { best[i] = Math.max(best[i], s); if (s >= RULE.pass && i + 1 < n) open[i + 1] = 1; save(); },
      unlock(i) { if (i < n) { open[i] = 1; save(); } },
      reset() { best = Array(n).fill(0); open = Array(n).fill(0); open[0] = 1; save(); },
      get total() { return best.reduce((s, v) => s + v, 0); },
    };
  }

  // ---------------------------------------------------------------- 离线声音：浏览器现场合成，不用文件、不联网
  const SND = {
    on: true, ctx: null,
    _ctx() {
      if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; this.ctx = new A(); }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    _tone(t0, f, dur, { type = 'triangle', vol = 0.16, glide = 0 } = {}) {
      const c = this.ctx, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (glide) o.frequency.exponentialRampToValueAtTime(f * glide, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    },
    // 对了：一声短的「叮—咚」，往上走
    ok() {
      if (!this.on || !this._ctx()) return; const t = this.ctx.currentTime + 0.01;
      this._tone(t, 659.25, 0.16); this._tone(t + 0.09, 987.77, 0.26);
    },
    // 过关：四个音往上的一串，最后一个拖长一点
    pass() {
      if (!this.on || !this._ctx()) return; const t = this.ctx.currentTime + 0.01;
      [523.25, 659.25, 783.99].forEach((f, i) => this._tone(t + i * 0.11, f, 0.2, { vol: 0.14 }));
      this._tone(t + 0.33, 1046.5, 0.7, { vol: 0.15 }); this._tone(t + 0.33, 523.25, 0.7, { type: 'sine', vol: 0.06 });
    },
    // 没对上：默认不出声；页面稿里的第二种做法是一声很轻、往下滑的低音（试玩定），用 ?soft=1 打开
    soft() {
      if (!this.on || !SOFT_WRONG || !this._ctx()) return; const t = this.ctx.currentTime + 0.01;
      this._tone(t, 330, 0.22, { type: 'sine', vol: 0.05, glide: 0.85 });
    },
  };
  const SOFT_WRONG = /[?&]soft=1/.test(location.search);
  // 声音开关：一只小喇叭（大人用）
  class SoundBtn {
    constructor(x, y) { this.x = x; this.y = y; this.vis = new Val(0, 10, 0.62); this.t0 = -9; }
    hit(x, y) { return this.vis.target > 0.5 && Math.hypot(x - this.x, y - this.y) < 40; }
    flip() { SND.on = !SND.on; this.t0 = S.clock.now; if (SND.on) SND.ok(); }
    draw(c) {
      const v = Math.max(0, this.vis.x); if (v < 0.01) return;
      const [sx, sy] = S.squashAt(this.t0, 0.45, 0.2);
      c.save(); c.translate(this.x, this.y); c.scale(v * sx, v * sy);
      card(c, 0, 0, 76, 76, { fill: SND.on ? 'cream' : 'paper', r: 38, sh: 0.6, lw: 2.6, seed: 901 });
      c.lineWidth = 3; c.strokeStyle = I.col('ink'); c.lineJoin = 'round'; c.fillStyle = I.col(SND.on ? 'yellow' : 'paper');
      c.beginPath(); c.moveTo(-18, -8); c.lineTo(-8, -8); c.lineTo(4, -18); c.lineTo(4, 18); c.lineTo(-8, 8); c.lineTo(-18, 8); c.closePath(); c.fill(); c.stroke();
      if (SND.on) { c.beginPath(); c.arc(6, 0, 10, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(6, 0, 18, -0.9, 0.9); c.stroke(); }
      else { c.beginPath(); c.moveTo(10, -9); c.lineTo(24, 9); c.moveTo(24, -9); c.lineTo(10, 9); c.stroke(); }
      c.restore();
    }
  }

  // ---------------------------------------------------------------- 一排星（结算卡上一颗一颗弹出来）
  function stars(c, x, y, n, got, { r = 34, gap = 92, t0 = null, d = 0.28 } = {}) {
    for (let i = 0; i < n; i++) {
      const sx = x + (i - (n - 1) / 2) * gap;
      if (i < got) {
        const k = t0 == null ? 1 : I.backOut(clamp((S.clock.now - t0 - i * d) / 0.35, 0, 1));
        if (k < 1) drawHollow(c, sx, y, r);
        K.drawStar(c, sx, y, r, 'yellow', 920 + i, k);
      } else drawHollow(c, sx, y, r);
    }
  }
  function drawHollow(c, x, y, r) {
    c.save(); c.translate(x, y);
    I.poly(c, K.starPts(r), { fill: 'paper', line: I.mix('ink', 'bg', 0.55), lw: 2.4, seed: 930 });
    c.restore();
  }

  // ---------------------------------------------------------------- 盖在游戏上的卡（关卡卡片、结算卡、总结卡共用）：从中间长出来，底下的游戏淡下去
  class Sheet {
    constructor() { this.vis = new Val(0, 8, 0.72); this.kind = null; this.t0 = -9; this.data = null; }
    open(kind, data, d = 0) { this.kind = kind; this.data = data; this.t0 = S.clock.now + d; this.vis.to(1, d); }
    close() { this.vis.to(0); }
    get up() { return this.vis.target > 0.5; }
    // 画底：一层和纸面同色的薄纱（不模糊、不渐变），再画卡
    frame(c, a, w, h, { y = 560, fill = 'paper', seed = 940 } = {}) {
      const v = clamp(this.vis.x, 0, 1.2) * a; if (v < 0.01) return null;
      // 第 27 条：薄纱加厚到 0.93，卡边不再从底下游戏的淡字、淡图上压过去（底下几乎看不见了）
      c.save(); c.globalAlpha *= Math.min(1, v) * 0.93; c.fillStyle = I.col('bg'); c.fillRect(0, 0, W, H); c.restore();
      c.save(); c.translate(W / 2, y); const sc = 0.6 + 0.4 * Math.min(1.1, v); c.scale(sc, sc); c.globalAlpha *= Math.min(1, v * 1.4);
      card(c, 0, 0, w, h, { fill, r: 34, sh: 1.6, seed });
      return { done: () => c.restore(), v };
    }
  }

  // ---------------------------------------------------------------- 半透明的手：第一题自动演示用（干净线、不画五官）
  // rot：手掌朝哪边伸（默认往下；−π/2 往右，π 往上）。第 27 条：滑杆、轴上的点下面有刻度字时，手掌改朝旁边伸，不压字
  function ghostHand(c, x, y, { press = 0, alpha = 0.55, rot = 0 } = {}) {
    if (alpha < 0.01) return;
    c.save(); c.globalAlpha *= alpha; c.translate(x, y); if (rot) c.rotate(rot); const s = 1 - press * 0.12; c.scale(s, s);
    c.lineWidth = 3.2; c.strokeStyle = I.col('ink'); c.lineJoin = 'round'; c.fillStyle = I.col('cream');
    // 食指指尖在 (0, 0)
    c.beginPath(); c.roundRect(-9, -2, 18, 62, 9); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-34, 40, 74, 70, 24); c.fill(); c.stroke();
    for (const fx of [14, 30]) { c.beginPath(); c.roundRect(fx - 8, 30, 16, 30, 8); c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(-36, 70, 10, 20, 0.5, 0, 7); c.fill(); c.stroke();
    if (press > 0.3) { c.strokeStyle = I.col('sky'); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 22 + press * 14, 0, 7); c.stroke(); }
    c.restore();
  }

  // ---------------------------------------------------------------- 小工具：按时间排的补间（转固定角度这类几何动作用定长曲线，不用弹簧）
  class Tween {
    constructor(x = 0) { this.x = x; this.a = x; this.b = x; this.t0 = 0; this.dur = 0; this.ease = I.easeIO; }
    to(b, dur, ease = I.easeIO, d = 0) { this.a = this.value; this.b = b; this.t0 = S.clock.now + d; this.dur = Math.max(1e-3, dur); this.ease = ease; return this; }
    snap(x) { this.a = this.b = x; this.dur = 0; return this; }
    get value() { if (!this.dur) return this.b; const k = clamp((S.clock.now - this.t0) / this.dur, 0, 1); return this.a + (this.b - this.a) * this.ease(k); }
    get done() { return !this.dur || S.clock.now >= this.t0 + this.dur; }
  }
  // 顺序脚本：at(秒, 函数) 按画面时钟排（和补间、弹簧同一个钟）；页面在 update 里调 tick()；换题、离页时 cancel()
  function script() {
    let tasks = [];
    return {
      at(sec, f) { tasks.push({ t: S.clock.now + sec, f }); tasks.sort((a, b) => a.t - b.t); },
      tick() { while (tasks.length && tasks[0].t <= S.clock.now) { const k = tasks.shift(); k.f(); } },
      cancel() { tasks = []; },
      get busy() { return tasks.length > 0; },
    };
  }

  return { head, RULE, store, SND, SoundBtn, stars, drawHollow, Sheet, ghostHand, Tween, script };
})();
