// 二十四节气立体书 · the 24 pages: the words, the dates and the 七十二候 of each term. scene.js builds the page named
// by ?term= (or the one nearest today) from one of four seasonal base worlds, dressed for that term.
//
// PAPER SPEC (shared)
// BRIEF   a Chinese 二十四节气 pop-up book, 24 pages, one south-of-the-Yangtze village (粉墙黛瓦) through the year;
//         each page its own palette, light, weather, field and landmark; a page turn folds the world flat and the
//         next one rises
// SUBJECT the same village path through the year; the reader looks first at each page's landmark
// STOCK   cream cardstock, quiet fibre; the ground a watercolour sheet
// LENS    fov 28, pitch 47, sharp band ~40 %, big blurred trees across the bottom edge
// LAYOUT  a stone-slab path from bottom right to top left (the leading line), three whitewashed houses on its left,
//         the page's water and fields on its right, groups of 4-7 different pieces, clearings outside the sharp band
// MOTION  hinges only; rise 8-15 % overshoot; the page turn = the world folds flat in reverse, then the next rises
// SOUND   paper flaps only (one per fold); the video adds a felt-piano score
// BANNED  sky, horizon, book edge in the 3D view; grey shadows; flat fills; stamped clones; colours from the example
export const TERMS = {
  lichun: { name: '立春', pinyin: 'Lìchūn', en: 'Start of Spring', month: 2, day: 4, hou: ['东风解冻', '蛰虫始振', '鱼陟负冰'],
    line: '春打六九头，鞭牛迎新岁', note: '冰河初融，柳芽新绿；村口鞭春牛，迎一年农事。', tag: '鞭春牛' },
  yushui: { name: '雨水', pinyin: 'Yǔshuǐ', en: 'Rain Water', month: 2, day: 19, hou: ['獭祭鱼', '鸿雁来', '草木萌动'],
    line: '好雨知时节，当春乃发生', note: '冰雪化作春雨，撑一把油纸伞走过石板路。', tag: '春雨润物' },
  jingzhe: { name: '惊蛰', pinyin: 'Jīngzhé', en: 'Awakening of Insects', month: 3, day: 5, hou: ['桃始华', '仓庚鸣', '鹰化为鸠'],
    line: '春雷响，万物长', note: '一声春雷惊醒百虫，桃花开满枝头，耕牛下田。', tag: '春雷惊百虫' },
  chunfen: { name: '春分', pinyin: 'Chūnfēn', en: 'Spring Equinox', month: 3, day: 20, hou: ['玄鸟至', '雷乃发声', '始电'],
    line: '春分到，蛋儿俏', note: '昼夜平分。油菜花金黄一片，孩子们放起了风筝。', tag: '油菜花开放风筝' },
  qingming: { name: '清明', pinyin: 'Qīngmíng', en: 'Pure Brightness', month: 4, day: 4, hou: ['桐始华', '田鼠化为鴽', '虹始见'],
    line: '清明时节雨纷纷', note: '细雨如丝，杨柳青青；踏青插柳，做一笼青团。', tag: '细雨踏青' },
  guyu: { name: '谷雨', pinyin: 'Gǔyǔ', en: 'Grain Rain', month: 4, day: 20, hou: ['萍始生', '鸣鸠拂其羽', '戴胜降于桑'],
    line: '谷雨前后，种瓜点豆', note: '雨生百谷。茶山一片新绿，采茶人背着竹篓，牡丹开了。', tag: '采新茶' },
  lixia: { name: '立夏', pinyin: 'Lìxià', en: 'Start of Summer', month: 5, day: 5, hou: ['蝼蝈鸣', '蚯蚓出', '王瓜生'],
    line: '立夏吃蛋，石头踩烂', note: '绿荫渐浓，麦苗青青；孩子胸前挂着立夏蛋。', tag: '立夏蛋' },
  xiaoman: { name: '小满', pinyin: 'Xiǎomǎn', en: 'Grain Buds', month: 5, day: 21, hou: ['苦菜秀', '靡草死', '麦秋至'],
    line: '小满不满，麦有一险', note: '麦粒渐满未满；桑葚紫了，蚕宝宝正吃桑叶。', tag: '麦穗渐满' },
  mangzhong: { name: '芒种', pinyin: 'Mángzhòng', en: 'Grain in Ear', month: 6, day: 5, hou: ['螳螂生', '鵙始鸣', '反舌无声'],
    line: '芒种芒种，忙收忙种', note: '一边收麦，一边插秧，田里最忙的时候。', tag: '收麦插秧' },
  xiazhi: { name: '夏至', pinyin: 'Xiàzhì', en: 'Summer Solstice', month: 6, day: 21, hou: ['鹿角解', '蜩始鸣', '半夏生'],
    line: '夏至日长，荷风送香', note: '一年中白昼最长的一天。荷塘花开，蜻蜓立上头。', tag: '荷风送香' },
  xiaoshu: { name: '小暑', pinyin: 'Xiǎoshǔ', en: 'Minor Heat', month: 7, day: 7, hou: ['温风至', '蟋蟀居壁', '鹰始挚'],
    line: '小暑一声雷，倒转做黄梅', note: '热风吹来，田边的西瓜熟了，切一牙最解暑。', tag: '西瓜熟了' },
  dashu: { name: '大暑', pinyin: 'Dàshǔ', en: 'Major Heat', month: 7, day: 22, hou: ['腐草为萤', '土润溽暑', '大雨时行'],
    line: '大暑纳凉，萤火点点', note: '一年最热时。夜里坐在塘边乘凉，萤火虫飞过荷叶。', tag: '萤火纳凉' },
  liqiu: { name: '立秋', pinyin: 'Lìqiū', en: 'Start of Autumn', month: 8, day: 7, hou: ['凉风至', '白露降', '寒蝉鸣'],
    line: '早上立了秋，晚上凉飕飕', note: '稻子开始泛黄，第一片叶子落下；啃一口西瓜，叫“啃秋”。', tag: '啃秋' },
  chushu: { name: '处暑', pinyin: 'Chǔshǔ', en: 'End of Heat', month: 8, day: 23, hou: ['鹰乃祭鸟', '天地始肃', '禾乃登'],
    line: '处暑出伏，秋凉始至', note: '暑气至此而止。傍晚荷塘放河灯，一盏盏漂远。', tag: '放河灯' },
  bailu: { name: '白露', pinyin: 'Báilù', en: 'White Dew', month: 9, day: 7, hou: ['鸿雁来', '玄鸟归', '群鸟养羞'],
    line: '蒹葭苍苍，白露为霜', note: '清晨草叶挂满露水，白鹭立在水边，大雁南飞。', tag: '白鹭立水边' },
  qiufen: { name: '秋分', pinyin: 'Qiūfēn', en: 'Autumn Equinox', month: 9, day: 23, hou: ['雷始收声', '蛰虫坯户', '水始涸'],
    line: '秋分昼夜平，稻熟柿子红', note: '昼夜等长。金色稻田开镰，稻垛成堆，柿子挂满枝头。', tag: '稻熟丰收' },
  hanlu: { name: '寒露', pinyin: 'Hánlù', en: 'Cold Dew', month: 10, day: 8, hou: ['鸿雁来宾', '雀入大水为蛤', '菊有黄华'],
    line: '寒露菊芳，枫叶初红', note: '露水渐寒，菊花盛开，枫叶染红了村口。', tag: '菊黄枫红' },
  shuangjiang: { name: '霜降', pinyin: 'Shuāngjiàng', en: "Frost's Descent", month: 10, day: 23, hou: ['豺乃祭兽', '草木黄落', '蛰虫咸俯'],
    line: '霜降摘柿子，不怕牙齿冻', note: '清晨地上结了白霜，柿子树叶落尽，屋前晒满柿饼。', tag: '晒柿饼' },
  lidong: { name: '立冬', pinyin: 'Lìdōng', en: 'Start of Winter', month: 11, day: 7, hou: ['水始冰', '地始冻', '雉入大水为蜃'],
    line: '立冬补冬，补嘴空', note: '树叶落尽，水面初冰；家家收白菜、堆柴火，准备过冬。', tag: '收菜过冬' },
  xiaoxue: { name: '小雪', pinyin: 'Xiǎoxuě', en: 'Minor Snow', month: 11, day: 22, hou: ['虹藏不见', '天气上升地气下降', '闭塞而成冬'],
    line: '小雪腌菜，大雪腌肉', note: '初雪轻轻落下，薄薄一层；屋前摆开腌菜缸。', tag: '初雪腌菜' },
  daxue: { name: '大雪', pinyin: 'Dàxuě', en: 'Major Snow', month: 12, day: 7, hou: ['鹖鴠不鸣', '虎始交', '荔挺出'],
    line: '瑞雪兆丰年', note: '大雪纷飞，村子盖上厚厚的白被，孩子们打雪仗、堆雪人。', tag: '打雪仗' },
  dongzhi: { name: '冬至', pinyin: 'Dōngzhì', en: 'Winter Solstice', month: 12, day: 21, hou: ['蚯蚓结', '麋角解', '水泉动'],
    line: '冬至大如年，围炉吃汤圆', note: '一年中黑夜最长的一天。雪落村庄，红灯高挂，屋里亮起暖灯。', tag: '冬至大如年' },
  xiaohan: { name: '小寒', pinyin: 'Xiǎohán', en: 'Minor Cold', month: 1, day: 5, hou: ['雁北乡', '鹊始巢', '雉始雊'],
    line: '小寒大寒，冷成冰团', note: '池塘冻成冰场，红梅蜡梅在雪中开放。', tag: '踏雪寻梅' },
  dahan: { name: '大寒', pinyin: 'Dàhán', en: 'Major Cold', month: 1, day: 20, hou: ['鸡始乳', '征鸟厉疾', '水泽腹坚'],
    line: '过了大寒，又是一年', note: '一年最冷的时候，也是年味最浓的时候：贴春联、挂灯笼、放鞭炮。', tag: '年味正浓' },
};
export const ORDER = ['lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu', 'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu',
  'liqiu', 'chushu', 'bailu', 'qiufen', 'hanlu', 'shuangjiang', 'lidong', 'xiaoxue', 'daxue', 'dongzhi', 'xiaohan', 'dahan'];
ORDER.forEach((k, i) => { TERMS[k].order = i + 1; TERMS[k].season = ['春', '夏', '秋', '冬'][Math.floor(i / 6)]; });
export const SEASONS = [['春', 'lichun'], ['夏', 'lixia'], ['秋', 'liqiu'], ['冬', 'lidong']];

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
