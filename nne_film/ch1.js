/* ch1.js — 01 装（26.5–46s）
 * 屏上这是什么：三口并排挂着的高位罐、一根根往下走的管、釜顶的人孔与固体投料口。
 * 它在干什么：纯水的阀先开 → 水放完，投料口滑开、白粉自己落进水里散成亮点 → 二异丙胺、溴乙烷依次下来
 *           → 投料口合上、进料阀关掉。全程没有人手。
 * 观众明白了什么：料不是一起倒进去的，是"水 → 催化剂 → 二异丙胺 → 溴乙烷"一样一样按顺序放；
 *              而且催化剂是在两种料之前就进了釜。
 * 事实：规程 §2.2 与 §6.1.1 的顺序（水 → 催化剂 → 封闭固体投料口 → 两种料 → 关进料阀）。
 *      本章不许出现反应：没有乙基转移、没有新分子、没有热纹。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST;
const T0 = 26.5;

const TK = [
  { x: 500, w: 200, name: '纯水', en: 'WATER', col: C.water, pipe: 600 },
  { x: 860, w: 200, name: '二异丙胺', en: 'DIISOPROPYLAMINE', col: C.amine, pipe: 876 },
  { x: 1160, w: 200, name: '溴乙烷', en: 'ETHYL BROMIDE', col: C.bromide, pipe: 1260 },
];
const TKY = 44, TKH = 88;

/* 液面颜色随投料变化：水青 → 掺白 → 掺橙 */
function liqColor(lt) {
  const k1 = ss(lt, 0, 6), k2 = ss(lt, 12.6, 17), k3 = ss(lt, 17.6, 19.4);
  let top = mix('#0B1A22', C.water, k1);
  top = mix(top, C.amine, k2 * .8);
  top = mix(top, C.bromide, k3 * .7);
  let bot = mix('#0B1A22', '#3E7E8C', k1);
  bot = mix(bot, C.amine, k2 * .5);
  bot = mix(bot, '#B9832F', k3 * .8);
  return [top, bot];
}
/* 顺序条：左上，四行，走到哪一行哪一行亮 */
function seq(fr, lt, a) {
  const rows = [['水', 'WATER', 0, 6.0], ['催化剂', 'CATALYST', 6.4, 12.4], ['二异丙胺', 'DIPA', 12.6, 17.2], ['溴乙烷', 'EtBr', 17.4, 19.4]];
  const x = 118, y0 = 300, gap = 46;
  fr.text('投料顺序', x, y0 - 44, { font: 'serifr', size: 18, track: 5, color: P.label, a: .55 * a, align: 'l' });
  rows.forEach(([, , a0, a1], i) => {
    const on = ss(lt, a0, a0 + .5), done = ss(lt, a1 - .4, a1 + .2);
    const k = done > .1 ? .45 + .55 * on : on;
    const yy = y0 + i * gap;
    fr.circle(x + 6, yy, 4.5, { fill: done > .5 ? C.gold : '#54606C', a: (.35 + .6 * k) * a, glow: done > .5 ? 10 : 0 });
    fr.text(rows[i][0], x + 24, yy, { font: 'serifr', size: 21, track: 3, color: done > .5 ? '#DCE7EE' : '#7C8894', a: (.4 + .6 * k) * a, align: 'l' });
    fr.text(rows[i][1], x + 24, yy + 19, { font: 'mono', size: 10, track: 3, color: P.label, a: .3 * a + .4 * k * a, align: 'l' });
  });
}

CH.charge = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, -.7, .6) * (1 - ss(lt, 19.2, 20.0));
  if (a <= 0) return;

  /* 液面：水 0→.20，二异丙胺 .20→.35，溴乙烷 .35→.48 */
  const lv = lerp(.0, .20, E.out3(seg(lt, .3, 6.0)))
    + lerp(0, .15, E.out3(seg(lt, 12.7, 17.0)))
    + lerp(0, .13, E.out3(seg(lt, 17.7, 19.2)));
  const [topC, botC] = liqColor(lt);

  KT.jacket(fr, { a: a, k: 0 });
  KT.vessel(fr, { a: a });
  KT.liquid(fr, { level: lv, top: topC, bot: botC, surf: '#D8E9F2' });
  /* 投进去的白粉在水里散着——这就是釜里的催化剂，还没反应 */
  const ck = ss(lt, 6.6, 8.0) * (1 - ss(lt, 19.2, 20.0));
  if (ck > 0) {
    const yS = KT.surfY(lv), r = rng(404);
    fr.g({ a: ck }, () => {
      for (let i = 0; i < 48; i++) {
        const u = r(), v = r(), ph = r() * 6.28;
        const px = lerp(V.x0 + 60, V.x1 - 60, u) + Math.sin(t * 1.6 + ph) * 10;
        const py = lerp(yS + 30, V.y1 - 40, v) + Math.cos(t * 1.3 + ph) * 8;
        fr.rect(px, py, 4, 4, { fill: '#EAF4FA', a: .75, glow: 6 });
      }
    });
  }
  KT.stirrer(fr, { a: a, ang: lt * 2.0 });

  /* 三口高位罐 + 管 + 阀 + 落料 */
  const open = [fade(lt, .2, 6.2, .4, .5), fade(lt, 12.5, 17.2, .4, .5), fade(lt, 17.5, 19.4, .4, .5)];
  TK.forEach((tk, i) => {
    const lvl = i === 0 ? lerp(.92, .18, E.out3(seg(lt, .4, 6.0)))
      : i === 1 ? lerp(.92, .16, E.out3(seg(lt, 12.6, 17.0)))
        : lerp(.92, .14, E.out3(seg(lt, 17.6, 19.2)));
    KT.tank(fr, tk.x, TKY, tk.w, TKH, { a: a, level: lvl, color: tk.col });
    fr.text(tk.name, tk.x + tk.w / 2, TKY + TKH / 2 - 6, { font: 'serifr', size: 23, track: 6, color: '#DCE7EE', a: .9 * a });
    fr.text(tk.en, tk.x + tk.w / 2, TKY + TKH / 2 + 18, { font: 'mono', size: 10, track: 3, color: P.label, a: .5 * a });
    /* 下降管 */
    const yDome = 196;
    fr.line(tk.pipe, TKY + TKH + 8, tk.pipe, yDome, { w: 7, color: C.steel, a: .42 * a, cap: 'butt' });
    KT.valve(fr, tk.pipe, TKY + TKH + 34, open[i], { a: a, s: .9 });
    if (open[i] > .05) for (let j = 0; j < 6; j++) {
      const u = ((lt * 1.1 + j / 6) % 1);
      fr.circle(tk.pipe, lerp(TKY + TKH + 40, yDome, u), 5.5, { fill: tk.col, a: .85 * open[i] * a });
    }
  });

  /* 固体投料口：滑开 → 白粉自己落下 → 合上 */
  const pk = ss(lt, 6.2, 6.9) * (1 - ss(lt, 11.8, 12.6));
  const portX = CX + 112, portY = V.y0 - KT.DOME - 4;
  if (pk > 0) {
    fr.rect(CX + 60, portY - 12, 104 * pk, 9, { r: 3, fill: '#1A2530', color: C.steelHi, w: 1.4, a: .9 * a });
    const n = 34, r = rng(88);
    for (let i = 0; i < n; i++) {
      const d = (i / n) * 1.3, u = clamp((lt - 6.4 - d) / .8);
      if (u <= 0 || u >= 1) continue;
      const x0 = portX + (r() - .5) * 96, y0 = portY;
      const yS = KT.surfY(lv);
      const px = x0 + Math.sin(u * 3 + i) * 18, py = lerp(y0, yS + 10, E.in2(u));
      fr.circle(px, py, 2.6, { fill: '#F2F8FC', a: .85 * pk * a, glow: 6 });
    }
  }

  /* 釜里那两个分子：各待各的，还没接上（给 02 的分子戏留对比） */
  const mA = ss(lt, 12.0, 13.4) * (1 - ss(lt, 18.8, 19.6));
  if (mA > 0) {
    const dy = V.y1 - 250;
    KT.mol(fr, CX - 210, dy, .7, .22, [[0, 0, 27, C.amine], [-32, -27, 15, C.amine], [32, 27, 15, C.amine]], [[0, 1, 7], [0, 2, 7]], { a: mA * a * .85 });
    KT.mol(fr, CX + 214, dy + 30, .62, -.3, [[0, 0, 23, C.bromide], [32, -15, 16, '#F6C97A']], [[0, 1, 7]], { a: mA * a * .85 });
  }

  KT.gauge(fr, I.gx, I.gy, I.gr, .10, { a: a });
  KT.tempBar(fr, I.tb, I.tb0, I.tb1, .12, { a: a });
  seq(fr, lt, a);
  /* 催化剂的小字贴在落料旁边，用一根细线连到投料口 */
  const capA = a * ss(lt, 6.2, 6.9) * (1 - ss(lt, 12.4, 13.0));
  if (capA > 0) {
    fr.line(portX, V.y0 - KT.DOME + 16, 1490, 268, { w: 1, color: P.label, a: .5 * capA, cap: 'butt' });
    fr.line(1490, 268, 1530, 268, { w: 1, color: P.label, a: .5 * capA, cap: 'butt' });
    fr.text('催化剂', 1540, 258, { font: 'serifr', size: 19, track: 4, color: '#EAF2F8', a: capA, align: 'l' });
    fr.text('四乙基碘化铵', 1540, 284, { font: 'serifr', size: 19, track: 2, color: P.label, a: capA, align: 'l' });
  }
};
})(window);
