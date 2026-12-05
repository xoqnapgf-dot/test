/* ==========================================================================
   汪吧战力体系档案馆 · 交互脚本（零依赖）
   1) 亮/暗主题切换，localStorage 记住
   2) 表格筛选：分类 chip + 关键词搜索 + 「显示低量级」开关
   ========================================================================== */
(function () {
  var THEME_KEY = 'wangba-archive-theme';
  var root = document.documentElement;

  function paintToggle(theme) {
    var btn = document.getElementById('themeBtn');
    if (!btn) return;
    var txt = btn.querySelector('.txt');
    var ico = btn.querySelector('.ico');
    if (txt) txt.textContent = theme === 'dark' ? '亮色' : '暗色';
    if (ico) ico.textContent = theme === 'dark' ? '☀' : '☾';
    btn.setAttribute('title', theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式');
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    paintToggle(theme);
  }

  var saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
  if (saved !== 'dark' && saved !== 'light') {
    var prefersDark = false;
    try { prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { prefersDark = false; }
    saved = prefersDark ? 'dark' : 'light';
  }
  applyTheme(saved);

  document.addEventListener('DOMContentLoaded', function () {
    paintToggle(root.getAttribute('data-theme'));

    var btn = document.getElementById('themeBtn');
    if (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* 隐身模式下忽略 */ }
      });
    }

    var boxes = document.querySelectorAll('[data-filter]');
    for (var i = 0; i < boxes.length; i++) initFilter(boxes[i]);
  });

  function initFilter(box) {
    var chips = Array.prototype.slice.call(box.querySelectorAll('.chip[data-cat]'));
    var input = box.querySelector('input[data-search]');
    var lowToggle = box.querySelector('[data-toggle-low]');
    var rows = Array.prototype.slice.call(box.querySelectorAll('[data-row]'));
    var blocks = Array.prototype.slice.call(box.querySelectorAll('[data-block]'));
    var counter = box.querySelector('[data-count]');
    var empty = box.querySelector('[data-empty]');
    var active = '*';

    function norm(s) { return (s || '').toLowerCase().replace(/\s+/g, ' '); }

    function run() {
      var q = norm(input ? input.value : '');
      var showLow = !lowToggle || lowToggle.checked;
      var shown = 0;
      var hiddenLow = 0;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var cat = r.getAttribute('data-cat') || '';
        var isLow = r.hasAttribute('data-low');
        var okLow = showLow || !isLow;
        var okCat = active === '*' || cat === active;
        var okText = !q || norm(r.textContent).indexOf(q) >= 0;
        var ok = okLow && okCat && okText;
        r.hidden = !ok;
        if (ok) shown++;
        if (!showLow && isLow) hiddenLow++;
      }
      for (var j = 0; j < blocks.length; j++) {
        var b = blocks[j];
        var inner = b.querySelectorAll('[data-row]');
        var any = false;
        for (var k = 0; k < inner.length; k++) {
          if (!inner[k].hidden) { any = true; break; }
        }
        b.hidden = !any;
      }
      for (var ci = 0; ci < chips.length; ci++) {
        if (chips[ci].hasAttribute('data-low')) chips[ci].hidden = !showLow;
      }
      if (!showLow) {
        var activeChip = chips.filter(function (x) { return x.getAttribute('data-cat') === active; })[0];
        if (activeChip && activeChip.hasAttribute('data-low')) {
          active = '*';
          for (var cj = 0; cj < chips.length; cj++) {
            chips[cj].setAttribute('aria-pressed', chips[cj].getAttribute('data-cat') === '*' ? 'true' : 'false');
          }
        }
      }
      if (counter) {
        var unit = counter.getAttribute('data-unit') || '条';
        var txt = '显示 ' + shown + ' / ' + rows.length + ' ' + unit;
        if (hiddenLow > 0) txt += '（已折叠低量级 ' + hiddenLow + ' ' + unit + '）';
        counter.textContent = txt;
      }
      if (empty) empty.classList.toggle('on', shown === 0);
    }

    for (var c = 0; c < chips.length; c++) {
      chips[c].addEventListener('click', function () {
        active = this.getAttribute('data-cat');
        if (this.hasAttribute('data-low') && lowToggle && !lowToggle.checked) {
          lowToggle.checked = true;
        }
        for (var m = 0; m < chips.length; m++) {
          chips[m].setAttribute('aria-pressed', chips[m] === this ? 'true' : 'false');
        }
        run();
      });
      chips[c].setAttribute('aria-pressed', chips[c].getAttribute('data-cat') === '*' ? 'true' : 'false');
    }

    if (lowToggle) lowToggle.addEventListener('change', run);

    if (input) {
      input.addEventListener('input', run);
      input.addEventListener('search', run);
      document.addEventListener('keydown', function (ev) {
        if (ev.key === '/' && document.activeElement !== input && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
          ev.preventDefault();
          input.focus();
        }
      });
    }

    run();
  }

  /* ---------------- 导航条：可滚提示 ---------------- */
  (function initNavHint() {
    var nav = document.querySelector('.site-nav');
    if (!nav) return;
    function sync() {
      var canScroll = nav.scrollWidth - nav.clientWidth > 2;
      var atEnd = nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 2;
      if (!canScroll || atEnd) nav.classList.add('is-at-end');
      else nav.classList.remove('is-at-end');
    }
    sync();
    nav.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    /* 当前页导航项滚进视野 */
    var cur = nav.querySelector('[aria-current="page"]');
    if (cur && cur.scrollIntoView) {
      try { cur.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    }
  })();

})();
