/* ch7.js — 07 核（219–240s）· 升华
 * 屏上这是什么：回到开头那口釜，四根保护横杠（人 / DCS / SIS / 联锁）横在下面。
 * 它在干什么：先平静 → 四道保护一明一暗地"守着" → 一行大字"安全生产，就是每一个环节都符合规范"
 *          → 回到那口釜：液面平、气泡匀，热还在加，但被看得稳稳当当。
 * 观众明白了什么：平时看不见的保护一直在；安全不是运气，是每个环节都符合规范。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST;
const T0 = 219.0;

CH.elevate = function (fr, t) {
  const lt = t - T0;
  const a = 1 - ss(lt, 20.8, 21.6);
  if (a <= 0) return;

  /* 那口釜 */
  KT.jacket(fr, { a: a, k: .7, flow: .8 });
  KT.vessel(fr, { a: a });
  KT.liquid(fr, { level: .46, top: '#BFDCE6', bot: '#C79A62', surf: '#E6F4FA' });
  KT.stirrer(fr, { a: a, ang: lt * 2.0 });
  const r = rng(7);
  for (let i = 0; i < 12; i++) {
    const u = ((lt * .3 + i / 12) % 1);
    fr.circle(lerp(V.x0 + 140, V.x1 - 140, .5 + .4 * Math.sin(i * 2.2)) + Math.sin(lt + i) * 6, lerp(KT.surfY(.46), V.y0 - 30, u), 4, { fill: C.steelHi, a: .35 * a * (1 - u) });
  }

  /* 四道保护横杠：平时看不见 → 一明一暗守着 */
  const g1 = ss(lt, .4, 1.6), g2 = ss(lt, 5.1, 6.3);
  const pulse = [0, 0, 0, 0].map((_, i) => {
    if (lt < 5.1) return .3 * g1;
    return .35 + .5 * (.5 + .5 * Math.sin(lt * 2.2 + i * 1.3));
  });
  KT.guards(fr, 148, 520, 340, pulse.map(v => clamp(v)), { a: a, names: ['人', 'DCS', 'SIS', '联锁'] });

  /* 环绕那口釜的一圈保护（守住的环） */
  if (g2 > 0) {
    fr.arc(CX, (V.y0 + V.y1) / 2, 560, Math.PI * 1.12, Math.PI * 1.88, { color: C.ice, w: 2, a: .5 * g2 * a, glow: 16 });
    fr.arc(CX, (V.y0 + V.y1) / 2, 560, Math.PI * .12, Math.PI * .88, { color: C.ice, w: 2, a: .5 * g2 * a, glow: 16 });
  }

  /* 一行大字 */
  const big = ss(lt, 10.4, 12.2) * (1 - ss(lt, 16.8, 17.8));
  if (big > 0) {
    fr.rect(0, 0, W, H, { fill: '#000000', fa: .72 * big });
    fr.text('安全生产', W / 2, 440, { font: 'serifl', size: 108, track: 26, color: '#F2F6F8', a: big * a, glow: 16 });
  }

  fr.sfx(224.7, 'chord', { root: 0 });
  fr.sfx(230.3, 'bloom');
};

CH.tail = function (fr, t) {
  const lt = t - 240.5, a = ss(lt, 0, .8);
  if (a <= 0) return;
  fr.rect(0, 0, W, H, { fill: '#000000', fa: .9 * a });
  fr.text('安全生产', W / 2, 452, { font: 'serifl', size: 92, track: 26, color: '#EDF3F7', a: a, glow: 14 });
  fr.text('SAFE PRODUCTION', W / 2, 528, { font: 'mono', size: 15, track: 7, color: P.label, a: .7 * a });
  fr.line(W / 2 - 210, 574, W / 2 + 210, 574, { w: 1, color: '#8FA3B5', a: .3 * a, cap: 'butt' });
  fr.text('依据《N,N-二异丙基乙胺生产工艺操作规程》HT-PD-OP-020', W / 2, 614, { font: 'serifr', size: 21, track: 2, color: P.label, a: .8 * a });
};
})(window);
