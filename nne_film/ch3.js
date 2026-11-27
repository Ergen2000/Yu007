/* ch3.js — 03 分（98–120s）
 * 屏上这是什么：另一台同样形状的釜（中和釜）、它的夹套、釜顶投料口、釜底与上口两条出路。
 * 它在干什么：白片碱从投料口落下、化开 → 夹套转冰蓝冷却 → 搅拌把料翻起来 → 停手、液面静下来
 *          → 一条界面从中间划开：上金下青灰 → 下口放青灰、上口放金，两条管路分开。
 * 观众明白了什么：加碱中和、冷下来、静一静，油一层水一层自己就分开了；两层料各走各的路。
 * 事实：§2.2 中和分层工序（夹套循环水、投片碱、搅拌后静置、下层溴化钠水溶液、上层有机层）。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, lerpC = KT.lerpC;
const T0 = 98.0;

CH.split = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, 0, .9) * (1 - ss(lt, 17.2, 18.0));
  if (a <= 0) return;

  const lv = .52;
  const st = ss(lt, 8.0, 10.6);                       // 静置后开始分层
  const sp = .5 * E.out3(st);                          // 界面位置
  const churn = (1 - ss(lt, 5.0, 7.6)) * ss(lt, .9, 2.2);
  const stirAng = lt * 2 * (1 - ss(lt, 4.6, 7.0));

  /* 夹套：先热后冷 */
  const jk = clamp(.85 - .85 * ss(lt, 1.0, 4.0));
  KT.jacket(fr, { a: a, k: jk, flow: ss(lt, 2.0, 4.0) });

  /* 釜底与上口两条出路（都压在字幕区之上） */
  const yOut = 828;
  fr.line(CX, V.y1, CX, yOut, { w: 7, color: C.steel, a: .4 * a, cap: 'butt' });
  fr.line(CX - 4, yOut, V.x0 + 120, yOut, { w: 7, color: C.steel, a: .3 * a, cap: 'butt' });
  fr.line(V.x1 - 210, V.y0 + 150, V.x1 - 60, V.y0 + 150, { w: 7, color: C.steel, a: .28 * a, cap: 'butt' });

  KT.vessel(fr, { a: a });
  KT.liquid(fr, { level: lv, split: st > .01 ? sp : null, top: lerpC('#C79A62', C.gold, .7), bot: lerpC('#7CA69E', '#5E8078', .4) });
  KT.stirrer(fr, { a: a, ang: stirAng });

  /* 搅拌时液体在翻 */
  if (churn > .02) {
    const r = rng(31), yS = KT.surfY(lv);
    for (let i = 0; i < 26; i++) {
      const u = r(), v = r(), ph = r() * 6.28;
      const px = lerp(V.x0 + 60, V.x1 - 60, u) + Math.sin(lt * 3 + ph) * 26;
      const py = lerp(yS + 20, V.y1 - 40, v) + Math.cos(lt * 2.6 + ph) * 18;
      fr.circle(px, py, 3.6, { fill: mix(C.gold, '#CFE4EE', u), a: .5 * churn * a });
    }
  }
  /* 界面亮一下 */
  if (st > .05) {
    const yIf = lerp(V.y1 - 10, KT.surfY(lv), sp);
    fr.glow(CX, yIf, 300, C.steelHi, .08 * ss(lt, 8.2, 10.0) * (1 - ss(lt, 12, 16)) * a);
  }

  /* 片碱从投料口落下、在液里化开 */
  const pk = ss(lt, .3, .9) * (1 - ss(lt, 3.6, 4.6));
  if (pk > 0) {
    const r = rng(57), yS = KT.surfY(lv), portX = CX + 112, portY = V.y0 - KT.DOME - 4;
    for (let i = 0; i < 20; i++) {
      const d = (i / 20) * .9, u = clamp((lt - .3 - d) / .7);
      if (u <= 0 || u >= 1) continue;
      const px = portX + (r() - .5) * 80 + Math.sin(u * 3 + i) * 14;
      const py = lerp(portY, yS + 10, E.in2(u));
      fr.rect(px, py, 7, 5, { fill: '#F4FAFE', a: .9 * pk * a, glow: 6 });
    }
    for (let i = 0; i < 14; i++) {                       // 化开的白点
      const px = portX + (r() - .5) * 260, py = lerp(yS + 20, V.y1 - 60, r());
      fr.circle(px, py, 3, { fill: '#EAF4FA', a: .45 * pk * a });
    }
  }

  /* 两条出路里的料 */
  const flowB = fade(lt, 16.0, 20.4, .6, .8), flowT = fade(lt, 16.8, 20.8, .6, .8);
  if (flowB > 0) for (let j = 0; j < 7; j++) {
    const u = ((lt * 1.1 + j / 7) % 1);
    fr.circle(lerp(CX, V.x0 + 120, u), 828, 5, { fill: '#7CA69E', a: .7 * flowB * a });
  }
  if (flowT > 0) for (let j = 0; j < 7; j++) {
    const u = ((lt * 1.1 + j / 7) % 1);
    fr.circle(lerp(V.x1 - 210, V.x1 - 60, u), V.y0 + 150, 5, { fill: C.gold, a: .7 * flowT * a });
  }

  KT.gauge(fr, I.gx, I.gy, I.gr, .22, { a: a });
  KT.tempBar(fr, I.tb, I.tb0, I.tb1, lerp(.55, .30, ss(lt, 1, 5)), { a: a });

  KT.cap(fr, '中和釜 · 加碱、冷却、静置', 132, 250, { a: a * .9, align: 'l', size: 20 });
  if (st > .5) {
    KT.cap(fr, '上层：NNE + 二异丙胺', V.x1 - 60, V.y0 + 190, { a: a * ss(lt, 11.6, 12.6), align: 'r', color: '#F8E4B4', size: 19 });
    KT.cap(fr, '下层：溴化钠水溶液', V.x0 + 140, V.y1 - 56, { a: a * ss(lt, 11.6, 12.6), align: 'l', color: '#DCEFEA', size: 19 });
  }
  fr.sfx(98.8, 'tick', { pitch: 3 });
  fr.sfx(106.6, 'chord', { root: 0 });
};
})(window);
