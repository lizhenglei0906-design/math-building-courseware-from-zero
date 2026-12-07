# F04、M10、H09 课堂课件（结构稿 r2 完整版）：交付说明

2026-12-06。正雷试玩样品后说「样品不错，做完整的吧」，按结构稿 r2 把三课做完整：F04 14 页、M10 19 页、H09 17 页，三课 13 个训练游戏。没有部署。
从样品工程 `../f04-m10-h09-courseware-r2-20261206/` 拷出来后只在本目录改；样品工程和旧课件 `../f04-m10-h09-courseware-20261205/` 的代码都没动。

页面稿：`../f04-m10-h09-courseware-20261205/_plan/PAGES-F04-r2.md`、`PAGES-M10-r2.md`、`PAGES-H09-r2.md`。状态、自检、验算、已知缺口：同目录 `STATUS-FULL.md`。

## 怎么本地打开

用 python 自带的 http.server（主路径）。换一个空闲端口，不要用 8765、8766、8088、8090（那几个是已有的预览服务）：

```
cd /home/box/projects/math-anim
python3 -m http.server 8813 --bind 127.0.0.1
```

浏览器开 `http://127.0.0.1:8813/f04-m10-h09-courseware-r2-full-20261206/index.html`。投影时浏览器全屏。
从上一级目录 `math-anim/` 起服务，训练页右上角的加练按钮才取得到 `../数学大厦应用/` 里的三款游戏。8813 被占用就换一个（先 `ss -ltn | grep 8813` 看一眼）。用完在那个终端按 Ctrl+C 关掉，只关自己起的这一个。

直接双击 `index.html`（file://）也能开，字体已内嵌，只当备用。

放进「数学大厦应用」时：按应用目录的规矩放成 `数学大厦应用/课堂/<这一包的名字>/`，加练按钮会自动改走 `../../F04/转好再接/` 这种相对路径（代码 `js/kit.js` 的 `gameURL`）。这一步由外层做，本轮没有碰应用目录。

## 怎么用

- 封面三张课卡（数学大厦 44 个模块动图里的 F04、M10、H09，卡上是会动的）：点卡进课，或按 1、2、3。Esc 或左上角三色小方块回封面。直达某页：地址后加 `#f04/11`、`#m10/6`、`#h09/8`。
- 每课四段，左上节签：① 这节课讲什么　② 先看明白　③ 练一练　④ 带回去。
- 翻页笔 / 键盘：→、↓、空格、回车、PageDown、点画面空白、右下黄箭头，都是「下一步」——本页还有没走完的步就先走一步，走完才翻页；←、↑、PageUp、Backspace、左下箭头先倒回本页的一步。右下角小圆点是本页走到第几步。底部页码圆点、Home、End 直接跳页。
- 概念页每页最多一处能拖或点，只在写明的那一步有效，那一步开头有一只半透明的手提示。
- 训练：先到「练一练」总览页（F04 第 9 页、M10 第 13 页、H09 第 12 页），点卡片进游戏，点卡片下的数字从那一关开始。进关先出关卡卡片（这一关多了什么、参考年龄或用到前面哪些、规则），点「开始」；每关第一次玩，第一题前有一只半透明的手演示一遍（点画面跳过，不算分）。右上角一排数字是关卡条，点哪关去哪关。
- 过关规则（三课一样）：全对 3 星，错 1 题 2 星，错 2 题 1 星；2 星以上开下一关。没开的关大人可以「直接打开这一关」。星数存在这台电脑浏览器的 localStorage，换电脑或清缓存就没了；想从头试，在开发者工具里清掉本站的 localStorage。
- 声音只在 F04 训练：做对了「叮咚」，过关一串音；F04 总览页和四个游戏页右上角的小喇叭是开关。地址后加 `?soft=1` 可以试「没对上时一声很轻的低音」（默认不出声）。M10、H09 不出声。
- 加练入口：F04「转一转，认出来」挂「转好再接」，M10「估一估」挂「支点在哪」，H09「先猜再看」挂「搬一搬，转一转」，新窗口打开，不改源工程。

## 目录

```
index.html                入口（脚本顺序见文件）
css/app.css, fonts.css    样式；霞鹜文楷子集（build/subset_fonts.py 生成，缺字：无）
js/ink.js, stage.js       壳，拷自样品未改；画布只在 stage.js 定义 W = 1920，H = 1080，按 devicePixelRatio 原生清晰（4K 屏 dpr 2 → 3840 × 2160）
js/deck.js                壳，样品的两处改动（封面按课数排卡、翻页钩子）；这次只把封面副题改成按卡宽自动缩字
js/kit.js                 样品的 kit；这次加了页号 idx 和加练入口路径 gameURL
js/play.js                样品的公用件（页标题区、星数门槛、存储、卡片底、离线声音、半透明的手、补间、脚本），未改
js/cp.js                  新：概念页 / 说明页的分步壳（照样品中位数页抽出来）、小表格
js/game.js                新：训练游戏统一壳（照样品「转一转」的流程抽出来：关卡卡片、演示、结算、卡住、总结、关卡条、时间条）
js/overview.js            新：训练总览页
js/f04-*.js               F04：形状库（样品）、小画法、说明页和概念页、四个游戏（转一转是样品原件，只改了接入）
js/m10-*.js               M10：数轴小件、说明页和概念页、中位数页（样品原件）、五个游戏、挂课
js/h09-*.js               H09：复平面小件、说明页和概念页、四个游戏和挂课
js/lessons.js             三课挂到壳上；封面动图按帧表播放
assets/*-cover-frames.webp, *-cover-still.png, cover-frames.json
                          封面图示：用素材包原代码 render(..., label=False) 逐帧重渲（48 帧一圈 4 秒），没重画
build/check.py            自检（断言），结果写 out/check-result.txt
build/shoot.py            交付截图（调 smoke.py 拍页、playtest.py 拍游戏，再拍封面和一张 4K）
build/smoke.py, playtest.py, playtest_m10.py, playtest_h09.py
build/render_cover.py     重渲封面帧表（只写本目录 assets/）
build/subset_fonts.py     切字体子集
out/screenshots/          截图（pages/ 逐页，games/ 训练，00-cover.png，4k-dpr2-*.png）
```

## 自检

```
cd /home/box/projects/math-anim/f04-m10-h09-courseware-r2-full-20261206
python3 build/check.py     # 本地随机空闲端口起 http.server，跑完自己关；结果 out/check-result.txt
python3 build/shoot.py     # 截图到 out/screenshots/
```

需要本机 Chrome 和 Playwright（和样品一样）。
