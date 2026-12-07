# 任务 06 设计文档 · 三课总装、切字子集、零重叠验收与部署

> **适用对话**：豆包独立对话 6（收口总装、全量验收与一键上线部署）  
> **预计轮次**：2～3 轮  
> **前置输入**：任务 02～05 产出的 23 个 JS 文件（或直接从仓库 `checkpoints/05-after-h09/js/` 拉取）  
> **需从仓库拉取的静态依赖与自检**：  
> - 封面帧表：`assets/F04-cover-frames.webp`、`M10-cover-frames.webp`、`H09-cover-frames.webp`、`*-cover-still.png`、`cover-frames.json`  
> - 样式与预切字体：`assets/css/app.css`、`assets/css/fonts.css`（及可选重切脚本 `tools/subset_fonts.py`）  
> - 自检脚本：`verify/selfcheck.js`（`--stage=all`）  
> - 终稿对照：`reference-final/`

---

## 1. 总装产出文件
1. `js/lessons.js`：
   - 统一定义四段节签 `SEC = ['这节课讲什么', '先看明白', '练一练', '带回去']`；
   - 按 48 帧 4 秒循环帧表播放三课封面动图（`assets/${id}-cover-frames.webp`）；
   - 为 F04「转一转」与 H09「先猜再看」挂接右上角加练入口按钮 `addExtra`（M10 在 `m10-games.js` 中挂接）；
   - 组装 `f04ov`（4 游戏总览页）与 `f04` 完整 16 页，并向 `DECK` 依次注册 `f04`、`M10LESSON`、`H09LESSON`。
2. `index.html`：
   - `<title>数学大厦 · F04、M10、H09 课堂课件</title>`；
   - 引入 `css/fonts.css`、`css/app.css`，严格按依赖顺序加载 24 个 `js/*.js`，最后执行 `DECK.boot()`。
3. `css/fonts.css`：
   - 默认直接使用仓库预切好的 0 缺字霞鹜文楷子集；
   - 若本轮在豆包里增改了新中文字且环境有 `python3 + fonttools + 霞鹜文楷 TTF`，则跑 `python3 tools/subset_fonts.py` 重切并确认 `文楷缺字：无`。

## 2. 终稿全量验收红线
1. **确定性自检全绿**：`node verify/selfcheck.js --stage=all --dir=.` 必须 **48/48 项全部通过（0 失败）**。
2. **实机渲染零报错**：打开封面与三课 56 页（重点抽查封面 3 张动态课卡、`#f04/1`、`#f04/4`、`#m10/1`、`#m10/5`、`#h09/1`、`#h09/5` 与 3 个训练总览页），0 控制台错误、0 网络 404。
3. **视觉零重叠复核**：三课开场 `p0`、高考物理页 `p2b/p3b` 均无文字压线、压轴、出框或孤字。
4. **干净部署**：不包含临时测试文件、`out/` 截图或 `.DS_Store`，目录体积控制在 ~4 MB，直接在豆包里预览/一键发布静态网址即可访问。
