/* ★ 安全生产 · C 夜曲
 * 一句话论点：这套装置的安全不靠反应温和，而靠每一台设备各有自己那几道联锁——超限就动作，环节都符合规范。
 * 全片形象：一台剖开的反应釜 + 顶上三只高位罐 + 夹套边的热水箱与循环泵；后面一座精馏釜→塔→冷凝器→分水器。
 * 一个世界、一台摄影机：釜顶（01）→ 釜内液相（02 分子戏）→ 釜外（02）→ 中和釜（03）→ 沿管道到精馏（04）→
 *   文字画面（05）→ 三台设备的联锁（06）→ 回到这口釜（07）。
 * 颜色：橙黄=溴乙烷/易燃、暖橙=夹套热水与反应热、冰蓝=循环水与冷却、红=危险/越线/危废、
 *   金=产品、青灰=盐水、紫=甲苯。全片不破例。
 * 事实与出处见 facts.md；屏上一概不写温度、压力、液位、时长的数值。
 */
(function () {
'use strict';
const { W, H, clamp, lerp, seg, smooth, ss, E, fade, hash, rng, rgba, mix } = VK;
const K = VKit, P = K.PAL.night, KT = window.KIT;

const T = { end: 245 };
const MARK = { p: 0, c: 26.5, s: 46.0, sp: 98.0, di: 117.6, tx: 154.0, il: 172.0, ev: 219.0, end: 240.0 };
const DIPS = [20.0, 26.6, 46.1, 98.1, 116.2, 152.2, 154.1, 172.1, 219.1];

const MARKS = [
  { t: .4, no: '00', zh: '序', en: 'PROLOGUE' },
  { t: 26.9, no: '01', zh: '装', en: 'CHARGING' },
  { t: 46.6, no: '02', zh: '合', en: 'SYNTHESIS' },
  { t: 98.6, no: '03', zh: '分', en: 'SEPARATION' },
  { t: 117.8, no: '04', zh: '馏', en: 'RECTIFICATION' },
  { t: 154.2, no: '05', zh: '安', en: 'SAFETY' },
  { t: 172.0, no: '06', zh: '联', en: 'INTERLOCKS' },
  { t: 219.0, no: '07', zh: '核', en: 'STANDARD' },
];

/* 一句字幕一行，和 storyboard.md 逐行对齐；{词} 金，{!词} 红 */
const SUBS = [
  { a: 0.6, b: 4.3, zh: '溴乙烷、二异丙胺、纯水，一起进了釜。', en: 'Ethyl bromide, diisopropylamine and water go into the vessel.' },
  { a: 4.7, b: 8.4, zh: '夹套通上热水，热从釜壁渗进来。', en: 'Hot water fills the jacket; heat creeps in through the wall.' },
  { a: 8.8, b: 12.6, zh: '分子越跑越快；最先按不住的，是溴乙烷。', en: 'Molecules run faster — and ethyl bromide boils off first.' },
  { a: 13.0, b: 16.6, zh: '它变成蒸气，把压力往上顶。', en: 'It turns to vapour and pushes the pressure up.' },
  { a: 17.0, b: 20.0, zh: '温度还会自己往上跑——发生了什么？', en: 'The heat will climb on its own. What happens next?' },

  { a: 26.9, b: 32.5, zh: '釜顶三只高位罐：纯水、二异丙胺、溴乙烷，按顺序往下放。', en: 'Three head tanks — water, amine, bromide — open in turn.' },
  { a: 39.6, b: 45.6, zh: '二异丙胺接着下来，最后是溴乙烷；投料口一封，进料阀一关。', en: 'Then the amine, then the bromide. Hatch shut, feed valve closed.' },

  { a: 46.6, b: 51.6, zh: '热水进夹套，搅拌一直转，温度往上走。', en: 'Hot water in the jacket, stirrer turning, temperature climbing.' },
  { a: 52.1, b: 57.4, zh: '温度一到，乙基就搬到二异丙胺上——反应开始。', en: 'At temperature, an ethyl group hops onto the amine: reaction.' },
  { a: 57.9, b: 62.8, zh: '热一冒出来，泵先停——让它靠自己发的热往上走。', en: 'Heat appears, so the pump stops — let it climb on its own.' },
  { a: 63.3, b: 68.0, zh: '越放越猛，泵又开起来，换成凉一点的水。', en: 'It runs hotter; the pump restarts with cooler water.' },
  { a: 68.5, b: 73.6, zh: '开还是停，看过去五分钟涨了多少：涨得快就开。', en: 'On or off depends on the last five minutes: rising fast, on.' },
  { a: 74.1, b: 78.8, zh: '温度被这样拽着，一格一格靠近热水的温度。', en: 'Pulled this way, it climbs step by step toward the water.' },
  { a: 84.4, b: 89.4, zh: '压力先跟着温度升，又被反应一点点吃掉。', en: 'Pressure follows the heat up, then the reaction eats it away.' },
  { a: 89.9, b: 94.6, zh: '落到某一刻，反应不再放热；热水定在最热，泵一直转。', en: 'Then it stops giving heat; the water stays hottest, the pump runs on.' },
  { a: 95.1, b: 97.9, zh: '釜底阀一开，这一釜料流向中和釜。', en: 'The bottom valve opens; the batch flows on.' },

  { a: 98.6, b: 103.4, zh: '中和釜里投片碱，夹套通上循环水。', en: 'Caustic soda goes in; cooling water fills the jacket.' },
  { a: 103.9, b: 108.4, zh: '搅拌一会儿，然后停手，静置。', en: 'Stir for a while, then stop and let it settle.' },
  { a: 110.6, b: 114.6, zh: '液体分成两层：下面青灰，上面金黄。', en: 'It splits in two: grey-green below, gold above.' },
  { a: 115.0, b: 117.3, zh: '下层的盐水去洗，上层的料去蒸。', en: 'The brine goes to be washed; the top layer to be distilled.' },

  { a: 117.8, b: 122.8, zh: '合成料进精馏釜，釜底一热，气往上走。', en: 'The batch enters the still; heat rises as vapour.' },
  { a: 123.3, b: 128.4, zh: '塔顶冷凝成液，落进分水器，水和油分开。', en: 'Condensed at the top, then split in the decanter: water and oil.' },
  { a: 128.9, b: 133.8, zh: '分出来的料顺着左边，回精馏釜再蒸。', en: 'The separated liquid runs back down the left, to distil again.' },
  { a: 134.3, b: 139.4, zh: '按沸点先后，接进三只接收罐：低沸、原料、产品。', en: 'In boiling order, three receivers fill: low boiler, feedstock, product.' },
  { a: 139.9, b: 144.8, zh: '低沸的料回投料罐，再用一次。', en: 'The low boiler goes back and is used again.' },
  { a: 145.3, b: 149.6, zh: '釜残留在精馏釜里，是危废。', en: 'The residue stays in the still — hazardous waste.' },

  { a: 154.2, b: 159.4, zh: '安全生产，靠的不是一句口号。', en: 'Safe production is not a slogan.' },
  { a: 159.9, b: 164.8, zh: '而是每一台设备，都有自己那几道保护。', en: 'Each unit has its own layers of protection.' },
  { a: 165.3, b: 171.0, zh: '接下来，一台台看。', en: 'Let us look at them, one by one.' },

  { a: 172.0, b: 177.4, zh: '合成釜：DCS 和 SIS 一起盯住温度和压力。', en: 'The reactor: DCS and SIS both watch temperature and pressure.' },
  { a: 177.9, b: 183.6, zh: '一超限，DCS 先动手——停热水，开循环水。', en: 'Over the limit, the DCS acts first: stop the hot water, open the cooling.' },
  { a: 184.1, b: 189.6, zh: '还压不住，SIS 再切一次，一样把热拿掉。', en: 'Still rising, the SIS cuts again — the same heat removal.' },
  { a: 190.1, b: 195.6, zh: '中和釜放料到中转罐：液位一超，停进料、关进料阀。', en: 'The neutraliser feeds a transfer tank; high level stops the feed and shuts the valve.' },
  { a: 196.1, b: 201.6, zh: '精馏釜也有液位超限：停泵、关进料阀。', en: 'The still has a high-level trip too: stop the pump, close the feed.' },
  { a: 202.1, b: 207.6, zh: '温度超限：关蒸汽阀，开循环水。', en: 'High temperature: close the steam valve, open the cooling water.' },
  { a: 208.1, b: 213.6, zh: '精馏釜没有压力联锁——压力，靠温度管住。', en: 'The still has no pressure interlock — pressure is held by temperature.' },

  { a: 219.0, b: 224.2, zh: '这些保护平时看不见，出事才显出来。', en: 'These protections are invisible — until something goes wrong.' },
  { a: 224.7, b: 229.8, zh: '可它们从不停工，一直守着。', en: 'But they never rest; they keep watch.' },
  { a: 230.3, b: 236.0, zh: '安全生产，就是每一个环节都符合规范。', en: 'Safe production: every link meets the standard.' },
  { a: 236.5, b: 240.0, zh: '回到那口釜——热还在加，但它被看得稳稳当当。', en: 'Back to the vessel: the heat is on, and it is watched, steady.' },
];

const go = (n, fr, t) => { const f = window.CH && window.CH[n]; if (f) f(fr, t); };

VK.film({
  dur: T.end, theme: 'night', meta: { title: '安全生产' },
  draw(fr, t) {
    fr.look.bgo = { stars: K.dips(t, DIPS, .5), core: 1 };
    K.chapterMark(fr, t, MARKS, T.end);

    if (t < MARK.c + .6) go('prologue', fr, t);                        // 00 序 0–20
    if (t >= 19.6) go('title', fr, t);                                  // 片名 20–26.5
    if (t >= MARK.c - .6 && t < MARK.s + .8) go('charge', fr, t);      // 01 装
    if (t >= MARK.s - .8 && t < MARK.sp + .8) go('synth', fr, t);      // 02 合
    if (t >= MARK.sp - .8 && t < 116.4) go('split', fr, t);            // 03 分（提前淡出，把画面交给管道转场）
    if (t >= MARK.di - .6 && t < MARK.tx + .6) go('distill', fr, t);   // 04 馏
    if (t >= MARK.tx - .8 && t < MARK.il + .8) go('safe', fr, t);      // 05 安（文字画面）
    if (t >= MARK.il - .8 && t < MARK.ev + .8) go('interlock', fr, t); // 06 联锁
    if (t >= MARK.ev - .8 && t <= MARK.end + .4) go('elevate', fr, t); // 07 核
    if (t >= MARK.end - .6) go('tail', fr, t);                         // 片尾卡

    /* 转场：沿管道走到下一单元 */
    KT.pipeTravel(fr, ss(t, 116.0, 116.4) * (1 - ss(t, 117.5, 117.9)), 1);   // 中和 → 精馏
    KT.pipeTravel(fr, ss(t, 152.2, 152.6) * (1 - ss(t, 153.5, 153.9)), -1);  // 精馏 → 文字画面

    K.subs(fr, t, SUBS, 'night');                                     // 字幕永远最后画
  },
});
})();
