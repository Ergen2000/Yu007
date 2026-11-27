/* ch5.js — 04 馏（117.6–152s）
 * 屏上这是什么：一座精馏釜，上面立着精馏塔，塔顶一只冷凝器，冷凝液落进一只分水器；
 *            分水器右边接三只接收罐（低沸/原料/产品），左边一条回流管回到精馏釜；釜残留在精馏釜里。
 * 它在干什么：合成料进釜、釜底一热气往上走 → 塔顶冷凝成液、落进分水器把水和油分开
 *          → 有机相沿左边回精馏釜再蒸 → 按沸点先后接进三只接收罐 → 低沸回投料罐再用 → 釜残留在釜里、是危废。
 * 观众明白了什么：蒸馏不是一次蒸完，是"蒸上来、分掉水、回去再蒸"，低沸料还能再用。
 * 事实：§2.2 精馏工序（低沸回用、中沸产品、釜残危废；分水器、回流、三只接收罐为用户补充口径）。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT;
const CH = (window.CH = window.CH || {});
const C = KT.C, lerpC = KT.lerpC;
const T0 = 117.6;

/* 坐标：釜在左下，塔立其上，冷凝器在塔右上，分水器在冷凝器右，接收罐在最右 */
const POT = { x: 380, w: 300, y: 648, h: 152 };
const COL = { x: 480, w: 150, y: 246, yb: 652 };
const CON = { x: 690, w: 170, h: 108, y: 226 };
const DEC = { x: 900, w: 150, h: 64, y: 270 };
const RCV = [{ x: 1090, c: '#8FB9BC', n: '低沸' }, { x: 1290, c: '#9E8A52', n: '原料' }, { x: 1490, c: C.gold, n: '产品' }];
const RY = 562, RW = 168, RH = 172;

function column(fr, t, a, heat) {
  const cx = COL.x + COL.w / 2;
  fr.rect(COL.x, COL.y, COL.w, COL.yb - COL.y, { r: 12, fill: '#080E15', fa: .95 });
  fr.rect(COL.x, COL.y, COL.w, COL.yb - COL.y, { r: 12, color: C.steel, w: 2.2, a: .6 * a });
  fr.ellipse(cx, COL.y, COL.w / 2, 26, { color: C.steel, w: 1.6, a: .45 * a, a0: Math.PI, a1: Math.PI * 2 });
  for (let i = 1; i <= 7; i++) {
    const y = lerp(COL.yb - 26, COL.y + 44, i / 8);
    fr.rect(COL.x + 12, y - 9, COL.w - 24, 18, { r: 3, fill: '#0E1822', fa: .9 });
    for (let j = 0; j < 7; j++) fr.line(COL.x + 16 + j * 16, y - 7, COL.x + 22 + j * 16, y + 7, { w: 1, color: C.steel, a: .28 * a, cap: 'butt' });
  }
  if (heat > .05) {
    const r = rng(9);
    for (let i = 0; i < 28; i++) {
      const u = ((t * .34 + r()) % 1), px = cx + (r() - .5) * 86 + Math.sin(t * 2 + i) * 8;
      fr.circle(px, lerp(COL.yb - 10, COL.y + 22, u), 3.4, { fill: C.hot, a: .5 * heat * a * (1 - u * .5), add: true });
    }
  }
  const rr = rng(19);
  for (let i = 0; i < 12; i++) {
    const u = ((t * .5 + rr()) % 1);
    fr.circle(cx + (rr() - .5) * 60, lerp(COL.y + 44, COL.yb - 22, u), 2.6, { fill: C.steelHi, a: .32 * heat * a });
  }
}

CH.distill = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, -.6, .7) * (1 - ss(lt, 33.8, 34.6));
  if (a <= 0) return;

  const heat = ss(lt, .3, 4.2) * (1 - .3 * ss(lt, 25, 30));
  const cond = ss(lt, 5.6, 7.4);
  const reflux = ss(lt, 11.2, 13.2);
  const kOn = [ss(lt, 16.8, 17.8), ss(lt, 18.6, 19.6), ss(lt, 20.6, 21.6)];
  const ret = ss(lt, 22.2, 24.0);
  const res = ss(lt, 27.6, 28.4);

  /* 精馏釜（含釜残层） */
  fr.ellipse(POT.x + POT.w / 2, POT.y, POT.w / 2, 34, { color: C.steel, w: 1.6, a: .45 * a, a0: Math.PI, a1: Math.PI * 2 });
  fr.rect(POT.x, POT.y, POT.w, POT.h, { r: 16, fill: '#080E15', fa: .95 });
  fr.rect(POT.x, POT.y, POT.w, POT.h, { r: 16, color: C.steel, w: 2.2, a: .6 * a });
  fr.rect(POT.x + 8, POT.y + 20, POT.w - 16, 40, { r: 10, fill: lerpC(C.cold, C.hot, heat), fa: .12 * heat * a });
  fr.rect(POT.x + 10, POT.y + POT.h - 42, POT.w - 20, 32, { r: 10, fill: '#2A1216', fa: .7 * res });   // 釜残层（最后才出现）
  fr.text('精馏釜', POT.x + POT.w / 2, POT.y + POT.h + 26, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 * a });
  if (res > 0) {
    fr.rect(POT.x + POT.w / 2 - 56, POT.y + POT.h - 26, 112, 20, { r: 3, fill: C.red, fa: .8, glow: 8 });
    fr.text('釜残·危废', POT.x + POT.w / 2, POT.y + POT.h - 30, { font: 'serifr', size: 14, track: 2, color: '#FFE7EA', a: .95 * a * res });
  }

  /* 塔 */
  column(fr, t, a, heat);

  /* 进料管（进精馏釜） */
  fr.line(1740, POT.y + 40, POT.x + POT.w, POT.y + 40, { w: 7, color: C.steel, a: .3 * a, cap: 'butt' });
  const feed = fade(lt, .2, 5.4, .6, .8);
  if (feed > 0) for (let j = 0; j < 7; j++) {
    const u = ((lt * 1.0 + j / 7) % 1);
    fr.circle(lerp(1740, POT.x + POT.w, u), POT.y + 40, 5, { fill: C.gold, a: .6 * feed * a });
  }

  /* 塔顶 → 冷凝器 */
  const cx = COL.x + COL.w / 2;
  fr.line(cx, COL.y - 26, cx, CON.y + CON.h / 2, { w: 7, color: C.steel, a: .3 * a, cap: 'butt' });
  fr.line(cx, CON.y + CON.h / 2, CON.x, CON.y + CON.h / 2, { w: 7, color: C.steel, a: .3 * a, cap: 'butt' });
  fr.rect(CON.x, CON.y, CON.w, CON.h, { r: 10, fill: '#080E15', fa: .95 });
  fr.rect(CON.x, CON.y, CON.w, CON.h, { r: 10, color: C.steel, w: 2, a: .55 * a });
  for (let i = 1; i < 4; i++) fr.line(CON.x + 12, CON.y + i * CON.h / 4, CON.x + CON.w - 12, CON.y + i * CON.h / 4, { w: 1, color: C.cold, a: .35 * a });
  fr.text('冷凝器', CON.x + CON.w / 2, CON.y - 20, { font: 'serifr', size: 18, track: 4, color: P.label, a: .8 * a });

  /* 冷凝液 → 分水器 */
  fr.line(CON.x + CON.w / 2, CON.y + CON.h, CON.x + CON.w / 2, DEC.y - 16, { w: 6, color: C.steel, a: .3 * a, cap: 'butt' });
  KT.decanter(fr, DEC.x, DEC.y, DEC.w, DEC.h, { a: a, ret: reflux });
  if (cond > 0) for (let i = 0; i < 9; i++) {
    const u = ((lt * 1.4 + i / 9) % 1);
    fr.circle(CON.x + CON.w / 2 + Math.sin(i * 2.4) * 30, lerp(CON.y + CON.h, DEC.y - 16, u), 3.2, { fill: C.steelHi, a: .7 * cond * a * (1 - u * .5) });
  }

  /* 回流：分水器左 → 精馏釜 */
  const ry0 = DEC.y + DEC.h * .4;
  fr.line(DEC.x, ry0, POT.x + 60, ry0, { w: 6, color: C.steel, a: .26 * a, cap: 'butt' });
  fr.line(POT.x + 60, ry0, POT.x + 60, POT.y + 30, { w: 6, color: C.steel, a: .26 * a, cap: 'butt' });
  fr.text('回流', POT.x + 26, ry0 - 26, { font: 'serifr', size: 16, track: 3, color: C.steelHi, a: .8 * a * reflux, align: 'l' });
  if (reflux > .02) for (let j = 0; j < 6; j++) {
    const u = ((lt * .7 + j / 6) % 1);
    fr.circle(lerp(DEC.x, POT.x + 60, u), ry0, 3.4, { fill: C.steelHi, a: .6 * reflux * a });
  }

  /* 三只接收罐：分水器右 → 依次接料 */
  const hdrY = DEC.y + DEC.h * .6;
  fr.line(DEC.x + DEC.w, hdrY, RCV[2].x + RW / 2, hdrY, { w: 6, color: C.steel, a: .26 * a, cap: 'butt' });
  RCV.forEach((rc, i) => {
    fr.line(rc.x + RW / 2, hdrY, rc.x + RW / 2, RY - 6, { w: 6, color: C.steel, a: .26 * a, cap: 'butt' });
    const k = kOn[i];
    KT.drum(fr, rc.x, RY, RW, RH, { a: a, color: rc.c });
    fr.text(rc.n, rc.x + RW / 2, RY + RH + 26, { font: 'serifr', size: 18, track: 4, color: i === 2 ? '#F8E4B4' : '#CFE0E6', a: .85 * a });
    if (k > .05) for (let j = 0; j < 6; j++) {
      const u = ((lt * 1.3 + j / 6) % 1);
      fr.circle(rc.x + RW / 2, lerp(hdrY, RY - 4, u), 4.6, { fill: rc.c, a: .65 * k * a });
    }
  });

  /* 低沸回投料罐：绕到左上 */
  const P0 = [RCV[0].x + RW / 2, RY - 10], P1 = [RCV[0].x + RW / 2, 150], P2 = [230, 150], P3 = [230, 250];
  fr.poly([P0, P1, P2, P3], { color: C.steel, w: 6, a: .26 * a, cap: 'butt' });
  fr.rect(176, 168, 108, 82, { r: 8, fill: '#0B131B', fa: .9, color: C.steel, w: 1.6, a: .5 * a });
  fr.text('回投料罐', 230, 286, { font: 'serifr', size: 16, track: 3, color: C.gold, a: .85 * a * ret });
  if (ret > .02) {
    const pts = [P0, P1, P2, P3];
    for (let j = 0; j < 3; j++) {
      const u = ((lt * .42 + j / 3) % 1);
      const q = fr.along(pts, u);
      fr.comet(q[0], q[1], 90, 4.5, C.gold, .9 * a * ret, q[2]);
    }
  }

  KT.cap(fr, '精馏塔 · 蒸上来，分掉水，回去再蒸', 80, 330, { a: a * .9, align: 'l', size: 20 });
  fr.sfx(118.0, 'soft', { pitch: -3 });
  fr.sfx(128.9, 'rise', { dur: 1.2 });
  fr.sfx(140.0, 'soft', { pitch: -5 });
};
})(window);
