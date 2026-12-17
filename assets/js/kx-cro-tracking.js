(function () {
  window.dataLayer = window.dataLayer || [];

  // 1. Pass footer #audit-url to contact.html & track intent
  var auditBtn = document.getElementById('audit-btn');
  var auditUrlInput = document.getElementById('audit-url');
  if (auditBtn && auditUrlInput) {
    auditBtn.addEventListener('click', function (e) {
      var val = (auditUrlInput.value || '').trim();
      if (val) {
        e.preventDefault();
        window.dataLayer.push({
          event: 'footer_audit_url_submit',
          audit_url: val,
          page_path: window.location.pathname
        });
        var sep = auditBtn.href.indexOf('?') === -1 ? '?' : '&';
        window.location.href = auditBtn.href + sep + 'url=' + encodeURIComponent(val);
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

  // 3. WhatsApp click tracking (upgraded with location)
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
