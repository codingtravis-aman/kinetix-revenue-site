/* Kinetix Revenue — Tiny Page Transition & Scroll Helper (zero deps) */
(function () {
  var supportsVT = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('view-transition-name', 'none');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Let browser handle back/forward scroll restoration naturally
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'auto';
  }

  // Fallback enter animation on <main> only for browsers without cross-document View Transitions
  if (!supportsVT && !reducedMotion) {
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) return; // Back/forward cache restore: keep exact scroll & no replay
      var main = document.querySelector('main');
      if (!main) return;
      main.classList.remove('kx-pt-enter');
      void main.offsetWidth;
      main.classList.add('kx-pt-enter');
    });
  }

  // Clean smooth scroll for in-page anchor links without hijacking normal navigation
  if (!reducedMotion) {
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (history.pushState) {
        history.pushState(null, '', id);
      }
    });
  }
})();
