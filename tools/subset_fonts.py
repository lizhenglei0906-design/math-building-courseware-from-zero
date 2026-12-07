"""按页面实际用到的字切霞鹜文楷子集，base64 内嵌进 css/fonts.css（不依赖外网，file:// 和本地服务都能用）。
改写自 math-building-lessons-trial-20261202/build/subset_fonts.py（只读参照）。字体 OFL。
用法：python3 build/subset_fonts.py  —— 打印各字重字数，缺字会列出来。
"""
import base64
import io
import os
import pathlib
import string
import struct
import sys

from fontTools import subset
from fontTools.ttLib import TTFont, newTable
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable

ROOT = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[1]
OUT_CSS = pathlib.Path(sys.argv[2]).resolve() if len(sys.argv) > 2 else (ROOT / 'css/fonts.css')
SRC = [
    p for p in [
        ROOT / 'index.html',
        *sorted((ROOT / 'js').glob('*.js')),
        *sorted((ROOT / 'samples').glob('*.html')),
        ROOT / 'reference-final/index.html',
        *sorted((ROOT / 'reference-final/js').glob('*.js')),
    ] if p.exists()
]
def _pick_font(name):
    for d in [
        pathlib.Path(os.environ.get('WENKAI_FONT_DIR', '')),
        pathlib.Path('/Users/lizhenglei/CCwork/f01-v5-gemini-handoff-20261125/standards/SERIES-KIT/assets/fonts'),
        pathlib.Path('/home/box/.fonts'),
        pathlib.Path.home() / '.fonts',
        pathlib.Path.home() / 'Library/Fonts',
    ]:
        if str(d) and (d / name).exists():
            return str(d / name)
    raise FileNotFoundError(name)


FONTS = [
    ('LXGW WenKai', 400, _pick_font('LXGWWenKai-Regular.ttf')),
    ('LXGW WenKai', 600, _pick_font('LXGWWenKai-Medium.ttf')),
]


def load(path):
    """文楷自带的 format 4 子表 fontTools 解不开；读 format 12 原始字节，重建干净的 cmap。"""
    f = TTFont(path)
    raw = f.reader['cmap']
    _, n = struct.unpack('>HH', raw[:4])
    off12 = None
    for i in range(n):
        pid, eid, off = struct.unpack('>HHI', raw[4 + 8 * i:12 + 8 * i])
        if struct.unpack('>H', raw[off:off + 2])[0] == 12:
            off12 = off
    if off12 is None:
        return f
    order = f.getGlyphOrder()
    ng = struct.unpack('>I', raw[off12 + 12:off12 + 16])[0]
    mapping = {}
    for g in range(ng):
        a, b, gid = struct.unpack('>III', raw[off12 + 16 + 12 * g:off12 + 28 + 12 * g])
        for c in range(a, b + 1):
            mapping[c] = order[gid + c - a]
    cm = newTable('cmap')
    cm.tableVersion = 0
    s4 = CmapSubtable.newSubtable(4)
    s4.platformID, s4.platEncID, s4.language = 3, 1, 0
    s4.cmap = {k: v for k, v in mapping.items() if k < 0x10000}
    s12 = CmapSubtable.newSubtable(12)
    s12.platformID, s12.platEncID, s12.language = 3, 10, 0
    s12.cmap = mapping
    cm.tables = [s4, s12]
    f['cmap'] = cm
    return f


text = ''.join(p.read_text(encoding='utf-8') for p in SRC)
chars = set(text) | set(string.printable) | set('０１２３４５６７８９，。、；：？！「」（）—…·←→×−＝√≈÷²①②③④⑤★')
chars = {c for c in chars if c.isprintable() or c == ' '}
css = ['/* 由 build/subset_fonts.py 生成：按页面用字切出的霞鹜文楷子集（OFL） */']
missing_all = set()
for fam, wt, path in FONTS:
    f = load(path)
    cmap = f.getBestCmap()
    keep = [ord(c) for c in chars if ord(c) in cmap]
    if wt == 400:
        keep = [u for u in keep if u != 0x2212]      # Regular 的减号和连字符是同一个短字形，改用下面单独一份（见文末）
    missing_all |= {c for c in chars if ord(c) not in cmap and ord(c) > 0x7F}
    opts = subset.Options()
    opts.flavor = 'woff'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=keep)
    sub.subset(f)
    buf = io.BytesIO()
    f.flavor = 'woff'
    f.save(buf)
    b = buf.getvalue()
    css.append(f"@font-face {{ font-family: 'LXGW WenKai'; font-weight: {wt}; font-style: normal; font-display: block; "
               f"src: url(data:font/woff;base64,{base64.b64encode(b).decode()}) format('woff'); }}")
    print(fam, wt, len(keep), 'glyphs', len(b) // 1024, 'KB')
# 减号：Regular 里 U+2212 和连字符一样短，投影上看成「-」。这里给 400 字重单独配一份只含 U+2212 的面，
# 字形取自 Medium（全宽减号），用 unicode-range 只管这一个字。字体本身不改。
f = load(FONTS[1][2])
opts = subset.Options(); opts.flavor = 'woff'; opts.name_IDs = ['*']
sub = subset.Subsetter(opts); sub.populate(unicodes=[0x2212]); sub.subset(f)
buf = io.BytesIO(); f.flavor = 'woff'; f.save(buf)
css.append("@font-face { font-family: 'LXGW WenKai'; font-weight: 400; font-style: normal; font-display: block; unicode-range: U+2212; "
           f"src: url(data:font/woff;base64,{base64.b64encode(buf.getvalue()).decode()}) format('woff'); }}")
OUT_CSS.parent.mkdir(parents=True, exist_ok=True)
OUT_CSS.write_text('\n'.join(css) + '\n', encoding='utf-8')
# 只报画面会用到的缺字（注释里的字不上屏，但一并列出供核对）
print('文楷缺字：', ''.join(sorted(missing_all)) if missing_all else '无')
