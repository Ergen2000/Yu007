/* ch3.js — 03 分（97–127s）
 * 这一章回答 02 留下的问题：酸怎么办？
 *   97–101  宏观：合成料进中和釜，片碱落下
 *   101–103 微观：H⁺ + OH⁻ → H₂O，只生成水
 *   103–109 宏观：搅拌把碱化开，油水暂时混在一起；停手
 *   109–114 微观：小油滴互相靠拢、并成大滴，界面出现
 *   114–127 宏观：上金下青灰；上层去蒸，下层盐水去处理；沿管道去精馏
 * 中和釜不画夹套、不画循环水（按用户口径）。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT, M = MICRO;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, MC = M.C, lerpC = KT.lerpC;
const T0 = 97.0;

/* ---------- 微观①：中和，只生成水 ---------- */
function neutralize(fr, t, a) {
  const mt = t - 100.85;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#2A2430', seed: 27, reticle: true, r: 400 });

  const app = E.io3(ss(mt, .15, 1.1));
  const hit = ss(mt, 1.05, 1.35);
  const ox = lerp(570, 710, app), hy = lerp(1310, 1200, app);
  const ow = [ox, 520], hd = [hy, 520];

  /* 左边：水合氢离子（红） */
  M.atom(fr, ow[0], ow[1], 24, MC.O, a);
  [[-18, -20], [18, -20], [0, 26]].forEach((p, i) => {
    M.bond(fr, ow[0], ow[1], ow[0] + p[0], ow[1] + p[1], 5, .7 * a);
    M.atom(fr, ow[0] + p[0], ow[1] + p[1], 9, i === 2 ? MC.H : MC.H, a);
  });
  fr.circle(ow[0] + 28, ow[1] - 34, 12, { fill: MC.acid, fa: .25 * a, color: MC.acid, w: 1.4, a: .8 * a, glow: 12 });
  fr.text('H⁺', ow[0] + 28, ow[1] - 34, { font: 'mono', size: 15, color: '#FFDDE1', a: a });

  /* 右边：氢氧根（冰蓝） */
  M.atom(fr, hd[0], hd[1], 24, MC.O, a);
  M.bond(fr, hd[0], hd[1], hd[0] + 26, hd[1] - 20, 5, .7 * a);
  M.atom(fr, hd[0] + 26, hd[1] - 20, 9, MC.H, a);
  fr.text('OH⁻', hd[0] + 4, hd[1] + 48, { font: 'mono', size: 19, color: '#CFEFF7', a: a });

  /* 碰撞：氢离子交给氢氧根，变两个水 */
  if (hit > .02) {
    const mid = [(ow[0] + hd[0]) / 2, 520];
    fr.glow(mid[0], mid[1], 150 * hit, '#EAF8FF', .35 * hit * a);
    for (let j = 0; j < 3; j++) {
      const u = ((mt * .8 + j / 3) % 1);
      fr.circle(mid[0], mid[1], 40 + u * 190, { color: MC.ice, w: 1.8, a: (1 - u) * .45 * hit * a });
    }
    /* 两个水分子从碰撞点分开 */
    const sep = E.out3(ss(mt, 1.35, 2.1));
    if (sep > 0) {
      M.water(fr, lerp(960, 790, sep), lerp(520, 430, sep), 1.5, -.3, sep * a, { halo: true });
      M.water(fr, lerp(960, 1130, sep), lerp(520, 610, sep), 1.5, .4, sep * a, { halo: true });
    }
  }

  const lbl = (1 - ss(mt, 1.0, 1.5)) * a;
  M.label(fr, '水合氢离子', 'H₃O⁺', ow[0] - 30, ow[1] - 124, .9 * lbl, { to: [ow[0], ow[1] - 28], size: 22, color: '#FFDDE1' });
  M.label(fr, '氢氧根', 'OH⁻', hd[0] + 34, hd[1] - 116, .9 * lbl, { to: [hd[0], hd[1] - 24], size: 22, color: '#CFEFF7' });
  fr.text('H⁺  +  OH⁻  →  H₂O', 960, 312, { font: 'serifm', size: 34, track: 6, color: '#E9F5FA', a: ss(mt, .5, 1.1) * a });
  fr.text('酸被吃掉，只剩下水', 960, 360, { font: 'serifr', size: 21, track: 5, color: P.label, a: ss(mt, 1.2, 1.8) * a });
  M.hud(fr, t, .9 * a, '液相 · 中和', 'NEUTRALISATION');
  M.scaleLadder(fr, t, .45 * a, 3);
}

/* ---------- 微观②：油滴并大 ---------- */
function coalesce(fr, t, a) {
  const mt = t - 109.55;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 560, tint: '#1C2A28', seed: 55, reticle: false });

  const k = E.io3(ss(mt, .7, 3.9));
  const yIf = lerp(760, 470, ss(mt, .4, 3.0));          // 界面往上抬
  /* 界面以上：油层；以下：水层 */
  fr.rect(0, 0, W, Math.max(0, yIf), { fill: fr.grad(0, 0, 0, yIf, [[0, '#F8D893', .03], [1, '#C79A62', .09]]), a: a });
  fr.rect(0, yIf, W, H - yIf, { fill: fr.grad(0, yIf, 0, H, [[0, '#0E3A42', .28], [1, '#04141A', .45]]), a: a });
  fr.line(40, yIf, W - 40, yIf, { w: 2.4, color: '#F2E3C2', a: .55 * a, glow: 16 });
  for (let i = 0; i < 10; i++) {
    const ph = i * 1.7;
    fr.circle(120 + i * 180 + Math.sin(t * .6 + ph) * 20, yIf + Math.sin(t * .8 + ph) * 5, 2.6, { fill: '#F8E4B4', a: .35 * a });
  }

  /* 油滴：先散在水里，再往界面游、彼此并大 */
  const r = rng(717);
  const drops = [];
  for (let i = 0; i < 16; i++) drops.push({ x: 180 + r() * 1560, y: 560 + r() * 300, rad: 14 + r() * 22, seed: r() * 6.28 });
  const groups = [0, 1, 2, 3].map(i => [280 + i * 440, 500 + (i % 2) * 26]);
  drops.forEach((d, i) => {
    const g = groups[i % 4];
    const px = lerp(d.x, g[0] + Math.sin(d.seed) * 26, k);
    const py = lerp(d.y, g[1] + Math.cos(d.seed) * 18, k);
    const rad = d.rad * (1 + 1.6 * k);
    fr.glow(px, py, rad * 2.5, C.gold, .10 * a);
    fr.circle(px, py, rad, { fill: C.gold, fa: .34 * a, color: '#F8E4B4', w: 1.6, a: .6 * a });
    fr.ellipse(px - rad * .3, py - rad * .34, rad * .3, rad * .2, { fill: '#FFFFFF', fa: .26 * a });
  });

  M.label(fr, '小油滴', 'OIL DROPLETS', 300, 700, .9 * a, { size: 22, color: '#F8E4B4' });
  M.label(fr, '并成大滴', 'COALESCENCE', 1320, 690, .9 * ss(mt, 1.4, 2.0) * a, { size: 22, color: '#F8E4B4' });
  M.label(fr, '界面', 'INTERFACE', 1430, 430, .9 * ss(mt, 2.2, 2.9) * a, { to: [1380, yIf], size: 22, color: '#F2E3C2' });
  M.hud(fr, t, .9 * a, '液相 · 油水分离', 'COALESCENCE');
  M.scaleLadder(fr, t, .45 * a, 3);
}

/* ---------- 微观③：界面本身长什么样 ---------- */
/* 下面水分子彼此拉着虚线（氢键），上面油分子挤在一起；
 * 界面不是一条"画上去的线"，是两边都不愿意过去的边界。 */
function interfaceMicro(fr, t, a) {
  const mt = t - 117.6;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 540, tint: '#22303A', seed: 99, reticle: true, r: 430 });

  const yIf = 520 + Math.sin(mt * .8) * 5;
  fr.rect(0, 0, W, yIf, { fill: fr.grad(0, 0, 0, yIf, [[0, '#F8D893', .02], [1, '#C79A62', .10]]), a: a });
  fr.rect(0, yIf, W, H - yIf, { fill: fr.grad(0, yIf, 0, H, [[0, '#2C7E8C', .16], [1, '#04141A', .30]]), a: a });

  /* 水分子在下层：相邻的用虚线连起来，像一张网 */
  const r = rng(818);
  const ws = [];
  for (let i = 0; i < 13; i++) {
    const x = 140 + r() * 1640, y = yIf + 50 + r() * 280;
    ws.push([x, y]);
    M.water(fr, x, y, .8 + .2 * r(), r() * 6.28, .55 * a);
  }
  for (let i = 0; i < ws.length; i++) {
    for (let j = i + 1; j < ws.length; j++) {
      const d = Math.hypot(ws[i][0] - ws[j][0], ws[i][1] - ws[j][1]);
      if (d < 220) fr.line(ws[i][0], ws[i][1], ws[j][0], ws[j][1], { w: 1, color: '#8FD3E6', a: .13 * a, dash: [3, 6], cap: 'butt' });
    }
  }

  /* 油分子在上层：金色小团，彼此靠得近，但不和水拉线 */
  for (let i = 0; i < 8; i++) {
    const x = 180 + r() * 1560, y = 120 + r() * 340;
    const s = .8 + .3 * r();
    M.atom(fr, x, y, 17 * s, C.gold, .65 * a);
    M.atom(fr, x + 26 * s, y + 10 * s, 11 * s, MC.C, .55 * a);
    M.bond(fr, x, y, x + 26 * s, y + 10 * s, 5, .35 * a);
  }

  /* 界面：一条会轻微起伏的亮线 */
  const pts = [];
  for (let i = 0; i <= 32; i++) {
    const x = i / 32 * W;
    pts.push([x, yIf + Math.sin(i * .55 + mt * 1.2) * 3.5]);
  }
  fr.poly(pts, { color: '#F2E3C2', w: 2.6, glow: 16, a: .65 * a });

  M.label(fr, '上层：油相', 'OIL PHASE', 1380, 250, .85 * a, { size: 22, color: '#F8E4B4' });
  M.label(fr, '下层：水相', 'WATER PHASE', 300, 760, .85 * a, { size: 22, color: '#CFEFF7' });
  M.label(fr, '界面', 'INTERFACE', 960, 440, .9 * a, { to: [960, yIf - 8], size: 23, color: '#F2E3C2' });
  M.hud(fr, t, .9 * a, '液相 · 油水界面', 'THE INTERFACE');
  M.scaleLadder(fr, t, .45 * a, 3);
}

CH.split = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, -.6, .7) * (1 - ss(lt, 29.1, 30.0));
  if (a <= 0) return;

  const mi1 = ss(lt, 3.7, 3.98) * (1 - ss(lt, 5.95, 6.25));
  const mi2 = ss(lt, 12.42, 12.7) * (1 - ss(lt, 16.72, 17.02));
  const mi3 = ss(lt, 20.6, 20.82) * (1 - ss(lt, 23.58, 23.8));
  const ma = a * (1 - mi1) * (1 - mi2) * (1 - mi3);
  if (ma <= .003 && mi1 <= .003 && mi2 <= .003 && mi3 <= .003) return;

  if (ma > .003) {
    const lv = lerp(.30, .52, E.out3(seg(lt, .3, 3.6)));
    const st = ss(lt, 17.9, 20.5);
    const sp = .5 * E.out3(st);
    const churn = (1 - ss(lt, 9.2, 11.0)) * ss(lt, 1.2, 2.6);
    const stirAng = lt * 2 * (1 - ss(lt, 8.6, 10.4));

    /* 进口：合成料从左边进来 */
    fr.line(V.x0 - 220, 360, V.x0 + 10, 360, { w: 8, color: C.steel, a: .32 * ma, cap: 'butt' });
    fr.line(V.x0 - 220, 360, V.x0 - 220, 300, { w: 8, color: C.steel, a: .26 * ma, cap: 'butt' });
    const inK = ss(lt, .2, 3.4) * (1 - ss(lt, 3.8, 4.4));
    if (inK > .02) for (let j = 0; j < 8; j++) {
      const u = ((lt * 1.0 + j / 8) % 1);
      fr.circle(lerp(V.x0 - 220, V.x0 + 10, u), 360, 5, { fill: C.gold, a: .65 * inK * ma * (1 - u * .3) });
    }

    KT.vessel(fr, { a: ma, port: true });
    KT.liquid(fr, { a: ma, level: lv, split: st > .01 ? sp : null, top: lerpC('#C79A62', C.gold, .7), bot: lerpC('#7CA69E', '#5E8078', .4) });
    KT.stirrer(fr, { a: ma, ang: stirAng });

    if (churn > .02) {
      const r = rng(31), yS = KT.surfY(lv);
      for (let i = 0; i < 26; i++) {
        const u = r(), v = r(), ph = r() * 6.28;
        const px = lerp(V.x0 + 60, V.x1 - 60, u) + Math.sin(lt * 3 + ph) * 26;
        const py = lerp(yS + 20, V.y1 - 40, v) + Math.cos(lt * 2.6 + ph) * 18;
        fr.circle(px, py, 3.6, { fill: mix(C.gold, '#CFE4EE', u), a: .5 * churn * ma });
      }
    }
    if (st > .05) {
      const yIf = lerp(V.y1 - 10, KT.surfY(lv), sp);
      fr.glow(CX, yIf, 300, C.steelHi, .08 * ss(lt, 18.1, 20.0) * (1 - ss(lt, 22, 26)) * ma);
    }

    /* 片碱从投料口落下、在液里化开 */
    const pk = ss(lt, 2.2, 2.8) * (1 - ss(lt, 5.4, 6.2));
    if (pk > 0) {
      const r = rng(57), yS = KT.surfY(lv), portX = CX + 112, portY = V.y0 - KT.DOME - 4;
      for (let i = 0; i < 20; i++) {
        const d = (i / 20) * .9, u = clamp((lt - 2.2 - d) / .7);
        if (u <= 0 || u >= 1) continue;
        const px = portX + (r() - .5) * 80 + Math.sin(u * 3 + i) * 14;
        const py = lerp(portY, yS + 10, E.in2(u));
        fr.rect(px, py, 7, 5, { fill: '#F4FAFE', a: .9 * pk * ma, glow: 6 });
      }
      for (let i = 0; i < 14; i++) {
        const px = portX + (r() - .5) * 260, py = lerp(yS + 20, V.y1 - 60, r());
        fr.circle(px, py, 3, { fill: '#EAF4FA', a: .45 * pk * ma });
      }
    }

    /* 两条出路：下口放盐水，上口放有机层（从右侧釜壁出去） */
    const yOut = 828;
    const yIf = lerp(V.y1 - 10, KT.surfY(lv), sp);
    const yTop = st > .01 ? (KT.surfY(lv) + yIf) / 2 : V.y0 + 150;
    fr.line(CX, V.y1, CX, yOut, { w: 7, color: C.steel, a: .34 * ma, cap: 'butt' });
    fr.line(CX - 4, yOut, V.x0 + 120, yOut, { w: 7, color: C.steel, a: .28 * ma, cap: 'butt' });
    fr.line(V.x1, yTop, V.x1 + 180, yTop, { w: 7, color: C.steel, a: .26 * ma, cap: 'butt' });
    const fB = fade(lt, 23.4, 28.6, .6, .8), fT = fade(lt, 24.2, 29.0, .6, .8);
    if (fB > 0) for (let j = 0; j < 7; j++) {
      const u = ((lt * 1.1 + j / 7) % 1);
      fr.circle(lerp(CX, V.x0 + 120, u), 828, 5, { fill: '#7CA69E', a: .7 * fB * ma });
    }
    if (fT > 0) for (let j = 0; j < 7; j++) {
      const u = ((lt * 1.1 + j / 7) % 1);
      fr.circle(lerp(V.x1, V.x1 + 140, u), yTop, 5, { fill: C.gold, a: .7 * fT * ma });
    }

    KT.gauge(fr, I.gx, I.gy, I.gr, .22, { a: ma });
    KT.tempBar(fr, I.tb, I.tb0, I.tb1, .55, { a: ma });

    KT.cap(fr, '中和釜 · 加碱、搅拌、静置', 132, 250, { a: ma * .9, align: 'l', size: 20 });
    if (st > .5) {
      KT.cap(fr, '上层：NNE + 二异丙胺', V.x1 - 76, yTop - 26, { a: ma * ss(lt, 20.4, 21.4), align: 'r', color: '#F8E4B4', size: 19 });
      KT.cap(fr, '下层：溴化钠水溶液', V.x0 + 140, V.y1 - 56, { a: ma * ss(lt, 20.4, 21.4), align: 'l', color: '#DCEFEA', size: 19 });
    }
  }

  if (mi1 > .003) fr.layer({ a: mi1, s: lerp(1.05, 1, ss(lt, 3.7, 4.1)), cx: 960, cy: 520, blur: 1.2 * (1 - mi1) }, () => neutralize(fr, t, 1));
  if (mi2 > .003) fr.layer({ a: mi2, s: lerp(1.06, 1, ss(lt, 12.4, 12.9)), cx: 960, cy: 560, blur: 1.6 * (1 - mi2) }, () => coalesce(fr, t, 1));
  if (mi3 > .003) fr.layer({ a: mi3, s: 1 + .10 * ss(lt, 20.6, 21.0), cx: 960, cy: 540, blur: 1.3 * (1 - mi3) }, () => interfaceMicro(fr, t, 1));

  [[3.82, 960, 520], [6.12, 960, 520], [12.52, 960, 560], [16.88, 960, 560],
   [20.75, 960, 540], [23.7, 960, 540]].forEach(q => M.lens(fr, t, T0 + q[0], q[1], q[2], { dur: .62 }));

  M.cut(fr, t, T0 + 3.82, { dur: .34, max: .24, cx: 960, cy: 520 });
  M.cut(fr, t, T0 + 6.12, { dur: .34, max: .22, cx: 960, cy: 520 });
  M.cut(fr, t, T0 + 12.52, { dur: .34, max: .24, cx: 960, cy: 560 });
  M.cut(fr, t, T0 + 16.88, { dur: .34, max: .21, cx: 960, cy: 560 });
  M.cut(fr, t, T0 + 20.75, { dur: .36, max: .22, cx: 960, cy: 540 });
  M.cut(fr, t, T0 + 23.7, { dur: .36, max: .20, cx: 960, cy: 540 });

  fr.sfx(T0 + .4, 'soft', { pitch: 0 });
  fr.sfx(T0 + 3.8, 'tick', { pitch: 3 });
  fr.sfx(T0 + 6.1, 'tick', { pitch: 2 });
  fr.sfx(T0 + 12.5, 'soft', { pitch: 2 });
  fr.sfx(T0 + 17.0, 'chord', { root: 0 });
};
})(window);
