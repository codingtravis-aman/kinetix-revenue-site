<?php
/* Template Name: AI Website Audit */
get_header();
?>
<div class="main">
  <div class="block audit-form-block inner-banner">
    <div class="container">
      <div class="row audit-form-block-inner align-items-center">
        <div class="col-12 col-lg-5 mb-4 mb-lg-0 pe-lg-5">
          <div class="audit-form-block-content">
            <span class="kx-eyebrow mb-2 d-inline-block">15-MIN STRATEGY &amp; AI AUDIT</span>
            <h1 class="h2 text-white mb-lg-3 pb-2">Find Out What Your Website &amp; Funnel Are <span>Really Costing You</span></h1>
            <div class="audit-form-description text-white">
              <p>Get a tailored audit covering Next-Gen Search (GEO, AEO &amp; SEO), Performance Marketing, Server-Side Tracking (GA4, sGTM, Meta CAPI), AI WhatsApp Automation, and Funnel Speed.</p>
            </div>
          </div>
        </div>
        <div class="col-12 col-lg-7">
          <div class="audit-form-card">
            <div class="audit-form-item">
              <h4 class="h5 text-white mb-3 pb-lg-1">Book Free 15-Min Strategy & AI Audit</h4>
              <form onsubmit="event.preventDefault(); var u=document.getElementById('kx-audit-url').value, i=document.getElementById('kx-audit-ind').value; if(!u.trim()) return; window.open('https://wa.me/919560567598?text=' + encodeURIComponent('Hi Kinetix Revenue, I want to Book a Free 15-Min Strategy & AI Audit for: '+u+' (Industry: '+i+')'), '_blank', 'noopener');">
                <div class="mb-3">
                  <input id="kx-audit-url" type="text" required placeholder="https://yourwebsite.com" class="form-control kx-audit-input">
                </div>
                <div class="mb-3">
                  <select id="kx-audit-ind" class="form-select kx-audit-select">
                    <option value="Healthcare & Aesthetic Clinics">Healthcare & Aesthetic Clinics</option><option value="Education & Admissions">Education & Admissions</option><option value="Real Estate">Real Estate</option><option value="Home Improvement & Contractors">Home Improvement & Contractors</option><option value="B2B Tech & Professional Services">B2B Tech & Professional Services</option>
                  </select>
                </div>
                <button type="submit" class="btn btn-yellow w-100 kx-audit-submit">Book Free 15-Min Strategy & AI Audit &rarr;</button>
              </form>
              <p class="text-white text-small text-center opacity-75 mt-3 mb-0 kx-audit-links">Direct WhatsApp: <a href="https://wa.me/919560567598" target="_blank" rel="noopener" >+91 9560567598</a> &bull; Email: <a href="mailto:reachout.kinetix@gmail.com" >reachout.kinetix@gmail.com</a></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="block number-with-content">
    <div class="container">
      <h2 class="text-center text-white mb-5 pb-4">Your Audit in <span>Three Simple Steps</span></h2>
      <div class="row justify-content-center factor-items">
        <div class="col-12 factor-item"><div class="factor-content"><span class="big-number flex-shrink-0">01</span><div class="factor-content-inner"><h4 class="h3 text-white">Submit Your Website URL</h4><div class="text-white"><p>Drop in your site address and select your industry—no technical setup needed.</p></div></div></div></div>
        <div class="col-12 factor-item"><div class="factor-content"><span class="big-number flex-shrink-0">02</span><div class="factor-content-inner"><h4 class="h3 text-white">We Audit All 5 Core Pillars</h4><div class="text-white"><p>We benchmark Next-Gen Search (GEO/AEO/SEO), Paid Ads readiness, Server-Side Tracking (GA4/sGTM/Meta CAPI), WhatsApp speed-to-lead, and mobile funnel conversion.</p></div></div></div></div>
        <div class="col-12 factor-item"><div class="factor-content"><span class="big-number flex-shrink-0">03</span><div class="factor-content-inner"><h4 class="h3 text-white">15-Min Strategy Walkthrough</h4><div class="text-white"><p>Walk away with a prioritized roadmap—whether you deploy individual core systems or The Kinetix Growth Engine.</p></div></div></div></div>
      </div>
    </div>
  </div>

  <div class="cta-section block overflow-hidden bg-white">
    <div class="rive-animation"><canvas id="ctaAnimation"></canvas></div>
    <div class="container">
      <div class="row">
        <div class="col-12 cta-section-content text-center">
          <img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/Kinetix_logo_for_light_bg.png" alt="Kinetix Revenue" class="kx-light-logo">
          <h2 class="h3">Ready to uncover hidden pipeline leaks?</h2>
          <h3 class="h2 pb-4 fw-semibold"><span>Let&rsquo;s talk</span></h3>
          <p class="mb-4 kx-cta-meta">WhatsApp: <a href="https://wa.me/919560567598" target="_blank" rel="noopener">+91 9560567598</a> &bull; Email: <a href="mailto:reachout.kinetix@gmail.com">reachout.kinetix@gmail.com</a></p>
          <div class="btn-group"><span class="bg-white"></span><a class="cta-btn" href="https://wa.me/919560567598" target="_blank" rel="noopener"><small>Book Free Audit</small><small class="hover-text">let&rsquo;s scale!</small></a></div>
        </div>
      </div>
    </div>
  </div>
</div>
<?php
get_footer();
