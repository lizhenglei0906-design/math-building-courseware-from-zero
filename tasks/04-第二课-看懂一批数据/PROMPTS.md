# 任务 04 豆包提示词 · 第二课「看懂一批数据」（独立对话 4 · 共 4 轮）

> **操作方式**：新开一个满血豆包对话，附上本目录的 `DESIGN.md`（若为新工作目录，先拉取仓库 `checkpoints/02-core-engine/js/` 与 `assets/css/`），按以下 4 轮推进。

---

## 第 1 轮：搭数轴小件 + 完成开场 5 页（含 `p0` 总览、`p3` 真题与 `p3b` 正态/实验/AI 页）

```text
现在进入【任务 04：第二课「看懂一批数据」】（共 21 页、5 个训练游戏，默认静音）。
先准备好底座：若当前工作目录还没有底座代码，请先从仓库（Gitee: https://gitee.com/DaLei_Edu/math-building-courseware-from-zero ，镜像 GitHub: https://github.com/lizhenglei0906-design/math-building-courseware-from-zero）拉取 `checkpoints/02-core-engine/js/` 到 `js/`，并复制 `assets/css/` 到 `css/`。

请先阅读仓库中的：
- 规范：`specs/02-motion-and-math-rules.md`、`specs/03-copy-keywords-and-layout.md`
- 活样本：`samples/02-concept-step-page.html`

对照《任务 04 DESIGN.md》，本轮完成：
1. 编写 `js/m10-common.js`（导出 `M10C`：数轴 Axis/drawAxis 含 `avoid` 避让刻度字、点阵叠层 stack、dot、黄三角支点 fulcrum、中位数绿虚线 medLine、区间括号 bracket、固定种子 rng/gaussR、总体球罐 drawJar）；
2. 编写 `js/m10-pages.js` 前 5 页：
   - `p0` 开场全局总览（点图呼吸 + 离谱值、3 行宽胶囊生活/实验AI/高考、三步路线）
   - `p1` 三个真实场景（A/B 校波动、AI 极端值、200 人三门槛拖拽筛选）
   - `p2` 报志愿互动试一题（605 分 vs 596 分决策反转）
   - `p3` 高考真题表（2023–2026 四道已核真题 + 2024 新课标Ⅰ卷第 9 题正态分布）
   - `p3b` 不止 5 分选择题（直方图叠加精确正态曲线 μ±σ 阴影、实验甲乙对比+坏数据圈出、AI 标准化两条曲线对齐 0 中心）。

特别注意：所有示意数据标「示意数据」，不虚构高考题；`p0` 中卡三行胶囊宽 468px 留足右侧边距；`p3b` 实验甲/乙文字右对齐留出轴端空隙。
```

---

## 第 2 轮：补齐概念互动页与带回去真题页（`p4`–`p12`、`m10-median.js`、`p19`）

```text
继续补齐第二课剩余全部概念页与结尾页：
1. 在 `js/m10-pages.js` 中补全并导出 `M10P`（含 `p0, p1, p2, p3, p3b, p4, p5, p7, p8, p9, p10, p11, p12, p19, BASE, JAR1, JAR_COUNTS`）：
   - `p4` 点图与众数（12 人小测落点 + 拖第 13 人分数）
   - `p5` 平均数：木板与平衡支点（可拖支点感受左右歪）
   - `p7` 极差（只看两头 + 拖右端点暴涨）
   - `p8` 方差：距离画正方形求面积平均（点击算式与方块联动高亮）
   - `p9` 标准差：平均正方形开根号变数轴尺子（动态避让装不下的字）
   - `p10` 两个问题五个指标总对比
   - `p11` 100 人通勤直方图 + 拖红线看百分位数
   - `p12` 100 球罐子总体（`JAR_COUNTS=[4,8,12,16,20,16,12,8,4]`，严格满足平均 5、标准差 2）+ 拖滑杆改每把抽样数
   - `p19` 带回去用：4 道高考真题卡片，点击切换「先看图」/「再动笔」
2. 独立编写 `js/m10-median.js`（导出 `M10MED`）：中位数专页（`[3,3,4,4,5,5,6,30]`，均值 7.5 vs 中位数 4.5，支持拖拽极端值看平均数被拉跑而中位数纹丝不动）。

写完后用 `node --check js/m10-pages.js js/m10-median.js` 校验。
```

---

## 第 3 轮：实现 5 个训练游戏与挂课组装（`m10-games.js` + `m10-lesson.js`）

```text
请先阅读 `specs/04-game-and-audio-rules.md`，再基于 `GAME.make` 完成第二课 5 个训练游戏（全部 `sound: false`）并挂载成课：
1. `js/m10-games.js`（导出 `M10G = { EST, MATCH, CHANGE, GRAB, PICK }`）：
   - `EST` 估一估：凭眼力在数轴点出平均数和标准差范围（并挂接外部加练按钮接口）
   - `MATCH` 配一配：把 4 张统计指标标签拖配到对应 4 组点图（不重复标签）
   - `CHANGE` 变一变：整组数同时加/乘/添点时，判断均值/中位数/极差/方差变大、不变还是变小（暴露 `test.change.gen` 供独立重算验算）
   - `GRAB` 抓一抓：从盖着的罐子里抓一把估计总体中心
   - `PICK` 选一选：生活与统计情境题，选出最合适的指标
2. `js/m10-lesson.js`（挂 `window.M10LESSON`）：按顺序挂载全部 21 页 `[p0, p1, p2, p3, p3b, p4, p5, M10MED, p7..p12, ov, EST, MATCH, CHANGE, GRAB, PICK, p19]`。
```

---

## 第 4 轮：运行 M10 数学验算自检并收口

```text
请拉取仓库中的 `verify/selfcheck.js` 并运行第二课完整自检：
`node verify/selfcheck.js --stage=m10 --dir=.`

要求 27/27 项全部 PASS（含罐子总体均值 5/标准差 2、真题数值、变一变随机 150 题独立重算一致、0 模块编号漏出），并检查 `p0` 和 `p3b` 渲染无文字重叠。全部通过后汇报第二课完工，准备新开对话 5。
```

---

## 卡壳兜底提示词（仅当自检不通过或某个游戏状态卡壳时使用）

```text
自检有未通过项或某页图形有偏差。请对照仓库 `checkpoints/04-after-m10/js/` 中的标准实现比对修正，再重跑 `node verify/selfcheck.js --stage=m10 --dir=.` 直到 27/27 全绿。
```
