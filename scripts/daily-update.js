#!/usr/bin/env node
// 每日语录更新（一年不重复版）
// 索引 = (当天 - 基准日) mod 库容量。库容量 > 366，故任意连续一年内索引绝不重复。
// 可重复运行（幂等）：当天已有记录则跳过。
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
const pool = library.quotes;
const total = pool.length; // 库容量，> 366（当前 413）
const baseDay = dayNumber(library.meta.baseDate);

const todayKey = keyOf(new Date());
if (daily[todayKey]) {
  console.log('[daily] ' + todayKey + ' 已有语录，跳过。');
  console.log('  ' + daily[todayKey].text + ' —— ' + daily[todayKey].source);
  process.exit(0);
}

const index = ((dayNumber(todayKey) - baseDay) % total + total) % total;
const chosen = pool[index];

daily[todayKey] = {
  id: chosen.id,
  theme: chosen.theme,
  tone: chosen.tone,
  text: chosen.text,
  source: chosen.source,
  curated: true,
  index: index
};

fs.writeFileSync(path.join(dataDir, 'daily.json'), JSON.stringify(daily, null, 2) + '\n');
fs.writeFileSync(path.join(dataDir, 'quotes.js'), 'window.QUOTE_LIBRARY = ' + JSON.stringify(library, null, 2) + ';\n');
fs.writeFileSync(path.join(dataDir, 'daily.js'), 'window.DAILY_QUOTES = ' + JSON.stringify(daily, null, 2) + ';\n');

console.log('[daily] ' + todayKey + ' 今日语录已生成（库内序号 ' + (index + 1) + '/' + total + '）：');
console.log('  ' + chosen.text);
console.log('  —— ' + chosen.source);
