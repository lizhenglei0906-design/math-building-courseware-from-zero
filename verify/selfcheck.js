#!/usr/bin/env node
/**
 * 数学大厦 · 课堂课件独立确定性自检脚本（零外部依赖，仅需 Node.js >= 18）
 * 用法：
 *   node verify/selfcheck.js --stage=core --dir=<项目目录>
 *   node verify/selfcheck.js --stage=f04  --dir=<项目目录>
 *   node verify/selfcheck.js --stage=m10  --dir=<项目目录>
 *   node verify/selfcheck.js --stage=h09  --dir=<项目目录>
 *   node verify/selfcheck.js --stage=all  --dir=<项目目录>
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const args = Object.fromEntries(
  process.argv.slice(2).map(s => {
    const m = /^--([^=]+)=(.*)$/.exec(s);
    return m ? [m[1], m[2]] : [s.replace(/^--/, ''), true];
  })
);
const stage = String(args.stage || 'all').toLowerCase();
const dir = path.resolve(String(args.dir || '.'));

const FILES = {
  core: ['ink.js', 'stage.js', 'deck.js', 'kit.js', 'play.js', 'cp.js', 'game.js', 'overview.js'],
  f04: ['f04-shapes.js', 'f04-draw.js', 'f04-pages.js', 'f04-place.js', 'f04-turn.js', 'f04-fill.js', 'f04-view.js'],
  m10: ['m10-common.js', 'm10-pages.js', 'm10-median.js', 'm10-games.js', 'm10-lesson.js'],
  h09: ['h09-common.js', 'h09-pages.js', 'h09-games.js'],
  all: ['lessons.js'],
};

const NEED = {
  core: [...FILES.core],
  f04: [...FILES.core, ...FILES.f04],
  m10: [...FILES.core, ...FILES.m10],
  h09: [...FILES.core, ...FILES.h09],
  all: [...FILES.core, ...FILES.f04, ...FILES.m10, ...FILES.h09, ...FILES.all],
};
if (!NEED[stage]) {
  console.error(`未知 --stage=${stage}，可选：core | f04 | m10 | h09 | all`);
  process.exit(2);
}

let pass = 0, fail = 0;
function check(name, cond, detail = '') {
  if (cond) {
    pass++;
    console.log(`  [PASS] ${name}${detail ? ' (' + detail + ')' : ''}`);
  } else {
    fail++;
    console.error(`  [FAIL] ${name}${detail ? ' -> ' + detail : ''}`);
  }
}

console.log(`\n=== 数学大厦课件自检 · stage=${stage} · dir=${dir} ===`);

// 1. 文件存在与语法检查 + 风格红线静态扫描
const sources = {};
const forbiddenHits = [];
const badBrackets = [];
const leakedCodes = [];

for (const fn of NEED[stage]) {
  const fp = path.join(dir, 'js', fn);
  const exists = fs.existsSync(fp);
  if (!exists) {
    check(`文件存在 js/${fn}`, false, '缺失');
    continue;
  }
  const src = fs.readFileSync(fp, 'utf8');
  sources[fn] = src;
  let syntaxOk = true, synErr = '';
  try {
    new vm.Script(src, { filename: fn });
  } catch (e) {
    syntaxOk = false; synErr = e.message;
  }
  check(`语法校验 js/${fn}`, syntaxOk, synErr);

  // 禁止渐变与模糊阴影（specs/01）
  if (/\b(shadowBlur|createLinearGradient|createRadialGradient)\b/.test(src)) {
    forbiddenHits.push(fn);
  }
  // 检查关键字【】是否成对闭合（排除 kit.js 自身解析器里的单字符字面量）
  if (fn !== 'kit.js') {
    const openN = (src.match(/【/g) || []).length;
    const closeN = (src.match(/】/g) || []).length;
    if (openN !== closeN) badBrackets.push(`${fn}(【:${openN},】:${closeN})`);
  }

  // 检查用户可见文案中是否漏出模块编号 F04/M10/H09（忽略代码注释和内部 id/key）
  const lines = src.split('\n');
  lines.forEach((ln, idx) => {
    const codePart = ln.replace(/\/\/.*$/, '');
    if (/(title|lead|body|say|name|what|add)\s*:\s*['"`][^'"`]*\b(F04|M10|H09)\b/.test(codePart)) {
      leakedCodes.push(`${fn}:${idx + 1}`);
    }
  });
}

check('美术红线：禁止模糊阴影与渐变（shadowBlur / LinearGradient）', forbiddenHits.length === 0, forbiddenHits.join(', '));
check('文案红线：关键字马克笔【】全部成对闭合', badBrackets.length === 0, badBrackets.join(', '));
check('文案红线：页面可见文案中不出现 F04/M10/H09 模块编号', leakedCodes.length === 0, leakedCodes.join(', '));

// 2. 无头 VM 装载检查：验证核心色板、API、数学公式与随机题生成
function makeMockCtx() {
  return {
    save() {}, restore() {}, translate() {}, scale() {}, rotate() {}, setTransform() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, rect() {}, roundRect() {},
    quadraticCurveTo() {}, bezierCurveTo() {}, fill() {}, stroke() {}, clip() {}, fillRect() {}, strokeRect() {},
    clearRect() {}, setLineDash() {}, drawImage() {}, fillText() {},
    measureText: s => ({ width: String(s).length * 22 }),
    createPattern: () => ({ setTransform() {} }),
  };
}
const fakeCanvas = () => ({
  style: {}, width: 1920, height: 1080,
  getContext: () => makeMockCtx(),
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1920, height: 1080 }),
  setPointerCapture() {},
});
const storageMap = new Map();
const ctxObj = {
  console, Math, Date, Array, Object, Number, String, Boolean, Set, Map, RegExp, Error, JSON,
  parseInt, parseFloat, isNaN, isFinite, decodeURIComponent, encodeURIComponent,
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0,
  setTimeout: () => 0,
  Path2D: class Path2D { arc() {} rect() {} moveTo() {} lineTo() {} closePath() {} quadraticCurveTo() {} },
  DOMMatrix: class DOMMatrix { scale() { return this; } },
  Image: class Image { constructor() { this.complete = false; this.naturalWidth = 0; } },
  location: { pathname: '/课堂/F04、M10、H09 完整课 r2/index.html', search: '', hash: '' },
  history: { replaceState() {} },
  localStorage: {
    getItem: k => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => storageMap.set(k, String(v)),
    clear: () => storageMap.clear(),
  },
  document: {
    getElementById: () => fakeCanvas(),
    createElement: () => fakeCanvas(),
    fonts: { load: () => Promise.resolve(), ready: Promise.resolve() },
    body: { classList: { add() {} } },
  },
  window: null,
};
ctxObj.window = ctxObj;
ctxObj.window.innerWidth = 1920;
ctxObj.window.innerHeight = 1080;
ctxObj.window.devicePixelRatio = 2;
ctxObj.window.addEventListener = () => {};
ctxObj.window.open = () => {};

const vmCtx = vm.createContext(ctxObj);
let loadOk = true, loadErr = '';
for (const fn of NEED[stage]) {
  if (!sources[fn]) { loadOk = false; break; }
  try {
    vm.runInContext(sources[fn], vmCtx, { filename: fn });
  } catch (e) {
    loadOk = false; loadErr = `${fn}: ${e.message}`; break;
  }
}
check('无头沙盒装载全部目标脚本无运行时异常', loadOk, loadErr);

if (loadOk) {
  // Core assertions
  const coreRes = vm.runInContext(`(() => {
    const P = INK.PAL;
    const palOk = P.bg === '#FFFCF6' && P.ink === '#25214A' && P.yellow === '#FFD234' &&
      P.cobalt === '#2F5BFF' && P.coral === '#FF5A5F' && P.cream === '#FFF0C2';
    const dimOk = STAGE.W === 1920 && STAGE.H === 1080;
    const stars = [0, 1, 2, 3].map(w => PLAY.RULE.stars(w)).join(',');
    const url = KIT.gameURL('f04');
    const meanOk = KIT.mean([2, 3, 5, 6, 9]) === 5 && KIT.variance([2, 3, 5, 6, 9]) === 6 && KIT.range([2, 3, 5, 6, 9]) === 7;
    return { palOk, dimOk, stars, url, meanOk, hasCP: typeof CP.page === 'function', hasGAME: typeof GAME.make === 'function' };
  })()`, vmCtx);
  check('底座色板 INK.PAL 精确匹配 L61 规范', coreRes.palOk);
  check('唯一画布定义 STAGE.W=1920, STAGE.H=1080', coreRes.dimOk);
  check('星数门槛 PLAY.RULE.stars(0..3) === 3,2,1,0', coreRes.stars === '3,2,1,0', coreRes.stars);
  check('加练路径 KIT.gameURL 在 /课堂/ 下解析为 ../../F04/...', coreRes.url.startsWith('../../F04/'), coreRes.url);
  check('统计内核 KIT.mean/variance/range 算例正确', coreRes.meanOk);
  check('CP.page 与 GAME.make 壳导出完整', coreRes.hasCP && coreRes.hasGAME);

  if (stage === 'f04' || stage === 'all') {
    const fRes = vm.runInContext(`(() => {
      const pagesOk = !!(F04P.p0 && F04P.p1 && F04P.p2 && F04P.p2b && F04P.p3 && F04P.p8 && F04P.p14);
      const X = F04FILL.test.fill;
      let tanOk = true;
      for (const fig of X.FIGS) {
        let A = 0;
        for (const s of fig) {
          const p = s.p;
          let a0 = 0;
          for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; a0 += a[0] * b[1] - b[0] * a[1]; }
          A += Math.abs(a0) / 2;
          if (!X.solveSlot(s.t, s.p)) tanOk = false;
        }
        if (Math.abs(A - 16) > 1e-9) tanOk = false;
      }
      let turnOk = true;
      for (let lv = 0; lv < 8; lv++) for (let i = 0; i < 20; i++) {
        if (F04TURN.test.gen(lv).cands.filter(o => o.ok).length !== 1) turnOk = false;
      }
      return { pagesOk, tanOk, turnOk };
    })()`, vmCtx);
    check('F04 页面齐全（含开场总览 p0 与高考物理深度页 p2b）', fRes.pagesOk);
    check('F04 拼一拼：全部七巧板总面积=16且每块有解', fRes.tanOk);
    check('F04 转一转：8关随机出题均恰有1个正确答案', fRes.turnOk);
  }

  if (stage === 'm10' || stage === 'all') {
    const mRes = vm.runInContext(`(() => {
      const pagesOk = !!(M10P.p0 && M10P.p1 && M10P.p2 && M10P.p3 && M10P.p3b && M10P.p12 && M10P.p19 && typeof M10MED === 'object');
      const jarOk = M10P.JAR1.length === 100 && KIT.mean(M10P.JAR1) === 5 && KIT.sd(M10P.JAR1) === 2;
      const examOk = KIT.mean([2, 8, 14, 16, 20]) === 12 && KIT.median([6, 8, 4, 5, 12]) === 6;
      let chOk = true;
      for (let lv = 0; lv < 5; lv++) for (let i = 0; i < 30; i++) {
        const q = M10G.CHANGE.test.change.gen(lv);
        let w = q.v; q.cards.forEach(c => { w = c.f(w); });
        const s0 = [KIT.mean(q.v), KIT.median(q.v), KIT.range(q.v), KIT.variance(q.v)];
        const s1 = [KIT.mean(w), KIT.median(w), KIT.range(w), KIT.variance(w)];
        const d = s0.map((x, j) => Math.abs(s1[j] - x) < 1e-9 ? 1 : s1[j] > x ? 0 : 2);
        if (d.join() !== q.ans.join()) chOk = false;
      }
      return { pagesOk, jarOk, examOk, chOk };
    })()`, vmCtx);
    check('M10 页面齐全（含开场总览 p0 与高考/AI 深度页 p3b）', mRes.pagesOk);
    check('M10 罐子总体：100 球，平均=5，标准差=2', mRes.jarOk);
    check('M10 高考真题数值验算（2025均值12、2026中位数6）', mRes.examOk);
    check('M10 变一变：随机 150 题四指标变化方向独立验算一致', mRes.chOk);
  }

  if (stage === 'h09' || stage === 'all') {
    const hRes = vm.runInContext(`(() => {
      const pagesOk = !!(H09P.p0 && H09P.p1 && H09P.p2 && H09P.p3 && H09P.p3b && H09P.p11 && H09P.p17);
      const z1 = H9C.mul([3, 1], [0, 1]), z2 = H9C.mul(z1, [0, 1]), prod = H9C.mul([3, 2], [3, -2]);
      const mathOk = H9C.eq(z1, [-1, 3]) && H9C.eq(z2, [-3, -1]) && H9C.eq(prod, [13, 0]) && H9C.fz(z1) === '−1 + 3i';
      let rtOk = true;
      const R = H09G.ROUTE.test.route;
      for (let lv = 0; lv < 5; lv++) for (let i = 0; i < 20; i++) {
        const q = R.gen(lv); let z = q.s; q.path.forEach(oi => { z = R.ALL[oi][2](z); });
        if (!H9C.eq(z, q.t) || q.path.length !== q.k) rtOk = false;
      }
      return { pagesOk, mathOk, rtOk };
    })()`, vmCtx);
    check('H09 页面齐全（含开场总览 p0 与难题/物理深度页 p3b）', hRes.pagesOk);
    check('H09 复数运算与 U+2212 写法：(3+i)i=−1+3i，(3+2i)(3−2i)=13', hRes.mathOk);
    check('H09 送到目标：随机 100 题 BFS 最短路径可达终点', hRes.rtOk);
  }

  if (stage === 'all') {
    const counts = vm.runInContext(`DECK.LESSONS.map(L => L.id + ':' + L.slides.length).join(',')`, vmCtx);
    check('三课总装页数精确为 f04:16,m10:21,h09:19（共 56 页）', counts === 'f04:16,m10:21,h09:19', counts);

    const hasIndex = fs.existsSync(path.join(dir, 'index.html'));
    const fontsCss = path.join(dir, 'css', 'fonts.css');
    const hasFont = fs.existsSync(fontsCss) && fs.readFileSync(fontsCss, 'utf8').includes('LXGW WenKai');
    const coverOk = ['F04', 'M10', 'H09'].every(id => fs.existsSync(path.join(dir, 'assets', `${id}-cover-frames.webp`)));
    check('入口 index.html 存在', hasIndex);
    check('字体子集 css/fonts.css 含 LXGW WenKai', hasFont);
    check('三课 48 帧封面动图 assets/*-cover-frames.webp 齐全', coverOk);
  }
}

console.log(`\n结果：${pass} 通过 / ${fail} 失败\n`);
process.exit(fail === 0 ? 0 : 1);
