(function () {
  window.dataLayer = window.dataLayer || [];

  // 1. Pass footer #audit-url to contact.html & track intent
  var auditBtn = document.getElementById('audit-btn');
  var auditUrlInput = document.getElementById('audit-url');
  var auditUrlError = document.getElementById('audit-url-error');
  if (auditBtn && auditUrlInput) {
    auditUrlInput.addEventListener('input', function () {
      if (auditUrlError) auditUrlError.style.display = 'none';
    });
    auditBtn.addEventListener('click', function (e) {
      var val = (auditUrlInput.value || '').trim();
      if (val) {
        var norm = /^https?:\/\//i.test(val) ? val : 'https://' + val;
        var valid = false;
        try {
          var u = new URL(norm);
          valid = /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname);
        } catch (err) { valid = false; }
        if (!valid) {
          e.preventDefault();
          if (auditUrlError) {
            auditUrlError.textContent = 'Please enter a valid website URL (e.g. yourcompany.com).';
            auditUrlError.style.display = 'block';
          }
          auditUrlInput.focus();
          return;
        }
        e.preventDefault();
        window.dataLayer.push({
          event: 'footer_audit_url_submit',
          audit_url: norm,
          page_path: window.location.pathname
        });
        var sep = auditBtn.href.indexOf('?') === -1 ? '?' : '&';
        window.location.href = auditBtn.href + sep + 'url=' + encodeURIComponent(norm);
      }
    });
  }

  // 2. Email click tracking (hello@kinetixrevenue.com)
  document.addEventListener('click', function (e) {
    var mail = e.target && e.target.closest ? e.target.closest('a[href^="mailto:"]') : null;
    if (!mail) return;
    window.dataLayer.push({
      event: 'email_click',
      email_address: mail.getAttribute('href').replace('mailto:', ''),
      link_location: mail.closest('footer') ? 'footer' : 'body',
      page_path: window.location.pathname
    });
  });

  // 3. WhatsApp click & form-submit tracking (upgraded with location)
  document.addEventListener('click', function (e) {
    var wa = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
    if (!wa) return;
    window.dataLayer.push({
      event: 'whatsapp_audit_click',
      link_url: wa.href,
      link_text: (wa.textContent || '').trim().slice(0, 80),
      link_location: wa.closest('header') ? 'header' : (wa.closest('footer') ? 'footer' : 'body'),
      page_path: window.location.pathname
    });
  });

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || !form.getAttribute) return;
    var onsubmit = form.getAttribute('onsubmit') || '';
    if (onsubmit.indexOf('wa.me/919560567598') !== -1) {
      window.dataLayer.push({
        event: 'whatsapp_audit_click',
        link_url: 'https://wa.me/919560567598',
        link_text: 'audit_form_submit',
        page_path: window.location.pathname
      });
    }
  });

  // 4. Pricing CTA click tracking (pricing.html)
  document.addEventListener('click', function (e) {
    var pCta = e.target && e.target.closest ? e.target.closest('.kx-tier-cta') : null;
    if (!pCta) return;
    var card = pCta.closest('.kx-tier-card');
    var tierName = card && card.querySelector('.kx-tier-name') ? card.querySelector('.kx-tier-name').textContent.trim() : 'unknown';
    window.dataLayer.push({
      event: 'pricing_cta_click',
      tier_name: tierName,
      cta_text: (pCta.textContent || '').trim(),
      page_path: window.location.pathname
    });
  });

  // 5. Tools interaction tracking (tools.html — fires once per tool per session)
  var firedTools = {};
  document.addEventListener('input', function (e) {
    var card = e.target && e.target.closest ? e.target.closest('.kx-tool-card') : null;
    if (!card) return;
    var titleEl = card.querySelector('h2');
    var toolName = titleEl ? titleEl.textContent.trim() : 'unknown';
    if (firedTools[toolName]) return;
    firedTools[toolName] = true;
    window.dataLayer.push({
      event: 'tool_interaction',
      tool_name: toolName,
      page_path: window.location.pathname
    });
  });
})();

// 6. Smooth Page Transitions + Hover Prefetch for Internal Navigation
(function () {
  var prefetched = {};
  function prefetchUrl(href) {
    if (!href || prefetched[href]) return;
    prefetched[href] = true;
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = href;
    document.head.appendChild(link);
  }

  function getInternalNavLink(target) {
    var a = target && target.closest ? target.closest('a[href]') : null;
    if (!a) return null;
    if (a.target === '_blank' || a.hasAttribute('download')) return null;
    var raw = a.getAttribute('href') || '';
    if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) return null;
    try {
      var u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin) return null;
      if (u.pathname === window.location.pathname && u.search === window.location.search && u.hash) return null;
      return u.href;
    } catch (e) {
      return null;
    }
  }

  document.addEventListener('pointerenter', function (e) {
    var href = getInternalNavLink(e.target);
    if (href) prefetchUrl(href);
  }, true);

  document.addEventListener('touchstart', function (e) {
    var href = getInternalNavLink(e.target);
    if (href) prefetchUrl(href);
  }, { passive: true, capture: true });

  // Fallback smooth fade for browsers without CSS @view-transition
  var supportsVT = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('view-transition-name', 'root');
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supportsVT && !reducedMotion) {
    window.addEventListener('pageshow', function () {
      document.documentElement.style.opacity = '1';
      document.documentElement.style.transition = 'opacity 180ms ease';
    });
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      var href = getInternalNavLink(e.target);
      if (!href) return;
      e.preventDefault();
      document.documentElement.style.transition = 'opacity 150ms ease';
      document.documentElement.style.opacity = '0';
      setTimeout(function () { window.location.href = href; }, 150);
    });
  }
})();
