/* micro.js — 微观世界的共用零件
 * 一条片只有两种尺度：宏观（釜、塔、阀、表）和微观（分子、液膜、气泡、油滴）。
 * 这里把微观那一半做成同一套语法：深青介质 + 景深微粒 + 球棍分子 + 细引线标注 + 尺度梯。
 * 转场也放在这里：气泡吞画面、圆孔开合、硬切闪白——跳一下，但收得住。
 * 坐标一律 1920×1080；y > 840 留给字幕，标注不许压到那里。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, ss, E, fade, hash, rng, rgba, mix } = G.VK;
const K = G.VKit, P = K.PAL.night;

const C = {
  N: '#BBD6E4', C: '#7E96A8', H: '#EAF4FA', Br: '#E6CBA9', BrHi: '#F4DFC4',
  Et: '#F0A03C', EtHi: '#F7CB84', O: '#7FD3E4', water: '#8FD3E6',
  gold: '#F8D893', hot: '#F09A44', ice: '#64E3F6', acid: '#F3A3AC',
  red: '#E84B75', na: '#B49BE8', wall: '#C79A62', steel: '#9DB2C2',
};

/* 一个带高光和边缘的球：微观世界里所有原子都用它，不许直接画平圆 */
function atom(fr, x, y, r, col, a, o) {
  if (a <= .004 || r <= 0) return;
  fr.glow(x, y, r * 3.1, col, .10 * a);
  fr.circle(x, y, r, { fill: col, fa: .46 * a });
  fr.circle(x, y, r, { color: rgba(col, .95), w: 1.1, a: .55 * a });
  fr.ellipse(x - r * .3, y - r * .34, r * .36, r * .27, { fill: '#FFFFFF', fa: .32 * a });
  if (o && o.ring) fr.circle(x, y, r + 5, { color: o.ring, w: 1.6, a: .55 * a, glow: 10 });
}

/* 一根键：先画暗的粗底，再画亮的细芯，才有圆柱感 */
function bond(fr, x1, y1, x2, y2, w, a, o) {
  if (a <= .004) return;
  fr.line(x1, y1, x2, y2, { w: (w || 8) * 1.35, color: '#0A151C', a: .8 * a, cap: 'round' });
  fr.line(x1, y1, x2, y2, { w: (w || 8) * .62, color: (o && o.col) || '#C6D8E3', a: .58 * a, cap: 'round' });
}

/* 一个水分子：O + 两个 H，V 形。液相里的"背景群众"全是它。 */
function water(fr, x, y, s, rot, a, o) {
  if (a <= .004) return;
  fr.g({ at: [x, y], rot: rot || 0, s: s || 1, a }, () => {
    bond(fr, 0, 0, -16, -12, 5, .7);
    bond(fr, 0, 0, 16, -12, 5, .7);
    atom(fr, 0, 0, 10, C.O, 1);
    atom(fr, -16, -12, 5.6, C.H, .9);
    atom(fr, 16, -12, 5.6, C.H, .9);
    if (o && o.halo) fr.circle(0, 0, 24, { color: C.ice, w: 1, a: .14 });
  });
}

/* 液相介质：整幅深青底 + 光柱 + 两层景深微粒 +（可选）一块很淡的目镜圈 */
function medium(fr, t, a, o) {
  o = o || {};
  if (a <= .002) return;
  const cx = o.cx == null ? W / 2 : o.cx, cy = o.cy == null ? 510 : o.cy;
  fr.g({ a }, () => {
    fr.rect(0, 0, W, H, { fill: o.base || '#02090E' });
    fr.rect(0, 0, W, H, {
      fill: fr.rgrad(cx, cy, 30, 1120, [
        [0, o.tint || '#10414F', .56],
        [.42, '#082430', .36],
        [1, '#02080C', 0],
      ]),
    });
    /* 斜着漏下来的光柱：软、慢、只当质感 */
    fr.g({ blur: 22, a: .55 }, () => {
      for (let i = 0; i < 4; i++) {
        const x0 = cx + (i - 1.5) * 300 + Math.sin(t * .11 + i * 1.7) * 40;
        fr.line(x0 - 90, -140, x0 + 210, H + 140, { w: 64 + i * 26, color: i % 2 ? '#2C7E8C' : '#1C5A68', a: .05, cap: 'butt' });
      }
    });
    const r = rng(o.seed || 91);
    /* 远景：虚焦的大颗粒，慢慢漂 */
    fr.g({ blur: 5, a: .55 }, () => {
      for (let i = 0; i < 44; i++) {
        const px = r() * W, py = r() * H, rad = 2 + r() * 3.2;
        const dx = Math.sin(t * .17 + r() * 6 + i) * 12, dy = Math.cos(t * .14 + r() * 5 + i) * 9;
        fr.circle(px + dx, py + dy, rad, { fill: '#7FC8DC', a: .05 + .10 * r() });
      }
    });
    /* 近景：清楚的小尘点，给深度和"液体里有东西"的感觉 */
    for (let i = 0; i < 92; i++) {
      const s0 = r(), ph = r() * 6.28, sp = .22 + r() * .5;
      const px = ((r() * W + t * (5 + 11 * s0)) % W + W) % W;
      const py = ((r() * H + Math.sin(t * sp + ph) * 26) % H + H) % H;
      fr.circle(px, py, .8 + 2.2 * s0, { fill: s0 > .7 ? '#BDEAF4' : '#6FB8CC', a: .07 + .25 * s0 });
    }
    fr.glow(cx, cy, 820, o.tint || '#0F3A46', .16);
    if (o.reticle) reticle(fr, cx, cy, o);
  });
}

/* 很淡的目镜刻度：不是科幻 HUD，只是告诉观众"这是被放大的" */
function reticle(fr, cx, cy, o) {
  const r = o.r || 500;
  fr.circle(cx, cy, r, { color: '#8FD3E6', w: 1, a: .09 });
  for (let i = 0; i < 32; i++) {
    const an = i / 32 * 6.2832, l = i % 8 === 0 ? 18 : i % 4 === 0 ? 11 : 6;
    fr.line(cx + Math.cos(an) * (r - l), cy + Math.sin(an) * (r - l), cx + Math.cos(an) * r, cy + Math.sin(an) * r, { w: 1, color: '#8FD3E6', a: .16, cap: 'butt' });
  }
  fr.line(cx - r - 26, cy, cx - r + 30, cy, { w: 1, color: '#8FD3E6', a: .22, cap: 'butt' });
  fr.line(cx + r - 30, cy, cx + r + 26, cy, { w: 1, color: '#8FD3E6', a: .22, cap: 'butt' });
  fr.line(cx, cy - r - 26, cx, cy - r + 30, { w: 1, color: '#8FD3E6', a: .22, cap: 'butt' });
  fr.line(cx, cy + r - 30, cx, cy + r + 26, { w: 1, color: '#8FD3E6', a: .22, cap: 'butt' });
}

/* 标注：细引线 + 端点小光点 + 中文名 + 英文小字。只许用这个，别在画面里随手写字 */
function label(fr, zh, en, x, y, a, o) {
  o = o || {};
  if (a <= .01) return;
  const al = o.align || 'c';
  if (o.to) {
    fr.line(x, y + (o.lineDy == null ? 8 : o.lineDy), o.to[0], o.to[1], { w: 1, color: o.col || '#8FD3E6', a: .26 * a, cap: 'butt' });
    fr.circle(o.to[0], o.to[1], 3, { fill: o.col || '#8FD3E6', a: .75 * a, glow: 8 });
  }
  fr.text(zh, x, y, { font: 'serifr', size: o.size || 22, track: 2, color: o.color || '#E8F2F7', a, align: al, glow: o.glow || 0 });
  if (en) fr.text(en, x, y + (o.dy || 22), { font: 'mono', size: o.esize || 10, track: 2, color: o.ecolor || '#879399', a: .62 * a, align: al });
}

/* 左上角：现在在哪个尺度 */
function hud(fr, t, a, zh, en) {
  if (a <= .01) return;
  fr.g({ a }, () => {
    fr.circle(112, 186, 4.2, { fill: C.ice, a: .9, glow: 12 });
    fr.circle(112, 186, 9 + Math.sin(t * 2.2) * 2, { color: C.ice, w: 1, a: .28 });
    fr.text(zh, 130, 181, { font: 'serifr', size: 21, track: 3, color: '#DDEBF2', align: 'l' });
    fr.text(en, 130, 204, { font: 'mono', size: 10, track: 3, color: P.label, align: 'l', a: .75 });
  });
}

/* 右侧尺度梯：m → mm → µm → nm，一个金点停在本段所在的层级。
 * 它把"宏观 / 微观"这件抽象的事变成一根看得见的尺。 */
const LV = ['1 m', '1 mm', '1 µm', '1 nm'];
function scaleLadder(fr, t, a, active) {
  if (a <= .01) return;
  const x0 = 1662, x1 = 1710, y0 = 246, gap = 44;
  fr.g({ a }, () => {
    fr.line(x0, y0, x0, y0 + gap * 3, { w: 1, color: '#8FA3B5', a: .22, cap: 'butt' });
    for (let i = 0; i < 4; i++) {
      const y = y0 + i * gap, on = Math.abs(i - active) < .25;
      fr.line(x0, y, x1, y, { w: on ? 2 : 1, color: on ? C.gold : '#8FA3B5', a: on ? .9 : .22, cap: 'butt' });
      fr.text(LV[i], x1 + 10, y, { font: 'mono', size: on ? 12 : 10, track: 2, color: on ? C.gold : '#7C8894', a: on ? .95 : .38, align: 'l' });
      if (on) fr.spark(x0 - 8, y, 3.4, C.gold, .8);
    }
    const yy = y0 + active * gap;
    fr.circle(x0 - 8, yy, 2.4, { fill: C.gold, a: .9 });
  });
}

/* 一个气泡：亮边、内部折射、左上高光。用于沸腾、成核、潜入转场。 */
function bubble(fr, x, y, r, a, o) {
  o = o || {};
  if (r <= .5 || a <= .004) return;
  fr.glow(x, y, r * 1.06, o.col || '#8FD3E6', .10 * a);
  fr.circle(x, y, r, { fill: '#031018', fa: .42 * a });
  fr.circle(x, y, r, { fill: fr.rgrad(x - r * .34, y - r * .4, 0, r * 1.16, [[0, '#DFF8FF', .16], [.55, '#3B8FA4', .13], [1, '#061A22', .07]]) });
  fr.circle(x, y, r, { color: o.col || '#BFEAF6', w: Math.max(1.4, 2.4 * Math.min(1, r / 90)), a: (.55 + .25 * Math.min(1, r / 200)) * a });
  fr.circle(x, y, r * .72, { color: '#BFEAF6', w: 1, a: .16 * a });
  fr.arc(x, y, r * .82, -2.55, -1.05, { color: '#FFFFFF', w: Math.max(2, r * .018), a: .42 * a });
  fr.arc(x, y, r * .9, 1.15, 2.35, { color: '#7FD3E4', w: 1.2, a: .22 * a });
  if (o.rim) fr.circle(x, y, r + 6, { color: o.rim, w: 1.4, a: .35 * a });
}

/* 硬切：在 t0 前后 0.3s 压黑，并甩出一圈光——用于"跳一下"的关键画面 */
function cut(fr, t, t0, o) {
  o = o || {};
  const dur = o.dur || .34, d = Math.abs(t - t0);
  if (d > dur) return;
  const k = 1 - ss(d, 0, dur);
  fr.rect(0, 0, W, H, { fill: '#02070B', fa: (o.max == null ? .90 : o.max) * k });
  if (d < dur * .8) {
    const u = d / (dur * .8), r = lerp(40, 980, E.out3(u));
    fr.circle(o.cx == null ? W / 2 : o.cx, o.cy == null ? 540 : o.cy, r, { color: o.col || '#8FD3E6', w: 1.6, a: (1 - u) * .42 * k, glow: 14 });
  }
}

/* 圆孔开合：k=1 全黑，k=0 全开。用于章节之间的"换气"，不是黑场 */
function iris(fr, k, cx, cy, o) {
  o = o || {};
  k = clamp(k);
  if (k <= .002) return;
  const r = lerp(o.rMax || 1500, 0, k);
  const x = fr.x;
  x.save();
  x.beginPath();
  x.rect(0, 0, W, H);
  x.arc(cx, cy, Math.max(.1, r), 0, 6.2832);
  x.fillStyle = rgba(o.color || '#02070B', k);
  x.fill('evenodd');
  x.restore();
  if (r > 2) fr.circle(cx, cy, r, { color: o.rim || '#8FD3E6', w: 2, a: .35 * k, glow: 16 });
}

/* 关键帧的"拳头"：切完的 0.35s 里，画面从 1+mag 缓回 1，像镜头被人推了一下 */
function punch(t, t0, mag, dur) {
  const d = t - t0;
  if (d < 0 || d > (dur || .42)) return 1;
  return 1 + (mag == null ? .05 : mag) * (1 - E.out3(d / (dur || .42)));
}

/* 对焦环：不压黑，只从焦点甩出两三圈冷光。
 * 微观进出场用它，比硬切顺，也比黑场耐看。 */
function lens(fr, t, t0, cx, cy, o) {
  o = o || {};
  const dur = o.dur || .62, d = Math.abs(t - t0);
  if (d > dur) return;
  const u = d / dur;
  fr.glow(cx, cy, 240 + 160 * u, o.col || '#BFEAF6', .13 * (1 - u));
  for (let i = 0; i < 3; i++) {
    const rr = 34 + (u + i * .14) * (o.r || 520);
    fr.circle(cx, cy, rr, { color: o.col || '#BFEAF6', w: 1.4, a: (1 - u) * .30 * (1 - i * .18) });
  }
}

G.MICRO = { C, atom, bond, water, medium, reticle, label, hud, scaleLadder, bubble, cut, iris, punch, lens };
})(window);
