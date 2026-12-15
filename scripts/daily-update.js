#!/usr/bin/env node
// 每日语录更新：按"主题每日轮换 × 语气周期轮换"从已核实语录库选取一条，
// 写入 data/daily.json 并重新生成前端数据文件。可重复运行（幂等）。
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');
const readJSON = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));

function pad(n) { return n < 10 ? '0' + n : '' + n; }
function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function dayNumber(str) {
  const p = str.split('-');
  return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
}

const library = readJSON('quotes.json');
const daily = readJSON('daily.json');
const themes = library.meta.themes;
const tones = library.meta.tones;
const pool = library.quotes;

const todayKey = keyOf(new Date());
if (daily[todayKey]) {
  console.log('[daily] ' + todayKey + ' 已有语录，跳过。');
  console.log('  ' + daily[todayKey].text + ' —— ' + daily[todayKey].source);
  process.exit(0);
}

const n = dayNumber(todayKey);
const theme = themes[((n % themes.length) + themes.length) % themes.length];
const tone = tones[((Math.floor(n / themes.length) % tones.length) + tones.length) % tones.length];

// 最近 14 天用过的 id，尽量避开
const recent = new Set();
for (let i = 1; i <= 14; i++) {
  const k = keyOf(new Date(Date.now() - i * 86400000));
  if (daily[k]) recent.add(daily[k].id);
}

let candidates = pool.filter(q => q.theme === theme && q.tone === tone && !recent.has(q.id));
if (!candidates.length) candidates = pool.filter(q => q.theme === theme && !recent.has(q.id));
if (!candidates.length) candidates = pool.filter(q => !recent.has(q.id));
if (!candidates.length) candidates = pool.slice();

const chosen = candidates[((n % candidates.length) + candidates.length) % candidates.length];
daily[todayKey] = {
  id: chosen.id,
  theme: chosen.theme,
  tone: chosen.tone,
  text: chosen.text,
  source: chosen.source,
  curated: true
};

fs.writeFileSync(path.join(dataDir, 'daily.json'), JSON.stringify(daily, null, 2) + '\n');
fs.writeFileSync(path.join(dataDir, 'quotes.js'), 'window.QUOTE_LIBRARY = ' + JSON.stringify(library, null, 2) + ';\n');
fs.writeFileSync(path.join(dataDir, 'daily.js'), 'window.DAILY_QUOTES = ' + JSON.stringify(daily, null, 2) + ';\n');

console.log('[daily] ' + todayKey + ' 今日语录已生成：');
console.log('  主题：' + chosen.theme + ' | 语气：' + chosen.tone);
console.log('  ' + chosen.text);
console.log('  —— ' + chosen.source);
