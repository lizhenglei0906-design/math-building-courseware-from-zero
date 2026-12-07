# 任务 02 豆包提示词 · 美术、动效与引擎底座（独立对话 2 · 共 4 轮）

> **操作方式**：新开一个独立豆包对话，附上本目录的 `DESIGN.md`，按以下 4 轮顺序执行。每轮代码量严格控制在 500～700 行左右，保证画风不跑偏。

---

## 第 1 轮：拉取素材与规范 + 搭建 `ink.js` 与 `stage.js` + 风格验收页

```text
现在进入【任务 02：美术、动效与引擎底座】，我们在新的工作目录中从 0 搭建课件引擎（零 npm 依赖，纯原生 HTML5 Canvas + JS）。

请先从仓库拉取以下规范、素材与参考样本：
- 仓库：https://gitee.com/DaLei_Edu/math-building-courseware-from-zero
  （镜像：https://github.com/lizhenglei0906-design/math-building-courseware-from-zero）
- 复制静态样式依赖到当前项目的 `css/` 目录：`assets/css/app.css`、`assets/css/fonts.css`（已内嵌 0 缺字霞鹜文楷）
- 阅读规范：`specs/01-visual-style-L15-L61.md`、`specs/02-motion-and-math-rules.md`
- 阅读活样本：`samples/01-style-and-controls.html`

对照我附上的《任务 02 DESIGN.md》，本轮先完成：
1. 编写 `js/ink.js`（完整 17 色 PAL、L15 局部缓存手绘笔触 Stroke、poly/line/dashed/arrow、缓动函数与孟菲斯 deco 小装饰）；
2. 编写 `js/stage.js`（唯一画布定义 W=1920 H=1080、DPR 原生清晰、Val/Vec 弹簧系统、L61 紫色交错网点硬阴影 shadow、霞鹜文楷 text/rich、card/pill/Btn 控件）；
3. 写一个轻量 `style-demo.html` 展示色板、手绘卡、紫色网点阴影与弹簧回弹按钮，让我先预览确认画风达标。

硬红线：严禁使用 shadowBlur、LinearGradient/RadialGradient 或中性灰；手绘线条不能随帧乱抖。
```

---

## 第 2 轮：编写通用工具、浅黄马克笔、星数规则与离线音效（`kit.js` + `play.js`）

```text
风格预览确认没问题！现在继续第 2 轮，请先阅读 `specs/03-copy-keywords-and-layout.md` 和 `specs/04-game-and-audio-rules.md`，再完成以下两个底座文件：
1. 编写 `js/kit.js`：
   - 随机与防重复（rnd/real/pick/chance/shuffle/fresh）；
   - 课程容器 lesson(spec) 与翻页 step(d) 钩子、小星花特效 FX；
   - 控件（Ladder/Toggle/eyeIcon/drawPin/Timer/Choice/gameBtn）及加练路径 gameURL（路径含 `/课堂/` 时返回 `../../`）；
   - 中文智能折行 wrap（不拆数字区间、末行不留孤字）与 `【】` 浅黄手绘马克笔（MK = mix('yellow','bg',0.5)）渲染 mtext/para；
   - 统计内核 sum/mean/median/variance/sd/range/fmt（负号统一用 U+2212 `−`）。
2. 编写 `js/play.js`：
   - 固定页眉 head(c,a,title,lines)；
   - 统一星数门槛 RULE（错 0/1/2/3+ → 3/2/1/0 星，≥2 星解锁）与 localStorage 存储 store；
   - 浏览器离线 WebAudio 合成音效 SND（ok 叮咚、pass 四音上行、soft 可选低音）+ SoundBtn 小喇叭；
   - 0.93 暖白薄纱覆盖卡 Sheet、§10 干净线半透明提示手 ghostHand、定长补间 Tween 与顺序脚本 script。

完成后用 `node --check js/kit.js js/play.js` 确认零语法错误。
```

---

## 第 3 轮：编写幻灯片壳、分步概念壳、训练游戏统一壳与总览页壳

```text
现在完成底座的最后 4 个壳文件，请先参考活样本 `samples/02-concept-step-page.html` 和 `samples/04-training-game-shell.html` 中的调用方式，确保接口 100% 对齐《任务 02 DESIGN.md》：
1. `js/deck.js`：封面三课卡片布局与放大转场、左上回封面按钮与四段节签切换、底部按段分组页码点、翻页笔/方向键/空格/点击空白优先触发当前页 `step(±1)` 钩子、支持 URL hash 直达；
2. `js/cp.js`：概念/说明页分步壳 `CP.page(spec)`（含上下淡入淡出分步字幕、延迟划出的浅黄马克笔、右下步进点、单处拖拽/点击、← 倒回顺滑还原）、`infoCard` 与 `table`；
3. `js/game.js`：训练游戏统一壳 `GAME.make(spec)`（关卡条、关卡卡、首次玩半透明手自动演示与点击跳过、作答与温和反馈、三星结算卡、连错两次建议回退或开提示、主关全通总结卡）；
4. `js/overview.js`：训练总览页 `OVERVIEW.make(spec)`（4～5 张带小动图与直达关卡数字的卡片）。
```

---

## 第 4 轮：跑底座确定性自检并收口

```text
请拉取仓库中的 `verify/selfcheck.js`，对当前目录运行底座自检：
`node verify/selfcheck.js --stage=core --dir=.`

逐项核对结果：
- 必须全部 18 项 PASS、0 失败；
- 如有失败项立即修复并重跑直到全绿；
- 把验证通过的 8 个底座文件整理好，汇报给用户，准备进入任务 03。
```

---

## 卡壳兜底提示词（仅当某一轮实现偏差过大时使用）

```text
刚才这一轮的底座代码和规范有偏差（或自检未通过）。请拉取仓库中 `checkpoints/02-core-engine/js/` 里的对应标准参考实现做逐项对照，找出接口或绘制细节的差异并修正，然后重新运行 `node verify/selfcheck.js --stage=core --dir=.` 直到 18/18 全部通过。
```
