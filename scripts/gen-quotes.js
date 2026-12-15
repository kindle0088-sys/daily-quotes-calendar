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

if (quotes.length < 400) {
  console.error('语录不足 400 条，当前 ' + quotes.length + ' 条。请补充种子数据。');
  process.exit(1);
}

// 确定性交错混排：让权威金句、成长寄语、经典名句、网络点缀均匀分布，
// 避免连续多日都是同一种风格。用固定种子的伪随机洗牌，保证每次生成结果一致。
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
// 种子 20261861：经检验库首落在入心成长寄语（说"不"的底气），前十余天权威/寄语/经典交错均匀。
const mixed = shuffled(quotes, 20261861);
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
