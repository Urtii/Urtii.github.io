/* ============================================================
   main.js — Dark mode toggle, mobile nav, publications filter
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     1. Dark / Light mode
     ---------------------------------------------------------- */
  var html        = document.documentElement;
  var toggleBtn   = document.getElementById('theme-toggle');
  var STORAGE_KEY = 'color-scheme';

  // localStorage can throw (private windows, blocked site data). That must
  // never break the toggle itself, so every access goes through these.
  function readSaved() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) { /* ignore */ }
  }

  function currentTheme() {
    return html.getAttribute('data-theme') || 'light';
  }

  function updateToggleLabel() {
    if (toggleBtn) {
      toggleBtn.setAttribute(
        'aria-label',
        currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
  }

  // `persist` is true only for an explicit user choice (the toggle button).
  function applyTheme(theme, persist) {
    html.setAttribute('data-theme', theme);
    if (persist) saveTheme(theme);
    updateToggleLabel();
  }

  // The inline <script> in <head> already applied the saved preference.
  // Here we just sync the button label and wire up the click.
  updateToggleLabel();

  if (toggleBtn) {
    toggleBtn.addEventListener('click', function () {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
    });
  }

  // Also respond to OS-level preference changes at runtime.
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  function onSystemThemeChange(e) {
    // Follow the OS only while the user has not made an explicit choice,
    // and don't store the OS-driven value as if it were their choice.
    if (!readSaved()) applyTheme(e.matches ? 'dark' : 'light', false);
  }
  if (mq.addEventListener) {
    mq.addEventListener('change', onSystemThemeChange);
  } else if (mq.addListener) {
    mq.addListener(onSystemThemeChange); // Safari < 14
  }


  /* ----------------------------------------------------------
     2. Mobile navigation hamburger
     ---------------------------------------------------------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navMenu   = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    var bars = navToggle.querySelectorAll('.hamburger-bar');

    // Single place that opens/closes the menu AND keeps the hamburger ↔ X
    // icon in sync, so no close path can leave the icon stuck as an X.
    var setMenuOpen = function (open) {
      navMenu.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
      bars[0].style.transform = open ? 'translateY(8px) rotate(45deg)'   : '';
      bars[1].style.opacity   = open ? '0'                               : '';
      bars[2].style.transform = open ? 'translateY(-8px) rotate(-45deg)' : '';
    };

    navToggle.addEventListener('click', function () {
      setMenuOpen(!navMenu.classList.contains('is-open'));
    });

    // Close menu when a nav link is clicked (mobile UX)
    navMenu.querySelectorAll('.nav-link, .btn').forEach(function (el) {
      el.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    // Close menu on outside click
    document.addEventListener('click', function (e) {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        setMenuOpen(false);
      }
    });
  }


  /* ----------------------------------------------------------
     3. Publications type filter
     ---------------------------------------------------------- */
  var pubFilterBoxes = document.querySelectorAll('.pub-filter__checkbox');

  if (pubFilterBoxes.length) {
    var applyPubFilter = function () {
      var checkedTypes = Array.prototype.filter.call(pubFilterBoxes, function (box) {
        return box.checked;
      }).map(function (box) {
        return box.value;
      });

      document.querySelectorAll('.pub-item').forEach(function (item) {
        var type = item.getAttribute('data-type');
        // Thesis entries are not filterable — always shown.
        var visible = type === 'thesis' || checkedTypes.indexOf(type) !== -1;
        item.classList.toggle('is-hidden', !visible);
      });

      document.querySelectorAll('.pub-year-group').forEach(function (group) {
        var hasVisible = group.querySelector('.pub-item:not(.is-hidden)');
        group.classList.toggle('is-empty', !hasVisible);
      });
    };

    pubFilterBoxes.forEach(function (box) {
      box.addEventListener('change', applyPubFilter);
    });

    applyPubFilter();
  }


  /* ----------------------------------------------------------
     4. Smooth-scroll offset (compensate for fixed nav)
     ---------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      var navHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
        10
      ) || 64;
      var top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - 16;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

})();
