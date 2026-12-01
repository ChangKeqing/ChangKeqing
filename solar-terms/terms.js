// 二十四节气立体书 · the four pages: 立春 / 夏至 / 秋分 / 冬至.
// Each page is one pop-up world printed in its own palette and light; this file holds the words, the dates and the
// paper spec of each page. scene.js builds the page named by ?term= (or the one nearest today).
//
// PAPER SPEC (shared)
// BRIEF   a Chinese 二十四节气 pop-up book, four pages, one south-of-the-Yangtze village (粉墙黛瓦) seen through the
//         year; each page its own season, light and life; a page turn folds the world flat and the next one rises
// SUBJECT the same village path through four seasons; the reader looks first at each page's landmark
//         (春牛 / 荷塘 / 柿子树和稻垛 / 雪人与红灯笼)
// STOCK   cream cardstock, quiet fibre; the ground a watercolour sheet
// LENS    fov 28, pitch 47, sharp band ~40 %, big blurred trees across the bottom edge
// LAYOUT  a stone-slab path from bottom right to top left (the leading line), three whitewashed houses on its left,
//         the page's water or field on its right, groups of 4-7 different pieces, clearings outside the sharp band
// MOTION  hinges only; rise 8-15 % overshoot; the page turn = the world folds flat in reverse, then the next rises
// SOUND   paper flaps only (one per fold), no music
// BANNED  sky, horizon, book edge in the 3D view; grey shadows; flat fills; stamped clones; colours from the example
export const TERMS = {
  lichun: {
    name: '立春', pinyin: 'Lìchūn', en: 'Start of Spring', month: 2, day: 4, order: 1,
    hou: ['东风解冻', '蛰虫始振', '鱼陟负冰'],
    line: '春打六九头，鞭牛迎新岁',
    note: '冰河初融，柳芽新绿，桃花初绽；村口鞭春牛，迎一年农事。',
  },
  xiazhi: {
    name: '夏至', pinyin: 'Xiàzhì', en: 'Summer Solstice', month: 6, day: 21, order: 10,
    hou: ['鹿角解', '蜩始鸣', '半夏生'],
    line: '夏至日长，荷风送香',
    note: '一年中白昼最长的一天。稻田水满，荷塘花开，蜻蜓立上头。',
  },
  qiufen: {
    name: '秋分', pinyin: 'Qiūfēn', en: 'Autumn Equinox', month: 9, day: 23, order: 16,
    hou: ['雷始收声', '蛰虫坯户', '水始涸'],
    line: '秋分昼夜平，稻熟柿子红',
    note: '昼夜等长。金色稻田开镰，稻垛成堆，柿子挂满枝头。',
  },
  dongzhi: {
    name: '冬至', pinyin: 'Dōngzhì', en: 'Winter Solstice', month: 12, day: 21, order: 22,
    hou: ['蚯蚓结', '麋角解', '水泉动'],
    line: '冬至大如年，围炉吃汤圆',
    note: '一年中黑夜最长的一天。雪落村庄，红灯高挂，屋里亮起暖灯。',
  },
};
export const ORDER = ['lichun', 'xiazhi', 'qiufen', 'dongzhi'];

/** The page nearest to a date (by day of year, wrapping round the new year). */
export function nearestTerm(date = new Date()) {
  const y = date.getFullYear(), doy = (m, d) => (Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5;
  const today = doy(date.getMonth() + 1, date.getDate());
  let best = ORDER[0], bestD = Infinity;
  for (const k of ORDER) {
    const t = doy(TERMS[k].month, TERMS[k].day), d = Math.min(Math.abs(t - today), 365 - Math.abs(t - today));
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}
