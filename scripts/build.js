#!/usr/bin/env node
// 把 JSON 数据打包成前端可直接 <script> 加载的全局变量文件，
// 这样 github pages 与本地 file:// 双击打开都能正常显示。
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'data');

function readJSON(name) {
  return JSON.parse(fs.readFileSync(path.join(dataDir, name), 'utf8'));
}

const library = readJSON('quotes.json');
const daily = readJSON('daily.json');

const quotesJS = 'window.QUOTE_LIBRARY = ' + JSON.stringify(library, null, 2) + ';\n';
const dailyJS = 'window.DAILY_QUOTES = ' + JSON.stringify(daily, null, 2) + ';\n';

fs.writeFileSync(path.join(dataDir, 'quotes.js'), quotesJS);
fs.writeFileSync(path.join(dataDir, 'daily.js'), dailyJS);

console.log('[build] data/quotes.js  <- data/quotes.json (' + library.quotes.length + ' 条)');
console.log('[build] data/daily.js   <- data/daily.json (' + Object.keys(daily).length + ' 天)');
