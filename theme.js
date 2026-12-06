/* Light / dark theme. Loaded in <head> (before the page paints) so there is no flash.
   Starts in the salon's look default (data-mode on <html>: light | dark | auto = device setting)
   until the visitor picks one with a [data-theme-toggle] button. */
(function () {
  var KEY = 'vbs_theme';
  var chosen = null;
  try { chosen = localStorage.getItem(KEY); } catch (e) {}
  if (chosen !== 'light' && chosen !== 'dark') chosen = null;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;

  var mode = document.documentElement.getAttribute('data-mode');
  function current() {
    if (chosen) return chosen;
    if (mode === 'light' || mode === 'dark') return mode;
    return mq && mq.matches ? 'light' : 'dark';
  }
  function apply() {
    var t = current();
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', meta.getAttribute('data-' + t) || (t === 'light' ? '#F6F6F3' : '#000000'));
    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      var en = document.documentElement.lang === 'en';
      var label = t === 'light' ? (en ? 'Switch to dark theme' : 'Тъмна тема') : (en ? 'Switch to light theme' : 'Светла тема');
      btns[i].setAttribute('aria-label', label);
      btns[i].setAttribute('title', label);
    }
  }
  apply();
  if (mq) {
    var onChange = function () { if (!chosen) { apply(); fire(); } };
    if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  function fire() { try { document.dispatchEvent(new CustomEvent('vbs:theme', { detail: current() })); } catch (e) {} }

  window.VBSTheme = {
    get: current,
    toggle: function () {
      chosen = current() === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(KEY, chosen); } catch (e) {}
      apply(); fire();
    },
    refresh: apply,
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-theme-toggle]') : null;
    if (b) window.VBSTheme.toggle();
  });
  document.addEventListener('DOMContentLoaded', apply);
  document.addEventListener('vbs:lang', apply);
})();
