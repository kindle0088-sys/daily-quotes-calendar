(function () {
  'use strict';

  var LIB = window.QUOTE_LIBRARY || { meta: {}, quotes: [] };
  var DAILY = window.DAILY_QUOTES || {};
  var POOL = LIB.quotes || [];

  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  var today = new Date();
  var todayKey = keyOf(today);
  var todayNum = dayNumber(todayKey);
  var viewYear = today.getFullYear();
  var viewMonth = today.getMonth(); // 0-11
  var selectedKey = todayKey;

  var el = {
    grid: document.getElementById('calendarGrid'),
    monthTitle: document.getElementById('monthTitle'),
    todayLabel: document.getElementById('todayLabel'),
    themeTag: document.getElementById('themeTag'),
    quoteDate: document.getElementById('quoteDate'),
    quoteText: document.getElementById('quoteText'),
    quoteSource: document.getElementById('quoteSource'),
    quoteContent: document.getElementById('quoteContent'),
    lockedPanel: document.getElementById('lockedPanel'),
    lockedDate: document.getElementById('lockedDate')
  };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayNumber(str) {
    var p = str.split('-');
    return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }
  function isFuture(dateKey) { return dayNumber(dateKey) > todayNum; }

  // 一年不重复：索引 = (当天 - 基准日) mod 库容量（> 366）。
  // 未来日期一律不返回语录——即便已预生成在库里，也保持"待揭晓"。
  var TOTAL = POOL.length;
  var BASE = dayNumber(LIB.meta.baseDate || '2026-12-15');
  function quoteFor(dateKey) {
    if (isFuture(dateKey)) return null;
    if (DAILY[dateKey]) return DAILY[dateKey];
    if (!TOTAL) return null;
    var index = ((dayNumber(dateKey) - BASE) % TOTAL + TOTAL) % TOTAL;
    return POOL[index];
  }

  function fullDateLabel(dateKey) {
    var p = dateKey.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '月' + (+p[2]) + '日 · 星期' + WEEK[d.getDay()];
  }

  function makeCell(text, cls) {
    var cell = document.createElement('div');
    cell.className = 'day ' + cls;
    cell.textContent = text;
    return cell;
  }

  function renderCalendar() {
    el.monthTitle.textContent = viewYear + '年' + (viewMonth + 1) + '月';
    el.grid.innerHTML = '';

    var first = new Date(viewYear, viewMonth, 1);
    var startOffset = (first.getDay() + 6) % 7; // 周一为一周起点
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    var cells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    for (var i = 0; i < cells; i++) {
      var dayNum = i - startOffset + 1;

      if (dayNum < 1) {
        var prevDate = new Date(viewYear, viewMonth, dayNum);
        el.grid.appendChild(makeCell(prevDate.getDate(), 'other empty'));
        continue;
      }
      if (dayNum > daysInMonth) {
        var nextDate = new Date(viewYear, viewMonth, dayNum);
        el.grid.appendChild(makeCell(nextDate.getDate(), 'other empty'));
        continue;
      }

      var d = new Date(viewYear, viewMonth, dayNum);
      var k = keyOf(d);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day';
      btn.textContent = dayNum;
      btn.dataset.key = k;
      if (k === todayKey) btn.classList.add('today');
      if (k === selectedKey) btn.classList.add('selected');

      var future = isFuture(k);
      if (future) {
        btn.classList.add('future');
      } else {
        // 今天及过去的每一天都可查看（库内记录优先，否则按索引兜底）
        var dot = document.createElement('span');
        dot.className = 'day-dot';
        btn.appendChild(dot);
      }

      (function (key) {
        btn.addEventListener('click', function () {
          selectedKey = key;
          renderCalendar();
          renderQuote();
        });
      })(k);
      el.grid.appendChild(btn);
    }
  }

  function renderQuote() {
    // 未来日期：隐藏真实语录，展示神秘占位
    if (isFuture(selectedKey)) {
      el.quoteContent.hidden = true;
      el.lockedPanel.hidden = false;
      el.lockedDate.textContent = fullDateLabel(selectedKey);
      // 清空正文节点，避免真实语录以任何形式残留在页面上
      el.themeTag.textContent = '';
      el.quoteText.textContent = '';
      el.quoteSource.textContent = '';
      return;
    }

    el.quoteContent.hidden = false;
    el.lockedPanel.hidden = true;

    var q = quoteFor(selectedKey);
    if (!q) {
      el.quoteText.textContent = '语录库加载中，请刷新页面。';
      return;
    }
    el.themeTag.textContent = q.theme || '成长';
    el.quoteDate.textContent = selectedKey === todayKey
      ? '今天 · ' + fullDateLabel(selectedKey)
      : fullDateLabel(selectedKey);
    el.quoteText.textContent = q.text;
    el.quoteSource.textContent = q.source || '佚名';
  }

  document.getElementById('prevMonth').addEventListener('click', function () {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar();
  });
  document.getElementById('nextMonth').addEventListener('click', function () {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
  });
  document.getElementById('backToday').addEventListener('click', function () {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    selectedKey = todayKey;
    renderCalendar();
    renderQuote();
  });

  el.todayLabel.textContent = fullDateLabel(todayKey);
  renderCalendar();
  renderQuote();
})();
