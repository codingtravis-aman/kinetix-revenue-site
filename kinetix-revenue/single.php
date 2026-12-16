<?php
/**
 * Single Blog Post Template
 */
get_header();
?>
<div class="main">
<?php if (have_posts()) : while (have_posts()) : the_post(); ?>
  <div class="block post-titlebar">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-9 text-center pt-5 mt-5">
          <span class="text-uppercase text-white d-block mb-3"><?php echo esc_html(get_the_date('d F Y')); ?></span>
          <h1 class="text-white mb-4"><?php the_title(); ?></h1>
        </div>
      </div>
      <?php
      $kx_single_thumb = get_the_post_thumbnail_url(get_the_ID(), 'full');
      if (!$kx_single_thumb && preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', get_the_content(), $kx_single_m)) {
          $kx_single_thumb = $kx_single_m[1];
      }
      if ($kx_single_thumb) :
      ?>
      <div class="row justify-content-center mt-2">
        <div class="col-12 col-lg-10">
          <div class="kx-hero-side-pic"><img src="<?php echo esc_url($kx_single_thumb); ?>" alt="<?php the_title_attribute(); ?>" class="img-fluid w-100 kx-media-cover" decoding="async"></div>
        </div>
      </div>
      <?php endif; ?>
    </div>
  </div>
  <div class="block pt-0">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-12 col-lg-9 text-white single-post-content-wrapper">
          <?php the_content(); ?>
        </div>
      </div>
    </div>
  </div>
<?php endwhile; endif; ?>
  <div class="cta-section block overflow-hidden bg-white">
    <div class="rive-animation"><canvas id="ctaAnimation"></canvas></div>
    <div class="container">
      <div class="row">
        <div class="col-12 cta-section-content text-center">
          <img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/Kinetix_logo_for_light_bg.png" alt="Kinetix Revenue" class="kx-light-logo">
          <h2 class="h3">Want us to engineer this for your pipeline?</h2>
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
