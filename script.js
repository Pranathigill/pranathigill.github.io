// Pranathi — Portfolio
// Vanilla JS: sidebar menu, header-on-scroll, scroll reveal, footer year.
(function () {
  'use strict';

  var body = document.body;
  var toggle = document.querySelector('.menu-toggle');
  var sidebar = document.getElementById('sidebar');
  var backdrop = document.querySelector('.sidebar-backdrop');
  var toggleLabel = toggle.querySelector('.visually-hidden');
  var main = document.getElementById('main');
  var footer = document.querySelector('.footer');

  /* ---------- Sidebar menu ---------- */
  function setInert(on) {
    [main, footer].forEach(function (el) {
      if (!el) return;
      if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert');
    });
  }

  function openMenu() {
    toggle.setAttribute('aria-expanded', 'true');
    toggleLabel.textContent = 'Close menu';
    sidebar.classList.add('is-open');
    backdrop.hidden = false;
    requestAnimationFrame(function () { backdrop.classList.add('is-visible'); });
    body.classList.add('menu-open');
    setInert(true);
    var first = sidebar.querySelector('a');
    if (first) setTimeout(function () { first.focus(); }, 50);
  }

  function closeMenu(returnFocus) {
    toggle.setAttribute('aria-expanded', 'false');
    toggleLabel.textContent = 'Open menu';
    sidebar.classList.remove('is-open');
    backdrop.classList.remove('is-visible');
    setTimeout(function () { backdrop.hidden = true; }, 400);
    body.classList.remove('menu-open');
    setInert(false);
    if (returnFocus) toggle.focus();
  }

  toggle.addEventListener('click', function () {
    if (toggle.getAttribute('aria-expanded') === 'true') closeMenu(false);
    else openMenu();
  });
  backdrop.addEventListener('click', function () { closeMenu(true); });
  sidebar.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (!sidebar.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeMenu(true); return; }
    // Keep Tab focus inside the open menu (links + toggle button)
    if (e.key === 'Tab') {
      var items = [toggle].concat(Array.prototype.slice.call(sidebar.querySelectorAll('a')));
      var firstEl = items[0];
      var lastEl = items[items.length - 1];
      if (e.shiftKey && document.activeElement === firstEl) { e.preventDefault(); lastEl.focus(); }
      else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); firstEl.focus(); }
    }
  });

  /* ---------- Header shadow on scroll ---------- */
  var ticking = false;
  function onScroll() {
    body.classList.toggle('scrolled', window.scrollY > 10);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Scroll reveal with stagger ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  // Stagger siblings that share a parent: 0, 1, 2... (x100ms in CSS), capped.
  var counts = new Map();
  reveals.forEach(function (el) {
    var parent = el.parentElement;
    var n = counts.get(parent) || 0;
    el.style.setProperty('--i', Math.min(n, 6));
    counts.set(parent, n + 1);
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Once revealed, drop the reveal classes so normal hover transitions apply.
  function settle(el) {
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      el.classList.remove('reveal', 'is-visible');
      el.style.removeProperty('--i');
    }
    el.addEventListener('transitionend', function (e) { if (e.target === el) finish(); });
    setTimeout(finish, 2000);
  }

  if (!('IntersectionObserver' in window) || reduceMotion) {
    reveals.forEach(function (el) { el.classList.remove('reveal'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          settle(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Footer year ---------- */
  var year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
