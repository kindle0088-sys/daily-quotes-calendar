#!/usr/bin/env node
// 从 data/parts/*.txt 生成 data/quotes.json
// 每行格式：主题|语气|文本|出处
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const partsDir = path.join(root, 'data', 'parts');
const files = fs.readdirSync(partsDir).filter(f => /^part\d+\.txt$/.test(f)).sort();

const seen = new Set();
const quotes = [];
let dup = 0;
for (const file of files) {
  const lines = fs.readFileSync(path.join(partsDir, file), 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const s = line.trim();
    if (!s) continue;
    const parts = s.split('|');
    if (parts.length !== 4) {
      console.error('格式错误 (' + file + '): ' + s);
      process.exit(1);
    }
    const [theme, tone, text, source] = parts.map(x => x.trim());
    if (seen.has(text)) { dup++; continue; }
    seen.add(text);
    quotes.push({ id: quotes.length + 1, theme, tone, text, source });
  }
}

// ===== 配比控制：成长寄语 85%，其它（名人名言/诗句/权威金句等）15% =====
const GROWTH_RATIO = 0.85;
const growth = quotes.filter(q => q.source === '成长寄语');
const others = quotes.filter(q => q.source !== '成长寄语');

// 其它 15% 内部再均衡：权威媒体、名人名言、古籍诗词各占约 1/3，网络流行语少量点缀。
function category(q) {
  const s = q.source;
  if (/习近平|人民日报|新华社|人民网/.test(s)) return 'official';
  if (/罗翔|龙应台|刘瑜|黄国平|张桂梅|鲁迅|高尔基|爱因斯坦|培根|歌德|尼采|雨果|马克思|毛泽东|周恩来|陶行知|华罗庚|董宇辉|杨绛|古典|徐悲鸿|达尔文|卢梭|萧伯纳|海明威|马克·吐温|康德|亚里士多德|爱迪生|郭沫若/.test(s)) return 'people';
  if (s === '网络流行语') return 'web';
  return 'classic'; // 古籍、诗词、谚语
}
// 确定性洗牌，保证每次结果一致。
function shuffled(arr, seed) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const keepOthers = Math.round(growth.length * (1 - GROWTH_RATIO) / GROWTH_RATIO);
const groups = { official: [], people: [], classic: [], web: [] };
shuffled(others, 778899).forEach(q => groups[category(q)].push(q));
// 名额：官方约 1/3，名人约 1/3，经典约 1/3，网络语固定 8 条点缀。
const webQuota = Math.min(8, groups.web.length);
const remain = keepOthers - webQuota;
const perGroup = Math.floor(remain / 3);
const selectedOthers = []
  .concat(groups.official.slice(0, perGroup + (remain % 3)))
  .concat(groups.people.slice(0, perGroup))
  .concat(groups.classic.slice(0, perGroup))
  .concat(groups.web.slice(0, webQuota));
const selected = growth.concat(selectedOthers);

if (selected.length < 400) {
  console.error('语录不足 400 条，当前 ' + selected.length + ' 条。请补充种子数据。');
  process.exit(1);
}

const growthCount = selected.filter(q => q.source === '成长寄语').length;
console.log('[gen] 配比: 成长寄语 ' + growthCount + ' (' + (growthCount / selected.length * 100).toFixed(1) + '%) / 其它 ' + (selected.length - growthCount));

// 确定性交错混排：让成长寄语与名言诗句交错，避免连续多日都是同一类。
// 种子 20261265：85% 配比下库首落在入心成长寄语，前十余天其它类型穿插最均匀。
const mixed = shuffled(selected, 20261265);
mixed.forEach((q, i) => { q.id = i + 1; });
quotes.length = 0;
Array.prototype.push.apply(quotes, mixed);
console.log('[gen] 已按固定种子交错混排，风格均匀分布');

const out = {
  meta: {
    title: '每日正能量语录库',
    description: '为初中生精选的正能量语录，均标注出处。权威金句与成长寄语交错混排，一天一条；一年（366 天）内不重复。',
    total: quotes.length,
    baseDate: '2026-12-15',
    themes: ['勤学', '惜时', '自律', '坚韧', '善良'],
    tones: ['温暖鼓励', '简洁有力', '轻松幽默']
  },
  quotes
};

fs.writeFileSync(path.join(root, 'data', 'quotes.json'), JSON.stringify(out, null, 2) + '\n');
console.log('[gen] 读取文件 ' + files.length + ' 个');
console.log('[gen] 去重 ' + dup + ' 条');
console.log('[gen] 生成语录 ' + quotes.length + ' 条 -> data/quotes.json');

const byTheme = {}, byTone = {};
quotes.forEach(q => { byTheme[q.theme] = (byTheme[q.theme] || 0) + 1; byTone[q.tone] = (byTone[q.tone] || 0) + 1; });
console.log('[gen] 主题分布: ' + JSON.stringify(byTheme));
console.log('[gen] 语气分布: ' + JSON.stringify(byTone));
