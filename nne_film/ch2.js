/* ch2.js — 02 合（43–97s）
 * 这一章是全片的脊梁，按"宏观—微观—宏观—微观"来回跳：
 *   43–49   宏观：热水进夹套、搅拌、升温，釜壁先起小泡
 *   49–50   潜入：贴壁的气泡长大、吞掉画面
 *   50–62   微观①：二异丙胺 + 溴乙烷，靠近 → 乙基转移 → NNE + HBr → 放热
 *   62–73   宏观：泵停（靠自身放热）→ 泵开（换凉水）→ 以过去五分钟的 Δ 开停
 *   73–77   微观②：沸腾成核——壁面凹坑里长出气泡、脱开、上浮
 *   77–87   宏观：压力先升后落，温度一格格贴近热源
 *   87–90   微观③：HBr 留在水里成了酸（为 03 中和埋因）
 *   90–97   宏观：反应不再放热，放料去中和釜
 * 屏上不写温度、压力、时长、Δ 的数值：仪表只有刻度、指针和红带。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = KIT, M = MICRO;
const CH = (window.CH = window.CH || {});
const V = KT.V, CX = KT.CX, C = KT.C, I = KT.INST, MC = M.C, lerpC = KT.lerpC;
const T0 = 43.0;

const TEMP = [[43, .12], [48, .30], [50, .34], [55, .42], [61, .50], [66, .56], [73, .62], [80, .67], [86, .69], [90, .70], [97, .70]];
const PRESS = [[43, .12], [50, .20], [62, .30], [66, .36], [71, .50], [77, .64], [81, .68], [85, .46], [89, .30], [93, .25], [97, .24]];
const HOT = [[43, .92], [67.7, .92], [68.5, .30], [89.8, .30], [90.6, .95], [97, .95]];

const HP = { x: 118, y: 468, w: 210, h: 152 };
const PP = { x: 396, y: 640, r: 34 };
const DPI = { x: 118, y: 240, w: 316, h: 150 };

const T = (keys, t) => K.track(keys, t);
const tempAt = t => T(TEMP, t);
const pressAt = t => T(PRESS, t);
const dTemp = t => tempAt(t) - tempAt(Math.max(43, t - 6));

function pumpOn(t) {
  if (t < 62.8) return 1;
  if (t < 67.8) return 0;
  if (t < 70.4) return 1;
  if (t > 86) return 1;
  return Math.sin((t - 70.4) * 2.2) > -.2 ? 1 : 0;
}

/* ---------------- 宏观：釜、夹套、热水箱、泵、表 ---------------- */
function deltaPanel(fr, t, a) {
  if (a <= .01) return;
  const { x, y, w, h } = DPI, on = pumpOn(t), d = dTemp(t), k = clamp((d + .04) / .14);
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: 10, fill: '#080D13', fa: .88 });
    fr.rect(x, y, w, h, { r: 10, color: C.steel, w: 1.2, a: .4 });
    fr.text('Δ 过去五分钟', x + 16, y + 24, { font: 'serifr', size: 17, track: 3, color: P.label, a: .8, align: 'l' });
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const tt = Math.max(43, t - 30 + i);
      const v = (tempAt(tt) - .10) / .66;
      pts.push([lerp(x + 14, x + w - 74, i / 30), lerp(y + h - 14, y + 40, clamp(v))]);
    }
    fr.poly(pts, { color: C.hot, w: 2, glow: 8, a: .9 });
    const last = pts[pts.length - 1];
    fr.spark(last[0], last[1], 3.2, C.hot, .95);
    const bx = x + w - 52, b0 = y + h - 18, b1 = y + 44;
    fr.rect(bx, b1, 22, b0 - b1, { r: 8, fill: '#0C151C', a: .9, color: C.steel, w: 1 });
    const hh = (b0 - b1 - 6) * k;
    fr.rect(bx + 3, b0 - 3 - hh, 16, hh, { r: 6, fill: C.gold, fa: .65, glow: 10 });
    fr.text('Δ', bx + 11, b1 - 16, { font: 'latin', size: 20, color: C.gold, a: .9 });
    fr.circle(x + w - 26, y + 24, 7, { fill: on > .5 ? C.ice : '#3A444E', a: .9, glow: on > .5 ? 14 : 0 });
    fr.text(on > .5 ? '泵 ON' : '泵 OFF', x + w - 26, y + 44, { font: 'serifr', size: 13, track: 2, color: on > .5 ? C.ice : '#6C7884', a: .8 });
  });
}

function macro(fr, t, a) {
  if (a <= .003) return;
  const tmp = tempAt(t), pr = pressAt(t), hot = T(HOT, t), on = pumpOn(t);
  const lvl = lerp(.48, .44, ss(t, 58, 90));
  const react = ss(t, 53.4, 57.5) * (1 - ss(t, 87.5, 92));
  const jacketK = clamp(.10 + .90 * ss(t, 43.2, 48.5) - .62 * ss(t, 67.9, 68.7) + .62 * ss(t, 90.0, 90.8));

  KT.jacket(fr, { a: a, k: jacketK, flow: ss(t, 43.6, 46) * (.4 + .6 * on) });
  KT.vessel(fr, { a: a });
  KT.liquid(fr, { a: a, level: lvl, top: mix('#BFDCE6', '#D8B27C', .35), bot: mix('#C79A62', '#B9832F', .5), surf: '#E6F4FA' });
  KT.stirrer(fr, { a: a, ang: (t - T0) * 2.0 });

  /* 液面轻沸 + 反应热 */
  const yS = KT.surfY(lvl);
  const r = rng(5);
  for (let i = 0; i < 18; i++) {
    const ph = r() * 6.28, u = ((t * .5 + i / 18) % 1);
    fr.circle(lerp(V.x0 + 90, V.x1 - 90, .5 + .44 * Math.sin(i * 2.7)) + Math.sin(t * 2 + ph) * 8, lerp(yS, V.y0 + 40, u), 4, { fill: C.hot, a: .28 * a * (1 - u) * (.4 + .6 * react), add: true });
  }
  if (react > .02) {
    fr.glow(CX, V.y1 - 250, 320 + 60 * Math.sin(t * 2), C.hot, .08 * react * a);
    for (let k = 0; k < 3; k++) {
      const u = ((t * .45 + k / 3) % 1);
      fr.ellipse(CX, V.y1 - 260, 100 + u * 250, 26 + u * 60, { color: C.hot, w: 1.2, a: (1 - u) * .18 * react * a });
    }
  }

  /* 热水箱 → 泵 → 夹套 */
  KT.heater(fr, HP.x, HP.y, HP.w, HP.h, hot, { a });
  KT.pump(fr, PP.x, PP.y, PP.r, on, t, { a });
  fr.line(HP.x + HP.w, HP.y + HP.h * .42, PP.x - PP.r, PP.y - 6, { w: 6, color: C.steel, a: .35 * a, cap: 'butt' });
  fr.line(PP.x + PP.r, PP.y - 6, V.x0 - 20, V.y0 + 130, { w: 6, color: C.steel, a: .35 * a, cap: 'butt' });
  if (on > .5) for (let i = 0; i < 6; i++) {
    const u = ((t * .8 + i / 6) % 1);
    const px = u < .5 ? lerp(HP.x + HP.w, PP.x - PP.r, u * 2) : lerp(PP.x + PP.r, V.x0 - 20, (u - .5) * 2);
    const py = u < .5 ? lerp(HP.y + HP.h * .42, PP.y - 6, u * 2) : lerp(PP.y - 6, V.y0 + 130, (u - .5) * 2);
    fr.circle(px, py, 3.4, { fill: lerpC(C.hot, C.ice, 1 - hot), a: .7 * a, add: true });
  }

  KT.gauge(fr, I.gx, I.gy, I.gr, pr, { a });
  KT.tempBar(fr, I.tb, I.tb0, I.tb1, tmp, { a, col: lerpC(C.cold, C.hot, tmp * 1.1) });
  deltaPanel(fr, t, a * ss(t, 64.8, 66.2) * (1 - ss(t, 95.4, 96.4)));

  /* 釜底阀放料 */
  const dk = ss(t, 92.8, 94.0);
  if (dk > 0) {
    fr.line(CX, V.y1 + 26, CX, V.y1 + 26 + 110 * dk, { w: 8, color: C.gold, a: .5 * dk * a });
    for (let j = 0; j < 10; j++) {
      const u = ((t * 1.4 + j / 10) % 1);
      fr.circle(CX + (j % 3 - 1) * 12, lerp(V.y1 + 30, V.y1 + 140, u), 5, { fill: C.gold, a: .7 * dk * a * (1 - u * .4) });
    }
  }
}

/* ---------------- 转场：贴壁气泡吞掉画面 ---------------- */
function dive(fr, t, a) {
  if (a <= .003) return;
  const k = ss(t, 48.7, 50.35);
  if (k <= .002) return;
  const bx = V.x0 + 96, by = 656;
  const rr = lerp(10, 2150, E.in2(k));
  fr.circle(bx, by, rr, { fill: '#04151D', fa: .9 * clamp(k * 1.25) * a, a: a });
  M.bubble(fr, bx, by, rr, a, { col: '#F0C08A', rim: 'rgba(240,160,60,.5)' });
  if (k > .25) {
    const r = rng(404);
    for (let i = 0; i < 26; i++) {
      const an = r() * 6.2832, u = (k * 1.8 + r()) % 1;
      fr.line(bx + Math.cos(an) * rr * .6, by + Math.sin(an) * rr * .6, bx + Math.cos(an) * rr * .98, by + Math.sin(an) * rr * .98, { w: 1, color: '#F6C97A', a: .16 * (1 - u) * k, cap: 'butt' });
    }
  }
}

/* ---------------- 微观①：乙基转移 ---------------- */
function microReaction(fr, t, a) {
  const mt = t - 50.4;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#0F3C4A', seed: 73, reticle: true, r: 470 });

  const app = ss(mt, 1.2, 2.9), tr = E.io3(ss(mt, 3.0, 4.5)), prod = ss(mt, 4.35, 5.1);
  const leave = E.io3(ss(mt, 4.65, 6.6)), heat = ss(mt, 4.4, 5.2) * (1 - ss(mt, 10.4, 11.3));
  const contact = ss(mt, 2.6, 3.0) * (1 - ss(mt, 3.25, 4.1));

  const dx = 960 + lerp(-560, -150, app), dy = 520 + Math.sin(mt * 1.4) * 8;
  const ex = 960 + lerp(560, 120, app), ey = 532 + Math.cos(mt * 1.2) * 8;

  /* 二异丙胺：N + 两条异丙基 */
  const N = [dx, dy];
  const c1 = [dx - 74, dy - 46], c2 = [dx - 74, dy + 46];
  const m1 = [dx - 128, dy - 78], m2 = [dx - 128, dy - 14], m3 = [dx - 128, dy + 14], m4 = [dx - 128, dy + 78];
  /* 溴乙烷：乙基（会搬走）+ 溴（带着氢离开） */
  const e1 = [lerp(ex, dx + 66, tr), lerp(ey, dy + 2, tr)];
  const e2 = [lerp(ex + 58, dx + 122, tr), lerp(ey - 30, dy - 30, tr)];
  const br0 = [ex + 48, ey + 38];
  const br = [lerp(br0[0], dx + 340, leave), lerp(br0[1], dy - 170, leave)];
  const hn = [dx + 18, dy - 34];
  const h = [lerp(hn[0], br[0] - 26, leave), lerp(hn[1], br[1] + 16, leave)];

  /* 水化壳：反应越近，笼子收得越紧；放热后松开、抖得更快 */
  const cage = ss(mt, 1.4, 3.0) * (1 - .22 * ss(mt, 4.6, 7.4));
  const jit = .6 + 2.4 * heat;
  for (let i = 0; i < 10; i++) {
    const an = i / 10 * 6.2832 + Math.sin(mt * .3 + i) * .05;
    const rad = lerp(300, 210, cage) + 18 * Math.sin(mt * .7 + i * 1.7);
    const wx = 960 + Math.cos(an) * rad + Math.sin(mt * (2 + jit) + i) * jit;
    const wy = 520 + Math.sin(an) * rad * .78 + Math.cos(mt * (1.7 + jit) + i) * jit;
    M.water(fr, wx, wy, .9, an + 1.3, .20 * a, { halo: i < 4 });
  }

  /* 键先画 */
  [[N, c1], [N, c2], [c1, m1], [c1, m2], [c2, m3], [c2, m4]].forEach(b => M.bond(fr, b[0][0], b[0][1], b[1][0], b[1][1], 9, a));
  if (tr < .98) {
    M.bond(fr, e1[0], e1[1], e2[0], e2[1], 9, a * (1 - tr * .55));
    M.bond(fr, e1[0], e1[1], br0[0], br0[1], 9, a * (1 - tr));
  }
  M.bond(fr, N[0], N[1], hn[0], hn[1], 8, a * (1 - tr));
  if (tr > .02) M.bond(fr, N[0], N[1], e1[0], e1[1], 10, a * tr);
  if (prod > .02) M.bond(fr, e1[0], e1[1], e2[0], e2[1], 9, a * prod);
  if (leave > .05) M.bond(fr, br[0], br[1], h[0], h[1], 8, a * leave);

  /* 原子 */
  M.atom(fr, N[0], N[1], 35, MC.N, a);
  M.atom(fr, c1[0], c1[1], 26, MC.C, a);
  M.atom(fr, c2[0], c2[1], 26, MC.C, a);
  [m1, m2, m3, m4].forEach(p => M.atom(fr, p[0], p[1], 17, MC.C, .95 * a));
  M.atom(fr, e1[0], e1[1], 25, MC.Et, a);
  M.atom(fr, e2[0], e2[1], 21, MC.EtHi, a);
  M.atom(fr, br[0], br[1], 29, MC.Br, a * (1 - .12 * leave));
  M.atom(fr, h[0], h[1], 13, MC.H, a * (1 - .2 * leave));

  /* 氮上的孤对电子：靠近时朝乙基亮起来 */
  const lp = ss(mt, 1.8, 2.8) * (1 - ss(mt, 3.4, 4.0));
  if (lp > .02) {
    for (let j = 0; j < 2; j++) {
      fr.circle(N[0] + 24 + j * 11, N[1] - 8 + j * 13, 4, { fill: MC.ice, a: .8 * lp * a, glow: 12 });
    }
  }

  /* 接触瞬间：一圈白热 */
  if (contact > .01) {
    const mid = [lerp(N[0], e1[0], .5), lerp(N[1], e1[1], .5)];
    fr.glow(mid[0], mid[1], 120 * contact, '#FFF0D2', .28 * contact * a);
    fr.circle(mid[0], mid[1], 26 + 60 * contact, { color: '#FFEAC2', w: 2, a: .6 * contact * (1 - contact * .3), glow: 18 });
  }

  /* 成键放热：从 N 向外扩的暖环 */
  if (heat > .02) {
    fr.glow(N[0], N[1], 240 * heat, C.hot, .15 * heat * a);
    for (let j = 0; j < 3; j++) {
      const u = ((mt * .55 + j / 3) % 1);
      fr.circle(N[0], N[1], 50 + u * 250, { color: C.hot, w: 2, a: (1 - u) * .28 * heat * a });
    }
    for (let j = 0; j < 8; j++) {
      const an = j / 8 * 6.2832 + mt * .2, u = ((mt * .8 + j / 8) % 1);
      fr.circle(N[0] + Math.cos(an) * (40 + u * 200), N[1] + Math.sin(an) * (40 + u * 200) * .6, 3.2, { fill: C.hot, a: (1 - u) * .55 * heat * a, add: true });
    }
  }

  /* 标注 */
  const l1 = ss(mt, .7, 1.3) * (1 - ss(mt, 5.1, 5.7));
  M.label(fr, '二异丙胺', 'DIPA', N[0] - 250, N[1] - 186, l1 * a, { to: [N[0] - 6, N[1] - 36], size: 23 });
  M.label(fr, '溴乙烷', 'ETHYL BROMIDE', e1[0] + 154, e1[1] - 168, l1 * a, { to: [e1[0], e1[1] - 22], size: 23, color: '#F7CB84' });
  const l2 = ss(mt, 2.2, 2.8) * (1 - ss(mt, 4.2, 4.8));
  M.label(fr, '乙基', 'ETHYL', e2[0] + 40, e2[1] - 70, l2 * a, { to: e2, size: 20, color: '#F7CB84' });
  M.label(fr, 'NNE', 'N,N-DIISOPROPYLETHYLAMINE', N[0] - 16, N[1] - 214, prod * a, { to: [N[0], N[1] - 38], size: 24, color: '#F8D893' });
  M.label(fr, '溴化氢', 'HBr', br[0] + 70, br[1] - 58, ss(mt, 5.6, 6.2) * a, { to: br, size: 21, color: '#F0DCC4' });
  if (heat > .05) M.label(fr, '放热', 'HEAT RELEASED', 960, 296, heat * a, { size: 22, color: '#F6B26B' });

  /* 步骤条：贴在字幕上方 */
  const steps = [['① 靠近', 1.2, 2.0], ['② 乙基转移', 3.0, 3.8], ['③ 生成 NNE', 4.4, 5.2], ['④ 放热', 5.2, 6.0]];
  steps.forEach((s, i) => {
    const on = ss(mt, s[1], s[2]) * (1 - .55 * ss(mt, 9.8, 10.8));
    const x = 636 + i * 218;
    fr.text(s[0], x, 806, { font: 'serifr', size: 19, track: 3, color: on > .5 ? C.gold : '#6C7884', a: (.3 + .62 * on) * a });
    if (i < 3) fr.line(x + 88, 806, x + 132, 806, { w: 1, color: P.label, a: .26 * a, cap: 'butt' });
  });

  M.hud(fr, t, ss(mt, .3, .9) * a, '液相 · 分子尺度', 'MOLECULAR VIEW');
  M.scaleLadder(fr, t, ss(mt, .8, 1.6) * a, 3);

  /* 微观段末尾：暖环先放大，再交给宏观 */
  const out = ss(mt, 10.3, 11.6);
  if (out > .01) fr.glow(960, 520, 300 + out * 620, C.hot, .10 * out * a);
}

/* ---------------- 微观②：沸腾成核 ---------------- */
function nucleation(fr, t, a) {
  const mt = t - 73.2;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 1180, cy: 520, tint: '#17464F', seed: 44, reticle: false });

  /* 釜壁：左边一大块受热金属，边界在 x≈300 */
  fr.rect(-80, 0, 372, H, { fill: '#1A0D07', fa: .97, a: a });
  fr.rect(250, 0, 30, H, { fill: '#E7BC83', fa: .22 * a, glow: 24 });
  fr.rect(232, 0, 18, H, { fill: '#F09A44', fa: .18 * a });
  for (let i = 0; i < 9; i++) {
    const y = 80 + i * 118;
    fr.line(0, y, 250, y + Math.sin(i * 2.1) * 16, { w: 1, color: '#C79A62', a: .12 * a, cap: 'butt' });
  }
  /* 凹坑：气泡从这里长出来 */
  fr.ellipse(288, 592, 26, 13, { color: '#F0C08A', w: 2, a: .5 * a, glow: 10 });

  /* 近壁的水和溴乙烷：越靠壁抖得越快 */
  const r = rng(88);
  for (let i = 0; i < 16; i++) {
    const bx = 340 + r() * 1500, by = 100 + r() * 830;
    const near = 1 - clamp((bx - 300) / 900);
    const amp = 4 + 16 * near;
    const px = bx + Math.sin(mt * (3 + near * 4) + i) * amp;
    const py = by + Math.cos(mt * (2.4 + near * 3.6) + i * 1.7) * amp;
    M.water(fr, px, py, .7 + .35 * r(), px * .01, (.22 + .16 * near) * a);
  }
  for (let i = 0; i < 7; i++) {
    const bx = 380 + r() * 900, by = 180 + r() * 700;
    const px = bx + Math.sin(mt * 3 + i) * 12, py = by + Math.cos(mt * 2.4 + i) * 10;
    M.atom(fr, px, py, 15, MC.Et, .55 * a);
    M.atom(fr, px + 20, py - 12, 9, MC.EtHi, .5 * a);
  }

  /* 成核 → 长大 → 脱开 */
  const grow = E.in2(ss(mt, .6, 2.5));
  const lift = E.io3(ss(mt, 2.5, 3.4));
  const br = lerp(0, 250, grow) * (1 - .1 * lift);
  if (br > 1) M.bubble(fr, 292 + 26 * lift, 592 - 170 * lift, br, a, { rim: '#F0C08A' });
  for (let j = 0; j < 4; j++) {
    const u = ((mt * .9 + j / 4) % 1);
    fr.circle(300 + 20 * u, 592 - u * 300, 3, { fill: '#CFEFF7', a: .3 * a * (1 - u) });
  }

  M.label(fr, '釜壁 · 受热面', 'HEATED WALL', 132, 278, .9 * a, { align: 'l', size: 22 });
  M.label(fr, '气泡在凹坑里成核', 'NUCLEATION SITE', 500, 730, .9 * a, { to: [292, 592], size: 23 });
  M.hud(fr, t, .9 * a, '液侧 · 沸腾成核', 'NUCLEATION');
  M.scaleLadder(fr, t, .45 * a, 3);

  /* 末尾：气泡胀满画面，硬切到压力表 */
  const cover = ss(mt, 3.35, 4.05);
  if (cover > .002) {
    const rr = lerp(250, 2200, E.in2(cover));
    fr.circle(320, 540, rr, { fill: '#04151D', fa: .92 * cover, a: a });
    M.bubble(fr, 320, 540, rr, a, { col: '#F0C08A' });
  }
}

/* ---------------- 微观④：反应变慢 ---------------- */
/* 温度贴近热源以后，分子还在动，但彼此擦肩而过的时候多了。
 * 这一段不画新反应，只画"距离"：让观众看见"慢"是什么样。 */
function slowing(fr, t, a) {
  const mt = t - 83.6;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#1A2E38', seed: 47, reticle: true, r: 430 });

  const pairs = [[320, 330], [1240, 290], [700, 690], [1500, 640], [430, 760]];
  pairs.forEach((p, i) => {
    const drift = 22 + 8 * i;
    const dx = p[0] + Math.sin(mt * .35 + i * 2.1) * drift;
    const dy = p[1] + Math.cos(mt * .3 + i * 1.7) * drift * .7;
    const ex = dx + 260 + 30 * Math.sin(mt * .4 + i);
    const ey = dy + 40 * Math.cos(mt * .32 + i * 1.3);

    /* 二异丙胺 */
    const c1 = [dx - 44, dy - 28], c2 = [dx - 44, dy + 28];
    M.bond(fr, dx, dy, c1[0], c1[1], 7, .7 * a);
    M.bond(fr, dx, dy, c2[0], c2[1], 7, .7 * a);
    M.atom(fr, dx, dy, 22, MC.N, .85 * a);
    M.atom(fr, c1[0], c1[1], 15, MC.C, .7 * a);
    M.atom(fr, c2[0], c2[1], 15, MC.C, .7 * a);

    /* 溴乙烷 */
    M.bond(fr, ex, ey, ex + 36, ey - 16, 6, .7 * a);
    M.bond(fr, ex, ey, ex + 28, ey + 24, 6, .7 * a);
    M.atom(fr, ex, ey, 18, MC.Et, .8 * a);
    M.atom(fr, ex + 36, ey - 16, 12, MC.EtHi, .7 * a);
    M.atom(fr, ex + 28, ey + 24, 13, MC.Br, .7 * a);

    /* 中间的空隙：一条很淡的虚线，表示"没有接上" */
    fr.line(dx + 30, dy, ex - 34, ey, { w: 1, color: '#8FD3E6', a: .10 * a, dash: [4, 8], cap: 'butt' });
  });

  /* 远处还有几圈没散尽的热纹 */
  for (let k = 0; k < 2; k++) {
    const u = ((mt * .35 + k / 2) % 1);
    fr.circle(960, 520, 120 + u * 380, { color: C.hot, w: 1.4, a: (1 - u) * .16 * a });
  }

  M.label(fr, '碰撞变少', 'FEWER COLLISIONS', 960, 318, .9 * a, { size: 24, color: '#F6B26B' });
  M.label(fr, '反应变慢', 'THE REACTION SLOWS', 960, 800, .9 * a, { size: 22, color: '#9FB6C2' });
  M.hud(fr, t, .9 * a, '液相 · 反应后段', 'REACTION SLOWING');
  M.scaleLadder(fr, t, .45 * a, 3);
}

/* ---------------- 微观③：HBr 留在水里成了酸 ---------------- */
function acid(fr, t, a) {
  const mt = t - 86.8;
  if (mt < 0 || a <= .004) return;
  M.medium(fr, t, a, { cx: 960, cy: 520, tint: '#3A2320', seed: 19, reticle: true, r: 420 });

  const br = [842, 520], h0 = [918, 492];
  const move = E.io3(ss(mt, .9, 2.0));
  const ow = [1120, 458];
  const h = [lerp(h0[0], ow[0] - 22, move), lerp(h0[1], ow[1] + 10, move)];
  const diss = ss(mt, 1.7, 2.3);

  /* 溴周围的水化壳 */
  for (let i = 0; i < 7; i++) {
    const an = i / 7 * 6.2832 + Math.sin(mt * .4 + i) * .1;
    const wx = br[0] + Math.cos(an) * 118, wy = br[1] + Math.sin(an) * 92;
    M.water(fr, wx, wy, .85, an + 1.3, .5 * a, { halo: true });
  }

  /* HBr → H⁺ + Br⁻ */
  M.bond(fr, br[0], br[1], h[0], h[1], 8, a * (1 - diss));
  M.atom(fr, br[0], br[1], 34, MC.Br, a);
  M.atom(fr, h[0], h[1], 14, MC.H, a);
  if (diss > .05) {
    fr.text('−', br[0] + 44, br[1] - 30, { font: 'mono', size: 26, color: '#F0DCC4', a: diss * a });
    /* 水合氢离子：O + 3 H */
    M.bond(fr, ow[0], ow[1], ow[0] - 18, ow[1] - 20, 5, .7 * diss * a);
    M.bond(fr, ow[0], ow[1], ow[0] + 18, ow[1] - 20, 5, .7 * diss * a);
    M.bond(fr, ow[0], ow[1], ow[0], ow[1] + 26, 5, .7 * diss * a);
    M.atom(fr, ow[0], ow[1], 21, MC.O, diss * a);
    M.atom(fr, ow[0] - 18, ow[1] - 20, 9, MC.H, diss * a);
    M.atom(fr, ow[0] + 18, ow[1] - 20, 9, MC.H, diss * a);
    M.atom(fr, ow[0], ow[1] + 26, 9, MC.H, diss * a);
    fr.circle(ow[0], ow[1], 44, { color: MC.acid, w: 1.5, a: .4 * diss * a, glow: 14 });
  }

  M.label(fr, '溴化氢', 'HBr', 690, 660, .9 * a, { to: br, size: 23 });
  if (diss > .2) M.label(fr, '溴离子', 'Br⁻', 690, 330, diss * a, { to: br, size: 22, color: '#F0DCC4' });
  if (diss > .2) M.label(fr, '水合氢离子', 'H₃O⁺', 1260, 610, diss * a, { to: ow, size: 22, color: '#F3A3AC' });
  fr.text('HBr  →  H⁺  +  Br⁻', 960, 306, { font: 'serifm', size: 32, track: 6, color: '#F2D9D2', a: ss(mt, 1.4, 2.1) * a });
  fr.text('酸，留在了液相里', 960, 356, { font: 'serifr', size: 21, track: 5, color: '#E8A8AE', a: ss(mt, 1.8, 2.4) * a });
  M.hud(fr, t, .9 * a, '液相 · 酸性', 'ACID IN WATER');
  M.scaleLadder(fr, t, .45 * a, 3);
}

/* ---------------- 调度 ---------------- */
CH.synth = function (fr, t) {
  const base = ss(t, 42.45, 43.4) * (1 - ss(t, 95.7, 96.75));
  if (base <= 0) return;

  /* 宏观什么时候让位给微观 */
  let ma = base;
  if (t >= 49.2 && t < 63.2) ma *= Math.max(1 - ss(t, 49.2, 50.1), ss(t, 61.2, 62.45));
  if (t >= 73.0 && t < 77.6) ma *= Math.max(1 - ss(t, 73.05, 73.4), ss(t, 77.15, 77.45));
  if (t >= 83.4 && t < 86.9) ma *= Math.max(1 - ss(t, 83.5, 83.88), ss(t, 86.28, 86.56));
  if (t >= 86.6 && t < 90.8) ma *= Math.max(1 - ss(t, 86.65, 86.95), ss(t, 90.0, 90.5));
  if (ma > .003) macro(fr, t, ma);

  dive(fr, t, base * ss(t, 48.7, 49.2) * (1 - ss(t, 50.3, 50.6)));

  const a1 = ss(t, 50.25, 51.0) * (1 - ss(t, 60.6, 62.0));
  if (a1 > .003) {
    const z = ss(t, 60.7, 62.4);
    fr.layer({ a: a1, s: (1 + .52 * z) * 1.10, cx: 960, cy: 520, blur: 2.4 * z }, () => microReaction(fr, t, 1));
  }
  const a2 = ss(t, 73.22, 73.6) * (1 - ss(t, 77.2, 77.45));
  if (a2 > .003) fr.layer({ a: a2, s: 1 + .1 * ss(t, 76.9, 77.4), cx: 960, cy: 520, blur: .8 * ss(t, 76.9, 77.4) }, () => nucleation(fr, t, 1));
  const a4 = ss(t, 83.6, 83.82) * (1 - ss(t, 86.34, 86.56));
  if (a4 > .003) fr.layer({ a: a4, s: 1 + .10 * ss(t, 83.5, 84.0), cx: 960, cy: 520, blur: 1.2 * (1 - a4) }, () => slowing(fr, t, 1));
  const a3 = ss(t, 86.85, 87.25) * (1 - ss(t, 90.0, 90.5));
  if (a3 > .003) fr.layer({ a: a3, s: 1 + .35 * ss(t, 89.9, 90.5), cx: 960, cy: 520, blur: 1.6 * ss(t, 89.9, 90.5) }, () => acid(fr, t, 1));

  /* 微观进出：对焦环打底，压黑只留一点点 */
  [[50.28, 960, 520], [62.4, I.gx, I.gy], [73.24, 900, 520], [77.42, I.gx, I.gy],
   [83.62, 960, 520], [86.55, 960, 520], [86.82, 960, 520], [90.42, 960, 520]]
    .forEach((q, i) => M.lens(fr, t, q[0], q[1], q[2], { dur: .62, col: i === 5 ? '#F3A3AC' : '#BFEAF6' }));

  M.cut(fr, t, 50.28, { dur: .34, max: .24, cx: 960, cy: 520 });
  M.cut(fr, t, 62.4, { dur: .36, max: .22, cx: I.gx, cy: I.gy, col: '#F0A03C' });
  M.cut(fr, t, 73.24, { dur: .32, max: .26, cx: 900, cy: 520 });
  M.cut(fr, t, 77.42, { dur: .34, max: .24, cx: I.gx, cy: I.gy });
  M.cut(fr, t, 83.62, { dur: .36, max: .20, cx: 960, cy: 520 });
  M.cut(fr, t, 86.55, { dur: .34, max: .20, cx: 960, cy: 520 });
  M.cut(fr, t, 86.82, { dur: .34, max: .22, cx: 960, cy: 520, col: '#F3A3AC' });
  M.cut(fr, t, 90.42, { dur: .36, max: .20, cx: 960, cy: 520, col: '#F0A03C' });

  if (t > 62.35 && t < 63.2) fr.flash(.22 * (1 - ss(t, 62.4, 62.9)), '#FFE6C2');
  if (t > 77.35 && t < 78.1) fr.flash(.18 * (1 - ss(t, 77.4, 77.9)), '#EAF8FF');

  fr.sfx(43.4, 'soft', { pitch: 0 });
  fr.sfx(50.3, 'chord', { root: 0 });
  fr.sfx(53.4, 'tock');
  fr.sfx(54.9, 'tock');
  fr.sfx(62.5, 'chord', { root: 3 });
  fr.sfx(73.3, 'soft', { pitch: 2 });
  fr.sfx(81.0, 'chord', { root: -2 });
  fr.sfx(90.4, 'tick', { pitch: 2 });
};
})(window);
