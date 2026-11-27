/* ch6.js — 05 安（154–172s，文字画面）+ 06 联（172–219s，三台设备的保护）
 * 05：安全生产靠的不是口号，是每台设备自己那几道保护。
 * 06：合成釜（DCS+SIS 温压联锁，停热水开循环水）、中和釜（液位超限停进料关进料阀）、
 *     精馏釜（液位超限停泵关进料阀；温度超限关蒸汽阀开循环水；没有压力联锁）。
 * 屏上一律不写数值：仪表只有刻度与指针，超限用"过线 + 红线亮 + 动作"表现。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const C = KT.C, lerpC = KT.lerpC;

const IN = { gx: 1460, gy: 390, gr: 58, tb: 1610, tb0: 260, tb1: 740, lb: 1740, lb0: 300, lb1: 700 };

/* 一台小釜的剪影（合成 / 中和 通用） */
function miniKettle(fr, x, y, s, o) {
  const a = o.a == null ? 1 : o.a;
  fr.g({ a, at: [x, y], s }, () => {
    const w = 360, h = 340;
    fr.ellipse(0, -h / 2, w / 2, 44, { color: C.steel, w: 2, a: .5, a0: Math.PI, a1: Math.PI * 2 });
    fr.rect(-w / 2, -h / 2, w, h, { r: 14, fill: '#080E15', fa: .95 });
    fr.rect(-w / 2, -h / 2, w, h, { r: 14, color: C.steel, w: 2.2, a: .6 });
    fr.rect(-w / 2 - 20, -h / 2 + 60, 20, h - 120, { r: 4, fill: lerpC(C.cold, C.hot, o.jk == null ? 0 : o.jk), fa: .16 });
    fr.rect(w / 2, -h / 2 + 60, 20, h - 120, { r: 4, fill: lerpC(C.cold, C.hot, o.jk == null ? 0 : o.jk), fa: .16 });
    const yS = -h / 2 + 90 + (o.lv == null ? .4 : o.lv) * (h - 120);
    fr.rect(-w / 2 + 4, yS, w - 8, h / 2 - 90 + 40, { fill: lerpC('#5E8078', C.gold, .4), fa: .3 });
    fr.line(-w / 2 + 6, yS, w / 2 - 6, yS, { w: 2, color: C.steelHi, a: .7, glow: 8 });
    /* F 搅拌 */
    fr.line(0, -h / 2, 0, h / 2 - 120, { w: 5, color: C.steel, a: .5 });
    fr.g({ at: [0, h / 2 - 120], rot: o.ang || 0 }, () => {
      for (let k = 0; k < 2; k++) {
        const an = k * Math.PI, ex = Math.cos(an) * 56, ey = Math.sin(an) * 56;
        fr.line(0, 0, ex, ey, { w: 5, color: C.steelHi, a: .7, cap: 'round' });
        fr.g({ at: [ex, ey], rot: an + Math.PI / 2 }, () => fr.rect(-8, -20, 16, 40, { r: 5, fill: C.steel, fa: .5, color: C.steelHi, w: 1.1, a: .8 }));
      }
      fr.circle(0, 0, 9, { fill: '#18222C', color: C.steelHi, w: 1.2, a: .85 });
    });
  });
}
/* 一台小精馏釜（釜 + 塔） */
function miniStill(fr, x, y, s, o) {
  const a = o.a == null ? 1 : o.a;
  fr.g({ a, at: [x, y], s }, () => {
    fr.rect(-120, -120, 240, 220, { r: 14, fill: '#080E15', fa: .95 });
    fr.rect(-120, -120, 240, 220, { r: 14, color: C.steel, w: 2.2, a: .6 });
    fr.rect(-40, -300, 80, 180, { r: 8, fill: '#080E15', fa: .95, color: C.steel, w: 2, a: .6 });
    for (let i = 1; i <= 3; i++) fr.rect(-36, -300 + i * 44, 72, 16, { r: 3, fill: '#0E1822' });
    if (o.heat > .02) for (let i = 0; i < 10; i++) { const u = ((fr.t * .5 + i / 10) % 1); fr.circle(-20 + (i % 3) * 20, lerp(60, -290, u), 3, { fill: C.hot, a: .5 * o.heat * a, add: true }); }
    fr.rect(-104, -20, 208, 40, { r: 8, fill: lerpC(C.cold, C.hot, o.heat || 0), fa: .14 });
    fr.rect(-104, 60, 208, 30, { r: 8, fill: '#2A1216', fa: .6 });   // 釜残
  });
}
/* 一条"动作"卡片 */
function act(fr, x, y, txt, k, col) {
  if (k <= 0) return;
  fr.g({ a: k }, () => {
    fr.rect(x, y, 620, 74, { r: 12, fill: '#0A1219', fa: .92 });
    fr.rect(x, y, 620, 74, { r: 12, color: col || C.ice, w: 1.6, a: .6 });
    fr.text(txt, x + 310, y + 40, { font: 'serifm', size: 28, track: 4, color: '#E8F1F7' });
  });
}

/* 05 文字画面 */
CH.safe = function (fr, t) {
  const lt = t - 154.0;
  const a = ss(lt, -.5, .7) * (1 - ss(lt, 17.2, 18.0));
  if (a <= 0) return;
  const s1 = ss(lt, .4, 1.2), s2 = ss(lt, 5.6, 6.6), s3 = ss(lt, 11.0, 12.0);
  if (s1 > 0) {
    const k1 = s1 * (1 - s2);
    fr.text('安全生产', W / 2, 396, { font: 'serifl', size: 96, track: 22, color: '#EFF4F8', a: k1 * a, glow: 14 });
    fr.text('靠的不是一句口号', W / 2, 480, { font: 'serifm', size: 34, track: 8, color: P.label, a: k1 * a });
  }
  if (s2 > 0) {
    const k2 = s2 * (1 - s3);
    fr.g({ a: a * k2 }, () => {
      fr.text('而是每一台设备', W / 2, 386, { font: 'serifm', size: 40, track: 6, color: '#E8F1F7' });
      fr.text('都有自己那几道保护', W / 2, 452, { font: 'serifm', size: 40, track: 6, color: C.gold });
    });
    if (k2 > .02) fr.g({ a: a * k2 }, () => {
      miniKettle(fr, W / 2 - 340, 640, .55, { a: 1, ang: lt * 2 });
      miniKettle(fr, W / 2, 640, .55, { a: 1, ang: lt * 2 });
      miniStill(fr, W / 2 + 340, 640, .55, { a: 1, heat: .4 });
    });
  }
  if (s3 > 0) {
    fr.text('接下来，一台台看。', W / 2, 430, { font: 'serifm', size: 40, track: 8, color: '#E8F1F7', a: s3 * a });
    fr.line(W / 2, 500, W / 2, 620, { w: 2, color: C.gold, a: .5 * s3 * a, cap: 'butt' });
  }
  fr.sfx(154.4, 'chord', { root: 0 });
  fr.sfx(159.9, 'soft', { pitch: 2 });
};

/* 06 联锁 */
CH.interlock = function (fr, t) {
  const lt = t - 172.0;
  const a = ss(lt, 0, .9) * (1 - ss(lt, 46.2, 47.0));
  if (a <= 0) return;

  const sec = [
    [0, 5.9, 0], [5.9, 11.6, 0], [11.6, 17.6, 0],            // 合成釜
    [17.6, 23.6, 1],                                          // 中和釜
    [23.6, 29.6, 2], [29.6, 35.6, 2], [35.6, 41.6, 2],       // 精馏釜
  ];
  const i = sec.findIndex(s => lt >= s[0] && lt < s[1]);
  if (i < 0) return;
  const [, , kind] = sec[i];
  const lok = lt - sec[i][0], du = sec[i][1] - sec[i][0];
  const p = clamp(lok / du);

  /* 设备名 */
  const names = [['合成釜', 'REACTOR', 'DCS + SIS · 温压'], ['中和釜', 'NEUTRALISER', '液位超限'], ['精馏釜', 'STILL', '液位 · 温度']];
  fr.text(names[kind][0], 300, 300, { font: 'serifl', size: 74, track: 12, color: '#EFF4F8', a: .95 * a, align: 'l' });
  fr.text(names[kind][2], 300, 356, { font: 'serifr', size: 24, track: 4, color: C.gold, a: .85 * a, align: 'l' });

  if (kind === 0) {                          // 合成釜：温压，DCS 先 SIS 后，停热水开循环水
    miniKettle(fr, 480, 560, .8, { a: a, ang: lt * 2, jk: lerp(.9, .1, ss(lok, 1.4, 3.4)), lv: .5 });
    const tmp = lerp(.2, .82, E.in3(ss(lok, .4, 2.2))) - lerp(0, .5, ss(lok, 2.6, 4.6));
    const prs = lerp(.2, .72, E.in3(ss(lok, .4, 2.0))) - lerp(0, .32, ss(lok, 2.4, 4.0));
    KT.gauge(fr, IN.gx, IN.gy, IN.gr, prs, { a: a });
    KT.tempBar(fr, IN.tb, IN.tb0, IN.tb1, tmp, { a: a });
    const d = ss(lok, 2.0, 2.6), s = ss(lok, 3.6, 4.2);
    act(fr, 900, 640, 'DCS：停热水，开循环水', d * (1 - s) + s * .2, C.ice);
    act(fr, 900, 640, 'SIS：再切一次，把热拿掉', s, C.red);
  } else if (kind === 1) {                   // 中和釜：液位超限，停进料关进料阀
    miniKettle(fr, 480, 560, .8, { a: a, ang: lt * 1.4, jk: 0, lv: lerp(.4, .88, E.in3(ss(lok, .4, 2.6))) });
    KT.levelBar(fr, IN.lb, IN.lb0, IN.lb1, lerp(.4, .92, E.in3(ss(lok, .4, 2.6))), { a: a });
    const d = ss(lok, 2.8, 3.4);
    act(fr, 900, 640, '液位超限：停进料，关进料阀', d, C.gold);
    if (d > .5) { fr.glow(IN.lb + 17, IN.lb0 + 20, 120, C.red, .35 * d * a); }
  } else {                                   // 精馏釜：液位 + 温度；无压力联锁
    miniStill(fr, 640, 590, .95, { a: a, heat: ss(lok, .3, 2.0) });
    if (i === 4) {                           // 液位超限：停泵关进料阀
      KT.levelBar(fr, IN.lb, IN.lb0, IN.lb1, lerp(.4, .9, E.in3(ss(lok, .4, 2.4))), { a: a });
      act(fr, 900, 640, '液位超限：停泵，关进料阀', ss(lok, 2.6, 3.2), C.gold);
    } else if (i === 5) {                    // 温度超限：关蒸汽阀开循环水
      KT.tempBar(fr, IN.tb, IN.tb0, IN.tb1, lerp(.3, .86, E.in3(ss(lok, .4, 2.4))) - lerp(0, .4, ss(lok, 2.8, 4.4)), { a: a });
      KT.steamValve(fr, 900, 470, 1 - ss(lok, 2.4, 3.0), { a: a });
      fr.text('蒸汽阀', 900, 520, { font: 'serifr', size: 20, track: 4, color: P.label, a: .8 * a });
      act(fr, 900, 640, '温度超限：关蒸汽阀，开循环水', ss(lok, 2.6, 3.4), C.hot);
    } else {                                 // 无压力联锁
      KT.gauge(fr, IN.gx, IN.gy, IN.gr, .5, { a: a });
      fr.text('没有压力联锁', IN.gx, IN.gy + IN.gr + 40, { font: 'serifr', size: 21, track: 4, color: C.gold, a: .85 * a });
      act(fr, 900, 640, '压力，靠温度管住', ss(lok, 1.0, 1.8), C.ice);
    }
  }

  fr.sfx(172.4, 'tick', { pitch: 2 });
  fr.sfx(190.4, 'tick', { pitch: 2 });
  fr.sfx(196.4, 'tick', { pitch: 2 });
  fr.sfx(202.4, 'tick', { pitch: 3 });
};
})(window);
