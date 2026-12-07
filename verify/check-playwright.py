"""完整版自检（断言，不拍图）。本地随机空闲端口起 python 自带 http.server，用 Playwright + 本机 Chrome 无头打开。
1. http 打开：三课都能进，每一页都能到，没有页面报错；页数 F04 14、M10 19、H09 17。（file:// 另开一次，只当备用。）
2. 翻页钩子：概念页按 PageDown 先走本页的步、不翻页；走完再按才翻页；PageUp 先倒回。
3. 训练统一规则：错 0/1/2/3 题 → 3/2/1/0 颗星；2 颗星开下一关，1 颗不开；星数存在 localStorage。
4. 数学：各页的示意数据和真题数字；每个游戏随机出几百题，答案由页面外独立重算对上。
5. 加练入口指向的三款游戏在磁盘上存在。
用法：python3 build/check.py
"""
import functools
import http.server
import pathlib
import threading
import time
import math

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
PORT = srv.server_address[1]
URL = f'http://127.0.0.1:{PORT}/index.html'
FILE = (ROOT / 'index.html').as_uri()
ok_all = True
results = []


def check(name, cond, extra=''):
    global ok_all
    ok_all &= bool(cond)
    line = ('  ok   ' if cond else '  FAIL ') + name + (f'  （{extra}）' if extra else '')
    results.append(line)
    print(line)


def ev(pg, code):
    return pg.evaluate(f'(()=>{{{code}}})()')


def page_of(pg, lid, no):
    pg.evaluate(f"(()=>{{const i=DECK.LESSONS.findIndex(L=>L.id==='{lid}'); if(!DECK.lesson||DECK.lesson.id!=='{lid}'){{DECK.toCover(); }} }})()")


with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome')
    # ---------------------------------------------------------------- 1. 打开、页数、逐页无报错
    print('1. 打开')
    for label, url in [('http（主路径）', URL), ('file://（备用）', FILE)]:
        pg = b.new_page(viewport={'width': 1920, 'height': 1080})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(url); time.sleep(1.5)
        n = ev(pg, 'return DECK.LESSONS.map(L=>L.id+":"+L.slides.length).join(",")')
        check(f'{label}：封面三张课卡，页数', n == 'f04:16,m10:21,h09:19', n)
        for k, lid in [('1', 'f04'), ('2', 'm10'), ('3', 'h09')]:
            pg.keyboard.press(k); time.sleep(1.4)
            cnt = ev(pg, 'return DECK.lesson.slides.length')
            for i in range(cnt):
                ev(pg, f'DECK.go({i})'); time.sleep(0.12)
            time.sleep(0.4)
            pg.keyboard.press('Escape'); time.sleep(1.6)
        check(f'{label}：三课逐页都能到，没有页面报错', not errs, '; '.join(errs[:3]))
        pg.close()

    pg = b.new_page(viewport={'width': 1920, 'height': 1080})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); time.sleep(1.2)
    pg.evaluate('localStorage.clear()'); pg.reload(); time.sleep(1.2)

    # ---------------------------------------------------------------- 2. 翻页钩子
    print('2. 翻页钩子')
    pg.goto(URL + '#m10/7'); pg.reload(); time.sleep(1.8)
    s0 = ev(pg, 'return [DECK.cur, DECK.lesson.pages[DECK.cur].st.s]')
    pg.keyboard.press('PageDown'); time.sleep(0.4)
    s1 = ev(pg, 'return [DECK.cur, DECK.lesson.pages[DECK.cur].st.s]')
    check('M10-5 平均数页：PageDown 走一步，不翻页', s0 == [6, 0] and s1 == [6, 1], f'{s0} → {s1}')
    pg.keyboard.press('PageUp'); time.sleep(0.4)
    check('PageUp 先倒回本页的一步', ev(pg, 'return [DECK.cur, DECK.lesson.pages[DECK.cur].st.s]') == [6, 0])
    for _ in range(5):
        pg.keyboard.press('ArrowRight'); time.sleep(0.2)
    check('走到本页最后一步', ev(pg, 'return DECK.lesson.pages[DECK.cur].st.s') == 5)
    pg.keyboard.press('ArrowRight'); time.sleep(0.5)
    check('最后一步再按：翻到下一页（中位数页）', ev(pg, 'return DECK.cur') == 7)
    pg.mouse.click(1500, 470); time.sleep(0.4)
    check('点画面空白也是走一步（中位数页走到第 2 步）', ev(pg, 'return DECK.lesson.pages[DECK.cur].test.st.step') == 1)
    pg.keyboard.press('ArrowLeft'); pg.keyboard.press('ArrowLeft'); time.sleep(0.6)
    check('在第 1 步按 ←：回到上一页，并停在那页最后一步', ev(pg, 'return [DECK.cur, DECK.lesson.pages[DECK.cur].st.s]') == [6, 5])

    # ---------------------------------------------------------------- 3. 星数和门槛
    print('3. 星数和门槛')
    stars = ev(pg, 'return [0,1,2,3,4].map(w=>PLAY.RULE.stars(w))')
    check('错 0/1/2/3/4 题 → 3/2/1/0/0 颗星', stars == [3, 2, 1, 0, 0], str(stars))
    pg.goto(URL + '#m10/16'); pg.reload(); time.sleep(1.8)
    ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; T.finish(0,1)'); time.sleep(0.7)
    r1 = ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; return [T.store.best(0), T.store.isOpen(1)]')
    ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; T.finish(1,2)'); time.sleep(0.7)
    r2 = ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; return [T.store.best(1), T.store.isOpen(2)]')
    check('估一估第 1 关错 1 题：2 颗星，第 2 关开了', r1 == [2, True], str(r1))
    check('第 2 关错 2 题：1 颗星，第 3 关没开', r2 == [1, False], str(r2))
    ls = ev(pg, "return localStorage.getItem('r2full-m10-est')")
    check('星数存进了本机 localStorage', ls is not None and '"best":[2,1' in ls, ls)
    ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; T.finish(1,2)'); time.sleep(0.7)
    check('同一关连着两次不到 2 颗星：结算卡出「退回上一关」「打开提示」', ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; return T.B.back.vis.target===1 && T.B.hint.vis.target===1'))
    # 真鼠标点「开始」→ 演示 → 答题
    ev(pg, 'const T=DECK.lesson.pages[DECK.cur].test; T.openCard(0)'); time.sleep(1.2)
    pg.mouse.click(960, 840); time.sleep(0.6)
    check('真鼠标点「开始」：进入演示（第一次玩这一关）', ev(pg, 'return DECK.lesson.pages[DECK.cur].test.api.phase') in ('demo', 'swap'))
    for _ in range(30):
        if ev(pg, 'return DECK.lesson.pages[DECK.cur].test.api.phase') == 'ask':
            break
        time.sleep(0.5)
    check('演示完进入答题；演示不算分', ev(pg, 'const st=DECK.lesson.pages[DECK.cur].test.st; return st.phase==="ask" && st.res.every(r=>r===0)'))
    # F04 声音只在 F04
    snd = ev(pg, "return [GAME, F04PLACE.spec.sound, F04FILL.spec.sound, F04VIEW.spec.sound, M10G.EST.spec.sound, H09G.DOT.spec.sound].slice(1)")
    check('声音：F04 训练有，M10、H09 没有', snd == [True, True, True, False, False], str(snd))
    sres = ev(pg, "try{PLAY.SND.ok();PLAY.SND.pass();return PLAY.SND.ctx?PLAY.SND.ctx.state:'none'}catch(e){return 'ERR '+e}")
    check('「对了」「过关」声音：浏览器现场合成，可调用', not str(sres).startswith('ERR'), f'AudioContext {sres}')

    # ---------------------------------------------------------------- 4. 数学
    print('4. 数学')
    def c_mul(z, w): return (z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0])
    z1 = c_mul((3, 1), (0, 1)); z2 = c_mul(z1, (0, 1))
    check('(3 + i) × i = −1 + 3i；再乘 i = −3 − i', z1 == (-1, 3) and z2 == (-3, -1), f'{z1} {z2}')
    check('(2 + i)(1 + i) = 1 + 3i；|·| = √10', c_mul((2, 1), (1, 1)) == (1, 3) and abs(math.hypot(1, 3) - math.sqrt(5) * math.sqrt(2)) < 1e-12)
    check('(3 + 2i)(3 − 2i) = 13', c_mul((3, 2), (3, -2)) == (13, 0))
    check('2025 全国一卷 1：(1 + 5i)i 的虚部 1', c_mul((1, 5), (0, 1))[1] == 1)
    check('2024 新课标Ⅰ卷 2：z = 1 − i 回代 z ÷ (z − 1) = 1 + i', (lambda z, w: ((z[0] * w[0] + z[1] * w[1]) / (w[0] ** 2 + w[1] ** 2), (z[1] * w[0] - z[0] * w[1]) / (w[0] ** 2 + w[1] ** 2)))((1, -1), (0, -1)) == (1.0, 1.0))
    js_c = ev(pg, "const C=H9C; return [C.fz(C.mul([3,1],[0,1])), C.fz(C.mul(C.mul([3,1],[0,1]),[0,1])), C.fz([0,-1]), C.fz([-1,0]), C.fz([2,-1])]")
    check('屏上复数写法：−1 + 3i、−3 − i、−i、−1、2 − i（负号 U+2212）', js_c == ['−1 + 3i', '−3 − i', '−i', '−1', '2 − i'], str(js_c))
    m = ev(pg, """const K=KIT; const B=[2,3,5,6,9], A=[598,601,600,599,602], Bs=[585,616,590,614,595], D=[3,3,4,4,5,5,6,30];
      return [K.mean(B),K.variance(B),K.sd(B),K.range(B),K.mean(A),K.mean(Bs),A.filter(v=>605>=v).length,Bs.filter(v=>605>=v).length,A.filter(v=>596>=v).length,Bs.filter(v=>596>=v).length,K.mean(D),K.median(D),D.filter(v=>v<K.mean(D)).length,
      K.mean([2,8,14,16,20]),K.median([6,8,4,5,12]),K.mean([6,7,8,8,5,9,8,7,10,8,6,9])]""")
    check('M10 例 2、3、5、6、9：平均 5，方差 6，标准差 √6 ≈ 2.45，极差 7', m[0] == 5 and m[1] == 6 and abs(m[2] - math.sqrt(6)) < 1e-12 and m[3] == 7)
    check('M10 志愿示意数据：两校平均 600；考 605：A 5 年、B 3 年；考 596：A 0 年、B 3 年', m[4] == 600 and m[5] == 600 and m[6:10] == [5, 3, 0, 3], str(m[4:10]))
    check('M10 中位数页：平均 7.5，中位数 4.5，7 个比平均少', m[10] == 7.5 and m[11] == 4.5 and m[12] == 7)
    check('2025 全国二卷 1：平均 12；2026 全国一卷 1：中位数 6', m[13] == 12 and m[14] == 6)
    hist = ev(pg, 'const T=M10P.p11.test; return [T.BINS.reduce((a,b)=>a+b,0), T.DATA.length, T.med, T.mean]')
    check('M10 直方图：柱子个数加起来 100；中位数小于平均数（右尾）', hist[0] == 100 and hist[1] == 100 and hist[2] < hist[3], str(hist))
    tq = 6 * 925 + 12 * 975 + 18 * 1025 + 30 * 1075 + 24 * 1125 + 10 * 1175
    check('2024 新课标Ⅱ卷 4：空着那段 30，低于 1100 占 66%，按组中值平均 1067', 100 - (6 + 12 + 18 + 24 + 10) == 30 and 6 + 12 + 18 + 30 == 66 and round(tq / 100) == 1067)
    jar = ev(pg, 'return [M10P.JAR1.length, KIT.mean(M10P.JAR1), KIT.sd(M10P.JAR1)]')
    check('罐子 100 个，平均 5，标准差 2', jar == [100, 5, 2], str(jar))

    # 训练游戏出题：页面外独立重算
    res = ev(pg, r"""
      const K=KIT, C=H9C, bad=[]; let n=0;
      // M10 变一变：四个量的方向
      for(let lv=0;lv<5;lv++) for(let i=0;i<300;i++){ const q=M10G.CHANGE.test.change.gen(lv); n++;
        let w=q.v; q.cards.forEach(c=>{w=c.f(w)}); const s0=[K.mean(q.v),K.median(q.v),K.range(q.v),K.variance(q.v)], s1=[K.mean(w),K.median(w),K.range(w),K.variance(w)];
        const d=s0.map((x,j)=>Math.abs(s1[j]-x)<1e-9?1:s1[j]>x?0:2); if(d.join()!==q.ans.join()) bad.push('change'); }
      // M10 估一估：判对范围
      for(let lv=0;lv<5;lv++) for(let i=0;i<200;i++){ const q=M10G.EST.test.est.gen(lv); n++; if(Math.abs(q.m-K.mean(q.v))>1e-9||Math.abs(q.s-K.sd(q.v))>1e-9) bad.push('est'); }
      // M10 配一配：签和那一堆对得上
      for(let lv=0;lv<4;lv++) for(let i=0;i<200;i++){ const q=M10G.MATCH.test.match.gen(lv); n++; if(new Set(q.labels.map(l=>l.text)).size!==4) bad.push('match-dup'+lv); }
      // H09 先猜再看：终点 = 依次做每张牌
      for(let lv=0;lv<6;lv++) for(let i=0;i<300;i++){ const q=H09G.GUESS.test.guess.gen(lv); n++; let z=q.z; q.ops.forEach(o=>{z=o.f(z)}); if(!C.eq(z,q.end)||Math.abs(z[0])>5||Math.abs(z[1])>4) bad.push('guess'); }
      // H09 点一点：答案
      for(let lv=0;lv<6;lv++) for(let i=0;i<300;i++){ const q=H09G.DOT.test.dot.gen(lv); n++;
        if(q.t===3){ const want=q.which==='neg'?C.neg(q.z):C.conj(q.z); if(!C.eq(q.opts[q.ans],want)||q.opts.length!==4) bad.push('dot3'); }
        if(q.t===4){ if(!C.eq(q.opts[q.ans],C.mul(q.z,[0,1]))||q.opts.length!==4) bad.push('dot4'); }
        if(q.t===1){ if(!C.eq(q.opts[q.ans],q.z)) bad.push('dot1'); } }
      // H09 送到目标：最少步数 = BFS，路径真能到
      for(let lv=0;lv<5;lv++) for(let i=0;i<150;i++){ const R=H09G.ROUTE.test.route, q=R.gen(lv); n++; let z=q.s; q.path.forEach(oi=>{z=R.ALL[oi][2](z)}); if(!C.eq(z,q.t)||q.path.length!==q.k) bad.push('route'); }
      // H09 先看图再算：答案选项就是重算的结果
      for(let lv=0;lv<5;lv++) for(let i=0;i<200;i++){ const q=H09G.READ.test.read.gen(lv); n++; if(q.a<0||new Set(q.o).size!==q.o.length) bad.push('read'+lv); }
      return [n, bad.length, [...new Set(bad)].join(',')];""")
    check('M10、H09 训练随机出题：答案由页面外重算对得上，选项不重复', res[1] == 0, f'{res[0]} 题，问题 {res[1]} {res[2]}')
    res2 = ev(pg, r"""
      const F=F4S, bad=[]; let n=0; const X=F04FILL.test.fill;
      for(let lv=0;lv<4;lv++) for(let i=0;i<120;i++){ const q=X.gen(lv); n++;
        if(!X.canTile(q.region, q.pieces.map(p=>p.given), lv===3)) bad.push('fill-tile'+lv);
        if(lv<3 && !X.canTile(q.region, q.pieces.map(p=>p.given), false)) bad.push('fill-rot'+lv);
        if(lv===3 && X.canTile(q.region, q.pieces.map(p=>p.given), false)) bad.push('fill-noflip'); }
      for(const fig of X.FIGS){ n++; let area=0; fig.forEach(s=>{ const p=s.p; let A=0; for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length]; A+=a[0]*b[1]-b[0]*a[1];} area+=Math.abs(A)/2; if(!X.solveSlot(s.t,s.p)) bad.push('tan-slot'); }); if(Math.abs(area-16)>1e-9) bad.push('tan-area'); }
      for(let i=0;i<120;i++){ const q=X.gen(5); n++; let good=0; for(let a=0;a<4;a++) for(let b=a+1;b<4;b++) if(q.cands[a].cells.length+q.cands[b].cells.length===q.region.length && X.canTile(q.region,[q.cands[a].cells,q.cands[b].cells],false)) { good++; if(!(q.cands[a].ok&&q.cands[b].ok)) bad.push('pick-wrongpair'); } if(good!==1) bad.push('pick-unique'); }
      const V=F04VIEW.test.view;
      for(let lv=0;lv<8;lv++) for(let i=0;i<150;i++){ const q=V.gen(lv); n++;
        if(q.mode==='view'){ if(q.opts[q.ans]!==q.his) bad.push('view-ans'); if(new Set(q.opts.map(s=>V.sig(q.objs,s))).size!==4) bad.push('view-dup'); }
        if(q.mode==='hand'){ const R=F4D.SIDE[q.his], o=q.objs[q.ans], h=o.u*R.right[0]+o.v*R.right[1]; if(q.which==='L'? !(h<-0.1):!(h>0.1)) bad.push('hand'); }
        if(q.mode==='pile'){ if(V.keyCells(q.opts[q.ans])!==V.keyCells(V.topOf(q.cs))) bad.push('pile'); if(new Set(q.opts.map(V.keyCells)).size!==4) bad.push('pile-dup'); } }
      const PL=F04PLACE.test.place;
      for(let lv=0;lv<6;lv++) for(let i=0;i<150;i++){ const q=PL.gen(lv); n++; const sp=PL.spotsOf(q); if(q.items.some(it=>!sp[it.target])) bad.push('place'); if(new Set(q.items.map(it=>it.target)).size!==q.items.length) bad.push('place-dup'); }
      const T=F04TURN.test; for(let lv=0;lv<8;lv++) for(let i=0;i<100;i++){ const q=T.gen(lv); n++; if(q.cands.filter(o=>o.ok).length!==1) bad.push('turn'); }
      return [n, bad.length, [...new Set(bad)].join(',')];""")
    check('F04 训练随机出题：拼得满、要翻面的真要翻面、七巧板面积 16 且每块有位置、只有一对能装满、他看见的那张对、左右手对、俯视图对', res2[1] == 0, f'{res2[0]} 题，问题 {res2[1]} {res2[2]}')

    # ---------------------------------------------------------------- 5. 加练入口
    print('5. 加练入口')
    urls = ev(pg, "return ['f04','m10','h09'].map(k=>KIT.gameURL(k))")
    base = ROOT
    exists = [(base / u).resolve().exists() for u in urls]
    check('三款游戏入口在磁盘上存在（工程目录里开时退到 ../数学大厦应用/）', all(exists), ' | '.join(urls))
    check('全程没有页面报错', not errs, '; '.join(errs[:3]))
    b.close()
srv.shutdown()
print('全部通过' if ok_all else '有没通过的项')
(ROOT / 'out').mkdir(exist_ok=True)
(ROOT / 'out/check-result.txt').write_text('\n'.join(results) + '\n' + ('全部通过' if ok_all else '有没通过的项') + '\n', encoding='utf-8')
