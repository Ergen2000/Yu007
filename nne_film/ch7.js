/* ch7.js — 05 收（159–172s）
 * 收尾不再讲安全，只把"两个尺度"合上：
 *   159–163  从釜拉远：刚才的一切只是装置里的一口釜（薄线稿，不喧宾夺主）
 *   163–166  再贴近液面：整个人沉进一滴液，微观重新出现
 *   166–168  一句话收束：宏观的结果，都是微观的选择
 *   168–172  片尾卡：宏观与微观的联系 / THE LINK BETWEEN SCALES
 * 这一章不出现任何数值、不出现任何设备联锁。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT, M = MICRO;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, MC = M.C;
const T0 = 159.0;

/* 装置剪影：只画关系，不画细节。塔、罐、管廊，全是细线。 */
function plant(fr, t, a) {
  if (a <= .004) return;
  fr.g({ a }, () => {
    const g = 790;
    fr.line(80, g, W - 80, g, { w: 1.2, color: '#8FA3B5', a: .28, cap: 'butt' });
    /* 左侧两只储罐：线稿，不填实，免得像黑块 */
    [[250, 150, 210], [470, 120, 250]].forEach(([x, w, h]) => {
      fr.rect(x, g - h, w, h, { r: 12, fill: '#0A141C', fa: .18 });
      fr.rect(x, g - h, w, h, { r: 12, color: '#9DB2C2', w: 1.2, a: .30 });
      fr.ellipse(x + w / 2, g - h, w / 2 - 2, 11, { color: '#9DB2C2', w: 1, a: .24, a0: Math.PI, a1: Math.PI * 2 });
      fr.line(x + 12, g - h + 14, x + w - 12, g - h + 14, { w: 1, color: '#9DB2C2', a: .18, cap: 'butt' });
      fr.line(x + w / 2, g - h - 10, x + w / 2, g - h - 46, { w: 2, color: '#9DB2C2', a: .18, cap: 'butt' });
    });
    /* 右侧塔 */
    fr.rect(1560, 220, 96, g - 220, { r: 10, fill: '#0A141C', fa: .18 });
    fr.rect(1560, 220, 96, g - 220, { r: 10, color: '#9DB2C2', w: 1.2, a: .30 });
    fr.ellipse(1608, 220, 48, 10, { color: '#9DB2C2', w: 1, a: .24, a0: Math.PI, a1: Math.PI * 2 });
    for (let i = 1; i < 6; i++) fr.line(1564, 220 + i * 90, 1652, 220 + i * 90, { w: 1, color: '#9DB2C2', a: .12, cap: 'butt' });
    /* 管廊：两根横管 + 立柱 + 几个法兰 */
    [414, 438].forEach((yy, k) => fr.line(600, yy, 1540, yy, { w: k ? 3 : 2, color: '#9DB2C2', a: k ? .10 : .20, cap: 'butt' }));
    fr.line(1560, 360, 1760, 360, { w: 2, color: '#9DB2C2', a: .16, cap: 'butt' });
    for (let i = 0; i < 6; i++) {
      const x = 650 + i * 150;
      fr.line(x, 414, x, g, { w: 1, color: '#9DB2C2', a: .10, cap: 'butt' });
      fr.circle(x, 414, 4, { color: '#9DB2C2', w: 1, a: .16 });
    }
    /* 装置里唯一亮着的一口釜：位置和镜头里的那口对齐 */
    fr.circle(CX, 640, 120 + Math.sin(t * .8) * 4, { color: C.ice, w: 1, a: .10 });
    fr.circle(CX, 640, 60, { color: C.ice, w: 1, a: .12 });
  });
}

/* 收尾的微观：一颗 NNE，周围的水在慢慢转 */
function finalMicro(fr, t, a) {
  if (a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#0F3C4A', seed: 99, reticle: true, r: 430 });

  const N = [960, 520];
  const rot = .18 + Math.sin(t * .22) * .05;
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const T = p => [N[0] + p[0] * cs - p[1] * sn, N[1] + p[0] * sn + p[1] * cs];
  const c1 = T([-74, -46]), c2 = T([-74, 46]);
  const e1 = T([66, 4]), e2 = T([120, -28]);
  const m1 = T([-128, -78]), m2 = T([-128, -14]), m3 = T([-128, 14]), m4 = T([-128, 78]);

  for (let i = 0; i < 10; i++) {
    const an = i / 10 * 6.2832 + t * .12;
    M.water(fr, N[0] + Math.cos(an) * 250, N[1] + Math.sin(an) * 190, .95, an + 1.3, .34 * a, { halo: i < 3 });
  }

  [[N, c1], [N, c2], [c1, m1], [c1, m2], [c2, m3], [c2, m4], [N, e1], [e1, e2]]
    .forEach(b => M.bond(fr, b[0][0], b[0][1], b[1][0], b[1][1], 9, a));
  M.atom(fr, N[0], N[1], 35, MC.N, a);
  M.atom(fr, c1[0], c1[1], 26, MC.C, a);
  M.atom(fr, c2[0], c2[1], 26, MC.C, a);
  [m1, m2, m3, m4].forEach(p => M.atom(fr, p[0], p[1], 17, MC.C, .95 * a));
  M.atom(fr, e1[0], e1[1], 25, MC.Et, a);
  M.atom(fr, e2[0], e2[1], 20, MC.EtHi, a);

  /* 一圈更淡的暖光：这颗分子刚刚放过热 */
  fr.circle(N[0], N[1], 300 + Math.sin(t * .9) * 8, { color: C.gold, w: 1, a: .10 * a });
  M.label(fr, 'NNE', 'N,N-DIISOPROPYLETHYLAMINE', N[0] - 14, N[1] - 236, .9 * a, { to: [N[0], N[1] - 38], size: 24, color: '#F8D893' });
  M.label(fr, '水', 'H₂O', N[0] + 330, N[1] + 190, .55 * a, { size: 20, color: '#CFEFF7' });
  M.hud(fr, t, .85 * a, '液相 · 分子尺度', 'MOLECULAR VIEW');
  M.scaleLadder(fr, t, .4 * a, 3);
}

CH.elevate = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, -.25, .55) * (1 - ss(lt, 12.4, 13.0));
  if (a <= 0) return;

  const out = E.io3(ss(lt, 0, 3.4));            // 拉远
  const dive = E.io3(ss(lt, 3.4, 5.4));          // 沉进液滴
  const macroA = a * (1 - dive);

  /* 装置剪影先浮出来，釜留在中间 */
  plant(fr, t, a * ss(lt, .3, 1.8) * (1 - .4 * dive));
  if (macroA > .003) {
    fr.layer({ a: macroA, s: lerp(1, .40, out), cx: CX, cy: 560 }, () => {
      KT.jacket(fr, { a: .95, k: .8, flow: .6 });
      KT.vessel(fr, { a: .95 });
      KT.liquid(fr, { a: .95, level: .46, top: '#BFDCE6', bot: '#C79A62', surf: '#E6F4FA' });
      KT.stirrer(fr, { a: .95, ang: lt * 1.4 });
      const yS = KT.surfY(.46);
      for (let i = 0; i < 10; i++) {
        const u = ((lt * .3 + i / 10) % 1);
        fr.circle(lerp(V.x0 + 160, V.x1 - 160, .5 + .4 * Math.sin(i * 2.2)), lerp(yS, V.y0 - 30, u), 3.4, { fill: C.steelHi, a: .25 * (1 - u) });
      }
    });
  }

  /* 沉进一滴液：圆形孔洞从液面长到满屏，里面已经是微观 */
  const dk = ss(lt, 3.3, 5.5);
  if (dk > .002) {
    const cx = CX, cy = 560 + lerp(1, .40, out) * (KT.surfY(.46) - 560);
    const rr = lerp(34, 1500, E.in2(dk));
    const x = fr.x;
    x.save();
    x.beginPath(); x.arc(cx, cy, rr, 0, 6.2832); x.clip();
    finalMicro(fr, t, clamp(dk * 1.4));
    x.restore();
    fr.circle(cx, cy, rr, { color: '#BFEAF6', w: 2.4, a: .55 * (1 - dk * .4), glow: 22 });
    fr.circle(cx, cy, rr * .92, { color: '#64E3F6', w: 1, a: .22 * (1 - dk * .4) });
    /* 外面的暗场压住宏观，避免孔洞边缘露出旧画面 */
    if (dk > .02) {
      x.save(); x.beginPath(); x.rect(0, 0, W, H); x.arc(cx, cy, rr, 0, 6.2832);
      x.fillStyle = rgba('#02070B', .90 * clamp(dk * 1.6)); x.fill('evenodd'); x.restore();
    }
  }

  /* 一句话：放在画面上半部，不抢分子 */
  const st = ss(lt, 6.2, 7.4) * (1 - ss(lt, 8.9, 9.7));
  if (st > .01) {
    fr.text('同一件事', W / 2, 232, { font: 'serifm', size: 46, track: 10, color: '#EAF3F8', a: st * a });
    fr.text('两个尺度', W / 2, 300, { font: 'serifm', size: 46, track: 10, color: C.gold, a: st * a, glow: 12, glowA: .25 });
  }

  /* 片尾卡 */
  const ek = ss(lt, 9.55, 10.4);
  if (ek > .01) {
    fr.rect(0, 0, W, H, { fill: '#02070B', fa: .992 * ek * a });
    fr.text('宏观与微观的联系', W / 2, 424, { font: 'serifl', size: 78, track: 14, color: '#EFF5F9', a: ek * a, glow: 16, glowA: .3 });
    fr.line(W / 2 - 300 * ek, 500, W / 2 + 300 * ek, 500, { w: 1, color: '#8FA3B5', a: .30 * ek * a, cap: 'butt' });
    fr.text('THE LINK BETWEEN SCALES', W / 2, 556, { font: 'mono', size: 15, track: 6, color: P.label, a: ss(lt, 9.9, 10.7) * a });
    fr.text('依据《N,N-二异丙基乙胺生产工艺操作规程》HT-PD-OP-020', W / 2, 662, { font: 'serifr', size: 19, track: 2, color: P.label, a: .75 * ss(lt, 10.6, 11.2) * a });
  }

  fr.sfx(T0 + .4, 'soft', { pitch: 0 });
  fr.sfx(T0 + 3.4, 'soft', { pitch: 3 });
  fr.sfx(T0 + 6.2, 'chord', { root: 0 });
  fr.sfx(T0 + 9.7, 'chord', { root: -2 });
};

CH.tail = function () { };
})(window);
