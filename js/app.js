(function () {
  'use strict';

  var LIB = window.QUOTE_LIBRARY || { meta: {}, quotes: [] };
  var DAILY = window.DAILY_QUOTES || {};
  var POOL = LIB.quotes || [];
  var THEMES = LIB.meta.themes || ['勤学', '惜时', '自律', '坚韧', '善良'];

  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  var today = new Date();
  var todayKey = keyOf(today);
  var viewYear = today.getFullYear();
  var viewMonth = today.getMonth(); // 0-11
  var selectedKey = todayKey;

  var el = {
    grid: document.getElementById('calendarGrid'),
    monthTitle: document.getElementById('monthTitle'),
    todayLabel: document.getElementById('todayLabel'),
    themeTag: document.getElementById('themeTag'),
    toneTag: document.getElementById('toneTag'),
    quoteDate: document.getElementById('quoteDate'),
    quoteText: document.getElementById('quoteText'),
    quoteSource: document.getElementById('quoteSource')
  };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function dayNumber(str) {
    var p = str.split('-');
    return Math.floor(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000);
  }

  // 稳定伪随机：同一天永远得到同一条语录；优先使用人工精选的每日语录。
  function quoteFor(dateKey) {
    if (DAILY[dateKey]) return DAILY[dateKey];
    if (!POOL.length) return null;
    var n = dayNumber(dateKey);
    var theme = THEMES[((n % THEMES.length) + THEMES.length) % THEMES.length];
    var inTheme = POOL.filter(function (q) { return q.theme === theme; });
    var list = inTheme.length ? inTheme : POOL;
    return list[((n % list.length) + list.length) % list.length];
  }

  function fullDateLabel(dateKey) {
    var p = dateKey.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '月' + (+p[2]) + '日 · 星期' + WEEK[d.getDay()];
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
      var cell = document.createElement('div');
      cell.className = 'day';
      cell.setAttribute('role', 'gridcell');

      if (dayNum < 1) {
        var prevDate = new Date(viewYear, viewMonth, dayNum);
        cell.classList.add('other', 'empty');
        cell.textContent = prevDate.getDate();
      } else if (dayNum > daysInMonth) {
        var nextDate = new Date(viewYear, viewMonth, dayNum);
        cell.classList.add('other', 'empty');
        cell.textContent = nextDate.getDate();
      } else {
        var d = new Date(viewYear, viewMonth, dayNum);
        var k = keyOf(d);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'day';
        btn.textContent = dayNum;
        btn.dataset.key = k;
        if (k === todayKey) btn.classList.add('today');
        if (k === selectedKey) btn.classList.add('selected');
        if (DAILY[k]) {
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
        cell = btn;
      }
      if (cell.className.indexOf('empty') !== -1) el.grid.appendChild(cell);
      else if (cell.tagName === 'BUTTON') el.grid.appendChild(cell);
      else el.grid.appendChild(cell);
    }
  }

  function renderQuote() {
    var q = quoteFor(selectedKey);
    if (!q) {
      el.quoteText.textContent = '语录库加载中，请刷新页面。';
      return;
    }
    el.themeTag.textContent = q.theme || '成长';
    el.toneTag.textContent = q.tone || '温暖鼓励';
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
