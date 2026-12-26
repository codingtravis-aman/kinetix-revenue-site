/*!
 * Kinetix Revenue — Interactive Website Receptionist ("Maya")
 * Explains all 5 services, real pricing tiers, terms, and Improvement Guarantee,
 * recommends the right plan, and converts visitors to WhatsApp / Audit leads.
 */
(function () {
  'use strict';
  if (window.__kxReceptionistLoaded) return;
  window.__kxReceptionistLoaded = true;

  var WA_NUMBER = '919560567598';
  var EMAIL = 'hello@kinetixrevenue.com';
  var STORE_KEY = 'kx_rec_state_v1';
  var LOGO_PATH = '/assets/images/Kinetix_mark_icon.png';

  window.dataLayer = window.dataLayer || [];
  function track(ev, extra) {
    try {
      var payload = { event: ev, page_path: window.location.pathname };
      if (extra) {
        for (var k in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, k)) payload[k] = extra[k];
        }
      }
      window.dataLayer.push(payload);
    } catch (e) {}
  }

  /* -------- Exact Pricing & Services Data (synced with pricing.html) -------- */
  var DATA = {
    search: {
      name: 'Search Visibility (SEO + GEO + AEO + AIO + SXO)',
      url: '/services/next-gen-search',
      tiers: [
        { kw: '25 keywords', usd: '$99/mo', approx: '≈ £80 / AED 365', min: '$297 (3-mo min)' },
        { kw: '50 keywords', usd: '$149/mo', approx: '≈ £120 / AED 545', min: '$447 (3-mo min)' },
        { kw: '100 keywords', usd: '$199/mo', approx: '≈ £160 / AED 730', min: '$597 (3-mo min)' },
        { kw: '150 keywords', usd: '$249/mo', approx: '≈ £195 / AED 915', min: '$747 (3-mo min)' },
        { kw: '200 keywords', usd: '$299/mo', approx: '≈ £235 / AED 1,100', min: '$897 (3-mo min)' }
      ]
    },
    ads: {
      name: 'Performance Marketing (Paid Ads)',
      url: '/services/performance-marketing',
      plans: [
        {
          label: '1 Platform',
          usd: '$299/mo',
          approx: '≈ £235 / AED 1,100',
          desc: 'Choose Google, Meta, OpenAI (ChatGPT), Snapchat, or LinkedIn Ads. 100% client-owned ad account.'
        },
        {
          label: 'All 5 Platforms + sGTM',
          usd: '$349/mo',
          approx: '≈ £275 / AED 1,280',
          desc: 'Google, Meta, OpenAI (ChatGPT), Snapchat & LinkedIn managed together + server-side tracking included.'
        }
      ]
    },
    tracking: {
      name: 'Analytics & Server-Side Tracking',
      url: '/services/analytics-tracking',
      plans: [
        { label: 'Tracking Audit', usd: '$29 one-time', approx: '≈ £25 / AED 105', desc: 'One-time full tracking audit.' },
        { label: 'GTM Server-Side Tracking', usd: '$59 one-time', approx: '≈ £45 / AED 215', desc: 'One-time sGTM setup. Server hosting paid by client.' }
      ]
    },
    ai: {
      name: 'AI Automations & WhatsApp Agents',
      url: '/services/ai-automation',
      price: 'From $99',
      approx: '≈ £80 / AED 365',
      desc: 'Starts with 1 custom n8n or WhatsApp workflow (extra workflows scoped separately). Full ownership stays with you.'
    },
    web: {
      name: 'Web & Funnel Development',
      url: '/services/web-funnel-development',
      price: 'From $129',
      approx: '≈ £100 / AED 475',
      desc: 'Fast, mobile-first landing pages & structured websites scoped to your build.'
    },
    guarantee: {
      summary: 'If your tracked keywords show no improvement in average position or impressions in Google Search Console after 3 months, we refund our service fee.',
      conditions: [
        'Keywords and starting positions are agreed in writing before work starts.',
        'You give website & Search Console access and approve/publish changes within 7 days.',
        'Rankings on page 1 or any specific position are not guaranteed.'
      ]
    }
  };

  /* -------- State Management -------- */
  var state = {
    open: false,
    greeted: false,
    mode: null, // null | 'wizard_goal' | 'wizard_budget' | 'lead_capture'
    selectedPlan: '',
    leadUrl: '',
    leadGoal: '',
    messages: []
  };

  try {
    var saved = sessionStorage.getItem(STORE_KEY);
    if (saved) {
      var parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.messages)) {
        state.messages = parsed.messages.slice(-30);
        state.selectedPlan = parsed.selectedPlan || '';
        state.leadUrl = parsed.leadUrl || '';
        state.leadGoal = parsed.leadGoal || '';
        state.greeted = true;
      }
    }
  } catch (e) {}

  function saveState() {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify({
        messages: state.messages.slice(-30),
        selectedPlan: state.selectedPlan,
        leadUrl: state.leadUrl,
        leadGoal: state.leadGoal
      }));
    } catch (e) {}
  }

  /* -------- Inject Scoped Styles -------- */
  function injectStyles() {
    if (document.getElementById('kx-rec-styles')) return;
    var css = [
      '.kx-rec-root{--kx-bg:#07100b;--kx-panel:#0c1711;--kx-card:#112018;--kx-border:rgba(255,255,255,0.11);--kx-lime:#eeff04;--kx-lime-soft:rgba(238,255,4,0.12);--kx-green:#22c55e;--kx-text:#f3f7f4;--kx-muted:rgba(243,247,244,0.72);font-family:inherit;position:fixed;right:20px;bottom:20px;z-index:99998;display:flex;flex-direction:column;align-items:flex-end;gap:12px;pointer-events:none}',
      '.kx-rec-root *{box-sizing:border-box}',
      '.kx-rec-tease{pointer-events:auto;background:rgba(7,16,11,0.96);color:var(--kx-text);border:1px solid rgba(238,255,4,0.34);border-radius:14px;padding:10px 14px;max-width:250px;box-shadow:0 16px 38px rgba(0,0,0,0.45);font-size:13px;line-height:1.4;display:flex;align-items:flex-start;gap:10px;animation:kxRecFadeUp .35s ease;cursor:pointer}',
      '.kx-rec-tease strong{color:var(--kx-lime);font-weight:700;display:block;font-size:12px;margin-bottom:2px}',
      '.kx-rec-tease-close{background:none;border:0;color:rgba(255,255,255,0.55);font-size:16px;line-height:1;padding:0 0 0 4px;cursor:pointer;flex-shrink:0}',
      '.kx-rec-tease-close:hover{color:#fff}',
      '.kx-rec-launcher{pointer-events:auto;display:inline-flex;align-items:center;gap:10px;background:linear-gradient(145deg,#0f1f16 0%,#060d09 100%);color:#fff;border:1.5px solid rgba(238,255,4,0.65);border-radius:999px;padding:7px 16px 7px 8px;box-shadow:0 12px 34px rgba(0,0,0,0.5),0 0 22px rgba(238,255,4,0.16);cursor:pointer;transition:transform .22s ease,box-shadow .22s ease,border-color .22s ease;outline:none}',
      '.kx-rec-launcher:hover{transform:translateY(-2px);border-color:var(--kx-lime);box-shadow:0 16px 40px rgba(0,0,0,0.58),0 0 28px rgba(238,255,4,0.3)}',
      '.kx-rec-launcher:focus-visible{box-shadow:0 0 0 3px rgba(238,255,4,0.45)}',
      '.kx-rec-avatar{position:relative;width:40px;height:40px;border-radius:50%;overflow:visible;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:#0a130e;border:1px solid rgba(238,255,4,0.4)}',
      '.kx-rec-avatar img{width:28px;height:28px;object-fit:contain;border-radius:6px;display:block}',
      '.kx-rec-dot{position:absolute;right:-1px;bottom:-1px;width:11px;height:11px;border-radius:50%;background:var(--kx-green);border:2px solid #07100b;box-shadow:0 0 8px rgba(34,197,94,0.85)}',
      '.kx-rec-dot::after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid rgba(34,197,94,0.65);animation:kxRecPulse 2.2s infinite}',
      '.kx-rec-lcopy{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left}',
      '.kx-rec-ltitle{font-size:13.5px;font-weight:700;color:#fff;letter-spacing:-0.01em}',
      '.kx-rec-lsub{font-size:11px;color:var(--kx-lime);font-weight:600;margin-top:2px}',
      '.kx-rec-panel{pointer-events:auto;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 104px));background:var(--kx-bg);border:1px solid rgba(238,255,4,0.28);border-radius:20px;box-shadow:0 26px 70px rgba(0,0,0,0.68),0 0 36px rgba(28,133,78,0.16);display:none;flex-direction:column;overflow:hidden;transform-origin:bottom right}',
      '.kx-rec-root.is-open .kx-rec-panel{display:flex;animation:kxRecPop .26s cubic-bezier(.22,1,.36,1)}',
      '.kx-rec-root.is-open .kx-rec-tease{display:none!important}',
      '.kx-rec-head{background:linear-gradient(135deg,#0f2318 0%,#08120c 100%);border-bottom:1px solid var(--kx-border);padding:13px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.kx-rec-hleft{display:flex;align-items:center;gap:10px;min-width:0}',
      '.kx-rec-hname{font-size:14.5px;font-weight:700;color:#fff;line-height:1.2;margin:0}',
      '.kx-rec-hstatus{font-size:11.5px;color:#86efac;display:flex;align-items:center;gap:5px;margin-top:2px}',
      '.kx-rec-hactions{display:flex;align-items:center;gap:4px}',
      '.kx-rec-iconbtn{width:32px;height:32px;border-radius:9px;border:1px solid transparent;background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.82);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background .2s,color .2s,border-color .2s}',
      '.kx-rec-iconbtn:hover{background:rgba(255,255,255,0.13);color:#fff;border-color:rgba(255,255,255,0.15)}',
      '.kx-rec-body{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;background:radial-gradient(ellipse 80% 45% at 50% 0%,rgba(28,133,78,0.14),transparent 65%),var(--kx-bg)}',
      '.kx-rec-body::-webkit-scrollbar{width:5px}',
      '.kx-rec-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.16);border-radius:999px}',
      '.kx-rec-msg{display:flex;flex-direction:column;max-width:92%;animation:kxRecFadeUp .22s ease}',
      '.kx-rec-msg.bot{align-self:flex-start}',
      '.kx-rec-msg.user{align-self:flex-end}',
      '.kx-rec-bubble{padding:10px 13px;border-radius:14px;font-size:13.2px;line-height:1.5;color:var(--kx-text);word-wrap:break-word}',
      '.kx-rec-msg.bot .kx-rec-bubble{background:var(--kx-panel);border:1px solid var(--kx-border);border-top-left-radius:4px}',
      '.kx-rec-msg.user .kx-rec-bubble{background:var(--kx-lime);color:#060c08;font-weight:600;border-top-right-radius:4px}',
      '.kx-rec-bubble p{margin:0 0 7px;color:inherit;font-size:inherit;line-height:inherit}',
      '.kx-rec-bubble p:last-child{margin-bottom:0}',
      '.kx-rec-bubble strong{color:#fff;font-weight:700}',
      '.kx-rec-msg.user .kx-rec-bubble strong{color:#060c08}',
      '.kx-rec-bubble a{color:var(--kx-lime);text-decoration:underline;text-underline-offset:2px}',
      '.kx-rec-card{margin-top:8px;background:var(--kx-card);border:1px solid rgba(255,255,255,0.09);border-radius:12px;padding:10px 11px}',
      '.kx-rec-card-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:12.4px}',
      '.kx-rec-card-row:last-child{border-bottom:0;padding-bottom:0}',
      '.kx-rec-card-row:first-child{padding-top:0}',
      '.kx-rec-card-lbl{color:rgba(255,255,255,0.88);font-weight:600}',
      '.kx-rec-card-sub{display:block;font-size:11px;color:var(--kx-muted);font-weight:400}',
      '.kx-rec-card-price{color:var(--kx-lime);font-weight:800;white-space:nowrap;font-size:12.8px}',
      '.kx-rec-ctas{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}',
      '.kx-rec-cta{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:7px 11px;border-radius:999px;font-size:12px;font-weight:700;text-decoration:none!important;cursor:pointer;border:1px solid transparent;transition:transform .16s ease,filter .16s ease}',
      '.kx-rec-cta:hover{transform:translateY(-1px)}',
      '.kx-rec-cta.primary{background:var(--kx-lime);color:#060c08!important}',
      '.kx-rec-cta.wa{background:#16a34a;color:#fff!important}',
      '.kx-rec-cta.ghost{background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);color:#fff!important}',
      '.kx-rec-list{margin:6px 0 0;padding-left:16px;font-size:12.3px;color:var(--kx-muted)}',
      '.kx-rec-list li{margin-bottom:4px}',
      '.kx-rec-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;max-width:100%}',
      '.kx-rec-chip{background:rgba(255,255,255,0.05);color:#fff;border:1px solid rgba(255,255,255,0.15);border-radius:999px;padding:6px 11px;font-size:12px;font-weight:600;cursor:pointer;transition:border-color .18s,background .18s,color .18s}',
      '.kx-rec-chip:hover{border-color:var(--kx-lime);background:var(--kx-lime-soft);color:var(--kx-lime)}',
      '.kx-rec-chip.accent{border-color:rgba(238,255,4,0.45);background:var(--kx-lime-soft);color:var(--kx-lime)}',
      '.kx-rec-typing{display:inline-flex;align-items:center;gap:4px;padding:10px 13px;background:var(--kx-panel);border:1px solid var(--kx-border);border-radius:14px;border-top-left-radius:4px;align-self:flex-start}',
      '.kx-rec-typing span{width:6px;height:6px;border-radius:50%;background:var(--kx-lime);opacity:.45;animation:kxRecBlink 1.1s infinite}',
      '.kx-rec-typing span:nth-child(2){animation-delay:.18s}',
      '.kx-rec-typing span:nth-child(3){animation-delay:.36s}',
      '.kx-rec-leadbox{margin-top:8px;display:flex;flex-direction:column;gap:7px}',
      '.kx-rec-leadbox input{width:100%;background:#060c08;border:1px solid rgba(255,255,255,0.16);border-radius:10px;padding:8px 10px;font-size:12.6px;color:#fff;outline:none}',
      '.kx-rec-leadbox input:focus{border-color:var(--kx-lime)}',
      '.kx-rec-foot{border-top:1px solid var(--kx-border);background:#08120c;padding:10px 12px;display:flex;flex-direction:column;gap:6px}',
      '.kx-rec-form{display:flex;align-items:center;gap:8px}',
      '.kx-rec-input{flex:1;background:#050b07;border:1px solid rgba(255,255,255,0.15);border-radius:999px;padding:9px 14px;font-size:13px;color:#fff;outline:none;min-width:0}',
      '.kx-rec-input::placeholder{color:rgba(255,255,255,0.48)}',
      '.kx-rec-input:focus{border-color:var(--kx-lime)}',
      '.kx-rec-send{width:38px;height:38px;border-radius:50%;border:0;background:var(--kx-lime);color:#060c08;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:transform .16s ease,filter .16s ease}',
      '.kx-rec-send:hover{transform:scale(1.06);filter:brightness(1.05)}',
      '.kx-rec-meta{font-size:10.5px;color:rgba(255,255,255,0.5);text-align:center}',
      '.kx-rec-meta a{color:rgba(238,255,4,0.85);text-decoration:none}',
      '@keyframes kxRecPulse{0%{transform:scale(1);opacity:.75}100%{transform:scale(1.85);opacity:0}}',
      '@keyframes kxRecPop{0%{opacity:0;transform:translateY(14px) scale(.95)}100%{opacity:1;transform:translateY(0) scale(1)}}',
      '@keyframes kxRecFadeUp{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}',
      '@keyframes kxRecBlink{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}',
      '@media (max-width:520px){.kx-rec-root{right:12px;bottom:12px}.kx-rec-panel{width:calc(100vw - 24px);height:min(78vh,560px)}.kx-rec-lcopy{display:none}.kx-rec-launcher{padding:7px}.kx-rec-tease{display:none}}'
    ].join('\n');
    var style = document.createElement('style');
    style.id = 'kx-rec-styles';
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* -------- Build DOM -------- */
  var root, panel, bodyEl, inputEl, teaseEl;

  function buildWaLink(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  function buildContactLink(service, url) {
    var params = [];
    if (service) params.push('service=' + encodeURIComponent(service));
    if (url) params.push('url=' + encodeURIComponent(url));
    return '/contact' + (params.length ? '?' + params.join('&') : '');
  }

  function escHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }

  function scrollBottom() {
    if (!bodyEl) return;
    requestAnimationFrame(function () {
      bodyEl.scrollTop = bodyEl.scrollHeight;
    });
  }

  function removeChips() {
    if (!bodyEl) return;
    bodyEl.querySelectorAll('.kx-rec-chips').forEach(function (el) { el.remove(); });
  }

  function appendMsg(role, html, skipSave) {
    var wrap = document.createElement('div');
    wrap.className = 'kx-rec-msg ' + role;
    var bubble = document.createElement('div');
    bubble.className = 'kx-rec-bubble';
    bubble.innerHTML = html;
    wrap.appendChild(bubble);
    bodyEl.appendChild(wrap);
    if (!skipSave) {
      state.messages.push({ role: role, html: html });
      saveState();
    }
    scrollBottom();
    return wrap;
  }

  function appendChips(items) {
    removeChips();
    if (!items || !items.length) return;
    var box = document.createElement('div');
    box.className = 'kx-rec-chips';
    items.forEach(function (it) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'kx-rec-chip' + (it.accent ? ' accent' : '');
      btn.textContent = it.label;
      btn.addEventListener('click', function () {
        handleAction(it.action, it.label);
      });
      box.appendChild(btn);
    });
    bodyEl.appendChild(box);
    scrollBottom();
  }

  function botSay(html, chips) {
    removeChips();
    var typing = document.createElement('div');
    typing.className = 'kx-rec-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    bodyEl.appendChild(typing);
    scrollBottom();
    setTimeout(function () {
      if (typing.parentNode) typing.remove();
      appendMsg('bot', html);
      if (chips && chips.length) appendChips(chips);
    }, 320);
  }

  /* -------- Rich Response Templates -------- */
  var DEFAULT_CHIPS = [
    { label: 'All Plans & Prices', action: 'all_pricing', accent: true },
    { label: 'Recommend a Plan', action: 'wizard_start', accent: true },
    { label: 'Search (SEO/GEO)', action: 'search' },
    { label: 'Paid Ads', action: 'ads' },
    { label: 'Tracking ($29/$59)', action: 'tracking' },
    { label: 'AI Automation', action: 'ai' },
    { label: 'Websites', action: 'web' },
    { label: 'Guarantee', action: 'guarantee' },
    { label: 'Book Free Audit', action: 'lead_form' }
  ];

  function ctaRow(serviceLabel) {
    var waMsg = 'Hi Kinetix! I want help with ' + (serviceLabel || 'choosing the right plan') +
      (state.leadUrl ? ' for ' + state.leadUrl : '') + '.';
    return '<div class="kx-rec-ctas">' +
      '<a class="kx-rec-cta wa" href="' + buildWaLink(waMsg) + '" target="_blank" rel="noopener noreferrer" data-kx-rec-wa="' + escHtml(serviceLabel || 'General') + '">WhatsApp Now →</a>' +
      '<a class="kx-rec-cta primary" href="' + buildContactLink(serviceLabel, state.leadUrl) + '" data-kx-rec-contact="' + escHtml(serviceLabel || 'General') + '">Book Free 15-Min Audit</a>' +
      '<a class="kx-rec-cta ghost" href="/pricing">Full Pricing</a>' +
      '</div>';
  }

  function showAllPricing() {
    state.selectedPlan = 'Full Pricing Overview';
    var html = '<p>Here is our complete transparent pricing (USD, with approx GBP &amp; AED):</p>' +
      '<div class="kx-rec-card">' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Search Visibility (25–200 kw)</span><span class="kx-rec-card-sub">SEO + GEO + AEO + AIO + SXO · 3-mo min</span></div><span class="kx-rec-card-price">$99–$299/mo</span></div>' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Paid Ads · 1 Platform</span><span class="kx-rec-card-sub">Google, Meta, OpenAI, Snapchat or LinkedIn</span></div><span class="kx-rec-card-price">$299/mo</span></div>' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Paid Ads · All 5 + sGTM</span><span class="kx-rec-card-sub">All platforms managed + server-side tracking</span></div><span class="kx-rec-card-price">$349/mo</span></div>' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Tracking Audit</span><span class="kx-rec-card-sub">One-time full tracking audit</span></div><span class="kx-rec-card-price">$29</span></div>' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">GTM Server-Side Tracking</span><span class="kx-rec-card-sub">One-time setup (hosting paid by client)</span></div><span class="kx-rec-card-price">$59</span></div>' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">AI Automations &amp; WhatsApp</span><span class="kx-rec-card-sub">1 n8n / WhatsApp workflow to start</span></div><span class="kx-rec-card-price">From $99</span></div>' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Websites &amp; Funnels</span><span class="kx-rec-card-sub">Fast mobile-first build</span></div><span class="kx-rec-card-price">From $129</span></div>' +
      '</div>' +
      '<p style="font-size:11.6px;color:rgba(255,255,255,0.68)">Ad spend &amp; server hosting are paid directly by you. You own 100% of your accounts, data &amp; workflows.</p>' +
      ctaRow('All Plans');
    botSay(html, [
      { label: 'Recommend Best Plan', action: 'wizard_start', accent: true },
      { label: 'Search Tiers', action: 'search' },
      { label: 'Improvement Guarantee', action: 'guarantee' },
      { label: 'Send My Website URL', action: 'lead_form' }
    ]);
  }

  function showSearch() {
    state.selectedPlan = 'Search Visibility';
    var rows = DATA.search.tiers.map(function (t) {
      return '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">' + t.kw + '</span><span class="kx-rec-card-sub">' + t.approx + ' · ' + t.min + '</span></div><span class="kx-rec-card-price">' + t.usd + '</span></div>';
    }).join('');
    var html = '<p><strong>' + DATA.search.name + '</strong> — get found on Google, AI Overviews, ChatGPT &amp; Perplexity. We plan and create the pages &amp; content needed to move your keywords up.</p>' +
      '<div class="kx-rec-card">' + rows + '</div>' +
      '<p style="font-size:12px;">Backed by our <strong>3-Month Improvement Guarantee</strong> (service fee refunded if GSC shows no improvement in avg position or impressions).</p>' +
      '<p style="font-size:12px;"><a href="' + DATA.search.url + '">Explore Search Visibility →</a></p>' +
      ctaRow('Next-Gen Search (SEO/GEO)');
    botSay(html, [
      { label: 'Guarantee Conditions', action: 'guarantee', accent: true },
      { label: 'Pair with Paid Ads', action: 'ads' },
      { label: 'Get Free Search Review', action: 'lead_form' },
      { label: 'All Pricing', action: 'all_pricing' }
    ]);
  }

  function showAds() {
    state.selectedPlan = 'Performance Marketing (Paid Ads)';
    var rows = DATA.ads.plans.map(function (p) {
      return '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">' + p.label + '</span><span class="kx-rec-card-sub">' + p.approx + ' · ' + p.desc + '</span></div><span class="kx-rec-card-price">' + p.usd + '</span></div>';
    }).join('');
    var html = '<p><strong>' + DATA.ads.name + '</strong> — billed monthly, 100% client-owned ad accounts. Ad spend &amp; hosting are paid directly by you.</p>' +
      '<div class="kx-rec-card">' + rows + '</div>' +
      '<p style="font-size:12px;">Tip: For just <strong>+$50/mo</strong>, the $349/mo plan covers all 5 platforms <em>plus</em> server-side tracking.</p>' +
      '<p style="font-size:12px;"><a href="' + DATA.ads.url + '">Explore Paid Ads →</a></p>' +
      ctaRow('Performance Marketing (Paid Ads)');
    botSay(html, [
      { label: 'Get $29 Tracking Audit', action: 'tracking' },
      { label: 'Add AI WhatsApp Replies', action: 'ai' },
      { label: 'Book Ads Review', action: 'lead_form', accent: true },
      { label: 'All Pricing', action: 'all_pricing' }
    ]);
  }

  function showTracking() {
    state.selectedPlan = 'Analytics & Server-Side Tracking';
    var rows = DATA.tracking.plans.map(function (p) {
      return '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">' + p.label + '</span><span class="kx-rec-card-sub">' + p.approx + ' · ' + p.desc + '</span></div><span class="kx-rec-card-price">' + p.usd + '</span></div>';
    }).join('');
    var html = '<p><strong>' + DATA.tracking.name + '</strong> — stop losing conversion data to ad blockers &amp; cookie limits. Clean GA4, GTM, Meta CAPI &amp; conversion tracking.</p>' +
      '<div class="kx-rec-card">' + rows + '</div>' +
      '<p style="font-size:12px;"><a href="' + DATA.tracking.url + '">Explore Tracking Setup →</a></p>' +
      ctaRow('Analytics & Server-Side Tracking');
    botSay(html, [
      { label: 'Bundle with Ads ($349/mo)', action: 'ads', accent: true },
      { label: 'Send URL for $29 Audit', action: 'lead_form' },
      { label: 'All Pricing', action: 'all_pricing' }
    ]);
  }

  function showAi() {
    state.selectedPlan = 'AI Automations';
    var html = '<p><strong>' + DATA.ai.name + '</strong> — reply to leads 24/7, qualify intent &amp; budget, and book directly onto your calendar.</p>' +
      '<div class="kx-rec-card">' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">AI Automation Build</span><span class="kx-rec-card-sub">' + DATA.ai.approx + ' · ' + DATA.ai.desc + '</span></div><span class="kx-rec-card-price">' + DATA.ai.price + '</span></div>' +
      '</div>' +
      '<p style="font-size:12px;">You keep full ownership of your workflows, accounts &amp; data. Third-party hosting/tool fees are paid directly by you.</p>' +
      '<p style="font-size:12px;"><a href="' + DATA.ai.url + '">Explore AI Automations →</a></p>' +
      ctaRow('AI Automation');
    botSay(html, [
      { label: 'Book Automation Review', action: 'lead_form', accent: true },
      { label: 'Pair with Websites', action: 'web' },
      { label: 'All Pricing', action: 'all_pricing' }
    ]);
  }

  function showWeb() {
    state.selectedPlan = 'Web & Funnel Development';
    var html = '<p><strong>' + DATA.web.name + '</strong> — fast, conversion-focused landing pages and structured websites built to turn clicks into booked calls.</p>' +
      '<div class="kx-rec-card">' +
      '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Website / Funnel Build</span><span class="kx-rec-card-sub">' + DATA.web.approx + ' · ' + DATA.web.desc + '</span></div><span class="kx-rec-card-price">' + DATA.web.price + '</span></div>' +
      '</div>' +
      '<p style="font-size:12px;"><a href="' + DATA.web.url + '">Explore Web &amp; Funnels →</a></p>' +
      ctaRow('Web & Funnel Development');
    botSay(html, [
      { label: 'Scope My Website', action: 'lead_form', accent: true },
      { label: 'Add Search Visibility', action: 'search' },
      { label: 'All Pricing', action: 'all_pricing' }
    ]);
  }

  function showGuarantee() {
    var conds = DATA.guarantee.conditions.map(function (c) { return '<li>' + c + '</li>'; }).join('');
    var html = '<p><strong>Improvement Guarantee (Search Visibility)</strong></p>' +
      '<p>' + DATA.guarantee.summary + '</p>' +
      '<div class="kx-rec-card"><p style="margin-bottom:4px;font-size:12px;"><strong>3 Clear Conditions:</strong></p><ul class="kx-rec-list">' + conds + '</ul></div>' +
      ctaRow('Search Visibility Guarantee');
    botSay(html, [
      { label: 'See Search Tiers', action: 'search', accent: true },
      { label: 'Billing & Ownership', action: 'terms' },
      { label: 'Book Free Audit', action: 'lead_form' }
    ]);
  }

  function showTerms() {
    var html = '<p><strong>Simple Billing &amp; Ownership Rules</strong></p>' +
      '<div class="kx-rec-card"><ul class="kx-rec-list">' +
      '<li><strong>Full Ownership:</strong> You own your website, GSC, ad accounts, tracking containers &amp; automation workflows.</li>' +
      '<li><strong>Monthly Plans:</strong> Billed monthly in advance (Search Visibility has a 3-month minimum).</li>' +
      '<li><strong>One-Time Builds:</strong> 50% advance to start, 50% upon delivery.</li>' +
      '<li><strong>Ad Spend &amp; Hosting:</strong> Paid directly by you, never marked up inside our fee.</li>' +
      '<li><strong>Payment Methods:</strong> Stripe, Wise, or wire transfer (USD, GBP &amp; AED).</li>' +
      '</ul></div>' +
      ctaRow('Billing Question');
    botSay(html, [
      { label: 'Recommend a Plan', action: 'wizard_start', accent: true },
      { label: 'All Pricing', action: 'all_pricing' },
      { label: 'Book Free Audit', action: 'lead_form' }
    ]);
  }

  function startWizard() {
    state.mode = 'wizard_goal';
    botSay('<p>Happy to help you pick the best fit! What is your <strong>#1 goal right now</strong>?</p>', [
      { label: 'Rank on Google & ChatGPT', action: 'wiz_search', accent: true },
      { label: 'Fast Leads via Paid Ads', action: 'wiz_ads' },
      { label: 'Fix Broken Tracking', action: 'wiz_tracking' },
      { label: 'Auto-Reply on WhatsApp', action: 'wiz_ai' },
      { label: 'New Fast Website / Funnel', action: 'wiz_web' }
    ]);
  }

  function showLeadForm() {
    state.mode = 'lead_capture';
    var chosen = state.selectedPlan || 'Free 15-Min Strategy & AI Audit';
    var formId = 'kxRecLead_' + Date.now();
    var html = '<p>Drop your <strong>website URL</strong> (and optional email/note) — I’ll prepare a tailored 15-min review for <strong>' + escHtml(chosen) + '</strong>:</p>' +
      '<div class="kx-rec-leadbox" id="' + formId + '">' +
      '<input type="text" data-field="url" placeholder="yourwebsite.com" value="' + escHtml(state.leadUrl) + '" />' +
      '<input type="text" data-field="contact" placeholder="Your name or email (optional)" />' +
      '<div class="kx-rec-ctas">' +
      '<button type="button" class="kx-rec-cta wa" data-submit="wa">Send on WhatsApp →</button>' +
      '<button type="button" class="kx-rec-cta primary" data-submit="contact">Open Audit Form</button>' +
      '</div></div>';
    var wrap = appendMsg('bot', html);
    var box = wrap.querySelector('#' + formId);
    if (!box) return;
    box.addEventListener('click', function (ev) {
      var btn = ev.target.closest('button[data-submit]');
      if (!btn) return;
      var urlVal = (box.querySelector('[data-field="url"]').value || '').trim();
      var contactVal = (box.querySelector('[data-field="contact"]').value || '').trim();
      state.leadUrl = urlVal;
      saveState();
      var mode = btn.getAttribute('data-submit');
      if (mode === 'wa') {
        var msg = 'Hi Kinetix! I’d like a free 15-min audit.\n' +
          'Interest: ' + chosen +
          (urlVal ? '\nWebsite: ' + urlVal : '') +
          (contactVal ? '\nName/Email: ' + contactVal : '') +
          '\nPage: ' + window.location.pathname;
        track('receptionist_whatsapp_lead', { plan: chosen, website_url: urlVal });
        window.open(buildWaLink(msg), '_blank', 'noopener,noreferrer');
        appendMsg('bot', '<p>Opening WhatsApp with your details pre-filled! You can also email us at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.</p>');
      } else {
        track('receptionist_contact_click', { plan: chosen, website_url: urlVal });
        window.location.href = buildContactLink(chosen, urlVal);
      }
    });
  }

  function handleAction(action, label) {
    if (label) appendMsg('user', '<p>' + escHtml(label) + '</p>');
    track('receptionist_chip_click', { action: action, label: label || action });
    switch (action) {
      case 'all_pricing': return showAllPricing();
      case 'search': return showSearch();
      case 'ads': return showAds();
      case 'tracking': return showTracking();
      case 'ai': return showAi();
      case 'web': return showWeb();
      case 'guarantee': return showGuarantee();
      case 'terms': return showTerms();
      case 'wizard_start': return startWizard();
      case 'lead_form': return showLeadForm();
      case 'wiz_search':
        state.leadGoal = 'Google & AI Search Visibility';
        state.selectedPlan = 'Search Visibility';
        return botSay(
          '<p>Best match for organic Google + AI citations: <strong>Search Visibility</strong> (includes SEO, GEO, AEO, AIO &amp; SXO + Improvement Guarantee):</p>' +
          '<div class="kx-rec-card">' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Starting out / Local</span><span class="kx-rec-card-sub">25 keywords · 3-mo min ($297)</span></div><span class="kx-rec-card-price">$99/mo</span></div>' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Growing Business</span><span class="kx-rec-card-sub">100–150 keywords · most popular</span></div><span class="kx-rec-card-price">$199–$249/mo</span></div>' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Aggressive / Multi-area</span><span class="kx-rec-card-sub">200 keywords · 3-mo min ($897)</span></div><span class="kx-rec-card-price">$299/mo</span></div>' +
          '</div>' + ctaRow('Search Visibility'),
          [{ label: 'Get Free Search Review', action: 'lead_form', accent: true }, { label: 'Read Guarantee', action: 'guarantee' }, { label: 'All Plans', action: 'all_pricing' }]
        );
      case 'wiz_ads':
        state.leadGoal = 'Fast Leads via Paid Ads';
        state.selectedPlan = 'Performance Marketing (All 5 + sGTM)';
        return botSay(
          '<p>For fast tracked leads, I recommend <strong>Performance Marketing</strong>:</p>' +
          '<div class="kx-rec-card">' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Single Channel Focus</span><span class="kx-rec-card-sub">Google, Meta, OpenAI, Snapchat or LinkedIn</span></div><span class="kx-rec-card-price">$299/mo</span></div>' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Best Value: All 5 + sGTM</span><span class="kx-rec-card-sub">Only +$50/mo extra &amp; includes tracking!</span></div><span class="kx-rec-card-price">$349/mo</span></div>' +
          '</div><p style="font-size:11.6px;color:rgba(255,255,255,0.68)">Ad spend &amp; hosting are paid directly by you.</p>' + ctaRow('Performance Marketing ($349/mo All 5 + sGTM)'),
          [{ label: 'Book Ads Review', action: 'lead_form', accent: true }, { label: 'See Tracking First ($29)', action: 'tracking' }, { label: 'All Plans', action: 'all_pricing' }]
        );
      case 'wiz_tracking':
        state.leadGoal = 'Fix Conversion Tracking';
        state.selectedPlan = 'GTM Server-Side Tracking ($59)';
        return botSay(
          '<p>Smart move — fixing tracking first saves wasted ad spend! Start with:</p>' +
          '<div class="kx-rec-card">' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Tracking Audit (quick check)</span><span class="kx-rec-card-sub">One-time diagnostic</span></div><span class="kx-rec-card-price">$29</span></div>' +
          '<div class="kx-rec-card-row"><div><span class="kx-rec-card-lbl">Full sGTM Setup (recommended)</span><span class="kx-rec-card-sub">One-time build (hosting paid by client)</span></div><span class="kx-rec-card-price">$59</span></div>' +
          '</div>' + ctaRow('GTM Server-Side Tracking ($59)'),
          [{ label: 'Send URL to Start', action: 'lead_form', accent: true }, { label: 'All Plans', action: 'all_pricing' }]
        );
      case 'wiz_ai':
        state.leadGoal = 'WhatsApp AI Automation';
        state.selectedPlan = 'AI Automations (from $99)';
        return botSay(
          '<p>Perfect! Our <strong>AI Automations</strong> start <strong>from $99</strong> (1 custom n8n or WhatsApp workflow that replies, qualifies &amp; books 24/7 — and you own it 100%).</p>' + ctaRow('AI Automation (from $99)'),
          [{ label: 'Scope My Workflow', action: 'lead_form', accent: true }, { label: 'All Plans', action: 'all_pricing' }]
        );
      case 'wiz_web':
        state.leadGoal = 'Website / Funnel Build';
        state.selectedPlan = 'Websites (from $129)';
        return botSay(
          '<p>Our <strong>Web &amp; Funnel Development</strong> starts <strong>from $129</strong> — scoped to your build for fast mobile speed and higher bookings.</p>' + ctaRow('Website / Funnel (from $129)'),
          [{ label: 'Scope My Website', action: 'lead_form', accent: true }, { label: 'All Plans', action: 'all_pricing' }]
        );
      default:
        return showAllPricing();
    }
  }

  /* -------- Natural-Language Intent Matcher (English + Hinglish) -------- */
  function respondToText(raw) {
    var text = raw.trim();
    if (!text) return;
    appendMsg('user', '<p>' + escHtml(text) + '</p>');
    track('receptionist_message', { message_length: text.length });

    var low = text.toLowerCase();

    // Detect a pasted website URL automatically -> convert!
    var urlMatch = text.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.[a-z]{2,}(?:\/[^\s]*)?)/i);
    if (urlMatch && !/kinetixrevenue\.com|wa\.me|gmail\.com/i.test(urlMatch[0])) {
      state.leadUrl = urlMatch[0];
      saveState();
      var chosen = state.selectedPlan || 'Free 15-Min Strategy & AI Audit';
      var waMsg = 'Hi Kinetix! Please review my website: ' + state.leadUrl + '\nInterest: ' + chosen;
      botSay(
        '<p>Got it! I saved <strong>' + escHtml(state.leadUrl) + '</strong> for your free 15-min review.</p>' +
        '<p>Send it straight to our strategist on WhatsApp or open the audit form:</p>' +
        '<div class="kx-rec-ctas">' +
        '<a class="kx-rec-cta wa" href="' + buildWaLink(waMsg) + '" target="_blank" rel="noopener noreferrer">Send on WhatsApp →</a>' +
        '<a class="kx-rec-cta primary" href="' + buildContactLink(chosen, state.leadUrl) + '">Book Free Audit</a>' +
        '</div>',
        [{ label: 'See All Pricing', action: 'all_pricing' }, { label: 'Recommend a Plan', action: 'wizard_start' }]
      );
      return;
    }

    if (/\b(guarantee|refund|promise|surety|risk|back)\b/.test(low)) return showGuarantee();
    if (/\b(pay|payment|stripe|wise|wire|billing|invoice|own|ownership|advance|hosting|ad spend|terms|condition|usd|gbp|aed|inr)\b/.test(low)) return showTerms();
    if (/\b(track|gtm|sgtm|server|capi|ga4|pixel|analytics|29|59)\b/.test(low)) return showTracking();
    if (/\b(whatsapp|n8n|bot|agent|automat|ai reply|workflow|crm|auto)\b/.test(low)) return showAi();
    if (/\b(web|website|site|landing|funnel|speed|redesign|129)\b/.test(low)) return showWeb();
    if (/\b(ads|ad|ppc|google ads|meta|facebook|instagram|linkedin|snapchat|chatgpt ads|openai|paid|roas|299|349)\b/.test(low)) return showAds();
    if (/\b(seo|geo|aeo|aio|sxo|rank|ranking|keyword|google|chatgpt|perplexity|search|traffic|99|149|199|249)\b/.test(low)) return showSearch();
    if (/\b(price|pricing|cost|plan|plans|package|packages|rate|kitna|paisa|budget|fee|fees|charge|charges|cheap|start)\b/.test(low)) return showAllPricing();
    if (/\b(recommend|suggest|best|choose|confused|which|help|konsa|kya lu|guide|start)\b/.test(low)) return startWizard();
    if (/\b(book|call|audit|contact|email|phone|number|talk|meeting|consult|review|demo)\b/.test(low)) return showLeadForm();
    if (/\b(hi|hello|hey|hlo|namaste|salam|bhai|bro|yo|good morning|good evening)\b/.test(low)) {
      return botSay('<p>Hey! Welcome to <strong>Kinetix Revenue</strong> 👋 I’m <strong>Maya</strong>, your growth receptionist.</p><p>I can explain all 5 services, exact pricing ($29–$349/mo), and our guarantee — or match you with the best plan. What would you like to check?</p>', DEFAULT_CHIPS);
    }

    botSay(
      '<p>I can help with all 5 Kinetix services, exact prices, terms, or a free 15-min audit for your site. Pick a quick option below or paste your website URL:</p>' +
      ctaRow(state.selectedPlan || 'General Inquiry'),
      DEFAULT_CHIPS
    );
  }

  /* -------- Contextual Greeting -------- */
  function getGreetingHtml() {
    var p = (window.location.pathname || '').toLowerCase();
    if (p.indexOf('next-gen-search') !== -1) {
      state.selectedPlan = 'Search Visibility';
      return '<p>Hi! I’m <strong>Maya</strong> at Kinetix 👋 Checking out <strong>Search Visibility</strong>?</p><p>Plans run <strong>$99–$299/mo</strong> (25–200 keywords, SEO+GEO+AEO+AIO+SXO) with our 3-month Improvement Guarantee. Want a quick tier match or free review?</p>';
    }
    if (p.indexOf('performance-marketing') !== -1) {
      state.selectedPlan = 'Performance Marketing (Paid Ads)';
      return '<p>Hi! I’m <strong>Maya</strong> at Kinetix 👋 Looking at <strong>Paid Ads</strong>?</p><p>1 platform is <strong>$299/mo</strong>, or all 5 platforms + server-side tracking is <strong>$349/mo</strong> (ad spend paid directly by you). Want me to compare?</p>';
    }
    if (p.indexOf('analytics-tracking') !== -1) {
      state.selectedPlan = 'Analytics & Server-Side Tracking';
      return '<p>Hi! I’m <strong>Maya</strong> at Kinetix 👋 Need clean tracking?</p><p>Our <strong>Tracking Audit is $29</strong> and full <strong>GTM Server-Side Tracking is $59</strong> (one-time). Want to check what fits your site?</p>';
    }
    if (p.indexOf('ai-automation') !== -1) {
      state.selectedPlan = 'AI Automations';
      return '<p>Hi! I’m <strong>Maya</strong> at Kinetix 👋 Interested in <strong>AI &amp; WhatsApp Automations</strong>?</p><p>Projects start <strong>from $99</strong> (1 custom n8n or WhatsApp workflow you own 100%). Want to scope yours?</p>';
    }
    if (p.indexOf('web-funnel') !== -1) {
      state.selectedPlan = 'Web & Funnel Development';
      return '<p>Hi! I’m <strong>Maya</strong> at Kinetix 👋 Planning a faster <strong>Website or Funnel</strong>?</p><p>Builds start <strong>from $129</strong>, scoped to your pages &amp; booking flow. Want a quick estimate?</p>';
    }
    if (p.indexOf('pricing') !== -1) {
      return '<p>Hi! I’m <strong>Maya</strong> at Kinetix 👋 Comparing plans?</p><p>Tell me your main goal or paste your website URL — I’ll recommend the exact package in 10 seconds.</p>';
    }
    return '<p>Hi! Welcome to <strong>Kinetix Revenue</strong> 👋 I’m <strong>Maya</strong>, your AI receptionist.</p><p>I can explain all <strong>5 services, real plans &amp; pricing ($29–$349)</strong>, answer guarantee questions, or book your <strong>free 15-min audit</strong>.</p>';
  }

  /* -------- Open / Close / Reset -------- */
  function setOpen(next) {
    state.open = !!next;
    root.classList.toggle('is-open', state.open);
    var launcher = root.querySelector('.kx-rec-launcher');
    if (launcher) launcher.setAttribute('aria-expanded', state.open ? 'true' : 'false');
    if (state.open) {
      track('receptionist_open');
      if (!state.greeted && !state.messages.length) {
        state.greeted = true;
        appendMsg('bot', getGreetingHtml());
        appendChips(DEFAULT_CHIPS);
      } else if (!bodyEl.querySelector('.kx-rec-chips')) {
        appendChips(DEFAULT_CHIPS);
      }
      setTimeout(function () { if (inputEl) inputEl.focus(); }, 180);
    }
  }

  function resetChat() {
    state.messages = [];
    state.selectedPlan = '';
    state.leadGoal = '';
    state.mode = null;
    state.greeted = true;
    saveState();
    bodyEl.innerHTML = '';
    appendMsg('bot', getGreetingHtml());
    appendChips(DEFAULT_CHIPS);
  }

  /* -------- Initialize Widget -------- */
  function init() {
    injectStyles();

    // Remove any leftover old chat iframe if present
    var oldIframe = document.getElementById('chat-embed-iframe');
    if (oldIframe && oldIframe.parentNode) oldIframe.parentNode.removeChild(oldIframe);

    root = document.createElement('div');
    root.className = 'kx-rec-root';
    root.id = 'kx-receptionist';
    root.innerHTML =
      '<div class="kx-rec-panel" role="dialog" aria-label="Kinetix Revenue Receptionist">' +
        '<div class="kx-rec-head">' +
          '<div class="kx-rec-hleft">' +
            '<div class="kx-rec-avatar"><img src="' + LOGO_PATH + '" alt="Kinetix" /><span class="kx-rec-dot"></span></div>' +
            '<div><div class="kx-rec-hname">Maya · Kinetix Desk</div><div class="kx-rec-hstatus">Online · Services &amp; Pricing Guide</div></div>' +
          '</div>' +
          '<div class="kx-rec-hactions">' +
            '<button type="button" class="kx-rec-iconbtn" data-kx-rec="reset" title="Restart chat" aria-label="Restart chat"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg></button>' +
            '<button type="button" class="kx-rec-iconbtn" data-kx-rec="close" title="Close" aria-label="Close receptionist"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>' +
          '</div>' +
        '</div>' +
        '<div class="kx-rec-body"></div>' +
        '<div class="kx-rec-foot">' +
          '<form class="kx-rec-form" autocomplete="off">' +
            '<input type="text" class="kx-rec-input" placeholder="Ask about pricing, plans, or paste URL..." aria-label="Type your message" />' +
            '<button type="submit" class="kx-rec-send" aria-label="Send message"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button>' +
          '</form>' +
          '<div class="kx-rec-meta">Instant desk · <a href="' + buildWaLink('Hi Kinetix! I have a question about your plans.') + '" target="_blank" rel="noopener noreferrer">WhatsApp</a> · <a href="/pricing">Pricing</a> · <a href="/contact">Book Audit</a></div>' +
        '</div>' +
      '</div>' +
      '<div class="kx-rec-tease" id="kx-rec-tease" style="display:none">' +
        '<div><strong>Maya · Kinetix Desk</strong>Need plans, pricing ($29–$349), or the right recommendation?</div>' +
        '<button type="button" class="kx-rec-tease-close" aria-label="Dismiss message">×</button>' +
      '</div>' +
      '<button type="button" class="kx-rec-launcher" aria-expanded="false" aria-label="Open Kinetix Receptionist">' +
        '<span class="kx-rec-avatar"><img src="' + LOGO_PATH + '" alt="" /><span class="kx-rec-dot"></span></span>' +
        '<span class="kx-rec-lcopy"><span class="kx-rec-ltitle">Ask Kinetix</span><span class="kx-rec-lsub">Plans &amp; Pricing</span></span>' +
      '</button>';

    document.body.appendChild(root);

    panel = root.querySelector('.kx-rec-panel');
    bodyEl = root.querySelector('.kx-rec-body');
    inputEl = root.querySelector('.kx-rec-input');
    teaseEl = root.querySelector('#kx-rec-tease');

    // Hydrate saved messages if any
    if (state.messages.length) {
      state.messages.forEach(function (m) { appendMsg(m.role, m.html, true); });
      appendChips(DEFAULT_CHIPS);
    }

    // Events
    root.querySelector('.kx-rec-launcher').addEventListener('click', function () {
      setOpen(!state.open);
    });
    root.querySelector('[data-kx-rec="close"]').addEventListener('click', function () { setOpen(false); });
    root.querySelector('[data-kx-rec="reset"]').addEventListener('click', resetChat);

    teaseEl.addEventListener('click', function (ev) {
      if (ev.target.closest('.kx-rec-tease-close')) {
        teaseEl.style.display = 'none';
        try { sessionStorage.setItem('kx_rec_tease_off', '1'); } catch (e) {}
        return;
      }
      setOpen(true);
    });

    root.querySelector('.kx-rec-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var val = inputEl.value;
      inputEl.value = '';
      respondToText(val);
    });

    bodyEl.addEventListener('click', function (ev) {
      var wa = ev.target.closest('a[data-kx-rec-wa]');
      if (wa) track('receptionist_whatsapp_lead', { plan: wa.getAttribute('data-kx-rec-wa') });
      var ct = ev.target.closest('a[data-kx-rec-contact]');
      if (ct) track('receptionist_contact_click', { plan: ct.getAttribute('data-kx-rec-contact') });
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && state.open) setOpen(false);
    });

    // Show gentle greeting bubble after 4s (once per session, desktop only)
    var teaseOff = false;
    try { teaseOff = sessionStorage.getItem('kx_rec_tease_off') === '1'; } catch (e) {}
    if (!teaseOff && window.innerWidth > 520) {
      setTimeout(function () {
        if (!state.open && teaseEl) teaseEl.style.display = 'flex';
      }, 4000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
