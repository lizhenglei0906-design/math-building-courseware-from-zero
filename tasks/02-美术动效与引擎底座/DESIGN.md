# 任务 02 设计文档 · 美术、动效、音效与通用画板引擎底座

> **适用对话**：豆包独立对话 2  
> **预计轮次**：4 轮  
> **需从仓库拉取的规范与样本**：  
> - `specs/01-visual-style-L15-L61.md`、`specs/02-motion-and-math-rules.md`、`specs/03-copy-keywords-and-layout.md`、`specs/04-game-and-audio-rules.md`  
> - 活样本：`samples/01-style-and-controls.html`、`samples/02-concept-step-page.html`、`samples/04-training-game-shell.html`  
> - 静态依赖：`assets/css/app.css`、`assets/css/fonts.css`  
> - 自检脚本：`verify/selfcheck.js`（`--stage=core`）  
> - 兜底参考检查点：`checkpoints/02-core-engine/js/`

---

## 1. 架构目标
在写任何一页具体课程之前，先从 0 搭好 **8 个零外部依赖的纯原生 Canvas/JS 底座模块**（总约 2,080 行），让后续三门课 56 页 + 13 个游戏天然继承统一的 L15/L61 美术、弹簧物理动效、浅黄马克笔、翻页钩子、训练游戏壳与离线音效，**绝不后期大返工**。

## 2. 8 个底座文件与精确导出 API 契约

| 文件 | 全局导出 | 必须实现的核心能力 |
|---|---|---|
| `js/ink.js` | `INK` | L61 17 色 `PAL`（`bg:'#FFFCF6'`, `ink:'#25214A'`, `paper`, 9饱和色, 5粉彩色）；颜色混合 `rgb/col/rgba/mix`；缓动 `smooth/easeIO/easeOut/backOut/squash/lerp`；几何点列 `ellPts/rrectPts/closed/polyPath`；L15 手绘笔触 `stroke/drawStroke/poly/line/dashed/arrow`（局部坐标按点列+seed缓存，不随时间抖动）；孟菲斯贴花 `deco.{dots,zigzag,squiggle,tri,blob,ring,plus}` |
| `js/stage.js` | `STAGE` | 唯一画布定义 `W=1920, H=1080`，按 `devicePixelRatio` 原生高清缩放与 `toDesign(e)` 坐标换算；弹簧 `Val` / `Vec` + `stepAll(dt)` + `squashAt`；L61 紫色交错网点硬阴影 `shadow(c,path,h)`（`SUN=[7,6]`, `SHADE=[0.70,0.58,0.90]`）；字体 `LXGW WenKai` 渲染 `text/measure/rich`；控件 `card/pill/Btn`；工具 `clamp/dist/MINUS('−')` |
| `js/kit.js` | `KIT` | 随机与不重题 `rnd/real/pick/chance/shuffle/fresh`；显隐生长 `seg/grow/fade`；课程容器 `lesson(spec)`（含 `step(d)` 翻页钩子）；小特效 `star/ring/drawStar/starPts`；控件 `Ladder/Toggle/eyeIcon/drawPin/Timer/Choice/gameBtn`；加练路径 `gameURL`（识别 `/课堂/` 返回 `../../`）；中文不断区间折行 `wrap` 与 `【】` 浅黄马克笔 `MK` 渲染 `mtext/para/plain`；统计内核 `sum/mean/median/variance/sd/range/fmt` |
| `js/play.js` | `PLAY` | 固定页标题区 `head(c,a,title,lines)`（单行 48px 标题 + 32px 带马克笔说明句）；星数规则 `RULE.{stars,pass,text}` 与 `store(key,n)`（存 `localStorage`）；离线 WebAudio 合成音效 `SND.{ok,pass,soft}` + 开关 `SoundBtn`；`stars` 一排星；覆盖卡壳 `Sheet`（0.93 暖白薄纱防压底字）；§10 干净线半透明提示手 `ghostHand(c,x,y,{press,alpha,rot})`；定长补间 `Tween` 与顺序脚本 `script()` |
| `js/deck.js` | `DECK` | 封面课卡网格 + 悬停弹跳 + 卡片放大进课动画；左上回封面键与动态切换四段节签（①②③④）；底部按段分组页码圆点；键盘/翻页笔/点击空白统一走 `step(±1)` 钩子（先走本页步，再翻页）；Hash 直达 `#f04/1` |
| `js/cp.js` | `CP` | 概念/说明页分步壳 `page(spec)`（标题+说明+上下淡入淡出分步字幕+右下步进圆点+单处拖拽/点击+顺滑倒回）；常用小卡 `infoCard`、进度 `since`、表格 `table` |
| `js/game.js` | `GAME` | 训练游戏统一壳 `make(spec)`：关卡条、关卡卡（含小图与锁定态）、首次玩半透明手自动演示（点跳过）、出题/作答/温和反馈、3/2/1/0 星结算卡、连续两次不过提示回退或开提示、主关全通总结卡 |
| `js/overview.js` | `OVERVIEW` | 每课「练一练」总览页 `make(spec)`：展示 4～5 张带循环小动图与选关数字的游戏入口卡，点击直达对应游戏及关卡 |

## 3. 必过的硬验收标准
1. 必须先提供一个可打开的 `style-demo.html`，在浏览器里肉眼确认暖白纸底、霞鹜文楷、L15 手绘线、紫色网点硬阴影、浅黄马克笔动画、按钮压扁回弹、WebAudio 音效全部达标。
2. 执行 `node verify/selfcheck.js --stage=core --dir=.` 必须 **18 项全部通过（0 失败）**，禁用 `shadowBlur` 与任何渐变。
