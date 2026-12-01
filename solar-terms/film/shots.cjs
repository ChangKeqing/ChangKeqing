// The film's shot list: a 4 s hook, 24 terms of 2 s each (one bar of the 120 bpm score), a 4 s ending.
const ORDER = ['lichun', 'yushui', 'jingzhe', 'chunfen', 'qingming', 'guyu', 'lixia', 'xiaoman', 'mangzhong', 'xiazhi', 'xiaoshu', 'dashu',
  'liqiu', 'chushu', 'bailu', 'qiufen', 'hanlu', 'shuangjiang', 'lidong', 'xiaoxue', 'daxue', 'dongzhi', 'xiaohan', 'dahan'];
const SHOTS = [{ term: 'qiufen', cap: 'intro', len: 4, move: 0 }, ...ORDER.map((term, i) => ({ term, cap: 'term', len: 2, move: i % 4 })), { term: 'dongzhi', cap: 'outro', len: 4, move: 3 }];
module.exports = { SHOTS, ORDER };
