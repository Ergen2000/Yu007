/* tool.js — 这条片自己的零件库：剖开的釜、夹套、搅拌、高位罐、阀、泵、热水箱、
 *           压力表、温度条、DCS 屏、安全阀、四根防线横杠、桶、球棍分子。
 * 所有坐标写死成一套"车间"：釜在中间，仪表在右，热水系统在左。各章都从这里取，位置才不会飘。
 * 单位：1920×1080，纵向 840 以下只许有字幕。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, hash, rng, rgba, mix } = G.VK;
const P = G.VKit.PAL.night;

/* ---------- 车间坐标 ---------- */
const V = { x0: 462, x1: 1458, y0: 268, y1: 806 };            // 釜的外轮廓（含穹顶与锥底），宽 1000
const CX = (V.x0 + V.x1) / 2;                                 // 960
const DOME = 108;                                             // 穹顶高度
const INST = { gx: 1602, gy: 404, gr: 60, tb: 1722, tb0: 288, tb1: 772 };   // 右侧仪表
const C = {
  steel: '#9DB2C2', steelHi: '#D3E3EE',
  water: '#7FD3E4', amine: '#D3DFE6', bromide: '#F0A03C',
  gold: '#F8D893', brine: '#7CA69E', toluene: '#8477D0',
  hot: '#F09A44', cold: '#5FD0EC', ice: '#64E3F6', red: '#E84B75',
};
const lerpC = (c1, c2, k) => mix(c1, c2, clamp(k));

/* ---------- 釜 ---------- */
function kettlePath() {
  const { x0, x1, y0, y1 } = V, rx = (x1 - x0) / 2, dh = DOME * 1.34, wk = rx * .3;
  /* 椭圆封头：用两次三次贝塞尔，避免 A 命令在不同浏览器里画出弦线 */
  return `M ${x0} ${y0} C ${x0 + wk} ${y0 - dh} ${x1 - wk} ${y0 - dh} ${x1} ${y0} `
    + `L ${x1} ${y1 - 56} L ${CX + 46} ${y1} L ${CX - 46} ${y1} L ${x0} ${y1 - 56} Z`;
}
/* 液体：level 0..1（0 = 空）；给了 split 就画两层，split 是界面在液柱里的位置 */
function surfY(lv) { const yTop = V.y0 + 10, yBot = V.y1 - 10; return lerp(yBot, yTop, clamp(lv)); }
function liquid(fr, o) {
  const lv = clamp(o.level == null ? .5 : o.level), sp = o.split;
  if (lv <= 0.002) return;
  const yBot = V.y1 - 10, ySurf = surfY(lv), x = fr.x;
  fr.g({ a: o.a == null ? 1 : o.a }, () => {
    x.save(); x.clip(new Path2D(kettlePath()));
    if (sp == null) {
      const g = x.createLinearGradient(0, ySurf, 0, yBot);
      g.addColorStop(0, rgba(o.top || C.amine, .30)); g.addColorStop(.55, rgba(o.bot || C.brine, .34)); g.addColorStop(1, rgba(o.bot || C.brine, .46));
      x.fillStyle = g; x.fillRect(V.x0, ySurf, V.x1 - V.x0, yBot - ySurf);
    } else {
      const yIf = lerp(yBot, ySurf, clamp(sp));
      let g = x.createLinearGradient(0, ySurf, 0, yIf);
      g.addColorStop(0, rgba(o.top || C.gold, .55)); g.addColorStop(1, rgba(o.top || C.gold, .38));
      x.fillStyle = g; x.fillRect(V.x0, ySurf, V.x1 - V.x0, yIf - ySurf);
      g = x.createLinearGradient(0, yIf, 0, yBot);
      g.addColorStop(0, rgba(o.bot || C.brine, .55)); g.addColorStop(1, rgba(o.bot || C.brine, .68));
      x.fillStyle = g; x.fillRect(V.x0, yIf, V.x1 - V.x0, yBot - yIf);
    }
    x.restore();
    fr.line(V.x0 + 4, ySurf, V.x1 - 4, ySurf, { w: 2.2, color: o.surf || C.steelHi, a: .8, glow: 12 });
    if (sp != null) {
      const yIf = lerp(yBot, ySurf, clamp(sp));
      fr.line(V.x0 + 8, yIf, V.x1 - 8, yIf, { w: 3, color: C.steelHi, a: .95, glow: 20 });
    }
  });
}
/* 搅拌：竖轴 + 下端两片对称的桨叶，绕轴在画面平面内匀速旋转。
 * 用 rot 直接转（角速度恒定），所以端点走的是匀速圆周，不会忽快忽慢。 */
function stirrer(fr, o) {
  const ang = o.ang || 0, a = o.a == null ? 1 : o.a;
  const top = V.y0 - 4, bot = V.y1 - 130;
  fr.rect(CX - 20, top - 34, 40, 30, { r: 5, fill: '#101A24', color: C.steelHi, w: 1.4, a: .9 * a });
  fr.line(CX, top, CX, bot, { w: 7, color: C.steel, a: .6 * a, cap: 'butt' });
  fr.g({ a, at: [CX, bot], rot: ang }, () => {
    for (let k = 0; k < 2; k++) {
      const an = k * Math.PI, ex = Math.cos(an) * 96, ey = Math.sin(an) * 96;
      fr.line(0, 0, ex, ey, { w: 8, color: C.steelHi, a: .75, glow: 5, cap: 'round' });
      fr.g({ at: [ex, ey], rot: an + Math.PI / 2 }, () => {
        fr.rect(-12, -30, 24, 60, { r: 8, fill: C.steel, fa: .5, color: C.steelHi, w: 1.6, a: .9 });
      });
    }
    fr.circle(0, 0, 13, { fill: '#18222C', color: C.steelHi, w: 1.6, a: .9 });
  });
}
/* 夹套：k 0..1 冷→热；画在釜体之前，看起来才像套在外面的一层 */
function jacket(fr, o) {
  const k = clamp(o.k == null ? 0 : o.k), a = (o.a == null ? 1 : o.a) * (o.on == null ? 1 : o.on);
  if (a <= 0) return;
  const col = lerpC(C.cold, C.hot, k), w = 20;
  const yT = V.y0 + 58, yB = V.y1 - 74;
  const band = (x0, y0, w0, h0) => {
    fr.rect(x0, y0, w0, h0, { r: 4, fill: col, fa: .16 * a });
    fr.rect(x0, y0, w0, h0, { r: 4, color: col, w: 1.5, a: .55 * a });
  };
  band(V.x0 - w, yT, w, yB - yT);
  band(V.x1, yT, w, yB - yT);
  if (o.flow > 0) for (let i = 0; i < 8; i++) {
    const u = ((fr.t * .45 + i / 8) % 1);
    fr.circle(V.x0 - w / 2, lerp(yB, yT, u), 3.2, { fill: col, a: .6 * a * o.flow, add: true });
    fr.circle(V.x1 + w / 2, lerp(yT, yB, u), 3.2, { fill: col, a: .6 * a * o.flow, add: true });
  }
}
/* 釜体本身（含人孔、釜底出料口）。
 * o.port = true 时才画固体投料口：合成釜按用户要求删掉催化剂投料，中和釜仍要投片碱。 */
function vessel(fr, o) {
  const a = o.a == null ? 1 : o.a, d = kettlePath();
  fr.g({ a }, () => {
    fr.path(d, { fill: '#080D14' });
    fr.path(d, { color: C.steel, w: 2.8, a: .62 });
    fr.path(d, { color: '#E4F0F6', w: 1.2, a: .26 });
    /* 人孔（带盖） */
    fr.rect(CX - 132, V.y0 - DOME - 6, 96, 22, { r: 4, fill: '#0C1319', color: C.steel, w: 1.6, a: .85 });
    fr.line(CX - 132, V.y0 - DOME + 16, CX - 132, V.y0 - DOME + 30, { w: 1.6, color: C.steel, a: .5 });
    fr.line(CX - 36, V.y0 - DOME + 16, CX - 36, V.y0 - DOME + 30, { w: 1.6, color: C.steel, a: .5 });
    fr.text('人孔', CX - 84, V.y0 - DOME + 48, { font: 'serifr', size: 17, track: 3, color: P.label, a: .72 });
    /* 固体投料口（按章节可选） */
    if (o.port) {
      fr.rect(CX + 60, V.y0 - DOME - 4, 104, 26, { r: 4, fill: '#0C1319', color: C.steel, w: 1.6, a: .85 });
      fr.line(CX + 60, V.y0 - DOME + 22, CX + 60, V.y0 - DOME + 36, { w: 1.6, color: C.steel, a: .5 });
      fr.line(CX + 164, V.y0 - DOME + 22, CX + 164, V.y0 - DOME + 36, { w: 1.6, color: C.steel, a: .5 });
      fr.text('投料口', CX + 112, V.y0 - DOME + 52, { font: 'serifr', size: 17, track: 3, color: P.label, a: .72 });
    }
    /* 釜底出料口 */
    fr.line(CX, V.y1, CX, V.y1 + 26, { w: 7, color: C.steel, a: .5, cap: 'butt' });
  });
}
/* 一只阀：open 0..1（手柄角度） */
function valve(fr, x, y, open, o) {
  const a = o && o.a != null ? o.a : 1, s = o && o.s ? o.s : 1;
  fr.g({ a, at: [x, y], s }, () => {
    fr.rect(-11, -7, 22, 14, { r: 3, fill: '#16222C', color: C.steel, w: 1.3, a: .9 });
    fr.line(-15, 0, 15, 0, { w: 3, color: C.steel, a: .7 });
    const an = lerp(-0.95, 0.95, clamp(open));
    fr.g({ rot: an }, () => {
      fr.line(0, -6, 0, -22, { w: 3.2, color: open > .5 ? C.steelHi : '#7C8894', a: .95 });
      fr.circle(0, -24, 4.6, { fill: open > .5 ? C.steelHi : '#7C8894', a: .95 });
    });
  });
}
/* 高位罐：level 0..1 */
function tank(fr, x, y, w, h, o) {
  const a = o && o.a != null ? o.a : 1, lv = clamp(o && o.level == null ? .8 : o.level);
  const col = (o && o.color) || C.water;
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: 8, fill: '#0B131B', fa: .92 });
    fr.rect(x, y, w, h, { r: 8, color: C.steel, w: 1.6, a: .55 });
    fr.rect(x + 4, lerp(y + h - 4, y + 6, lv), w - 8, Math.max(0, (h - 10) * lv), { r: 5, fill: col, fa: .3 });
    fr.line(x + 4, lerp(y + h - 4, y + 6, lv), x + w - 4, lerp(y + h - 4, y + 6, lv), { w: 1.6, color: col, a: .8, glow: 8 });
    fr.rect(x + 6, y - 14, w - 12, 12, { r: 3, fill: '#0B131B', color: C.steel, w: 1.2, a: .5 });
  });
}
/* 离心泵：on 时叶轮在转 */
function pump(fr, x, y, r, on, t, o) {
  const a = o && o.a != null ? o.a : 1, k = clamp(on);
  fr.g({ a }, () => {
    fr.circle(x, y, r, { fill: '#0D161E', fa: .95, color: C.steel, w: 2, a: .75 });
    fr.circle(x, y, r * .62, { color: C.steel, w: 1, a: .3 });
    fr.g({ at: [x, y], rot: t * 5 * k }, () => {
      for (let i = 0; i < 4; i++) {
        const an = i * Math.PI / 2;
        fr.line(Math.cos(an) * r * .2, Math.sin(an) * r * .2, Math.cos(an + .5) * r * .58, Math.sin(an + .5) * r * .58, { w: 3, color: C.steelHi, a: .35 + .5 * k, glow: k > .1 ? 6 : 0 });
      }
    });
    fr.circle(x, y, 4, { fill: k > .1 ? C.steelHi : '#5D6B77', a: .9 });
    fr.text(on > .1 ? 'RUN' : 'STOP', x, y + r + 22, { font: 'mono', size: 13, track: 3, color: on > .1 ? C.steelHi : '#5D6B77', a: .8 });
  });
}
/* 热水箱：hot 0..1（凉 … 热） */
function heater(fr, x, y, w, h, hot, o) {
  const a = o && o.a != null ? o.a : 1, k = clamp(hot);
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: 10, fill: '#0A1119', fa: .94 });
    fr.rect(x, y, w, h, { r: 10, color: C.steel, w: 1.8, a: .6 });
    fr.rect(x + 6, y + 8, w - 12, h - 16, { r: 7, fill: lerpC('#3E7E8C', C.hot, k), fa: .3 });
    for (let i = 0; i < 3; i++) fr.line(x + 14, y + h * (.35 + i * .2), x + w - 14, y + h * (.35 + i * .2), { w: 1, color: lerpC(C.cold, C.hot, k), a: .35 });
    fr.text('热水箱', x + w / 2, y + h + 24, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 });
  });
}
/* 压力表：v 0..1；red 给了就在表盘上画那道线（只给 07/08 用） */
function gauge(fr, x, y, r, v, o) {
  const a = o && o.a != null ? o.a : 1, val = clamp(v), red = o && o.red;
  const A0 = Math.PI * .78, A1 = Math.PI * 2.22;
  fr.g({ a }, () => {
    fr.circle(x, y, r + 10, { fill: '#080D13', fa: .96 });
    fr.circle(x, y, r + 10, { color: C.steel, w: 2, a: .6 });
    fr.arc(x, y, r, A0, A1, { color: '#A8B8C4', w: 2, a: .5, cap: 'butt' });
    for (let i = 0; i <= 20; i++) {
      const an = lerp(A0, A1, i / 20), big = i % 5 === 0, r0 = r - (big ? 13 : 7);
      fr.line(x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * (r - 2), y + Math.sin(an) * (r - 2), { w: big ? 2 : 1, color: '#9FB0BE', a: .45 + (big ? .2 : 0), cap: 'butt' });
    }
    if (red != null) {
      const an = lerp(A0, A1, clamp(red));
      fr.line(x + Math.cos(an) * (r - 2), y + Math.sin(an) * (r - 2), x + Math.cos(A1) * (r - 2), y + Math.sin(A1) * (r - 2), { w: 5, color: C.red, a: .95, glow: 16 });
      fr.text('LIMIT', x + Math.cos(an) * (r - 6) - 44, y + Math.sin(an) * (r - 6) - 26, { font: 'mono', size: 11, track: 3, color: C.red, a: .85 });
    }
    const an = lerp(A0, A1, val);
    fr.line(x, y, x + Math.cos(an) * (r - 16), y + Math.sin(an) * (r - 16), { w: 3.4, color: val > .8 ? C.red : C.steelHi, glow: 10, a: .95 });
    fr.circle(x, y, 6, { fill: '#C9D8E2', a: .9 });
    fr.text('压力', x, y + r + 32, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 });
  });
}
/* 温度条：v 0..1，只有刻度线没有数字 */
function tempBar(fr, x, y0, y1, v, o) {
  const a = o && o.a != null ? o.a : 1, val = clamp(v), col = (o && o.col) || lerpC(C.cold, C.hot, val * .9);
  fr.g({ a }, () => {
    fr.rect(x, y0, 34, y1 - y0, { r: 16, fill: '#080D13', fa: .95 });
    fr.rect(x, y0, 34, y1 - y0, { r: 16, color: C.steel, w: 1.6, a: .55 });
    const hh = (y1 - y0 - 12) * val, yT = y1 - 6 - hh;
    if (hh > 2) {
      fr.rect(x + 6, yT, 22, hh, { r: 12, fill: col, fa: .55 });
      fr.rect(x + 6, yT, 22, Math.min(10, hh), { r: 5, fill: col, fa: .95, glow: 12 });
    }
    for (let i = 1; i < 8; i++) fr.line(x + 34, lerp(y1, y0, i / 8), x + 44, lerp(y1, y0, i / 8), { w: 1, color: '#8FA0AE', a: .4 * a, cap: 'butt' });
    fr.text('温度', x + 17, y1 + 28, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 });
  });
}
/* DCS 屏：tp / pp 是 [[u,v],...] 两条曲线，dead 时黑屏 */
function dcs(fr, x, y, w, h, o) {
  const a = o && o.a != null ? o.a : 1, dead = o && o.dead, alive = dead ? 0 : 1;
  const tp = (o && o.tp) || [], pp = (o && o.pp) || [], red = (o && o.red) == null ? .74 : o.red;
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: 10, fill: '#070B11', fa: .96 });
    fr.rect(x, y, w, h, { r: 10, color: C.steel, w: 2, a: .55 });
    if (!alive) { fr.line(x + 20, y + h / 2, x + w - 20, y + h / 2, { w: 1, color: '#22303C', a: .6 * a }); return; }
    fr.rect(x + 6, y + 6, w - 12, h - 12, { r: 7, fill: '#0A1A24', fa: .7 });
    const yR = lerp(y + h - 14, y + 14, red);
    fr.rect(x + 8, y + 8, w - 16, Math.max(0, yR - y - 8), { fill: C.red, fa: .07 });
    fr.line(x + 8, yR, x + w - 8, yR, { w: 1.6, color: C.red, a: .8, dash: [8, 7] });
    fr.text('DCS', x + 20, y + 30, { font: 'mono', size: 14, track: 4, color: P.label, a: .8 });
    [[tp, C.hot], [pp, C.steelHi]].forEach(([arr, col]) => {
      if (!arr || !arr.length) return;
      const pts = arr.map(([u, v]) => [lerp(x + 14, x + w - 14, u), lerp(y + h - 16, y + 16, v)]);
      fr.poly(pts, { color: col, w: 2.2, glow: 10, a: .95 });
      if (pts.length) fr.spark(pts[pts.length - 1][0], pts[pts.length - 1][1], 3.4, col, .9);
    });
  });
}
/* 安全阀：lift 0..1 */
function relief(fr, x, y, lift, o) {
  const a = o && o.a != null ? o.a : 1, k = clamp(lift);
  fr.g({ a }, () => {
    fr.rect(x - 20, y, 40, 56, { r: 4, fill: '#0D161E', fa: .95, color: C.steel, w: 1.6, a: .75 });
    fr.rect(x - 32, y - 26, 64, 18, { r: 3, fill: '#101A24', color: C.steel, w: 1.4, a: .7 });
    fr.line(x, y - 26, x, y - 58, { w: 3.4, color: C.steelHi, a: .8 });
    fr.circle(x, y - 60, 6, { fill: C.steelHi, a: .8 });
    if (k > .02) for (let i = 0; i < 5; i++) {
      const u = ((fr.t * 1.2 + i / 5) % 1);
      fr.circle(x + Math.sin(i * 2.1 + fr.t * 3) * 16 * (1 - u), y - 62 - u * 96, 4 * (1 - u) + 1, { fill: '#CFEAF6', a: (1 - u) * .7 * k, add: true });
    }
    fr.text('安全阀', x, y + 82, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 });
  });
}
/* 四根防线横杠：v = [0..1]×4 */
function guards(fr, x, y, w, v, o) {
  const a = o && o.a != null ? o.a : 1, gap = 30, hh = 14;
  const names = (o && o.names) || ['人 OP', 'DCS', 'SIS', 'PSV'];
  for (let i = 0; i < 4; i++) {
    const yy = y + i * gap, k = clamp(v[i] || 0);
    const col = k > .6 ? C.gold : k > .25 ? lerpC('#4A5560', C.gold, k * 2) : '#39434E';
    fr.g({ a }, () => {
      fr.rect(x, yy, w, hh, { r: 6, fill: col, fa: .10 + .35 * k });
      fr.rect(x, yy, w * (0.2 + 0.8 * k), hh, { r: 6, fill: col, fa: .35 + .45 * k });
      fr.rect(x, yy, w, hh, { r: 6, color: col, w: 1.2, a: .5 + .4 * k });
      fr.text(names[i], x - 16, yy + hh / 2, { font: 'mono', size: 14, track: 2, color: k > .6 ? C.gold : '#8FA0AE', a: .65 + .35 * k, align: 'r' });
    });
  }
}
/* 桶 */
function drum(fr, x, y, w, h, o) {
  const a = o && o.a != null ? o.a : 1, col = (o && o.color) || '#3C6E8E';
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: 8, fill: '#0A1119', fa: .95 });
    fr.rect(x + 3, y + 8, w - 6, h - 16, { r: 6, fill: col, fa: .35 });
    fr.rect(x, y, w, h, { r: 8, color: col, w: 2, a: .8 });
    for (let i = 1; i <= 2; i++) fr.line(x, y + h * i / 3, x + w, y + h * i / 3, { w: 1, color: col, a: .5 });
    fr.ellipse(x + w / 2, y, w / 2 - 2, 7, { color: col, w: 1.4, a: .7 });
    if (o && o.tag) fr.rect(x + 8, y + h * .42, w - 16, 22, { r: 3, fill: C.red, fa: .8, glow: 8 });
  });
}
/* 球棍分子 */
function mol(fr, cx, cy, s, rot, balls, bonds, o) {
  const a = o && o.a != null ? o.a : 1;
  fr.g({ a, at: [cx, cy], s, rot }, () => {
    bonds.forEach(b => fr.line(balls[b[0]][0], balls[b[0]][1], balls[b[1]][0], balls[b[1]][1], { w: b[2] || 9, color: '#9FB2C0', a: .5, cap: 'round' }));
    balls.forEach(b => {
      fr.glow(b[0], b[1], b[2] * 2.4, b[3], .28);
      fr.circle(b[0], b[1], b[2], { fill: b[3], fa: .6 });
      fr.ellipse(b[0] - b[2] * .3, b[1] - b[2] * .32, b[2] * .38, b[2] * .3, { fill: '#FFFFFF', fa: .5 });
    });
  });
}
/* 一行小字 */
function cap(fr, s, x, y, o) {
  const a = o && o.a != null ? o.a : 1;
  if (!s || a <= 0) return;
  fr.text(s, x, y, { font: (o && o.font) || 'serifr', size: (o && o.size) || 20, track: 3, color: (o && o.color) || P.label, a: a * .95, align: (o && o.align) || 'c' });
}
/* 液位条：v 0..1（只有刻度线没有数字），备用零件（本版未上屏） */
function levelBar(fr, x, y0, y1, v, o) {
  const a = o && o.a != null ? o.a : 1, val = clamp(v), col = (o && o.col) || C.gold;
  fr.g({ a }, () => {
    fr.rect(x, y0, 34, y1 - y0, { r: 16, fill: '#080D13', fa: .95 });
    fr.rect(x, y0, 34, y1 - y0, { r: 16, color: C.steel, w: 1.6, a: .55 });
    const hh = (y1 - y0 - 12) * val, yT = y1 - 6 - hh;
    if (hh > 2) { fr.rect(x + 6, yT, 22, hh, { r: 12, fill: col, fa: .5 }); fr.rect(x + 6, yT, 22, Math.min(10, hh), { r: 5, fill: col, fa: .95, glow: 10 }); }
    for (let i = 1; i < 8; i++) fr.line(x + 34, lerp(y1, y0, i / 8), x + 44, lerp(y1, y0, i / 8), { w: 1, color: '#8FA0AE', a: .4 * a, cap: 'butt' });
    fr.text('液位', x + 17, y1 + 28, { font: 'serifr', size: 19, track: 4, color: P.label, a: .85 });
  });
}
/* 蒸汽阀：一个带手轮的阀，open 0..1 */
function steamValve(fr, x, y, open, o) {
  const a = o && o.a != null ? o.a : 1, k = clamp(open);
  fr.g({ a, at: [x, y] }, () => {
    fr.rect(-12, -8, 24, 16, { r: 3, fill: '#16222C', color: C.steel, w: 1.3, a: .9 });
    fr.line(-18, 0, 18, 0, { w: 3, color: C.steel, a: .7 });
    fr.line(0, -8, 0, -20, { w: 3.2, color: k > .5 ? C.hot : '#7C8894', a: .95 });
    fr.circle(0, -24, 7, { color: k > .5 ? C.hot : '#7C8894', w: 2.6, a: .9 });
  });
}
/* 分水器：一个卧式小罐，冷凝液从顶进来，右边去接收罐、左边回流 */
function decanter(fr, x, y, w, h, o) {
  const a = o && o.a != null ? o.a : 1, ret = clamp(o && o.ret != null ? o.ret : 0);
  fr.g({ a }, () => {
    fr.rect(x, y, w, h, { r: h / 2, fill: '#0B131B', fa: .94 });
    fr.rect(x, y, w, h, { r: h / 2, color: C.steel, w: 1.8, a: .6 });
    fr.rect(x + 6, y + h - 34, w - 12, 26, { r: 10, fill: C.brine, fa: .32 });      // 底下一层水
    fr.text('分水器', x + w / 2, y - 20, { font: 'serifr', size: 18, track: 4, color: P.label, a: .85 });
    /* 冷凝液从顶进来 */
    fr.line(x + w / 2, y - 10, x + w / 2, y - 34, { w: 6, color: C.steel, a: .4, cap: 'butt' });
    /* 左边回流口 */
    fr.line(x, y + h * .4, x - 34, y + h * .4, { w: 6, color: C.steel, a: .4, cap: 'butt' });
    if (ret > .05) for (let j = 0; j < 5; j++) { const u = ((fr.t * .7 + j / 5) % 1); fr.circle(lerp(x, x - 34, u), y + h * .4, 3.2, { fill: C.steelHi, a: .6 * ret }); }
  });
}
/* 转场：镜头钻进管道、管道口放大、料流滚过——一个"向前穿管"的过场 */
function pipeTravel(fr, a, dir) {
  if (a <= 0) return;
  const cx = W / 2, cy = 540, d = dir || 1;
  fr.g({ a }, () => {
    fr.rect(0, 0, W, H, { fill: '#04070C' });
    const r = rng(11);
    /* 料点：从管口中心向外辐射，越往外越快（向前穿管的透视） */
    for (let i = 0; i < 46; i++) {
      const raw = (fr.t * .9 + r()) % 1, u = d > 0 ? raw : 1 - raw;
      const rr = u * u * 1450, an = r() * 6.28;
      const px = cx + Math.cos(an) * rr * .92, py = cy + Math.sin(an) * rr * .52;
      fr.circle(px, py, 2.5 + (1 - u) * 2.6, { fill: C.gold, a: .55 * a * (1 - u), add: true });
    }
    /* 管道内壁加强圈：从中心向外一圈圈放大、淡出 */
    for (let k = 0; k < 8; k++) {
      const raw = (fr.t * .55 + k / 8) % 1, u = d > 0 ? raw : 1 - raw;
      const rx = u * 1700, ry = u * 720;
      fr.ellipse(cx, cy, rx, ry, { color: C.steel, w: 2 + (1 - u) * 2.5, a: .5 * a * (1 - u) });
      fr.ellipse(cx, cy, rx * .88, ry * .88, { color: C.steel, w: 1, a: .25 * a * (1 - u) });
    }
    fr.glow(cx, cy, 260, C.steelHi, .3 * a);
  });
}

/* 微观分子零件（07 回环微观用）：一个带高光的球 + 一根键 */
function microAtom(fr, x, y, r, col, a) {
  if (a <= .004) return;
  fr.glow(x, y, r * 3.2, col, .2 * a);
  fr.circle(x, y, r, { fill: col, fa: .62 * a });
  fr.ellipse(x - r * .3, y - r * .32, r * .38, r * .3, { fill: '#FFFFFF', fa: .42 * a });
}
function microBond(fr, x1, y1, x2, y2, w, a) {
  fr.line(x1, y1, x2, y2, { w: w || 9, color: '#9FB2C0', a: .4 * a, cap: 'round' });
}

G.KIT = { V, CX, DOME, INST, C, kettlePath, surfY, liquid, stirrer, jacket, vessel, valve, tank, pump, heater, gauge, tempBar, dcs, relief, guards, drum, mol, cap, lerpC, levelBar, steamValve, decanter, pipeTravel, microAtom, microBond };
})(window);
