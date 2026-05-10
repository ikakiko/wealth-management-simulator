// =====================================================
// Wealth Sim — Theme Toggle
// Handles light/dark mode with localStorage persistence
// =====================================================

(function() {
  const STORAGE_KEY = 'wealthSim_theme';

  // Read saved preference, fall back to system preference, fall back to light
  function getInitialTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }

  function saveTheme(theme) {
    try { localStorage.setItem(STORAGE_KEY, theme); } catch (e) {}
  }

  // Apply ASAP to avoid flash
  applyTheme(getInitialTheme());

  // Wire up the toggle button after DOM loads
  document.addEventListener('DOMContentLoaded', function() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function() {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      // Trigger spin animation
      btn.classList.add('spinning');
      setTimeout(function() { btn.classList.remove('spinning'); }, 400);
      applyTheme(next);
      saveTheme(next);
      // Notify the rest of the app — used to redraw the chart
      document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: next } }));
    });
  });
})();
