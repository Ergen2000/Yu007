/* ch1.js — 01 装（23.4–42.9s）
 * 屏上这是什么：三口并排挂着的高位罐、一根根往下走的管、釜顶的人孔。
 * 它在干什么：纯水先开 → 二异丙胺 → 溴乙烷，每放完一只阀就关；放胺时镜头跳进液里看一眼水化壳。
 * 观众明白了什么：料不是一起倒进去的，是"水 → 二异丙胺 → 溴乙烷"一样一样按顺序放；
 *              在微观上，先到的水已经把胺分子围住——但还没反应。
 * 事实：规程 §2.2 的顺序（先加水，再放两种料，投料后关进料阀）。
 *      催化剂（四乙基碘化铵）投料按用户要求删除，本章不画投料口、不画白粉；差异见 facts.md。
 *      本章不许出现反应：没有乙基转移、没有新分子、没有热纹。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT, M = MICRO;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, MC = M.C;
const T0 = 23.4;

const TK = [
  { x: 500, w: 200, name: '纯水', en: 'WATER', col: C.water, pipe: 600, a: .4, b: 5.6 },
  { x: 860, w: 200, name: '二异丙胺', en: 'DIISOPROPYLAMINE', col: C.amine, pipe: 876, a: 6.0, b: 11.4 },
  { x: 1160, w: 200, name: '溴乙烷', en: 'ETHYL BROMIDE', col: C.bromide, pipe: 1260, a: 11.8, b: 16.2 },
];
const TKY = 44, TKH = 88;

function liqColor(lt) {
  const k1 = ss(lt, 0, 5.6), k2 = ss(lt, 6.0, 11.4), k3 = ss(lt, 11.8, 16.2);
  let top = mix('#0B1A22', C.water, k1);
  top = mix(top, C.amine, k2 * .8);
  top = mix(top, C.bromide, k3 * .7);
  let bot = mix('#0B1A22', '#3E7E8C', k1);
  bot = mix(bot, C.amine, k2 * .5);
  bot = mix(bot, '#B9832F', k3 * .8);
  return [top, bot];
}

/* 落料粒子：从管口落到液面，溅起小滴 + 一圈涟漪 */
function stream(fr, lt, x, yTop, ySurf, col, k, a) {
  if (k <= 0 || ySurf <= yTop + 6) return;
  const r = rng(1000 + Math.floor(x));
  const cx = fr.x;
  cx.save();
  cx.clip(new Path2D(KT.kettlePath()));
  for (let i = 0; i < 16; i++) {
    const u = ((lt * 1.5 + i / 16) % 1);
    const px = x + Math.sin(u * 3.1 + i) * 7;
    const py = lerp(yTop, ySurf, E.in2(u));
    fr.circle(px, py, 4.5 - u * 1.5, { fill: col, a: .8 * k * a });
  }
  for (let i = 0; i < 9; i++) {
    const u = ((lt * 2.2 + i / 9) % 1);
    const ang = -Math.PI / 2 + (r() - .5) * 1.7;
    const px = x + Math.cos(ang) * u * 42;
    const py = ySurf - Math.abs(Math.sin(ang)) * u * 34;
    fr.circle(px, py, 2.8, { fill: col, a: .55 * k * a * (1 - u) });
  }
  for (let i = 0; i < 3; i++) {
    const u = ((lt * 1.0 + i / 3) % 1);
    fr.ellipse(x, ySurf, 14 + u * 48, 4 + u * 9, { color: col, w: 1.6, a: .5 * k * a * (1 - u) });
  }
  cx.restore();
}

/* 顺序条：左上，三行，走到哪一行哪一行亮 */
function seq(fr, lt, a) {
  const rows = [['水', 'WATER', 0, 5.8], ['二异丙胺', 'DIPA', 6.0, 11.6], ['溴乙烷', 'EtBr', 11.8, 16.4]];
  const x = 118, y0 = 306, gap = 46;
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

/* 微观插页：水把二异丙胺围住（水化壳），只给 2 秒，硬切进出 */
function hydration(fr, t, a) {
  if (a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#0E3642', seed: 61, reticle: true, r: 420 });

  const N = [960, 520], rot = .1 + Math.sin(t * .3) * .04;
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const T = p => [N[0] + p[0] * cs - p[1] * sn, N[1] + p[0] * sn + p[1] * cs];
  const c1 = T([-72, -46]), c2 = T([-72, 46]);
  const m1 = T([-126, -78]), m2 = T([-126, -14]), m3 = T([-126, 14]), m4 = T([-126, 78]);

  /* 水化壳：一圈水分子，朝 N 的方向偏一点 */
  for (let i = 0; i < 9; i++) {
    const an = i / 9 * 6.2832 + Math.sin(t * .25 + i) * .04;
    const rad = 176 + 26 * Math.sin(t * .4 + i * 1.7);
    const wx = N[0] + Math.cos(an) * rad, wy = N[1] + Math.sin(an) * rad * .78;
    M.water(fr, wx, wy, .9 + .18 * Math.sin(i), an + 1.4, .72 * a, { halo: true });
    fr.line(wx, wy, lerp(wx, N[0], .42), lerp(wy, N[1], .42), { w: 1, color: MC.ice, a: .12 * a, dash: [3, 5], cap: 'butt' });
  }

  M.bond(fr, N[0], N[1], c1[0], c1[1], 9, a);
  M.bond(fr, N[0], N[1], c2[0], c2[1], 9, a);
  M.bond(fr, c1[0], c1[1], m1[0], m1[1], 8, a);
  M.bond(fr, c1[0], c1[1], m2[0], m2[1], 8, a);
  M.bond(fr, c2[0], c2[1], m3[0], m3[1], 8, a);
  M.bond(fr, c2[0], c2[1], m4[0], m4[1], 8, a);
  M.atom(fr, N[0], N[1], 35, MC.N, a);
  M.atom(fr, c1[0], c1[1], 26, MC.C, a);
  M.atom(fr, c2[0], c2[1], 26, MC.C, a);
  [m1, m2, m3, m4].forEach(p => M.atom(fr, p[0], p[1], 17, MC.C, .95 * a));

  M.label(fr, '二异丙胺', 'DIPA', 700, 350, .95 * a, { to: [N[0] - 10, N[1] - 34], size: 23 });
  M.label(fr, '水化壳', 'WATER SHELL', 1240, 690, .9 * a, { to: [N[0] + 120, N[1] + 130], size: 22, color: '#CFEFF7' });
  M.label(fr, '先混匀，还没反应', 'MIXED, NOT REACTED', 960, 806, .8 * a, { size: 20, color: '#9FB6C2' });
  M.hud(fr, t, .9 * a, '液相 · 水化壳', 'SOLVATION SHELL');
  M.scaleLadder(fr, t, .48 * a, 3);
}

/* 微观插页②：三样料都在液相里，但各漂各的，还没成键 */
function mixing(fr, t, a) {
  if (a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#12333E', seed: 66, reticle: true, r: 430 });

  const r = rng(132);
  for (let i = 0; i < 12; i++) {
    const bx = 120 + r() * 1680, by = 150 + r() * 700, ph = r() * 6.28;
    M.water(fr, bx + Math.sin(t * .5 + ph) * 24, by + Math.cos(t * .42 + ph) * 18,
      .7 + .4 * r(), ph + t * .05, (.18 + .16 * r()) * a);
  }

  /* 三颗二异丙胺：N + 两条异丙基 */
  [[420, 360], [1200, 330], [760, 700]].forEach((p, i) => {
    const dx = p[0] + Math.sin(t * .45 + i * 2.1) * 16;
    const dy = p[1] + Math.cos(t * .38 + i * 1.7) * 12;
    const c1 = [dx - 44, dy - 28], c2 = [dx - 44, dy + 28];
    M.bond(fr, dx, dy, c1[0], c1[1], 7, .75 * a);
    M.bond(fr, dx, dy, c2[0], c2[1], 7, .75 * a);
    M.atom(fr, dx, dy, 22, MC.N, .9 * a);
    M.atom(fr, c1[0], c1[1], 16, MC.C, .85 * a);
    M.atom(fr, c2[0], c2[1], 16, MC.C, .85 * a);
  });

  /* 三颗溴乙烷：橙 + 米白，没有和水/胺接上 */
  [[1480, 560], [980, 210], [300, 640]].forEach((p, i) => {
    const ex = p[0] + Math.sin(t * .5 + i * 1.4) * 20;
    const ey = p[1] + Math.cos(t * .4 + i * 2.3) * 16;
    M.bond(fr, ex, ey, ex + 38, ey - 18, 7, .8 * a);
    M.bond(fr, ex, ey, ex + 30, ey + 26, 7, .8 * a);
    M.atom(fr, ex, ey, 20, MC.Et, .9 * a);
    M.atom(fr, ex + 38, ey - 18, 14, MC.EtHi, .85 * a);
    M.atom(fr, ex + 30, ey + 26, 15, MC.Br, .85 * a);
  });

  M.label(fr, '水', 'WATER', 210, 260, .65 * a, { size: 20, color: '#CFEFF7' });
  M.label(fr, '二异丙胺', 'DIPA', 470, 470, .8 * a, { size: 21 });
  M.label(fr, '溴乙烷', 'ETHYL BROMIDE', 1500, 690, .8 * a, { size: 21, color: '#F7CB84' });
  M.label(fr, '各漂各的，还没成键', 'MIXED, NOT REACTED', 960, 806, .85 * a, { size: 22, color: '#9FB6C2' });
  M.hud(fr, t, .9 * a, '液相 · 三样料', 'THREE FEEDS IN LIQUID');
  M.scaleLadder(fr, t, .46 * a, 3);
}

CH.charge = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, -.7, .6) * (1 - ss(lt, 18.6, 19.5));
  if (a <= 0) return;

  const miA = ss(lt, 9.22, 9.48) * (1 - ss(lt, 11.06, 11.32));
  const miB = ss(lt, 15.35, 15.57) * (1 - ss(lt, 17.72, 17.94));
  const ma = a * (1 - miA) * (1 - miB);
  if (ma <= .003 && miA <= .003 && miB <= .003) return;

  if (ma > .003) {
    /* 液面：水 0→.20，二异丙胺 .20→.35，溴乙烷 .35→.48 */
    const lv = lerp(.0, .20, E.out3(seg(lt, .3, 5.4)))
      + lerp(0, .15, E.out3(seg(lt, 5.9, 11.2)))
      + lerp(0, .13, E.out3(seg(lt, 11.7, 16.0)));
    const [topC, botC] = liqColor(lt);

    KT.jacket(fr, { a: ma, k: 0 });
    KT.vessel(fr, { a: ma });
    KT.liquid(fr, { a: ma, level: lv, top: topC, bot: botC, surf: '#D8E9F2' });
    KT.stirrer(fr, { a: ma, ang: lt * 2.0 });

    /* 三口高位罐 + 管 + 阀 + 落料 */
    TK.forEach((tk, i) => {
      const open = fade(lt, tk.a, tk.b, .4, .5);
      const lvl = lerp(.92, i === 0 ? .18 : i === 1 ? .16 : .14, E.out3(seg(lt, tk.a + .2, tk.b - .2)));
      KT.tank(fr, tk.x, TKY, tk.w, TKH, { a: ma, level: lvl, color: tk.col });
      fr.text(tk.name, tk.x + tk.w / 2, TKY + TKH / 2 - 6, { font: 'serifr', size: 23, track: 6, color: '#DCE7EE', a: .9 * ma });
      fr.text(tk.en, tk.x + tk.w / 2, TKY + TKH / 2 + 18, { font: 'mono', size: 10, track: 3, color: P.label, a: .5 * ma });
      fr.line(tk.pipe, TKY + TKH + 8, tk.pipe, 196, { w: 7, color: C.steel, a: .42 * ma, cap: 'butt' });
      KT.valve(fr, tk.pipe, TKY + TKH + 34, open, { a: ma, s: .9 });
      if (open > .05) {
        for (let j = 0; j < 6; j++) {
          const u = ((lt * 1.1 + j / 6) % 1);
          fr.circle(tk.pipe, lerp(TKY + TKH + 40, 196, u), 5.5, { fill: tk.col, a: .85 * open * ma });
        }
        stream(fr, lt, tk.pipe, 200, KT.surfY(lv), tk.col, open, ma);
      }
      /* 阀开的那一下：一圈小环，给关键帧一点"跳" */
      const ju = seg(lt, tk.a - .1, tk.a + .55);
      if (ju > 0 && ju < 1) fr.circle(tk.pipe, TKY + TKH + 34, 14 + ju * 46, { color: tk.col, w: 1.6, a: (1 - ju) * .55 * ma });
    });

    /* 釜里那两个分子：各待各的，还没接上（给 02 的分子戏留对比） */
    const mA = ss(lt, 12.2, 13.4) * (1 - ss(lt, 17.4, 18.2));
    if (mA > 0) {
      const dy = V.y1 - 250;
      KT.mol(fr, CX - 210, dy, .7, .22, [[0, 0, 27, C.amine], [-32, -27, 15, C.amine], [32, 27, 15, C.amine]], [[0, 1, 7], [0, 2, 7]], { a: mA * ma * .85 });
      KT.mol(fr, CX + 214, dy + 30, .62, -.3, [[0, 0, 23, C.bromide], [32, -15, 16, '#F6C97A']], [[0, 1, 7]], { a: mA * ma * .85 });
    }

    KT.gauge(fr, I.gx, I.gy, I.gr, .10, { a: ma });
    KT.tempBar(fr, I.tb, I.tb0, I.tb1, .12, { a: ma });
    seq(fr, lt, ma);
  }

  if (miA > .003) {
    fr.layer({ a: miA, s: 1.30 * lerp(1.06, 1, ss(lt, 9.2, 9.6)), cx: 960, cy: 520, blur: 1.6 * (1 - miA) }, () => {
      hydration(fr, t, 1);
    });
  }
  if (miB > .003) {
    fr.layer({ a: miB, s: 1.08 * lerp(1.04, 1, ss(lt, 15.35, 15.8)), cx: 960, cy: 520, blur: 1.4 * (1 - miB) }, () => {
      mixing(fr, t, 1);
    });
  }

  /* 进出微观：对焦环 + 很轻的压黑，不再"啪"一下 */
  M.lens(fr, t, T0 + 9.3, 960, 520, { dur: .58 });
  M.lens(fr, t, T0 + 11.28, 960, 520, { dur: .58 });
  M.lens(fr, t, T0 + 15.55, 960, 520, { dur: .62 });
  M.lens(fr, t, T0 + 17.83, 960, 520, { dur: .62 });
  M.cut(fr, t, T0 + 9.3, { dur: .32, max: .24, cx: 960, cy: 520 });
  M.cut(fr, t, T0 + 11.28, { dur: .32, max: .22, cx: 960, cy: 520 });
  fr.sfx(T0 + 9.3, 'tick', { pitch: 3 });
  fr.sfx(T0 + 15.6, 'soft', { pitch: 2 });
};
})(window);
