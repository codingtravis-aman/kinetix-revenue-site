<?php
/* Template Name: Blog */
get_header();
?>
<div class="main">
  <div class="block post-titlebar">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-8 col-xl-6 text-center pt-5 mt-5">
          <span class="text-uppercase text-white d-block mb-3">insights &amp; playbooks</span>
          <h1 class="text-white mb-3">Revenue <span>Insights</span></h1>
          <div class="text-white text-large"><p>Practical playbooks across our 5 core services: Next-Gen Search, Paid Ads, Server-Side Tracking, AI WhatsApp Agents, and Fast Funnels.</p></div>
        </div>
      </div>
    </div>
  </div>
  <div class="block latest-post-grid-block pt-0">
    <div class="container">
      <div class="row post-card-items">
<?php
$kx_blog_archive = new WP_Query(array(
    'post_type'           => 'post',
    'post_status'         => 'publish',
    'posts_per_page'      => 12,
    'ignore_sticky_posts' => true,
));
if ($kx_blog_archive->have_posts()) :
    $kx_arc_idx = 0;
    while ($kx_blog_archive->have_posts()) :
        $kx_blog_archive->the_post();
        $kx_arc_thumb = get_the_post_thumbnail_url(get_the_ID(), 'large');
        if (!$kx_arc_thumb) {
            if (preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', get_the_content(), $kx_arc_m)) {
                $kx_arc_thumb = $kx_arc_m[1];
            } else {
                $kx_arc_thumb = get_template_directory_uri() . '/assets/images/cards/card_blog_02_aeo.png';
            }
        }
        $kx_cats = get_the_category();
        $kx_cat_label = !empty($kx_cats) ? $kx_cats[0]->name : get_the_date('d F Y');
        $kx_arc_idx++;
?>
        <div class="col-12 col-md-6 post-card-item mb-5">
          <div class="post-card-thumb mb-4">
            <a href="<?php the_permalink(); ?>" class="post-grid-pic d-block text-decoration-none"><img src="<?php echo esc_url($kx_arc_thumb); ?>" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="<?php the_title_attribute(); ?>" loading="lazy" decoding="async"></a>
          </div>
          <div class="post-card-content text-white">
            <span class="date pb-2 d-block"><?php echo esc_html($kx_cat_label); ?></span>
            <h3 class="h5"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
            <p><?php echo esc_html(wp_trim_words(get_the_excerpt(), 24)); ?></p>
          </div>
        </div>
<?php
    endwhile;
    wp_reset_postdata();
else :
?>
        <div class="col-12 col-md-6 post-card-item mb-5">
  <div class="post-card-thumb mb-4">
    <a href="<?php echo esc_url(home_url('/technical-seo-checklist/')); ?>" class="post-grid-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/Gemini_Generated_Image_tgh5lftgh5lftgh5.png" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="The Technical SEO Checklist for AI Search Revenue" decoding="async"></a>
  </div>
  <div class="post-card-content text-white">
    <span class="date pb-2 d-block">Services &amp; Search</span>
    <h3 class="h5"><a href="<?php echo esc_url(home_url('/technical-seo-checklist/')); ?>">The Technical SEO Checklist for AI Search Revenue</a></h3>
    <p>How to ensure Google, ChatGPT, Perplexity, and AI Overviews crawl, trust, and cite your service pages.</p>
  </div>
</div><div class="col-12 col-md-6 post-card-item mb-5">
  <div class="post-card-thumb mb-4">
    <a href="<?php echo esc_url(home_url('/aeo-guide/')); ?>" class="post-grid-pic d-block text-decoration-none"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_blog_02_aeo.png" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="Answer Engine Optimisation Complete Guide Playbook" loading="lazy" decoding="async"></a>
  </div>
  <div class="post-card-content text-white">
    <span class="date pb-2 d-block">Next-Gen Search (GEO, AEO &amp; SEO)</span>
    <h3 class="h5"><a href="<?php echo esc_url(home_url('/aeo-guide/')); ?>">Answer Engine Optimisation (AEO): The Complete Guide</a></h3>
    <p>Entity architecture, direct-answer blocks, and structured schema for Healthcare, Education, Real Estate, Contractors &amp; B2B Tech.</p>
  </div>
</div><div class="col-12 col-md-6 post-card-item mb-5">
  <div class="post-card-thumb mb-4">
    <a href="<?php echo esc_url(home_url('/analytics-tracking/')); ?>" class="post-grid-pic d-block text-decoration-none"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_blog_03_tracking.png" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="GA4 Server-Side GTM and Meta CAPI Signal Recovery" loading="lazy" decoding="async"></a>
  </div>
  <div class="post-card-content text-white">
    <span class="date pb-2 d-block">Analytics &amp; Server-Side Tracking Setup</span>
    <h3 class="h5"><a href="<?php echo esc_url(home_url('/analytics-tracking/')); ?>">GA4, Server-Side GTM &amp; Meta CAPI: Eliminating Ad Signal Loss</a></h3>
    <p>How first-party server-side tracking and Offline CRM Sync improve ad ROAS and cut wasted ad spend.</p>
  </div>
</div><div class="col-12 col-md-6 post-card-item mb-5">
  <div class="post-card-thumb mb-4">
    <a href="<?php echo esc_url(home_url('/ai-automation/')); ?>" class="post-grid-pic d-block text-decoration-none"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_blog_04_whatsapp.png" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="Sub-5-Second WhatsApp Booking on n8n Playbook" loading="lazy" decoding="async"></a>
  </div>
  <div class="post-card-content text-white">
    <span class="date pb-2 d-block">AI Automation &amp; WhatsApp Agents</span>
    <h3 class="h5"><a href="<?php echo esc_url(home_url('/ai-automation/')); ?>">Sub-5-Second WhatsApp Booking on n8n: 24/7 Lead Qualification</a></h3>
    <p>Why instant AI response and automated calendar booking dramatically raise consultation show rates.</p>
  </div>
</div><div class="col-12 col-md-6 post-card-item mb-5">
  <div class="post-card-thumb mb-4">
    <a href="<?php echo esc_url(home_url('/performance-marketing/')); ?>" class="post-grid-pic d-block text-decoration-none"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_blog_05_paid_ads.png" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="7-Platform Paid Acquisition Stack Playbook" loading="lazy" decoding="async"></a>
  </div>
  <div class="post-card-content text-white">
    <span class="date pb-2 d-block">Performance Marketing (Paid Ads)</span>
    <h3 class="h5"><a href="<?php echo esc_url(home_url('/performance-marketing/')); ?>">Omnichannel Paid Ads: Google, Meta, YouTube, LinkedIn, TikTok, Bing &amp; ChatGPT Ads</a></h3>
    <p>Structuring high-intent campaigns with 100% client account ownership across 7 ad platforms.</p>
  </div>
</div><div class="col-12 col-md-6 post-card-item mb-5">
  <div class="post-card-thumb mb-4">
    <a href="<?php echo esc_url(home_url('/web-funnel-development/')); ?>" class="post-grid-pic d-block text-decoration-none"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_blog_06_funnels.png" width="640" height="358" class="img-fluid wp-post-image kx-media-cover" alt="Fast Mobile-First Ad Landing Pages and Funnels" loading="lazy" decoding="async"></a>
  </div>
  <div class="post-card-content text-white">
    <span class="date pb-2 d-block">Web &amp; Funnel Development</span>
    <h3 class="h5"><a href="<?php echo esc_url(home_url('/web-funnel-development/')); ?>">Fast Mobile-First Ad Landing Pages &amp; Booking Funnels</a></h3>
    <p>Why sub-second mobile-first landing pages convert paid traffic at 2–3x higher rates.</p>
  </div>
</div>
<?php endif; ?>
</div>
    </div>
  </div>
  <div class="cta-section block overflow-hidden bg-white">
    <div class="rive-animation"><canvas id="ctaAnimation"></canvas></div>
    <div class="container">
      <div class="row">
        <div class="col-12 cta-section-content text-center">
          <img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/Kinetix_logo_for_light_bg.png" alt="Kinetix Revenue" class="kx-light-logo">
          <h2 class="h3">Want us to audit your current growth stack?</h2>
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
