/* ch5.js — 04 馏（127–159s）
 * 宏观仍是那套精馏流程：再沸器 → 塔 → 冷凝器 → 分水器 → 左回流 / 右采出 → 三只接收罐。
 * 中间插两段微观：
 *   132–136  填料表面：轻的分子先挣脱液膜，重的留下——这就是"按沸点先后"的微观解释
 *   140–143  冷凝器：蒸气撞上冷壁，聚成液滴，滴下去
 * 采出段在管路里放三颗"分子"图标，跟着阀门走，让宏观的三只罐和微观的三种分子对上。
 * 事实：按用户流程图；合成釜与精馏塔无连接，不画。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT, M = MICRO;
const CH = (window.CH = window.CH || {});
const C = KT.C, MC = M.C, lerpC = KT.lerpC;
const T0 = 127.0;

const POT = { x: 360, w: 280, y: 672, h: 128 };
const COL = { x: 540, w: 140, y: 246, yb: 650 };
const CON = { x: 700, w: 170, h: 108, y: 226 };
const DEC = { x: 700, w: 170, h: 64, y: 470 };
const RCV = [{ x: 1090, c: '#8FB9BC', n: '低沸', mc: '#8FD3E6' }, { x: 1290, c: '#9E8A52', n: '中沸', mc: '#D8B27C' }, { x: 1490, c: C.gold, n: '产品', mc: '#F8D893' }];
const RY = 562, RW = 168, RH = 172, HEAD_Y = 502;

function win(lt, a, b) {
  return E.io3(ss(lt, a, a + .5)) * (1 - E.io3(ss(lt, b, b + .5)));
}

function column(fr, t, a, heat) {
  const cx = COL.x + COL.w / 2;
  fr.rect(COL.x, COL.y, COL.w, COL.yb - COL.y, { r: 12, fill: '#080E15', fa: .95, a: a });
  fr.rect(COL.x, COL.y, COL.w, COL.yb - COL.y, { r: 12, color: C.steel, w: 2.2, a: .6 * a });
  fr.ellipse(cx, COL.y, COL.w / 2, 26, { color: C.steel, w: 1.6, a: .45 * a, a0: Math.PI, a1: Math.PI * 2 });
  for (let i = 1; i <= 7; i++) {
    const y = lerp(COL.yb - 26, COL.y + 44, i / 8);
    fr.rect(COL.x + 12, y - 9, COL.w - 24, 18, { r: 3, fill: '#0E1822', fa: .9 * a });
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

/* ---------- 微观①：填料表面，轻组分先走 ---------- */
function packing(fr, t, a) {
  const mt = t - 132.4;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#123A44', seed: 62, reticle: false });

  /* 填料：一块斜着的陶瓷面，表面有细纹 */
  const top = [[610, 80], [820, 80], [1120, 960], [880, 960]];
  fr.poly(top, { fill: '#202B31', a: .96 * a });
  fr.poly(top, { color: '#9DB2C2', w: 1.4, a: .32 * a });
  for (let i = 0; i < 22; i++) {
    const y = 110 + i * 40;
    fr.line(lerp(620, 890, i / 22), y, lerp(810, 1100, i / 22), y + 6, { w: 1, color: '#C9D8E2', a: .10 * a, cap: 'butt' });
  }
  /* 液膜：贴着表面流下来的一层 */
  fr.poly([[600, 80], [628, 80], [900, 960], [868, 960]], { fill: fr.grad(0, 80, 0, 960, [[0, '#4FBFD4', .10], [1, '#2C7E8C', .22]]), a: a });
  fr.poly([[600, 80], [628, 80], [900, 960], [868, 960]], { color: '#8FD3E6', w: 1.2, a: .30 * a });

  /* 液膜上的分子：小的（轻）先挣脱，大的（重）往下滑 */
  for (let i = 0; i < 9; i++) {
    const baseY = 220 + i * 72;
    const baseX = lerp(640, 880, (baseY - 80) / 880) + 26;
    const leave = ss(mt, 1.0 + i * .12, 2.1 + i * .12);
    const small = i % 3 !== 0;
    const px = baseX + leave * (160 + i * 12) + Math.sin(mt + i) * 5;
    const py = baseY - leave * (180 + i * 10) + Math.cos(mt + i) * 4;
    if (small) {
      M.atom(fr, px, py, 9, MC.O, (.55 + .45 * (1 - leave)) * a);
      if (leave < .9) {
        M.atom(fr, px - 12, py - 9, 4.4, MC.H, .5 * a);
        M.atom(fr, px + 12, py - 9, 4.4, MC.H, .5 * a);
      }
      if (leave > .02) fr.line(px - 30 * leave, py + 40 * leave, px, py, { w: 1, color: '#8FD3E6', a: .25 * (1 - leave) * a, cap: 'butt' });
    } else {
      M.atom(fr, px, py, 14, MC.gold, .8 * a);
      M.atom(fr, px + 20, py + 10, 8, MC.C, .6 * a);
      M.bond(fr, px, py, px + 20, py + 10, 5, .45 * a);
    }
  }

  M.label(fr, '填料表面', 'PACKING SURFACE', 1130, 290, .9 * a, { align: 'l', size: 23, to: [930, 330] });
  M.label(fr, '液膜', 'LIQUID FILM', 470, 620, .8 * a, { to: [620, 600], size: 21, color: '#CFEFF7' });
  M.label(fr, '轻的分子先走', 'LIGHTER FIRST', 960, 800, .92 * ss(mt, 1.0, 1.7) * a, { size: 24, color: '#8FD3E6' });
  M.hud(fr, t, .9 * a, '塔内 · 填料', 'INSIDE THE COLUMN');
  M.scaleLadder(fr, t, .45 * a, 3);
}

/* ---------- 微观②：冷凝，蒸气变回液滴 ---------- */
function condense(fr, t, a) {
  const mt = t - 140.4;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 900, cy: 520, tint: '#203A44', seed: 35, reticle: false });

  /* 冷壁：右边一块冰蓝的换热面 */
  fr.rect(1290, 0, 640, H, { fill: '#07161D', fa: .96 * a });
  fr.rect(1258, 0, 34, H, { fill: '#64E3F6', fa: .15 * a, glow: 26 });
  for (let i = 0; i < 8; i++) fr.line(1292, 70 + i * 120, 1880, 70 + i * 120, { w: 1, color: '#64E3F6', a: .08 * a, cap: 'butt' });

  /* 蒸气：几颗暖色分子往冷壁飘 */
  const r = rng(771);
  for (let i = 0; i < 9; i++) {
    const y = 150 + r() * 720;
    const px = 500 + r() * 620 - Math.min(mt, 3) * 30;
    const py = y + Math.sin(mt * .8 + i) * 18;
    M.atom(fr, px, py, 13 + 6 * r(), i % 2 ? MC.Et : MC.EtHi, .55 * a);
    fr.line(px - 30, py + 8, px, py, { w: 1, color: '#F0A03C', a: .14 * a, cap: 'butt' });
  }

  /* 主角：一颗分子撞壁 → 停住 → 聚成液滴 → 滴下 */
  const appr = E.io3(ss(mt, .2, 1.1));
  const sx = lerp(600, 1230, appr), sy = 470 + Math.sin(mt * 2) * 6;
  M.atom(fr, sx, sy, 16, MC.Et, a);
  M.atom(fr, sx + 22, sy - 8, 10, MC.EtHi, a);
  M.bond(fr, sx, sy, sx + 22, sy - 8, 6, .5 * a);
  const grow = ss(mt, 1.1, 2.1);
  if (grow > .01) {
    fr.glow(1250, 500, 90 + 60 * grow, '#BFEAF6', .22 * grow * a);
    M.water(fr, 1248, 500, 1.1, .2, .5 * grow * a);
    M.water(fr, 1272, 516, .9, -.4, .45 * grow * a);
    const rad = lerp(0, 64, grow);
    fr.circle(1258, 512, rad, { fill: fr.rgrad(1240, 494, 0, rad * 1.3, [[0, '#DFF8FF', .22], [1, '#2C7E8C', .12]]), a: a });
    fr.circle(1258, 512, rad, { color: '#BFEAF6', w: 1.8, a: .6 * grow * a, glow: 10 });
  }
  /* 液滴下落 */
  const fall = E.in2(ss(mt, 2.1, 2.9));
  if (fall > .01) {
    const dy = 512 + fall * 320;
    fr.circle(1258, dy, 26, { fill: '#BFEAF6', fa: .35 * a, color: '#DFF8FF', w: 1.6, a: .7 * a });
    fr.line(1258, dy - 40, 1258, dy - 16, { w: 3, color: '#BFEAF6', a: .3 * a, cap: 'butt' });
  }

  M.label(fr, '冷壁', 'COLD WALL', 1410, 300, .9 * a, { align: 'l', size: 23, color: '#BFEAF6' });
  M.label(fr, '蒸气', 'VAPOUR', 540, 350, .85 * a, { size: 22, color: '#F7CB84' });
  M.label(fr, '冷凝成滴', 'CONDENSATION', 950, 780, .9 * ss(mt, 1.0, 1.6) * a, { size: 23, color: '#DFF8FF' });
  M.hud(fr, t, .9 * a, '冷凝器 · 相变', 'CONDENSATION');
  M.scaleLadder(fr, t, .45 * a, 3);
}

/* ---------- 微观③：沸点不同，出来的先后也不同 ---------- */
function fractions(fr, t, a) {
  const mt = t - 147.6;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#183842', seed: 73, reticle: false });

  /* 塔内三段：下热上冷 */
  fr.rect(620, 80, 680, 860, { fill: '#071118', fa: .55 * a });
  fr.rect(620, 80, 680, 860, { color: '#9DB2C2', w: 1.2, a: .20 * a });
  [300, 520, 740].forEach((y, i) => {
    fr.line(640, y, 1280, y, { w: 1, color: '#8FA3B5', a: .18 * a, dash: [8, 10], cap: 'butt' });
    fr.text(['低沸', '中沸', '产品'][i], 1322, y - 20, { font: 'serifr', size: 20, track: 3, color: ['#8FD3E6', '#D8B27C', '#F8D893'][i], a: .85 * a, align: 'l' });
  });

  /* 低沸：小而快，一路往上跑 */
  for (let i = 0; i < 8; i++) {
    const ph = i * 1.7;
    const u = ((mt * .42 + i / 8) % 1);
    const x = 760 + (i % 3) * 150 + Math.sin(mt + ph) * 18;
    const y = lerp(270, 110, u);
    M.atom(fr, x, y, 9, MC.O, .7 * a * (1 - u * .4));
    M.atom(fr, x - 12, y - 8, 4.4, MC.H, .55 * a);
    M.atom(fr, x + 12, y - 8, 4.4, MC.H, .55 * a);
    if (u < .7) fr.line(x, y + 40, x, y + 10, { w: 1, color: '#8FD3E6', a: .22 * a, cap: 'butt' });
  }

  /* 中沸：慢一些，在中段打转 */
  for (let i = 0; i < 6; i++) {
    const ph = i * 2.1;
    const x = 760 + (i % 3) * 170 + Math.sin(mt * .5 + ph) * 22;
    const y = 500 + Math.cos(mt * .45 + ph) * 26;
    M.atom(fr, x, y, 14, '#D8B27C', .65 * a);
    M.atom(fr, x + 24, y + 10, 8, MC.C, .5 * a);
    M.bond(fr, x, y, x + 24, y + 10, 4, .3 * a);
  }

  /* 产品：大而重，基本留在下段 */
  for (let i = 0; i < 5; i++) {
    const x = 780 + i * 110 + Math.sin(mt * .25 + i) * 10;
    const y = 720 + Math.cos(mt * .22 + i * 1.4) * 12;
    M.atom(fr, x, y, 17, MC.gold, .7 * a);
    M.atom(fr, x + 28, y - 10, 10, MC.C, .5 * a);
    M.bond(fr, x, y, x + 28, y - 10, 5, .35 * a);
  }

  fr.text('沸点不同 → 出来的先后不同', 960, 810, { font: 'serifm', size: 26, track: 5, color: '#E8F1F7', a: .9 * a });
  M.hud(fr, t, .9 * a, '塔内 · 分馏', 'FRACTIONATION');
  M.scaleLadder(fr, t, .45 * a, 3);
}

CH.distill = function (fr, t) {
  const lt = t - T0;
  const a = ss(lt, -.6, .7) * (1 - ss(lt, 31.2, 31.9));
  if (a <= 0) return;

  const mp1 = ss(lt, 5.34, 5.62) * (1 - ss(lt, 8.52, 8.82));
  const mp2 = ss(lt, 13.34, 13.62) * (1 - ss(lt, 16.12, 16.42));
  const mp3 = ss(lt, 20.6, 20.82) * (1 - ss(lt, 23.58, 23.8));
  const ma = a * (1 - mp1) * (1 - mp2) * (1 - mp3);
  if (ma <= .003 && mp1 <= .003 && mp2 <= .003 && mp3 <= .003) return;

  const heat = E.io3(ss(lt, .3, 4.2)) * (1 - .25 * E.io3(ss(lt, 25, 30)));
  const cond = E.io3(ss(lt, 6.2, 8.0));
  const reflux = E.io3(ss(lt, 11.2, 13.2));
  const kOn = [win(lt, 16.6, 19.8), win(lt, 20.2, 23.4), win(lt, 23.8, 27.0)];
  const res = E.io3(ss(lt, 27.6, 28.4));
  const cx = COL.x + COL.w / 2;

  if (ma > .003) {
    fr.ellipse(POT.x + POT.w / 2, POT.y, POT.w / 2, 34, { color: C.steel, w: 1.6, a: .45 * ma, a0: Math.PI, a1: Math.PI * 2 });
    fr.rect(POT.x, POT.y, POT.w, POT.h, { r: 16, fill: '#080E15', fa: .95 * ma });
    fr.rect(POT.x, POT.y, POT.w, POT.h, { r: 16, color: C.steel, w: 2.2, a: .6 * ma });
    fr.rect(POT.x + 8, POT.y + POT.h - 46, POT.w - 16, 36, { r: 10, fill: lerpC(C.cold, C.hot, heat), fa: .14 * heat * ma });
    fr.rect(POT.x + 10, POT.y + POT.h - 44, POT.w - 20, 34, { r: 10, fill: '#2A1216', fa: .7 * res * ma });
    fr.text('精馏釜', POT.x + POT.w / 2, POT.y + POT.h + 26, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 * ma });
    if (res > 0) {
      fr.rect(POT.x + POT.w / 2 - 56, POT.y + POT.h - 26, 112, 20, { r: 3, fill: C.red, fa: .8 * ma, glow: 8 });
      fr.text('釜残·危废', POT.x + POT.w / 2, POT.y + POT.h - 30, { font: 'serifr', size: 14, track: 2, color: '#FFE7EA', a: .95 * ma * res });
    }

    column(fr, t, ma, heat);

    fr.line(cx, COL.yb, cx, POT.y, { w: 7, color: C.steel, a: .3 * ma, cap: 'butt' });
    fr.text('塔底回流', cx + 16, POT.y - 8, { font: 'serifr', size: 16, track: 3, color: C.steelHi, a: .75 * ma, align: 'l' });
    if (heat > .02) for (let j = 0; j < 6; j++) {
      const u = ((lt * .6 + j / 6) % 1);
      fr.circle(cx, lerp(COL.yb, POT.y, u), 3.2, { fill: C.hot, a: .55 * heat * ma });
    }

    fr.line(cx, COL.y - 26, cx, CON.y + CON.h / 2, { w: 7, color: C.steel, a: .3 * ma, cap: 'butt' });
    fr.line(cx, CON.y + CON.h / 2, CON.x, CON.y + CON.h / 2, { w: 7, color: C.steel, a: .3 * ma, cap: 'butt' });
    fr.rect(CON.x, CON.y, CON.w, CON.h, { r: 10, fill: '#080E15', fa: .95 * ma });
    fr.rect(CON.x, CON.y, CON.w, CON.h, { r: 10, color: C.steel, w: 2, a: .55 * ma });
    for (let i = 1; i < 4; i++) fr.line(CON.x + 12, CON.y + i * CON.h / 4, CON.x + CON.w - 12, CON.y + i * CON.h / 4, { w: 1, color: C.cold, a: .35 * ma });
    fr.text('冷凝器', CON.x + CON.w / 2, CON.y - 20, { font: 'serifr', size: 18, track: 4, color: P.label, a: .8 * ma });

    const cdx = CON.x + CON.w / 2;
    fr.line(cdx, CON.y + CON.h, cdx, DEC.y, { w: 6, color: C.steel, a: .3 * ma, cap: 'butt' });
    if (cond > 0) for (let i = 0; i < 9; i++) {
      const u = ((lt * 1.4 + i / 9) % 1);
      fr.circle(cdx + Math.sin(i * 2.4) * 30, lerp(CON.y + CON.h, DEC.y, u), 3.2, { fill: C.steelHi, a: .7 * cond * ma * (1 - u * .5) });
    }

    KT.decanter(fr, DEC.x, DEC.y, DEC.w, DEC.h, { a: ma, ret: reflux });

    const dey = DEC.y + DEC.h * .5;
    fr.line(DEC.x, dey, COL.x + COL.w, dey, { w: 6, color: C.steel, a: .3 * ma, cap: 'butt' });
    fr.text('回流', COL.x + COL.w + 10, dey - 16, { font: 'serifr', size: 16, track: 3, color: C.steelHi, a: .8 * ma * reflux, align: 'l' });
    if (reflux > .02) for (let j = 0; j < 6; j++) {
      const u = ((lt * .7 + j / 6) % 1);
      fr.circle(lerp(DEC.x, COL.x + COL.w, u), dey, 3.4, { fill: C.steelHi, a: .6 * reflux * ma });
    }

    fr.line(DEC.x + DEC.w, dey, RCV[2].x + RW / 2, dey, { w: 6, color: C.steel, a: .3 * ma, cap: 'butt' });
    fr.text('采出', DEC.x + DEC.w + 10, dey - 16, { font: 'serifr', size: 16, track: 3, color: C.steelHi, a: .8 * ma * cond, align: 'l' });

    RCV.forEach((rc, i) => {
      const dropX = rc.x + RW / 2;
      fr.line(dropX, HEAD_Y, dropX, RY - 6, { w: 6, color: C.steel, a: .26 * ma, cap: 'butt' });
      KT.valve(fr, dropX, HEAD_Y + 26, kOn[i], { a: ma, s: .9 });
      const k = kOn[i];
      KT.drum(fr, rc.x, RY, RW, RH, { a: ma, color: rc.c });
      /* 液位：三只罐依次被装满 */
      const fk = i === 0 ? ss(lt, 16.6, 19.8) : i === 1 ? ss(lt, 20.2, 23.4) : ss(lt, 23.8, 27.0);
      const yFill = lerp(RY + RH - 10, RY + 8, fk);
      fr.rect(rc.x + 4, RY + 4, RW - 8, Math.max(0, yFill - RY - 4), { fill: '#040B10', fa: .62 * ma });
      fr.rect(rc.x + 4, yFill, RW - 8, RY + RH - 8 - yFill, { fill: rc.c, fa: .30 * ma });
      if (k > .1) fr.rect(rc.x - 4, RY - 4, RW + 8, RH + 8, { r: 10, color: rc.c, w: 1.4, a: .35 * k * ma, glow: 12 });
      fr.text(rc.n, rc.x + RW / 2, RY + RH + 26, { font: 'serifr', size: 18, track: 4, color: i === 2 ? '#F8E4B4' : '#CFE0E6', a: .85 * ma });
      if (k > .05) {
        for (let j = 0; j < 6; j++) {
          const u = ((lt * 1.3 + j / 6) % 1);
          fr.circle(dropX, lerp(HEAD_Y + 30, RY - 4, u), 4.6, { fill: rc.c, a: .65 * k * ma });
        }
        /* 管路里的"分子"：三颗小图标跟着采出走，接到哪只罐，就是哪一族 */
        for (let j = 0; j < 3; j++) {
          const u = ((lt * .9 + j / 3) % 1);
          const px = lerp(DEC.x + DEC.w + 10, dropX, u), py = dey;
          M.atom(fr, px, py, 6, rc.mc, .55 * k * ma);
          M.atom(fr, px - 8, py + 5, 3.6, MC.C, .4 * k * ma);
        }
      }
    });

    KT.cap(fr, '精馏塔 · 蒸上来，分掉水，回一部分再蒸', 80, 330, { a: ma * .9, align: 'l', size: 20 });
  }

  if (mp1 > .003) fr.layer({ a: mp1, s: lerp(1.05, 1, ss(lt, 5.34, 5.75)), cx: 960, cy: 520, blur: 1.3 * (1 - mp1) }, () => packing(fr, t, 1));
  if (mp2 > .003) fr.layer({ a: mp2, s: lerp(1.05, 1, ss(lt, 13.34, 13.8)), cx: 960, cy: 520, blur: 1.3 * (1 - mp2) }, () => condense(fr, t, 1));
  if (mp3 > .003) fr.layer({ a: mp3, s: 1 + .08 * ss(lt, 20.6, 21.0), cx: 960, cy: 520, blur: 1.2 * (1 - mp3) }, () => fractions(fr, t, 1));

  [[5.48, 960, 520], [8.68, 960, 520], [13.48, 900, 520], [16.28, 900, 520],
   [20.75, 960, 520], [23.7, 960, 520]].forEach(q => M.lens(fr, t, T0 + q[0], q[1], q[2], { dur: .62 }));

  M.cut(fr, t, T0 + 5.48, { dur: .34, max: .24, cx: 960, cy: 520 });
  M.cut(fr, t, T0 + 8.68, { dur: .34, max: .21, cx: 960, cy: 520 });
  M.cut(fr, t, T0 + 13.48, { dur: .34, max: .24, cx: 900, cy: 520 });
  M.cut(fr, t, T0 + 16.28, { dur: .34, max: .21, cx: 900, cy: 520 });
  M.cut(fr, t, T0 + 20.75, { dur: .36, max: .22, cx: 960, cy: 520 });
  M.cut(fr, t, T0 + 23.7, { dur: .36, max: .20, cx: 960, cy: 520 });

  fr.sfx(T0 + .5, 'soft', { pitch: 0 });
  fr.sfx(T0 + 5.5, 'tick', { pitch: 2 });
  fr.sfx(T0 + 13.5, 'soft', { pitch: 3 });
  fr.sfx(T0 + 16.6, 'tick', { pitch: 3 });
  fr.sfx(T0 + 27.8, 'chord', { root: -3 });
};
})(window);
