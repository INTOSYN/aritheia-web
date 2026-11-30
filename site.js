// Repository address: change it here once and every GitHub link on the site follows (data-repo = path suffix).
var REPO_URL = "https://github.com/INTOSYN/aritheia";
// Contact & private-beta address: change once here and all [data-mail] links and [data-copy-mail] buttons update.
var CONTACT_EMAIL = "levi@aritheia.com";

(function () {
  var root = document.documentElement;

  function store(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  // 1. Language: saved choice, else browser language.
  var langBtn = document.getElementById('lang-toggle');
  function setLang(lang) {
    root.lang = lang;
    if (langBtn) {
      langBtn.textContent = lang === 'zh' ? 'English' : '中文';
      langBtn.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }
    var b = document.body.dataset;
    if (b.titleZh && b.titleEn) document.title = lang === 'zh' ? b.titleZh : b.titleEn;
  }
  var lang = load('aritheia-lang');
  if (lang !== 'zh' && lang !== 'en') lang = (navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  setLang(lang);
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      var next = root.lang === 'zh' ? 'en' : 'zh';
      setLang(next);
      store('aritheia-lang', next);
    });
  }

  // 2. Theme: saved choice, else system setting.
  var themeBtn = document.getElementById('theme-toggle');
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      var en = themeBtn.querySelector('.en'), zh = themeBtn.querySelector('.zh');
      if (en) en.textContent = theme === 'dark' ? 'Light' : 'Dark';
      if (zh) zh.textContent = theme === 'dark' ? '浅色' : '深色';
    }
  }
  var theme = load('aritheia-theme');
  if (theme !== 'dark' && theme !== 'light') theme = mq && mq.matches ? 'dark' : 'light';
  setTheme(theme);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next);
      store('aritheia-theme', next);
    });
  }
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      if (!load('aritheia-theme')) setTheme(e.matches ? 'dark' : 'light');
    });
  }

  // 3. Mobile navigation drawer.
  var navToggle = document.getElementById('nav-toggle');
  var mobNav = document.getElementById('mobile-nav');
  if (navToggle && mobNav) {
    navToggle.addEventListener('click', function () {
      var open = mobNav.hidden;
      mobNav.hidden = !open;
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    Array.prototype.forEach.call(mobNav.querySelectorAll('a'), function (link) {
      link.addEventListener('click', function () {
        mobNav.hidden = true;
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Centralized email links & copy buttons driven by CONTACT_EMAIL.
  var addr = String(CONTACT_EMAIL || '').trim();
  if (addr) {
    Array.prototype.forEach.call(document.querySelectorAll('a[data-mail]'), function (el) {
      var kind = el.getAttribute('data-mail');
      var subj = kind === 'beta' ? '?subject=' + encodeURIComponent('Aritheia Private Beta') : '';
      el.href = 'mailto:' + addr + subj;
      if (el.hasAttribute('data-mail-text')) el.textContent = addr;
    });
    Array.prototype.forEach.call(document.querySelectorAll('button[data-copy-mail]'), function (btn) {
      btn.setAttribute('data-copy', addr);
    });
  }
  var row = document.getElementById('contact-row');
  if (row && addr) {
    document.getElementById('contact-addr').textContent = addr;
    row.hidden = false;
    var copyBtn = document.getElementById('contact-copy');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyText(addr, copyBtn);
      });
    }
  }

  // 5. GitHub links derived from REPO_URL.
  var repo = String(REPO_URL || '').replace(/\/+$/, '');
  if (repo) {
    Array.prototype.forEach.call(document.querySelectorAll('a[data-repo]'), function (el) {
      el.href = repo + el.getAttribute('data-repo');
    });
  }

  // 6. Accessible tabs (click + Left/Right arrow keys).
  Array.prototype.forEach.call(document.querySelectorAll('[role="tablist"]'), function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function activate(tab, moveFocus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      var syncText = tab.getAttribute('data-sync-copy');
      if (syncText) {
        var ctaCopy = document.getElementById('cta-copy-btn');
        if (ctaCopy) ctaCopy.setAttribute('data-copy', syncText);
      }
      if (moveFocus) tab.focus();
    }
    tabs.forEach(function (tab, idx) {
      tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      tab.addEventListener('click', function () { activate(tab, false); });
      tab.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var dir = e.key === 'ArrowRight' ? 1 : -1;
          var nextIdx = (idx + dir + tabs.length) % tabs.length;
          activate(tabs[nextIdx], true);
        }
      });
    });
  });

  // 7. Findings table platform filter.
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-filter-plat]'));
  var findRows = Array.prototype.slice.call(document.querySelectorAll('table.finds tbody tr[data-plat]'));
  if (filterBtns.length && findRows.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = btn.getAttribute('data-filter-plat');
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-on', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        findRows.forEach(function (tr) {
          var match = target === 'all' || (' ' + tr.getAttribute('data-plat') + ' ').indexOf(' ' + target + ' ') !== -1;
          tr.hidden = !match;
        });
      });
    });
  }

  // 8. Copy buttons (with fallback selection if Clipboard API unavailable).
  function copyText(text, btn) {
    function done(ok) {
      var en = btn.querySelector('.en'), zh = btn.querySelector('.zh');
      btn.classList.toggle('copied', !!ok);
      if (en) en.textContent = ok ? 'Copied' : 'Copy';
      if (zh) zh.textContent = ok ? '已复制' : '复制';
      setTimeout(function () {
        btn.classList.remove('copied');
        if (en) en.textContent = 'Copy';
        if (zh) zh.textContent = '复制';
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done(ok);
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll('button[data-copy]'), function (btn) {
    btn.addEventListener('click', function () {
      copyText(btn.getAttribute('data-copy'), btn);
    });
  });

  // 9. Active section highlight in desktop header navigation.
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('header.top nav.desk-nav a[href^="#"]'));
  if ('IntersectionObserver' in window && navLinks.length) {
    var map = {};
    var targets = [];
    navLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var sec = id ? document.getElementById(id) : null;
      if (sec) {
        map[id] = a;
        targets.push(sec);
      }
    });
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var activeId = entry.target.id;
          navLinks.forEach(function (a) {
            a.classList.toggle('is-active', a === map[activeId]);
          });
        }
      });
    }, { rootMargin: '-22% 0px -65% 0px', threshold: 0 });
    targets.forEach(function (sec) { obs.observe(sec); });
  }
})();
