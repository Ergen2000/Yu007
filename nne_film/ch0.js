/* ch0.js — 00 序（0–18.5s）与片名卡（18.5–23.4s）
 * 开场先给微观：一滴液里，水分子在漂，溴乙烷沉下来。
 * 然后镜头往外拉——微观收进一滴液，宏观是一口釜；夹套一热，最先生气的是溴乙烷。
 * 观众先看见"分子在动"，再看见"釜在升压"：同一件事的两个尺度。
 * 事实：溴乙烷沸点低于二异丙胺与水，最先汽化；釜密闭，蒸气顶出压力。数值一概不上屏。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT, M = MICRO;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, MC = M.C;

const T_TITLE = 18.5, T_END = 23.4;

/* ---------- 微观开场：液相里的水，和一颗正在下沉的溴乙烷 ---------- */
function microOpen(fr, t, a) {
  if (a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 500, tint: '#0F3E4C', seed: 17, reticle: true, r: 470 });

  /* 水分子：远远近近地漂，近的大、虚的少 */
  const r = rng(1207);
  for (let i = 0; i < 14; i++) {
    const bx = 120 + r() * 1680, by = 170 + r() * 650, ph = r() * 6.28;
    const px = bx + Math.sin(t * (.42 + .2 * r()) + ph) * 30;
    const py = by + Math.cos(t * (.36 + .18 * r()) + ph) * 22;
    M.water(fr, px, py, .55 + .55 * r(), ph + t * .04, (.18 + .22 * r()) * a, { halo: r() > .8 });
  }

  /* 溴乙烷：从上面沉下来，一边沉一边慢慢转 */
  const sink = ss(t, .4, 6.0);
  const ex = 960 + 74 * Math.sin(t * .45), ey = lerp(150, 640, E.io3(sink));
  const rot = .38 + Math.sin(t * .62) * .14;
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const T = p => [ex + p[0] * cs - p[1] * sn, ey + p[0] * sn + p[1] * cs];
  const c1 = T([0, 0]), c2 = T([60, -30]), br = T([-38, 34]);
  M.bond(fr, c1[0], c1[1], c2[0], c2[1], 9, a);
  M.bond(fr, c1[0], c1[1], br[0], br[1], 9, a);
  M.atom(fr, c1[0], c1[1], 27, MC.Et, a);
  M.atom(fr, c2[0], c2[1], 21, MC.EtHi, a);
  M.atom(fr, br[0], br[1], 25, MC.Br, a);
  /* 下沉的尾迹 */
  for (let j = 0; j < 5; j++) {
    const u = ((t * .22 + j / 5) % 1);
    fr.circle(ex - 20 + Math.sin(t + j) * 10, ey - 60 - u * 120, 3.4 * (1 - u) + 1, { fill: C.Et, a: .22 * a * (1 - u) });
  }

  M.label(fr, '溴乙烷', 'ETHYL BROMIDE', ex + 178, ey - 96, .92 * a, { to: c1, size: 23, color: '#F7CB84' });
  M.label(fr, '水', 'H₂O', 430, 690, .55 * a, { size: 20, color: '#DDF3F8' });
  M.hud(fr, t, .92 * a, '液相 · 分子尺度', 'MOLECULAR VIEW');
  M.scaleLadder(fr, t, .5 * a, 3);
}

/* ---------- 液里的珠子：越热抖得越厉害 ---------- */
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

/* ---------- 气相里的橙黄蒸气 ---------- */
function vapour(fr, t, k, lv, a) {
  if (k <= .01) return;
  const ySurf = KT.surfY(lv), x = fr.x;
  x.save(); x.clip(new Path2D(KT.kettlePath()));
  const g = x.createLinearGradient(0, ySurf, 0, V.y0 - KT.DOME);
  g.addColorStop(0, rgba(C.bromide, .20 * k * a));
  g.addColorStop(.55, rgba(C.bromide, .10 * k * a));
  g.addColorStop(1, rgba(C.bromide, .03 * k * a));
  x.fillStyle = g; x.fillRect(V.x0, V.y0 - KT.DOME - 20, V.x1 - V.x0, ySurf - V.y0 + KT.DOME + 20);
  const r = rng(913);
  for (let i = 0; i < 16; i++) {
    const u = r(), v = r(), ph = r() * 6.28, sp = .3 + r() * .5;
    const px = lerp(V.x0 + 70, V.x1 - 70, u) + Math.sin(t * sp + ph) * 34 * k;
    const py = lerp(V.y0 - 50, ySurf - 10, v) + Math.cos(t * sp * 1.2 + ph) * 16 * k;
    fr.glow(px, py, 130 + 70 * r(), C.bromide, .13 * k * a);
  }
  for (let j = 0; j < 14; j++) {
    const ph = r() * 6.28, u = ((t * .32 + j / 14) % 1);
    const px = lerp(V.x0 + 80, V.x1 - 80, .5 + .46 * Math.sin(j * 2.3)) + Math.sin(t * 2 + ph) * 9;
    const py = lerp(ySurf, V.y0 - 10, u);
    fr.circle(px, py, 4 + 2.4 * (1 - u), { fill: C.bromide, a: .55 * k * a * (1 - u * .55), add: true });
  }
  x.restore();
}

CH.prologue = function (fr, t) {
  const a = fade(t, .1, 19.0, 1.0, 1.0);
  if (a <= 0) return;

  /* 微观段：5.8s 起往外拉，缩成液滴里的一个亮团 */
  const pull = ss(t, 5.8, 8.0);
  const microA = a * (1 - pull);
  if (microA > .004) {
    fr.layer({ a: microA, s: lerp(1, .46, pull), cx: 960, cy: 500, blur: 2.6 * pull }, () => {
      microOpen(fr, t, 1);
    });
  }

  /* 宏观段：从液滴背后浮出来，先大一点再落回 1——镜头被"放回"釜外 */
  const macroA = a * ss(t, 6.2, 8.4);
  if (macroA > .004) {
    fr.layer({ a: macroA, s: lerp(1.14, 1, ss(t, 6.2, 9.0)), cx: 960, cy: 540 }, () => {
      const lv = .46;
      const heat = ss(t, 9.4, 15.2);
      const vp = ss(t, 13.6, 17.2);
      const pv = lerp(.14, .64, E.io3(seg(t, 12.2, 17.6))) + Math.sin(t * 7) * .004 * heat;

      KT.jacket(fr, { a: 1, k: heat, flow: ss(t, 9.8, 12.4) });
      KT.vessel(fr, { a: 1 });
      KT.liquid(fr, { a: 1, level: lv, top: '#BFDCE6', bot: '#C79A62', surf: '#E6F4FA' });
      beads(fr, t, heat, lv, .95);
      vapour(fr, t, vp, lv, .9);
      KT.stirrer(fr, { a: 1, ang: t * 2.0 });

      /* 三根进料管：阀门都关着，说明料已经进完 */
      [700, 860, 1180].forEach((fx, i) => {
        fr.line(fx, 110, fx, V.y0 - KT.DOME + 44, { w: 7, color: C.steel, a: .26, cap: 'butt' });
        KT.valve(fr, fx, 104, 0, { a: .8, s: .85 });
        fr.circle(fx, 146, 3, { fill: [C.water, C.amine, C.bromide][i], a: .7 });
      });

      KT.gauge(fr, I.gx, I.gy, I.gr, pv, { a: 1 });
      KT.tempBar(fr, I.tb, I.tb0, I.tb1, lerp(.12, .56, heat), { a: 1 });

      /* 18.0 起：气相里的橙黄收成一粒光点，交给片名 */
      const mk = ss(t, 17.6, 18.7);
      if (mk > 0) {
        const px = lerp(CX + 190, CX, mk), py = lerp(KT.surfY(lv) - 130, V.y0 - KT.DOME - 34, mk);
        fr.glow(px, py, 120 * (1 - mk * .35), C.bromide, .5 * mk);
        fr.spark(px, py, 4 + 8 * mk, '#FFF3D8', mk);
      }
    });
  }
};

/* ---------- 片名：四字从尘点里聚出来 ---------- */
CH.title = function (fr, t) {
  const lt = t - T_TITLE, a = 1 - ss(t, T_END - .85, T_END);
  if (lt < -.05 || a <= 0) return;

  M.medium(fr, t, .38 * a * ss(lt, 0, .7), { cx: 960, cy: 440, tint: '#0B2A37', seed: 5 });
  fr.glow(960, 420, 720, '#123C4B', .28 * ss(lt, 0, 1.4) * a);

  K.dustText(fr, '宏观与微观的联系', 960, 420, {
    font: 'serifl', size: 146, track: 20, color: '#F2F7FA',
    glow: 18, glowColor: '#9FD8EA', glowA: .35, a,
  }, ss(lt, .22, 2.45), lt);

  const lk = ss(lt, 1.55, 2.45);
  fr.line(960 - 360 * lk, 562, 960 + 360 * lk, 562, { w: 1, color: '#8FA3B5', a: .28 * a, cap: 'butt' });
  fr.text('THE LINK BETWEEN SCALES', 960, 614, { font: 'mono', size: 15, track: 6, color: P.label, a: ss(lt, 1.85, 2.7) * a });

  /* 片名底下一条极淡的微观刻度圈：把"两个尺度"先埋一颗钉子 */
  const rk = ss(lt, 1.2, 2.8);
  if (rk > .01) {
    fr.circle(960, 420, lerp(320, 470, rk), { color: C.ice, w: 1, a: .10 * rk * a });
    for (let i = 0; i < 24; i++) {
      const an = i / 24 * 6.2832;
      fr.line(960 + Math.cos(an) * (lerp(320, 470, rk) - 8), 420 + Math.sin(an) * (lerp(320, 470, rk) - 8),
        960 + Math.cos(an) * lerp(320, 470, rk), 420 + Math.sin(an) * lerp(320, 470, rk),
        { w: 1, color: C.ice, a: .12 * rk * a, cap: 'butt' });
    }
  }
  K.flash(fr, t, T_TITLE, { peak: .42, fall: .28 });
  fr.sfx(T_TITLE, 'chord', { root: 0 });
  fr.sfx(T_TITLE + 1.6, 'soft', { pitch: 2 });
};
})(window);
