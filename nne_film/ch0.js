/* ch0.js — 00 序（0–20s）与片名卡（20–26.5s）
 * 屏上这是什么：一口剖开的反应釜，三根管往下落料，外面套着一圈夹套水。
 * 它在干什么：液面涨起来 → 夹套转暖 → 液体里的珠子越抖越厉害 → 橙黄的蒸气窜进气相 → 压力表往上顶。
 * 观众明白了什么：热进来以后，最先按不住的是沸点最低的溴乙烷；它变成蒸气，把压力顶上去。
 * 事实：溴乙烷沸点低于二异丙胺与水，所以最先汽化；釜密闭，蒸气顶出压力。数值一概不上屏。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST;

const FEED = [700, 860, 1180];                        // 三根进料管在釜顶的落点
const LV0 = .10, LV1 = .46;                           // 液面

/* 液体里的珠子：越热抖得越厉害；橙黄的最先往上窜 */
function beads(fr, t, heat, lv, a) {
  const ySurf = KT.surfY(lv), x = fr.x;
  x.save(); x.clip(new Path2D(KT.kettlePath()));
  const r = rng(77);
  for (let i = 0; i < 60; i++) {
    const u = r(), v = r(), ph = r() * 6.28, hot = i % 5 === 0;
    const amp = 2 + 26 * heat;
    const px = lerp(V.x0 + 40, V.x1 - 40, u) + Math.sin(t * (1.6 + heat * 5) + ph) * amp;
    const py = lerp(ySurf + 16, V.y1 - 34, v) + Math.cos(t * (2 + heat * 4) + ph) * amp * .8;
    x.fillStyle = rgba(hot ? C.bromide : '#CFE4EE', (hot ? .85 : .42) * a);
    x.beginPath(); x.arc(px, py, hot ? 5.5 : 3.2, 0, 6.2832); x.fill();
  }
  x.restore();
}
/* 气相里的蒸气：一团橙黄的雾，越积越浓；液面上还有一串往上冒的泡 */
function vapour(fr, t, k, lv, a) {
  if (k <= .01) return;
  const ySurf = KT.surfY(lv), x = fr.x;
  x.save(); x.clip(new Path2D(KT.kettlePath()));
  /* 气相：一层橙黄的薄雾，下面浓、上面淡 */
  const g = x.createLinearGradient(0, ySurf, 0, V.y0 - KT.DOME);
  g.addColorStop(0, rgba(C.bromide, .20 * k * a)); g.addColorStop(.55, rgba(C.bromide, .10 * k * a)); g.addColorStop(1, rgba(C.bromide, .03 * k * a));
  x.fillStyle = g; x.fillRect(V.x0, V.y0 - KT.DOME - 20, V.x1 - V.x0, ySurf - V.y0 + KT.DOME + 20);
  /* 几团在翻的云 */
  const r = rng(913);
  for (let i = 0; i < 16; i++) {
    const u = r(), v = r(), ph = r() * 6.28, sp = .3 + r() * .5;
    const px = lerp(V.x0 + 70, V.x1 - 70, u) + Math.sin(t * sp + ph) * 34 * k;
    const py = lerp(V.y0 - 50, ySurf - 10, v) + Math.cos(t * sp * 1.2 + ph) * 16 * k;
    fr.glow(px, py, 130 + 70 * r(), C.bromide, .13 * k * a);
  }
  /* 液面上冒的一串泡 */
  for (let j = 0; j < 14; j++) {
    const ph = r() * 6.28, u = ((t * .32 + j / 14) % 1);
    const px = lerp(V.x0 + 80, V.x1 - 80, .5 + .46 * Math.sin(j * 2.3)) + Math.sin(t * 2 + ph) * 9;
    const py = lerp(ySurf, V.y0 - 10, u);
    fr.circle(px, py, 4 + 2.4 * (1 - u), { fill: C.bromide, a: .55 * k * a * (1 - u * .55), add: true });
  }
  x.restore();
}

CH.prologue = function (fr, t) {
  const a = fade(t, .1, 20.4, 1.0, .9);
  if (a <= 0) return;
  const lv = lerp(LV0, LV1, E.out3(seg(t, .5, 5.2)));
  const heat = ss(t, 5.6, 14.0);
  const vp = ss(t, 10.0, 16.0);
  const pv = lerp(.12, .62, E.io3(seg(t, 11.0, 17.0))) + Math.sin(t * 7) * .005 * heat;

  KT.jacket(fr, { a: a, k: heat, flow: ss(t, 6.0, 9.0) });
  KT.vessel(fr, { a: a });
  KT.liquid(fr, { level: lv, top: '#BFDCE6', bot: '#C79A62', surf: '#E6F4FA' });
  beads(fr, t, heat, lv, a * .95);
  vapour(fr, t, vp, lv, a * .9);
  KT.stirrer(fr, { a: a, ang: t * 2.0 });

  /* 三根进料管 + 落料 */
  FEED.forEach((fx, i) => {
    const k = ss(t, .4 + i * .25, 1.3 + i * .25);
    fr.line(fx, 96, fx, V.y0 - KT.DOME + 44, { w: 7, color: C.steel, a: .38 * a * k, cap: 'butt' });
    const flow = fade(t, .6 + i * .3, 4.6 + i * .3, .5, .6);
    if (flow > 0) for (let j = 0; j < 5; j++) {
      const u = ((t * .85 + j / 5) % 1);
      fr.circle(fx, lerp(104, V.y0 - KT.DOME + 70, u), 6, { fill: [C.water, C.amine, C.bromide][i], a: .85 * flow * a });
    }
    KT.valve(fr, fx, 90, 0, { a: a * k, s: .85 });
  });

  KT.gauge(fr, I.gx, I.gy, I.gr, pv, { a: a });
  KT.tempBar(fr, I.tb, I.tb0, I.tb1, lerp(.12, .54, heat), { a: a });

  /* 18.9 起：气相的蒸气收成一粒光点，交给片名 */
  const mk = ss(t, 18.8, 19.9);
  if (mk > 0) {
    const px = lerp(CX + 200, CX, mk), py = lerp(KT.surfY(lv) - 120, V.y0 - KT.DOME - 30, mk);
    fr.glow(px, py, 110 * (1 - mk * .4), C.bromide, .5 * mk);
    fr.spark(px, py, 4 + 7 * mk, '#FFF3D8', mk);
  }
};

CH.title = function (fr, t) {
  const lt = t - 20.0, a = 1 - ss(t, 25.4, 26.5);
  if (lt < -.4 || a <= 0) return;
  const bga = .13 * a;
  KT.jacket(fr, { a: bga, k: .8, flow: .7 });
  KT.vessel(fr, { a: bga });
  KT.liquid(fr, { level: LV1, top: '#BFDCE6', bot: '#C79A62', surf: '#E6F4FA' });
  vapour(fr, t, .95, LV1, bga * 2.6);
  K.titleNight(fr, Math.max(0, lt), {
    zh: '安全生产', sub: '每一道工序，都靠一环扣一环的规范守住',
    en: 'SAFE PRODUCTION', a: a, cy: 402, lineY: 536,
  });
  K.flash(fr, t, 20.0, { peak: .5, fall: .3 });
};
})(window);
