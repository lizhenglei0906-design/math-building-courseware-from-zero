# 任务 05 豆包提示词 · 第三课「复数与复平面」（独立对话 5 · 共 4 轮）

> **操作方式**：新开一个满血豆包对话，附上本目录的 `DESIGN.md`（若为新工作目录，先拉取仓库 `checkpoints/02-core-engine/js/` 与 `assets/css/`），按以下 4 轮推进。

---

## 第 1 轮：搭复平面小件 + 完成开场 5 页（含 `p0` 总览、`p3` 真题与 `p3b` 几何最值/物理交流电页）

```text
现在进入【任务 05：第三课「复数与复平面」】（共 19 页、4 个训练游戏，默认静音）。
先准备好底座：若当前工作目录还没有底座代码，请先从仓库（Gitee: https://gitee.com/DaLei_Edu/math-building-courseware-from-zero ，镜像 GitHub: https://github.com/lizhenglei0906-design/math-building-courseware-from-zero）拉取 `checkpoints/02-core-engine/js/` 到 `js/`，并复制 `assets/css/` 到 `css/`。

请先阅读仓库中的：
- 规范：`specs/02-motion-and-math-rules.md`、`specs/03-copy-keywords-and-layout.md`
- 活样本：`samples/03-precise-math-physics.html`（重点看双旋转矢量交流电波写法）

对照《任务 05 DESIGN.md》，本轮完成：
1. 编写 `js/h09-common.js`（导出 `H9C`：复数四则与共轭/模、标准 U+2212 减号写法 fz、象限 quad/QN、复平面 Plane/drawPlane 含 `near` 刻度避让、arrowZ、dotZ 含 `labelAt` 智能选角、`clipOutNums` 抠空刻度字、flag/starAt/sup）；
2. 编写 `js/h09-pages.js` 前 5 页：
   - `p0` 开场全局总览（复平面乘 i 转 90° 与右侧胶囊留足间距、高考/向量三角/物理三行胶囊、三步路线）
   - `p1` 复数是什么（老数轴 → x×x=−1 → i 站正上方 → 拖拽平面点）
   - `p2` 复数有什么用（旋转缩放 / 代数基本定理与欧拉公式混脸熟 / 转圈点拉波 / 电路信号）
   - `p3` 高考真题表（2023–2025 五道已核 5 分单选）
   - `p3b` 不止 5 分送分题（复平面圆 `|z − z₀| = r` 找最短/最长距离、复数乘法角度相加 `α + β`、物理交流电相差 90° 双旋转矢量波）。

特别注意零重叠：`p3b` Card 1 顶部文字放 `y - 96`，纵轴箭头停在文字下方 ≥ 30px，`最短`/`最长` 标在圆外侧不压圆线。
```

---

## 第 2 轮：补齐概念互动页与带回去真题页（`p4`–`p11`、`p17`）

```text
继续补齐 `js/h09-pages.js` 剩余全部页面并导出 `H09P`（含 `p0, p1, p2, p3, p3b, p4, p5, p6, p7, p8, p9, p10, p11, p17, PL, wave`）：
- `p4` 老数轴：加平移、乘伸缩、乘 −1 转半圈（只画上半圈弧不压刻度字）+ 底部滑杆拖动
- `p5` 什么动作做两次等于乘 −1（拆成两次逆时针转 90° 引出 i，配「再乘一次 i」按钮）
- `p6` 复平面：实部、虚部、模、象限实时拖拽
- `p7` 复数相加：箭头首尾相接 + 三角形整体平移（`clipOutNums` 避刻度字）
- `p8` 乘 i 逆时针转 90°：先点格子猜落点，再演示 `(3+i)×i = −1+3i`、再乘一次到 `−3−i`，对比错误对调 `1+3i`
- `p9` 取共轭上下翻折 vs 乘 −1 转半圈 + `z × z̄ = |z|² = 13`
- `p10` 拓展：乘任意复数 `w = 1 + i` 整张格子纸边转 45° 边放大 √2 倍（`clipOutNums` 避刻度字）
- `p11` 选看：拖拽圆上点实时画正弦波
- `p17` 带回去用：4 道高考复数真题卡，点击切换「先看图」/「再动笔」。

完成后用 `node --check js/h09-pages.js` 检查语法。
```

---

## 第 3 轮：实现 4 个训练游戏与挂课组装（`h09-games.js`）

```text
请先阅读 `specs/04-game-and-audio-rules.md`，编写 `js/h09-games.js`（导出 `H09G = { DOT, GUESS, ROUTE, READ }` 并挂载 `window.H09LESSON`，全部 `sound: false`）：
1. `DOT` 点一点（6 关）：看式子点位置、看位置选式子、象限/模/共轭/乘 i 条件反射；
2. `GUESS` 先猜再看（6 关）：给起点和一串操作牌（+w、×i、×−1、共轭等），先在复平面猜落点再逐牌演过去；
3. `ROUTE` 送到目标（5 关）：用 BFS 严格算出起点到终点的最少操作步数 `k` 与真实路径 `path`，玩家用最少步把小旗送到星星（暴露 `test.route.{gen,ALL}` 供自检验证）；
4. `READ` 先看图，再算（5 关）：高考复数小题结构随机生成，选项互不重复；
5. `window.H09LESSON`：组装总览页 + 全部 19 页 `[p0, p1, p2, p3, p3b, p4..p11, ov, DOT, GUESS, ROUTE, READ, p17]`。
```

---

## 第 4 轮：运行 H09 独立自检并收口

```text
请拉取仓库中的 `verify/selfcheck.js` 并运行第三课完整自检：
`node verify/selfcheck.js --stage=h09 --dir=.`

要求 24/24 项全部 PASS（含复数乘法、U+2212 减号格式、BFS 100 题随机可达终点、0 模块编号漏出），并检查 `p0` 和 `p3b` 视觉零重叠。全部通过后汇报第三课完工，准备进入最后的对话 6 总装与部署。
```

---

## 卡壳兜底提示词（仅当复平面标签避让或 BFS 路径自检未通过时使用）

```text
自检有未通过项或图内标签压到坐标轴。请对照仓库 `checkpoints/05-after-h09/js/` 里的标准参考代码修复 `h09-common.js` / `h09-pages.js` / `h09-games.js`，再重跑 `node verify/selfcheck.js --stage=h09 --dir=.` 直到 24/24 全绿。
```
