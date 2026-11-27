/* ch2.js — 02 合（46–98s）
 * 屏上这是什么：一口釜的夹套、左边的热水箱与循环泵、右边的温度条与压力表。
 * 它在干什么：热水进夹套、搅拌转、温度往上走 → 到点，镜头钻进液相，分子撞上催化剂亮片，
 *          乙基搬过去并成一个金的新分子、接缝冒出热纹 → 泵停（靠自己的热继续走）→ 泵又开、换凉水
 *          → Δ 一高一低地开停泵 → 温度一格格逼近热源 → 压力先升后落 → 反应不再放热，最后定温泵到结束 → 放料。
 * 观众明白了什么：这一段没有任何人插手，也没有报警；"温度多高、压力多高"是同一件事，
 *              而"泵开还是停"由过去五分钟涨了多少决定。
 * 事实：溴乙烷与二异丙胺的烷基化放热；密闭釜内压力随温度升，后段随溴乙烷被消耗而回落；
 *      自动保温逻辑按用户口述（85/93/96/72℃、Δ、145 kPa）画，但**不写任何一个数**。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, lerpC = KT.lerpC;
const T0 = 46.0;

const TEMP = [[46, .12], [51.6, .30], [57.4, .40], [62.8, .47], [68, .52], [78.8, .60], [84.4, .65], [89.4, .68], [98, .70]];
const PRESS = [[46, .12], [70, .40], [80, .58], [86, .50], [90, .30], [94, .24], [98, .22]];
const HOT = [[46, .92], [57.9, .92], [62.6, .30], [86, .30], [89.9, .95], [98, .95]];
const ON = [[46.0, 0], [46.7, 1], [57.5, 1], [58.4, 0], [62.8, 0], [63.6, 1], [67.9, 1]];

const HP = { x: 118, y: 468, w: 210, h: 152 };
const PP = { x: 396, y: 640, r: 34 };
const DPI = { x: 118, y: 240, w: 316, h: 150 };

function pumpOn(t) {
  if (t < 67.9) return KT0(ON, t);
  if (t > 89.9) return 1;
  /* 68–90：由 Δ 决定——涨得快就开、涨得慢就停 */
  return Math.sin((t - 67.9) * 2.35) > -.25 ? 1 : 0;
}
function KT0(keys, t) { return K.track(keys, t); }
function tempAt(t) { return KT0(TEMP, t); }
function dTemp(t) { return tempAt(t) - tempAt(Math.max(46, t - 6)); }

/* 液相里的分子：两颗分开 → 撞上催化剂 → 并成一个金的新分子 */
function molecules(fr, lt, a, push) {
  const s = .62 + push * .78, cy = V.y1 - 250, k = ss(lt, 5.9, 6.6);          // k = 撞上
  const joster = ss(lt, 6.2, 6.9);
  const dx = lerp(0, -46, k), dx2 = lerp(0, 62, k);
  fr.g({ a, at: [CX, cy], s }, () => {
    /* 催化剂亮片群（撞上之前就在那儿） */
    const r = rng(21);
    for (let i = 0; i < 16; i++) {
      const px = (r() - .5) * 230 + Math.sin(lt * 1.4 + i) * 6, py = (r() - .5) * 150 + Math.cos(lt * 1.1 + i) * 6;
      fr.rect(px, py, 6, 6, { fill: '#EAF4FA', a: .85 * a, glow: 8 });
    }
    /* 二异丙胺：三个球 */
    KT.mol(fr, -196 + dx, 0, 1, .2, [[0, 0, 40, C.amine], [-46, -38, 22, C.amine], [46, 38, 22, C.amine]], [[0, 1, 10], [0, 2, 10]], { a: a });
    /* 溴乙烷：一个小球 + 一块橙黄的乙基 */
    KT.mol(fr, 206 + dx2, 34, 1, -.3, [[0, 0, 32, '#C9D6DE'], [56, -22, 24, C.bromide]], [[0, 1, 10]], { a: a });
    /* 并成的新分子（金色），就在中间 */
    if (joster > 0) {
      fr.g({ a: joster }, () => {
        KT.mol(fr, 0, 10, 1, 0, [[0, 0, 42, C.gold], [-46, -38, 22, C.gold], [46, 38, 22, C.gold], [54, -20, 24, C.bromide]], [[0, 1, 10], [0, 2, 10], [0, 3, 10]], { a: 1 });
        /* 接缝冒出来的暖橙热纹 */
        for (let j = 0; j < 3; j++) {
          const u = ((lt * .9 + j / 3) % 1);
          fr.circle(0, 10, 40 + u * 150, { color: C.hot, w: 2, a: (1 - u) * .7 * joster });
        }
      });
    }
  });
  if (joster > 0) KT.cap(fr, 'N,N-二异丙基乙胺 · C8H19N', CX, cy - 210, { a: joster * a, color: '#F8E4B4', size: 21 });
}
/* Δ 面板：左上，一小段过去五分钟的温度曲线 + 一根 Δ 条 + 泵灯 */
function deltaPanel(fr, t, a) {
  const { x, y, w, h } = DPI, on = pumpOn(t), d = dTemp(t), k = clamp((d + .04) / .14);
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: 10, fill: '#080D13', fa: .88 });
    fr.rect(x, y, w, h, { r: 10, color: C.steel, w: 1.2, a: .4 });
    fr.text('Δ 过去五分钟', x + 16, y + 24, { font: 'serifr', size: 17, track: 3, color: P.label, a: .8, align: 'l' });
    /* 曲线：最近 30 秒的温度 */
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const tt = Math.max(46, t - 30 + i);
      const v = (tempAt(tt) - .10) / .66;
      pts.push([lerp(x + 14, x + w - 74, i / 30), lerp(y + h - 14, y + 40, clamp(v))]);
    }
    fr.poly(pts, { color: C.hot, w: 2, glow: 8, a: .9 });
    const last = pts[pts.length - 1];
    fr.spark(last[0], last[1], 3.2, C.hot, .95);
    /* Δ 条 */
    const bx = x + w - 52, b0 = y + h - 18, b1 = y + 44;
    fr.rect(bx, b1, 22, b0 - b1, { r: 8, fill: '#0C151C', a: .9, color: C.steel, w: 1, });
    const hh = (b0 - b1 - 6) * k;
    fr.rect(bx + 3, b0 - 3 - hh, 16, hh, { r: 6, fill: C.gold, fa: .65, glow: 10 });
    fr.text('Δ', bx + 11, b1 - 16, { font: 'latin', size: 20, color: C.gold, a: .9 });
    /* 泵灯 */
    fr.circle(x + w - 26, y + 24, 7, { fill: on > .5 ? C.ice : '#3A444E', a: .9, glow: on > .5 ? 14 : 0 });
    fr.text(on > .5 ? '泵 ON' : '泵 OFF', x + w - 26, y + 44, { font: 'serifr', size: 13, track: 2, color: on > .5 ? C.ice : '#6C7884', a: .8 });
  });
}

CH.synth = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, 0, .9) * (1 - ss(lt, 51.2, 52.0));
  if (a <= 0) return;
  const tmp = tempAt(t), pr = KT0(PRESS, t), hot = KT0(HOT, t), on = pumpOn(t);
  const push = ss(lt, 5.6, 6.8) * (1 - ss(lt, 11.0, 12.4));       // 钻进液相的"推近"
  const jacketK = clamp(.15 + .85 * ss(lt, 0, 5.6) - .35 * ss(lt, 17.6, 21.0) + .5 * ss(lt, 43.9, 46));
  const lvl = lerp(.48, .44, ss(lt, 20, 40));

  /* 釜（推近时淡下去，让位给分子） */
  const va = a * (1 - .72 * push);
  KT.jacket(fr, { a: va, k: jacketK, flow: ss(lt, .6, 3) * on });
  KT.vessel(fr, { a: va });
  KT.liquid(fr, { level: lvl, top: mix('#BFDCE6', '#C79A62', .6), bot: mix('#C79A62', '#B9832F', .5), surf: '#E6F4FA' });
  KT.stirrer(fr, { a: va, ang: lt * 2.0 });

  /* 液面轻沸 */
  if (va > .2) {
    const r = rng(5), yS = KT.surfY(lvl);
    for (let i = 0; i < 16; i++) {
      const ph = r() * 6.28, u = ((lt * .5 + i / 16) % 1);
      fr.circle(lerp(V.x0 + 90, V.x1 - 90, .5 + .44 * Math.sin(i * 2.7)) + Math.sin(lt * 2 + ph) * 8, lerp(yS, V.y0 + 40, u), 4, { fill: C.hot, a: .3 * va * (1 - u), add: true });
    }
  }
  molecules(fr, lt, a * ss(lt, 5.6, 6.4) * (1 - ss(lt, 11.4, 12.6)), push);

  /* 热水箱 + 泵 + 管路 */
  KT.heater(fr, HP.x, HP.y, HP.w, HP.h, hot, { a: a });
  KT.pump(fr, PP.x, PP.y, PP.r, on, t, { a: a });
  fr.line(HP.x + HP.w, HP.y + HP.h * .42, PP.x - PP.r, PP.y - 6, { w: 6, color: C.steel, a: .35 * a, cap: 'butt' });
  fr.line(PP.x + PP.r, PP.y - 6, V.x0 - 20, V.y0 + 130, { w: 6, color: C.steel, a: .35 * a, cap: 'butt' });
  if (on > .5) for (let i = 0; i < 6; i++) {
    const u = ((t * .8 + i / 6) % 1);
    const px = u < .5 ? lerp(HP.x + HP.w, PP.x - PP.r, u * 2) : lerp(PP.x + PP.r, V.x0 - 20, (u - .5) * 2);
    const py = u < .5 ? lerp(HP.y + HP.h * .42, PP.y - 6, u * 2) : lerp(PP.y - 6, V.y0 + 130, (u - .5) * 2);
    fr.circle(px, py, 3.4, { fill: lerpC(C.hot, C.ice, 1 - hot), a: .7 * a, add: true });
  }

  KT.gauge(fr, I.gx, I.gy, I.gr, pr, { a: a });
  KT.tempBar(fr, I.tb, I.tb0, I.tb1, tmp, { a: a, col: lerpC(C.cold, C.hot, tmp * 1.1) });
  deltaPanel(fr, t, a * ss(lt, 21.0, 22.5));

  /* 釜底阀放料 */
  const dk = ss(lt, 49.0, 50.2);
  if (dk > 0) {
    fr.line(CX, V.y1 + 26, CX, V.y1 + 26 + 90 * dk, { w: 8, color: C.gold, a: .5 * dk * a });
    for (let j = 0; j < 8; j++) {
      const u = ((lt * 1.4 + j / 8) % 1);
      fr.circle(CX + (j % 3 - 1) * 12, lerp(V.y1 + 30, V.y1 + 116, u), 5, { fill: C.gold, a: .7 * dk * a * (1 - u * .4) });
    }
  }

  fr.sfx(46.8, 'soft', { pitch: 0 });
  fr.sfx(52.0, 'chord', { root: 0 });
  fr.sfx(57.9, 'tock');
  fr.sfx(63.4, 'soft', { pitch: 2 });
  fr.sfx(89.9, 'chord', { root: -3 });
};
})(window);
