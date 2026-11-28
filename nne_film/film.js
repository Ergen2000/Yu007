/* ★ 宏观与微观的联系 · THE LINK BETWEEN SCALES
 * 一句话论点：宏观看见的"一釜料"，是微观里一次次成键、放热、并滴、相变攒出来的。
 * 结构：同一个世界、同一台摄影机，在"釜/塔/阀"和"分子/液膜/气泡"之间来回跳。
 *   00 序（微观开场 → 拉远到釜 → 片名）
 *   01 装（高位罐按顺序放料 + 2 秒水化壳）
 *   02 合（宏观控温 ↔ 三段微观：乙基转移 / 沸腾成核 / 生成酸）
 *   03 分（中和 ↔ 中和与并滴两段微观）
 *   04 馏（精馏流程 ↔ 填料表面与冷凝两段微观）
 *   05 收（拉远到装置 → 沉回一滴液 → 片尾）
 * 安全/联锁章节已按用户要求整段删除；本片不承担安全培训职能。
 * 颜色：橙黄=溴乙烷/乙基、暖橙=热、冰蓝=水/冷却、金=产品、青灰=盐水、红=酸/危废。
 * 屏上一概不写温度、压力、液位、时长、Δ 的数值。事实与出处见 facts.md。 */
(function (G) {
'use strict';
const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = window.KIT, M = window.MICRO;

const T = { end: 172 };
const MARK = { p: 0, c: 23.4, s: 43.0, sp: 97.0, di: 127.0, ev: 159.0, end: 172.0 };
const DIPS = [23.4, 43.0, 97.0, 127.0, 159.0];

const MARKS = [
  { t: .4, no: '00', zh: '序', en: 'PROLOGUE' },
  { t: 23.5, no: '01', zh: '装', en: 'CHARGING' },
  { t: 43.1, no: '02', zh: '合', en: 'SYNTHESIS' },
  { t: 97.1, no: '03', zh: '分', en: 'SEPARATION' },
  { t: 127.1, no: '04', zh: '馏', en: 'RECTIFICATION' },
  { t: 159.1, no: '05', zh: '收', en: 'CODA' },
];

/* ★ 改字幕只改这里，别处不用动。
 * 一句一行：a/b 是出字/收字的秒数；zh 中文，en 英文；{词} 画金色，{!词} 画红色。 */
const SUBS = [
  { a: 0.6, b: 4.2, zh: '一滴液里，分子一直没停。', en: 'In a drop, molecules never stop.' },
  { a: 4.5, b: 6.7, zh: '溴乙烷沉进水里，先散成更小的滴。', en: 'Ethyl bromide sinks and spreads into finer drops.' },
  { a: 6.9, b: 10.5, zh: '拉远看：三种料已经在一口釜里。', en: 'Pull back: three feeds share one vessel.' },
  { a: 10.8, b: 14.3, zh: '夹套通上热水，热从釜壁渗进来。', en: 'Hot water fills the jacket; heat crosses the wall.' },
  { a: 14.6, b: 17.9, zh: '溴乙烷最先汽化，把压力往上顶。', en: 'Ethyl bromide vaporises first and lifts the pressure.' },

  { a: 23.6, b: 27.4, zh: '釜顶三只高位罐，一只只往下放。', en: 'Three head tanks, one at a time.' },
  { a: 27.8, b: 31.9, zh: '先水，后二异丙胺，最后溴乙烷。', en: 'Water, then amine, then bromide.' },
  { a: 32.2, b: 34.9, zh: '水先把胺分子围住——混匀了，但还没反应。', en: 'Water shells the amine: mixed, not yet reacting.' },
  { a: 35.2, b: 38.9, zh: '最后是溴乙烷；每放完一只，阀就关上。', en: 'Then the bromide; each valve shuts when done.' },
  { a: 39.0, b: 41.2, zh: '三种料在液相里各占一处，还没反应。', en: 'Three feeds share the liquid — not yet reacting.' },
  { a: 41.4, b: 42.6, zh: '进料阀一关，釜就封上了。', en: 'Feed valve shut: the vessel is sealed.' },

  { a: 43.2, b: 46.4, zh: '热水进夹套，搅拌不停，温度往上走。', en: 'Hot water in, stirrer on, temperature climbing.' },
  { a: 46.7, b: 49.3, zh: '热从釜壁渗进液体，先在壁上生出小泡。', en: 'Heat crosses the wall and nucleates tiny bubbles.' },
  { a: 49.6, b: 52.0, zh: '贴近看：这里没有「液体」，只有挤在一起的分子。', en: 'Up close, there is no liquid — only crowded molecules.' },
  { a: 52.3, b: 54.9, zh: '二异丙胺的氮，伸手去够溴乙烷的乙基。', en: "The amine's nitrogen reaches for the ethyl group." },
  { a: 55.2, b: 58.1, zh: '一接一断：乙基搬了家，溴带着氢离开。', en: 'One bond forms, one breaks: the ethyl moves, HBr leaves.' },
  { a: 58.3, b: 61.3, zh: '新键生成的一瞬放出热，分子跑得更快。', en: 'The new bond releases heat; molecules run faster.' },
  { a: 61.6, b: 64.5, zh: '热从微观传回宏观，温度条又抬一格。', en: 'Heat returns to the macro scale; the temperature climbs.' },
  { a: 64.8, b: 68.1, zh: '热一冒头，循环泵先停——让它自己往上走。', en: 'Heat appears: the pump stops, let it climb.' },
  { a: 68.4, b: 72.3, zh: '涨得太快，泵再开，换成凉一点的水。', en: 'Rising too fast, the pump restarts with cooler water.' },
  { a: 72.6, b: 76.4, zh: '开还是停，只看过去五分钟涨了多少。', en: "On or off: only the last five minutes' rise." },
  { a: 76.7, b: 79.3, zh: '液体开始沸腾：壁上的气泡长大、脱开、上浮。', en: 'The liquid boils: wall bubbles grow, detach, rise.' },
  { a: 79.6, b: 83.5, zh: '气泡带走溴乙烷，釜内压力先升后落。', en: 'Bubbles strip bromide off; pressure rises, then falls.' },
  { a: 83.8, b: 87.5, zh: '温度一格格贴近热源，反应一点点变慢。', en: 'Temperature nears the source; the reaction slows.' },
  { a: 87.8, b: 90.3, zh: '溴化氢留在水里，成了酸。', en: 'HBr stays in the water and becomes acid.' },
  { a: 90.6, b: 93.5, zh: '酸不拿走，下一步就没法分——该中和了。', en: 'Leave the acid and separation fails. Time to neutralise.' },
  { a: 93.8, b: 96.8, zh: '釜底阀一开，这一釜料流向中和釜。', en: 'Bottom valve open: the batch moves on.' },

  { a: 97.2, b: 100.4, zh: '合成料进中和釜，片碱落下，酸被一点点吃掉。', en: 'The batch enters; caustic falls; the acid is consumed.' },
  { a: 100.7, b: 103.0, zh: '氢离子遇上氢氧根，只生成水。', en: 'H⁺ meets OH⁻: only water.' },
  { a: 103.3, b: 106.5, zh: '搅拌把碱化开，也让油和水暂时混在一起。', en: 'Stirring dissolves the caustic and mixes oil with water.' },
  { a: 106.8, b: 109.3, zh: '停手，静置——剩下的事交给密度。', en: 'Stop. Let density do the rest.' },
  { a: 109.6, b: 113.5, zh: '小油滴互相靠拢，并成大滴。', en: 'Tiny oil droplets merge into bigger ones.' },
  { a: 113.8, b: 117.5, zh: '界面从中间划开：上金，下青灰。', en: 'An interface opens: gold above, grey-green below.' },
  { a: 117.8, b: 121.6, zh: '上层去蒸，下层盐水去处理。', en: 'The top layer goes to the still; the brine to treatment.' },
  { a: 121.9, b: 126.4, zh: '两条路，各走各的。', en: 'Two streams, two routes.' },

  { a: 127.2, b: 131.3, zh: '精馏釜一热，蒸气穿过填料往上走。', en: 'The still heats; vapour climbs through the packing.' },
  { a: 131.6, b: 135.3, zh: '填料表面，轻的分子先挣脱液膜。', en: 'On the packing, light molecules leave the film first.' },
  { a: 135.6, b: 139.3, zh: '塔顶冷凝，蒸气重新变回液滴。', en: 'At the top, vapour condenses back into drops.' },
  { a: 139.6, b: 143.3, zh: '一滴一滴落下，进了分水器。', en: 'Drop by drop, into the decanter.' },
  { a: 143.6, b: 147.5, zh: '分水器里，水和油各占一层。', en: 'In the decanter, water and oil take their layers.' },
  { a: 147.8, b: 150.9, zh: '沸点不同，出来的先后也不同。', en: 'Different boiling points leave in different order.' },
  { a: 151.4, b: 155.3, zh: '低沸、中沸、产品，依次接进三只罐。', en: 'Low, mid, product — each into its own receiver.' },
  { a: 155.8, b: 158.5, zh: '釜残贴红标；一釜料走完了全程。', en: 'Residue tagged; the batch has run its course.' },

  { a: 159.2, b: 162.2, zh: '拉远：刚才的一切，只发生在一口釜里。', en: 'Pull back: all of it happened in one vessel.' },
  { a: 162.4, b: 165.5, zh: '再沉回一滴液：里面还是那些分子。', en: 'Sink back into a drop: the same molecules are there.' },
  { a: 165.8, b: 168.3, zh: '宏观的结果，都是微观的选择。', en: 'Macro outcomes are micro choices.' },
];

const go = (n, fr, t) => { const f = window.CH && window.CH[n]; if (f) f(fr, t); };

VK.film({
  dur: T.end, theme: 'night', meta: { title: '宏观与微观的联系' },
  draw(fr, t) {
    fr.look.bgo = { stars: K.dips(t, DIPS, .42), core: 1 };
    if (!(t > 18.4 && t < 23.5) && t < 168.3) K.chapterMark(fr, t, MARKS, T.end);

    if (t < 19.4) go('prologue', fr, t);                                // 00 序（微观 → 宏观）
    if (t >= 18.4) go('title', fr, t);                                  // 片名 18.5–23.4
    if (t >= 22.6 && t < 43.1) go('charge', fr, t);                     // 01 装
    if (t >= 42.2 && t < 97.3) go('synth', fr, t);                      // 02 合
    if (t >= 96.2 && t < 127.2) go('split', fr, t);                     // 03 分
    if (t >= 126.2 && t < 159.3) go('distill', fr, t);                  // 04 馏
    if (t >= 158.8 && t <= 172.2) go('elevate', fr, t);                 // 05 收

    /* 沿管道去下一单元：两处，压住章节切换 */
    KT.pipeTravel(fr, ss(t, 96.0, 96.4) * (1 - ss(t, 97.2, 97.6)), 1);   // 合成 → 中和
    KT.pipeTravel(fr, ss(t, 125.9, 126.3) * (1 - ss(t, 127.2, 127.6)), 1); // 中和 → 精馏

    /* 章节切换的硬切：短、轻，只为了让"跳"有落点 */
    M.cut(fr, t, 97.0, { dur: .34, max: .30, cx: 960, cy: 540 });
    M.cut(fr, t, 127.0, { dur: .34, max: .30, cx: 960, cy: 540 });
    M.cut(fr, t, 159.0, { dur: .36, max: .26, cx: 960, cy: 540 });

    K.subs(fr, t, SUBS, 'night');                                       // 字幕永远最后画
  },
});
})(window);
