<?php
get_header();
?>

        <div class="main">
            <div class="hero-block ">
                <div class="hero-image ">
                    <!--<div class="animation-lottie-image lottie-wrapper"> <dotlottie-player src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/downloaded/wp-content/uploads/2026/05/grizzly-bg-new-02.riv" class="lottie-animation" background="transparent" speed="1" direction="1" loop autoplay></dotlottie-player></div> --> <!-- 		<rive-player
 src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/downloaded/wp-content/uploads/2026/05/grizzly-bg-new-02.riv"
 state-machines="State Machine 1"
 autoplay
 style="width:100%;max-width:720px;height:420px;display:block;margin:auto;border-radius:12px"
 aria-label="Interactive Rive animation"
 ></rive-player> -->
                    <div class="hero-pic kx-hero-lion" aria-hidden="true"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/hero_lion_bg.jpg" alt="" loading="eager" decoding="async"></div>
                    <div class="kx-hero-crescent-wrap" aria-hidden="true"><div class="kx-hero-crescent"></div></div>
                    <div class="rive-animation"><canvas id="riveCanvas"></canvas></div>
                </div>
                <div class="container">
                    <div class="row justify-content-center">
                        <div class="col-12 col-lg-8 col-xl-6 hero-content text-center">
                            <div class="hero-review pb-4"> <span class="kx-cg-badges kx-hero-btn-label" aria-label="Clutch &amp; Google Reviews"><span style="width:30px;height:30px;border-radius:50%;background:#ffffff;display:inline-flex;align-items:center;justify-content:center;border:2px solid #0b140d;z-index:1;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M16.5 7.5A6.5 6.5 0 1 0 16.5 16.5" stroke="#17313b" stroke-width="3.2" stroke-linecap="round"/><circle cx="16.5" cy="12" r="2.2" fill="#ef4444"/></svg></span><span style="width:30px;height:30px;border-radius:50%;background:#ffffff;display:inline-flex;align-items:center;justify-content:center;border:2px solid #0b140d;margin-left:-8px;z-index:2;"><svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.4-2.5c-.9.6-2 1-3.2 1-2.5 0-4.6-1.7-5.4-4H3.1v2.6C4.8 19.9 8.1 22 12 22z"/><path fill="#FBBC05" d="M6.6 14.1c-.2-.6-.3-1.3-.3-2.1s.1-1.5.3-2.1V7.3H3.1C2.4 8.7 2 10.3 2 12s.4 3.3 1.1 4.7l3.5-2.6z"/><path fill="#EA4335" d="M12 5.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 3 14.7 2 12 2 8.1 2 4.8 4.1 3.1 7.3l3.5 2.6c.8-2.3 2.9-4 5.4-4z"/></svg></span></span> <a
                                    href="#systems"
                                    target="_blank">
                                    <div class="wp-gr rpi wpac" style="--star-color: #eeff04;" data-id="767"
                                        data-layout="rating" data-exec="false"
                                        data-options='{"text_size":"","trans":{"read more":"read more"}}'> <svg
                                            xmlns="http://www.w3.org/2000/svg" style="display:none!important">
                                            <symbol id="grw-tripadvisor" viewbox="0 0 713.496 713.496">
                                                <g>
                                                    <circle fill="#34E0A1" cx="356.749" cy="356.748" r="356.748">
                                                    </circle>
                                                    <path
                                                        d="M577.095,287.152l43.049-46.836h-95.465c-47.792-32.646-105.51-51.659-167.931-51.659   c-62.342,0-119.899,19.054-167.612,51.659H93.432l43.049,46.836c-26.387,24.075-42.929,58.754-42.929,97.259   c0,72.665,58.914,131.578,131.579,131.578c34.519,0,65.968-13.313,89.446-35.077l42.172,45.919l42.172-45.879   c23.478,21.764,54.887,35.037,89.406,35.037c72.665,0,131.658-58.913,131.658-131.578   C620.024,345.866,603.483,311.188,577.095,287.152z M225.17,473.458c-49.188,0-89.047-39.859-89.047-89.047   s39.86-89.048,89.047-89.048c49.187,0,89.047,39.86,89.047,89.048S274.357,473.458,225.17,473.458z M356.788,381.82   c0-58.595-42.61-108.898-98.853-130.383c30.413-12.716,63.776-19.771,98.813-19.771s68.439,7.055,98.853,19.771   C399.399,272.962,356.788,323.226,356.788,381.82z M488.367,473.458c-49.188,0-89.048-39.859-89.048-89.047   s39.86-89.048,89.048-89.048s89.047,39.86,89.047,89.048S537.554,473.458,488.367,473.458z M488.367,337.694   c-25.79,0-46.677,20.887-46.677,46.677c0,25.789,20.887,46.676,46.677,46.676c25.789,0,46.676-20.887,46.676-46.676   C535.042,358.621,514.156,337.694,488.367,337.694z M271.846,384.411c0,25.789-20.887,46.676-46.676,46.676   s-46.676-20.887-46.676-46.676c0-25.79,20.887-46.677,46.676-46.677C250.959,337.694,271.846,358.621,271.846,384.411z">
                                                    </path>
                                                </g>
                                            </symbol>
                                            <symbol id="grw-google" viewbox="0 0 512 512">
                                                <g fill="none" fill-rule="evenodd">
                                                    <path
                                                        d="M482.56 261.36c0-16.73-1.5-32.83-4.29-48.27H256v91.29h127.01c-5.47 29.5-22.1 54.49-47.09 71.23v59.21h76.27c44.63-41.09 70.37-101.59 70.37-173.46z"
                                                        fill="#4285f4"></path>
                                                    <path
                                                        d="M256 492c63.72 0 117.14-21.13 156.19-57.18l-76.27-59.21c-21.13 14.16-48.17 22.53-79.92 22.53-61.47 0-113.49-41.51-132.05-97.3H45.1v61.15c38.83 77.13 118.64 130.01 210.9 130.01z"
                                                        fill="#34a853"></path>
                                                    <path
                                                        d="M123.95 300.84c-4.72-14.16-7.4-29.29-7.4-44.84s2.68-30.68 7.4-44.84V150.01H45.1C29.12 181.87 20 217.92 20 256c0 38.08 9.12 74.13 25.1 105.99l78.85-61.15z"
                                                        fill="#fbbc05"></path>
                                                    <path
                                                        d="M256 113.86c34.65 0 65.76 11.91 90.22 35.29l67.69-67.69C373.03 43.39 319.61 20 256 20c-92.25 0-172.07 52.89-210.9 130.01l78.85 61.15c18.56-55.78 70.59-97.3 132.05-97.3z"
                                                        fill="#ea4335"></path>
                                                    <path d="M20 20h472v472H20V20z"></path>
                                                </g>
                                            </symbol>
                                        </svg>
                                        <div class="wp-google-list">
                                            <div class="grw-header">
                                                <div class="grw-header-inner rpi-flx rpi-row12">
                                                    <div class="rpi-flx rpi-col8"> <span class="rpi-stars"
                                                            style="--rating:5.0">5.0</span>
                                                        <div class="wp-google-based">Based on 105 reviews</div>
                                                        <div class="wp-google-powered" role="img"
                                                            aria-label="powered by Google">powered by <span
                                                                aria-hidden="true"><span
                                                                    style="color:#3c6df0!important">G</span><span
                                                                    style="color:#d93025!important">o</span><span
                                                                    style="color:#fb8e28!important">o</span><span
                                                                    style="color:#3c6df0!important">g</span><span
                                                                    style="color:#188038!important">l</span><span
                                                                    style="color:#d93025!important">e</span></span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </a></div>
                            <div class="h1 text-white mb-3" data-animate="blur-in">Revenue systems<br><span>built to</span> scale.</div>
                            <div class="text-white text-large" data-animate="blur-in">
                                <p>We engineer Next-Gen Search (GEO, AEO &amp; SEO), Paid Ads, Server-Side Tracking, AI WhatsApp Agents, and Fast Funnels for Healthcare &amp; Aesthetic Clinics, Education &amp; Admissions, Real Estate, Home Improvement &amp; Contractors, and B2B Tech &amp; Professional Services.</p>
                            </div>
                            <div class="kx-hero-cta-row" data-animate="blur-in"><a class="btn hero-cta-btn" href="https://wa.me/919560567598" target="_blank" rel="noopener"><span class="btn-text">Book Free Audit</span><span class="kx-btn-arrow" aria-hidden="true">&#8599;</span></a><a class="btn hero-cta-btn kx-hero-cta-secondary" href="#growth-architecture"><span class="btn-text">Get Custom Growth Architecture</span></a></div></div></div></div>
                <div class="kx-hero-dual-showcase kx-curved-led">
                    <div class="kx-hero-dual-row">
                        <div class="kx-hero-track kx-hero-track--left">
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>lumierederma.co.uk</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_lumiere_derma.jpg" alt="Lumière Derma — Healthcare &amp; Aesthetic Clinic website" loading="eager" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>kestrelestates.ae</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_kestrel_estates.jpg" alt="Kestrel Estates — Luxury Real Estate advisory website" loading="eager" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>alderstonebuild.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_alder_stone.jpg" alt="Alder &amp; Stone — Architectural Home Remodeling website" loading="eager" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>verveadmissions.edu</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_verve_academy.png" alt="Verve Academy — Executive &amp; STEM Admissions website" loading="eager" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>northstarcloud.io</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_northstar_cloud.png" alt="Northstar Cloud — B2B Revenue Telemetry SaaS website" loading="eager" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>soraoral.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_sora_oral.png" alt="Sora Oral Care — Zurich Cosmetic Dentistry website" loading="eager" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>lumierederma.co.uk</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_lumiere_derma.jpg" alt="Lumière Derma — Healthcare &amp; Aesthetic Clinic website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>kestrelestates.ae</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_kestrel_estates.jpg" alt="Kestrel Estates — Luxury Real Estate advisory website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>alderstonebuild.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_alder_stone.jpg" alt="Alder &amp; Stone — Architectural Home Remodeling website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>verveadmissions.edu</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_verve_academy.png" alt="Verve Academy — Executive &amp; STEM Admissions website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>northstarcloud.io</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_northstar_cloud.png" alt="Northstar Cloud — B2B Revenue Telemetry SaaS website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>soraoral.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_sora_oral.png" alt="Sora Oral Care — Zurich Cosmetic Dentistry website" loading="lazy" decoding="async"></div></div>
                        </div>
                    </div>
                </div>
                </div>
            </div>
            <div class="block client-logo-section overflow-hidden bg-black-dark pt-0">
                <div class="container-fluid px-0">
                    <div class="row justify-content-center">
                        <div class="col-12 col-xl-12">
                            <div class="client-logos-listing kx-mono-logos client-logos-slider-left swiper">
                                <div class="swiper-wrapper">
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg><span><b>OPENAI</b> PARTNER</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="2"/></svg><span><b>META</b> CAPI</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="12,3 22,20 2,20"/></svg><span><b>VERCEL</b> EDGE</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5" opacity=".45"/></svg><span><b>GOOGLE</b> ADS</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M4 17L10 11L14 15L20 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span><b>STRIPE</b> VERIFIED</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 7.8 13.5L22 20l-2.2-6.5A9 9 0 0 0 12 3Z" fill="none" stroke="currentColor" stroke-width="2"/></svg><span><b>WHATSAPP</b> API</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"/></svg><span><b>OPENAI</b> PARTNER</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12l3 3 5-6" fill="none" stroke="currentColor" stroke-width="2"/></svg><span><b>META</b> CAPI</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><polygon points="12,3 22,20 2,20"/></svg><span><b>VERCEL</b> EDGE</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5" opacity=".45"/></svg><span><b>GOOGLE</b> ADS</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M4 17L10 11L14 15L20 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span><b>STRIPE</b> VERIFIED</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 1 0 7.8 13.5L22 20l-2.2-6.5A9 9 0 0 0 12 3Z" fill="none" stroke="currentColor" stroke-width="2"/></svg><span><b>WHATSAPP</b> API</span></div></div>
</div>
                            </div>
                            <div class="client-logos-listing kx-mono-logos client-logos-slider-right swiper">
                                <div class="swiper-wrapper">
<div class="logo-item swiper-slide"><div class="kx-brand-mark kx-brand-serif"><span><b>Anthropic</b> Claude</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>PERPLEXITY</b> AI</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>CLOUDFLARE</b> ZERO</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark kx-brand-serif"><span><b>HubSpot</b> CRM</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>n8n</b> AUTOMATION</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>LOOKER</b> STUDIO</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark kx-brand-serif"><span><b>Anthropic</b> Claude</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>PERPLEXITY</b> AI</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>CLOUDFLARE</b> ZERO</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark kx-brand-serif"><span><b>HubSpot</b> CRM</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>n8n</b> AUTOMATION</span></div></div>
<div class="logo-item swiper-slide"><div class="kx-brand-mark"><span><b>LOOKER</b> STUDIO</span></div></div>
</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block home-video-wrap bg-black-dark py-0">
                <div class="home-video-contain">
                    <div class="home-video-layout"><video class="videoembed" autoplay="autoplay" data-autoplay="1" muted loop playsinline preload="metadata">
                            <source src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/gemini_generated_video_3b02d28b.mp4"
                                type="video/mp4">
                            </source>
                        </video></div> <!--<div class="video-link"></div> --> 
                </div>
            </div>
            
            <div class="block counter-block bg-black "> <!--<div class="vector-overlay"></div> -->
                <div class="container">
                    <div class="row justify-content-center mt-lg-5 pt-lg-5">
                        <div class="col-12 col-lg-10 col-xl-8 f-30 text-white pt-5">
                            <div data-animate="fade-left" class="mb-5">
                                <div class="split-lines"> Kinetix Revenue builds compounding growth engines strictly for Healthcare &amp; Aesthetic Clinics, Education &amp; Admissions, Real Estate, Home Improvement &amp; Contractors, and B2B Tech &amp; Professional Services.</div>
                            </div> <a class="btn-line-style" href="<?php echo esc_url(home_url('/work/')); ?>" target="_self"
                                data-animate="fade-left">our systems</a>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block bg-black-dark overflow-hidden py-0">
                <div class="kx-hero-dual-showcase kx-post-kpi-showcase kx-curved-led kx-scroll-zoom">
                    <div class="kx-hero-dual-row">
                        <div class="kx-hero-track kx-hero-track--left-fast">
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>meridianortho.ca</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_meridian_ortho.png" alt="Meridian Ortho — Specialist Orthodontics website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>cedarslateroofing.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_cedar_roofing.png" alt="Cedar &amp; Slate — Architectural Roofing &amp; Solar website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>oxbridgetutors.co.uk</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_cambridge_prep.png" alt="Oxbridge Tutors — Academic Admissions Advisory website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>harborviewrealty.au</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_harbor_lofts.png" alt="Harborview Realty — Waterfront Advisory website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>vectraops.dev</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_vectra_ops.png" alt="Vectra Ops — B2B Cloud FinOps SaaS website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>meridianortho.ca</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_meridian_ortho.png" alt="Meridian Ortho — Specialist Orthodontics website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>cedarslateroofing.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_cedar_roofing.png" alt="Cedar &amp; Slate — Architectural Roofing &amp; Solar website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>oxbridgetutors.co.uk</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_cambridge_prep.png" alt="Oxbridge Tutors — Academic Admissions Advisory website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>harborviewrealty.au</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_harbor_lofts.png" alt="Harborview Realty — Waterfront Advisory website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>vectraops.dev</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_vectra_ops.png" alt="Vectra Ops — B2B Cloud FinOps SaaS website" loading="lazy" decoding="async"></div></div>
                        </div>
                    </div>
                    <div class="kx-hero-dual-row">
                        <div class="kx-hero-track kx-hero-track--right">
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>aureamedspa.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_aurea_medspa.png" alt="Aurea MedSpa — Regenerative Aesthetics website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>oakridgemillwork.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_oakridge_custom.png" alt="Oakridge Millwork — Custom Cabinetry &amp; Interiors website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>helixinstitute.sg</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_helix_stem.png" alt="Helix Institute — Applied AI &amp; Biotech Admissions website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>valleestates.es</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_valle_estates.png" alt="Valle Estates — Marbella Coastal Villas website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>pulseflow.ai</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_kinetix_crm.png" alt="PulseFlow AI — Sub-5s WhatsApp Revenue Automation website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>aureamedspa.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_aurea_medspa.png" alt="Aurea MedSpa — Regenerative Aesthetics website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>oakridgemillwork.com</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_oakridge_custom.png" alt="Oakridge Millwork — Custom Cabinetry &amp; Interiors website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>helixinstitute.sg</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_helix_stem.png" alt="Helix Institute — Applied AI &amp; Biotech Admissions website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>valleestates.es</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_valle_estates.png" alt="Valle Estates — Marbella Coastal Villas website" loading="lazy" decoding="async"></div></div>
<div class="kx-win-card"><div class="kx-win-chrome"><span class="kx-win-dots"><i></i><i></i><i></i></span><span>pulseflow.ai</span></div><div class="kx-win-media"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/brand_kinetix_crm.png" alt="PulseFlow AI — Sub-5s WhatsApp Revenue Automation website" loading="lazy" decoding="async"></div></div>
                        </div>
                    </div>
                </div>
            </div>
            <div id="systems" class="block bg-white light-block latest-projects-block ">
                <div class="section-vector"></div>
                <div class="container">
                    <div class="row justify-content-center">
                        <div class="col-12 col-xl-6 text-center mb-4 mb-xl-5">
                            <h1 class="h2" data-animate="blur-in"> <span>Revenue</span> Systems</h1>
                            <div data-animate="fade-left"></div>
                        </div>
                    </div>
                    <div class="project-items">
                        <div class="project-item row">
                            <div class="col-12 col-md-6 col-lg-7 project-featured-box position-relative purple left"
                                data-animate="fade-left">
                                <div class="project-video-box"><video class="img-fluid kx-media-cover" autoplay loop muted playsinline preload="metadata" poster="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_sys_01_healthcare.png" src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/Healthcare & Aesthetic 1.mp4" aria-label="Healthcare & Aesthetic Clinics booking funnel and WhatsApp AI automation"></video></div>
                                <div class="hover-effect"><a href="<?php echo esc_url(home_url('/work/#healthcare')); ?>" class="hover-effect-inner"><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span></a></div>
                                </div>
                            <div class="col-12 col-md-6 col-lg-5 col-xl-5 project-content" data-animate="fade-right">
                                <div class="project-content-inner">
                                    <div class="project-detail">
                                        <h2 class="h3 mb-lg-5" data-animate="fade-right">Healthcare &amp; Aesthetic Clinics: Fast Funnels + 5s WhatsApp Booking</h2>
                                        <div class="pe-lg-5" data-animate="fade-right"></div>
                                        <div class="pe-lg-5">
                                            <ul class="animated-list">
                                                <li data-animate="fade-right"></li>
                                                <li
                                                    class="font-claude-response-body whitespace-normal break-words pl-2">
                                                    Built a sub-second landing funnel tailored for aesthetic &amp; clinic patients</li>
                                                <li data-animate="fade-right"></li>
                                                <li
                                                    class="font-claude-response-body whitespace-normal break-words pl-2">
                                                    Deployed server-side ad tracking to eliminate wasted ad spend
                                                </li>
                                                <li data-animate="fade-right"></li>
                                                <li
                                                    class="font-claude-response-body whitespace-normal break-words pl-2">
                                                    Automated 5-second WhatsApp booking to qualify and schedule leads
                                                </li>
                                            </ul>
                                        </div> <a href="<?php echo esc_url(home_url('/work/#healthcare')); ?>" class="btn-line-style btn-line-style-dark"
                                            data-animate="fade-right">View system</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="project-item row">
                            <div class="col-12 col-md-6 col-lg-7 project-featured-box position-relative purple left"
                                data-animate="fade-right">
                                <div class="project-video-box"><video class="img-fluid kx-media-cover" autoplay loop muted playsinline preload="metadata" poster="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_sys_02_realestate.png" src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/Real Estate & Home Improvement Server-Side Tracking + Paid Ads2.mp4" aria-label="Real Estate & Home Improvement server-side CAPI tracking and paid ads"></video></div>
                                <div class="hover-effect"><a href="<?php echo esc_url(home_url('/work/')); ?>" class="hover-effect-inner"><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span></a></div>
                                </div>
                            <div class="col-12 col-md-6 col-lg-5 col-xl-5 project-content" data-animate="fade-left">
                                <div class="project-content-inner">
                                    <div class="project-detail">
                                        <h2 class="h3 mb-lg-5" data-animate="fade-left">Real Estate &amp; Home Improvement: Server-Side Tracking + Paid Ads</h2>
                                        <div class="pe-lg-5" data-animate="fade-left"></div>
                                        <div class="pe-lg-5">
                                            <ul class="animated-list">
                                                <li data-animate="fade-left">Captured first-party conversion signals across Meta and Google Ads</li>
                                                <li data-animate="fade-left">Ranked core service pages across ChatGPT, Perplexity, and Google</li>
                                                <li data-animate="fade-left">Streamlined the buyer journey to turn high-intent clicks into calls</li>
                                            </ul>
                                        </div> <a href="<?php echo esc_url(home_url('/work/')); ?>" class="btn-line-style btn-line-style-dark"
                                            data-animate="fade-left">View system</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="project-item row">
                            <div class="col-12 col-md-6 col-lg-7 project-featured-box position-relative purple left"
                                data-animate="fade-left">
                                <div class="project-video-box"><video class="img-fluid kx-media-cover" autoplay loop muted playsinline preload="metadata" poster="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_sys_03_b2b.png" src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/Education & B2B Tech3.mp4" aria-label="Education & B2B Tech GEO AEO search citations and AI calendar booking"></video></div>
                                <div class="hover-effect"><a href="<?php echo esc_url(home_url('/work/#b2b-tech')); ?>" class="hover-effect-inner"><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span><span>View System &rarr;</span></a></div>
                                </div>
                            <div class="col-12 col-md-6 col-lg-5 col-xl-5 project-content" data-animate="fade-right">
                                <div class="project-content-inner">
                                    <div class="project-detail">
                                        <h2 class="h3 mb-lg-5" data-animate="fade-right">Education &amp; B2B Tech: Next-Gen Search + 24/7 WhatsApp AI Agents</h2>
                                        <div class="pe-lg-5" data-animate="fade-right"></div>
                                        <div class="pe-lg-5">
                                            <ul class="animated-list">
                                                <li data-animate="fade-right"></li>
                                                <li
                                                    class="font-claude-response-body whitespace-normal break-words pl-2">
                                                    Replaced slow contact forms with instant WhatsApp lead qualification</li>
                                                <li data-animate="fade-right"></li>
                                                <li
                                                    class="font-claude-response-body whitespace-normal break-words pl-2">
                                                    Synced booked consultations directly into their CRM and calendar</li>
                                                <li data-animate="fade-right"></li>
                                                <li
                                                    class="font-claude-response-body whitespace-normal break-words pl-2">
                                                    Protected high-value enquiries with fast, compliant automated replies
                                                </li>
                                            </ul>
                                        </div> <a href="<?php echo esc_url(home_url('/work/#b2b-tech')); ?>" class="btn-line-style btn-line-style-dark"
                                            data-animate="fade-right">View system</a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block bg-white show-work-section light-block">
                <div class="container">
                    <div class="row">
                        <div class="col-12 col-lg-10 col-xl-8 m-auto">
                            <p class="h4 mb-lg-5 text-black split-lines split-lines-dark" data-animate="fade-left">We don't just build pretty websites, we engineer revenue systems that compound. Every funnel is built to track, convert, and outpace your competition from the day it launches.</p>
                            <p class="h5 split-lines split-lines-dark" data-animate="fade-left">Fast funnels, server-side ad tracking, AI search visibility, and 5-second WhatsApp booking working as one system. Your digital presence should be your highest-converting closer, and we engineer it that way.</p> <a class="btn-line-style btn-line-style-dark mt-3"
                                href="<?php echo esc_url(home_url('/work/')); ?>" target="_self" data-animate="fade-left">Our Process</a>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block bg-white ">
                <div class="section-radial-vector"></div>
                <div class="container">
                    <div class="row justify-content-center">
                        <div class="col-12 col-xl-7 text-center title-style mb-4 mb-xl-5">
                            <h2 class="mt-4 mb-4" data-animate="blur-in">We Don't Just Build It. <br/>We <span>Make It Scale.</span></h2>
                        </div>
                    </div>
                    <div class="row justify-content-center content-grid-items position-relative z-2">
                        <div class="col-12 col-md-12 col-lg-4 content-grid-item">
                            <div class="content-grid-item-inner">
                                <div class="content-box-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_pillar_01_sgtm.png" alt="Analytics & Server-Side Tracking telemetry pipeline" class="img-fluid" loading="lazy" decoding="async"></div>
                                <div class="content-grid-box text-white">
                                    <h3 class="h5 fw-bold text-white mb-0">Analytics &amp; Server-Side Tracking</h3>
                                    <div class="box-description">
                                        <p>Ad platforms miss conversions when cookies fail. We deploy server-side tracking so Meta and Google receive clean first-party signals, lowering acquisition costs and scaling profitable campaigns.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-12 col-md-12 col-lg-4 content-grid-item">
                            <div class="content-grid-item-inner">
                                <div class="content-box-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_pillar_02_search.png" alt="Next-Gen Search GEO AEO SEO citations matrix" class="img-fluid" loading="lazy" decoding="async"></div>
                                <div class="content-grid-box text-white">
                                    <h3 class="h5 fw-bold text-white mb-0">Next-Gen Search (GEO, AEO &amp; SEO)</h3>
                                    <div class="box-description">
                                        <p>More buyers now ask ChatGPT or Perplexity before clicking a link. We structure your authority so your business is the source they cite, not one they skip.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="col-12 col-md-12 col-lg-4 content-grid-item">
                            <div class="content-grid-item-inner">
                                <div class="content-box-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_pillar_03_whatsapp.png" alt="AI Automation and 24/7 WhatsApp lead booking flow" class="img-fluid" loading="lazy" decoding="async"></div>
                                <div class="content-grid-box text-white">
                                    <h3 class="h5 fw-bold text-white mb-0">AI Automation &amp; WhatsApp Agents</h3>
                                    <div class="box-description">
                                        <p>Slow forms leak high-ticket leads. Our 5-second WhatsApp booking qualifies prospects instantly, answers key questions, and books calendar calls automatically while intent is highest.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block ">
                <div class="container">
                    <div class="row justify-content-center">
                        <div class="col-12 col-xl-7 text-center pb-4 pb-lg-5">
                            <h2 class="text-white" data-animate="blur-in">We Know What <span>Works</span></h2>
                        </div>
                    </div>
                    <div class="row kx-bento-grid g-4">
                        <!-- Card 1: 10+ Years of Experience -->
                        <div class="col-12 col-md-6 col-lg-6 kx-bento-item">
                            <div class="kx-bento-inner kx-bento-card kx-bg-emerald">
                                <div class="kx-bento-visual kx-exp-stage">
                                    <div class="kx-mini-card kx-mc-1">
                                        <div class="kx-dots"><i></i><i></i><i></i></div>
                                        <div class="kx-skel-bar"></div>
                                        <div class="kx-skel-line"></div>
                                        <span>2016</span>
                                    </div>
                                    <div class="kx-mini-card kx-mc-2">
                                        <div class="kx-dots"><i></i><i></i><i></i></div>
                                        <div class="kx-skel-bar kx-skel-g"></div>
                                        <div class="kx-skel-cols"><i></i><i></i><i></i></div>
                                        <span>2019</span>
                                    </div>
                                    <div class="kx-mini-card kx-mc-center">
                                        <span class="kx-10plus">10+</span>
                                    </div>
                                    <div class="kx-mini-card kx-mc-3">
                                        <div class="kx-dots"><i></i><i></i><i></i></div>
                                        <div class="kx-skel-bar kx-skel-y"></div>
                                        <div class="kx-skel-line"></div>
                                        <span>2023</span>
                                    </div>
                                    <div class="kx-mini-card kx-mc-4">
                                        <div class="kx-dots"><i></i><i></i><i></i></div>
                                        <div class="kx-skel-cols"><i></i><i></i></div>
                                        <div class="kx-skel-pill"></div>
                                        <span>2026</span>
                                    </div>
                                </div>
                                <div class="content-grid-box">
                                    <h3 class="h5 fw-bold text-white">10+ Years of Experience</h3>
                                    <div class="text-white">
                                        <p>We&rsquo;ve been building websites and growing businesses since 2016. We know what works, what doesn&rsquo;t, and how to get results.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- Card 2: 150+ Projects -->
                        <div class="col-12 col-md-6 col-lg-6 kx-bento-item">
                            <div class="kx-bento-inner kx-bento-card kx-bg-emerald-subtle">
                                <div class="kx-bento-visual kx-proj-stage">
                                    <div class="kx-proj-pill">150+ Projects</div>
                                    <div class="kx-proj-row"><div class="kx-proj-track">
                                        <div class="kx-proj-mini-site"><div class="kx-proj-mini-hero kx-proj-mini-hero--indigo"></div><small>01 Search</small><strong>GEO + AEO Citation Stack</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--amber"></div><small>Healthcare</small><strong>Aesthetic Clinic Funnel</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--emerald"><div class="kx-proj-mini-hero"></div><small>03 sGTM</small><strong>Server-Side Meta CAPI</strong></div>
                                        <div class="kx-proj-mini-site"><div class="kx-proj-mini-hero kx-proj-mini-hero--cream"></div><small>04 n8n AI</small><strong>Sub-5s WhatsApp Agent</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--indigo"></div><small>Education</small><strong>Admissions Booking Flow</strong></div>
                                        <div class="kx-proj-mini-site"><div class="kx-proj-mini-hero kx-proj-mini-hero--indigo"></div><small>01 Search</small><strong>GEO + AEO Citation Stack</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--amber"></div><small>Healthcare</small><strong>Aesthetic Clinic Funnel</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--emerald"><div class="kx-proj-mini-hero"></div><small>03 sGTM</small><strong>Server-Side Meta CAPI</strong></div>
                                        <div class="kx-proj-mini-site"><div class="kx-proj-mini-hero kx-proj-mini-hero--cream"></div><small>04 n8n AI</small><strong>Sub-5s WhatsApp Agent</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--indigo"></div><small>Education</small><strong>Admissions Booking Flow</strong></div>
                                    </div></div>
                                    <div class="kx-proj-row kx-proj-row-rev"><div class="kx-proj-track">
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--amber"></div><small>Real Estate</small><strong>Site Visit Funnel</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--emerald"><div class="kx-proj-mini-hero"></div><small>02 Paid Ads</small><strong>7-Platform Intent Ads</strong></div>
                                        <div class="kx-proj-mini-site"><div class="kx-proj-mini-hero kx-proj-mini-hero--indigo"></div><small>Contractors</small><strong>Home Imp. CRM Sync</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--cream"></div><small>B2B Tech</small><strong>LinkedIn + AI Search</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--emerald"><div class="kx-proj-mini-hero kx-proj-mini-hero--amber"></div><small>05 Funnels</small><strong>Mobile-First Speed</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--amber"></div><small>Real Estate</small><strong>Site Visit Funnel</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--emerald"><div class="kx-proj-mini-hero"></div><small>02 Paid Ads</small><strong>7-Platform Intent Ads</strong></div>
                                        <div class="kx-proj-mini-site"><div class="kx-proj-mini-hero kx-proj-mini-hero--indigo"></div><small>Contractors</small><strong>Home Imp. CRM Sync</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--light"><div class="kx-proj-mini-hero kx-proj-mini-hero--cream"></div><small>B2B Tech</small><strong>LinkedIn + AI Search</strong></div>
                                        <div class="kx-proj-mini-site kx-proj-mini-site--emerald"><div class="kx-proj-mini-hero kx-proj-mini-hero--amber"></div><small>05 Funnels</small><strong>Mobile-First Speed</strong></div>
                                    </div></div>
                                </div>
                                <div class="content-grid-box">
                                    <h3 class="h5 fw-bold text-white">150+ Projects</h3>
                                    <div class="text-white">
                                        <p>Purpose-built revenue systems for Healthcare &amp; Aesthetic Clinics, Education &amp; Admissions, Real Estate, Home Improvement &amp; Contractors, and B2B Tech &amp; Professional Services.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- Card 3: 100+ Five-Star Reviews -->
                        <div class="col-12 col-md-6 col-lg-4 kx-bento-item">
                            <div class="kx-bento-inner kx-bento-card kx-bg-emerald-subtle">
                                <div class="kx-bento-visual kx-rev-stage">
                                    <div class="kx-radar" aria-hidden="true"></div>
                                    <div class="kx-av kx-av-1"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-1.jpg" alt="Client portrait 1" loading="eager" decoding="async"></div>
                                    <div class="kx-av kx-av-2"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-2.jpg" alt="Client portrait 2" loading="eager" decoding="async"></div>
                                    <div class="kx-av kx-av-3"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-3.jpg" alt="Client portrait 3" loading="eager" decoding="async"></div>
                                    <div class="kx-av kx-av-4"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-4.jpg" alt="Client portrait 4" loading="eager" decoding="async"></div>
                                    <span class="kx-float-tag kx-tag-exc">Excellent</span>
                                    <span class="kx-float-tag kx-tag-rec">Highly recommended</span>
                                    <div class="kx-white-quote">
                                        <div class="kx-stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
                                        <p>&ldquo;Kinetix launched our clinic booking funnel, Meta CAPI tracking, and sub-5s WhatsApp agent in record time—our consultation bookings scaled immediately.&rdquo;</p>
                                        <div class="kx-q-author"><strong>Dr. Hannah Carter</strong> <span>Healthcare &amp; Aesthetic Clinics</span></div>
                                    </div>
                                </div>
                                <div class="content-grid-box">
                                    <h3 class="h5 fw-bold text-white">100+ Five-Star Reviews</h3>
                                    <div class="text-white">
                                        <p>Our clients keep coming back and recommending us. That&rsquo;s not by accident, it&rsquo;s because we genuinely care about their results.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- Card 4: Growth-First Approach -->
                        <div class="col-12 col-md-6 col-lg-4 kx-bento-item">
                            <div class="kx-bento-inner kx-bento-card kx-bg-emerald-subtle">
                                <div class="kx-bento-visual kx-funnel-stage">
                                    <svg class="kx-growth-svg" viewBox="0 0 320 210" fill="none" aria-hidden="true">
                                        <path class="kx-growth-line" d="M-10 185 C 60 175, 120 140, 175 110 C 230 80, 270 40, 310 15" stroke="#eeff04" stroke-width="2.5" stroke-linecap="round"/>
                                        <circle class="kx-growth-dot" r="5.5" fill="#eeff04">
                                            <animateMotion dur="4s" repeatCount="indefinite" path="M-10 185 C 60 175, 120 140, 175 110 C 230 80, 270 40, 310 15"/>
                                        </circle>
                                    </svg>
                                    <div class="kx-f-bar kx-f-1">TRAFFIC</div>
                                    <div class="kx-f-dot"></div>
                                    <div class="kx-f-bar kx-f-2">LEADS</div>
                                    <div class="kx-f-dot"></div>
                                    <div class="kx-f-bar kx-f-3">CONVERSIONS</div>
                                    <div class="kx-f-dot"></div>
                                    <div class="kx-f-bar kx-f-4">REVENUE</div>
                                </div>
                                <div class="content-grid-box">
                                    <h3 class="h5 fw-bold text-white">Growth-First Approach</h3>
                                    <div class="text-white">
                                        <p>We don&rsquo;t just build websites, we build your online presence. Every decision we make is geared toward driving traffic, leads, and revenue.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- Card 5: AI-Enhanced Services -->
                        <div class="col-12 col-md-6 col-lg-4 kx-bento-item">
                            <div class="kx-bento-inner kx-bento-card kx-bg-emerald-subtle">
                                <div class="kx-bento-visual kx-ai-stage">
                                    <div class="kx-ai-list">
                                        <div class="kx-ai-row kx-ai-r1"><span class="kx-ai-ico">&#10035;</span> ChatGPT <i class="kx-ai-led"></i></div>
                                        <div class="kx-ai-row kx-ai-r2"><span class="kx-ai-ico">&#10005;</span> Grok <i class="kx-ai-led"></i></div>
                                        <div class="kx-ai-row kx-ai-r3"><span class="kx-ai-ico">&#10038;</span> Claude <i class="kx-ai-led"></i></div>
                                        <div class="kx-ai-row kx-ai-r4"><span class="kx-ai-ico">&#9651;</span> Midjourney <i class="kx-ai-led"></i></div>
                                        <div class="kx-ai-row kx-ai-r5"><span class="kx-ai-ico">&#10022;</span> Gemini <i class="kx-ai-led"></i></div>
                                    </div>
                                </div>
                                <div class="content-grid-box">
                                    <h3 class="h5 fw-bold text-white">AI-Enhanced Services</h3>
                                    <div class="text-white">
                                        <p>We use the latest AI tools and technologies across our design, development, and marketing processes, keeping your business ahead of the curve.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!--<div class="rive-animation bento-grid-animation"><canvas id="bentoGrid"></canvas></div> -->
                </div>
            </div>
            <div class="block overflow-hidden ">
                <div class="container">
                    <div class="row justify-content-center">
                        <div class="col-12 col-xl-10 text-center mb-4 mb-xl-5 review-title">
                            <h2 class="h3 mb-3 text-white" data-animate="blur-in">Over 100+ 5 Star <strong class="kx-google-wordmark" aria-label="Google"><i style="color:#4285F4;">G</i><i style="color:#EA4335;">o</i><i style="color:#FBBC05;">o</i><i style="color:#4285F4;">g</i><i style="color:#34A853;">l</i><i style="color:#EA4335;">e</i></strong> Reviews From Happy Clients</h2>
                            <div class="wp-gr rpi wpac" style="--star-color: #eeff04;" data-id="767"
                                data-layout="rating" data-exec="false"
                                data-options='{"text_size":"","trans":{"read more":"read more"}}'>
                                <div class="wp-google-list">
                                    <div class="grw-header">
                                        <div class="grw-header-inner rpi-flx rpi-row12">
                                            <div class="rpi-flx rpi-col8"> <span class="rpi-stars"
                                                    style="--rating:5.0">5.0</span>
                                                <div class="wp-google-based">Based on 105 reviews</div>
                                                <div class="wp-google-powered" role="img"
                                                    aria-label="powered by Google">powered by <span
                                                        aria-hidden="true"><span
                                                            style="color:#3c6df0!important">G</span><span
                                                            style="color:#d93025!important">o</span><span
                                                            style="color:#fb8e28!important">o</span><span
                                                            style="color:#3c6df0!important">g</span><span
                                                            style="color:#188038!important">l</span><span
                                                            style="color:#d93025!important">e</span></span></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="testimonial-grid-section">
<div class="testimonial-row-1 swiper"><div class="swiper-wrapper"><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;We wasted months with agencies sending traffic to slow pages. Kinetix launched a fast mobile-first booking funnel with GA4 + Offline CRM sync and cut our cost per site visit.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-1.jpg" alt="Liam O'Connor" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Liam O&rsquo;Connor</h3><span class="text-white kx-marquee-role">Real Estate</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Fast mobile funnels, verified Meta CAPI server-side tracking, and automated WhatsApp reminders—our consultation show rate jumped immediately.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-2.jpg" alt="Claire Bennett" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Claire Bennett</h3><span class="text-white kx-marquee-role">Healthcare &amp; Aesthetic Clinics</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Our Google &amp; Bing ads finally optimize on real booked estimates thanks to Offline CRM Sync and live Looker Studio dashboards.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-3.jpg" alt="Daniel Brooks" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Daniel Brooks</h3><span class="text-white kx-marquee-role">Home Improvement &amp; Contractors</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Students get prospectus answers and campus tour slots inside WhatsApp in under 5 seconds—no more missed evening enquiries.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-7.jpg" alt="Mei-Ling Tan" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Mei-Ling Tan</h3><span class="text-white kx-marquee-role">Education &amp; Admissions</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Their Next-Gen Search (GEO, AEO &amp; SEO) put our SaaS category pages directly into ChatGPT &amp; Perplexity recommendations.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-5.jpg" alt="Elena Vance" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Elena Vance</h3><span class="text-white kx-marquee-role">B2B Tech &amp; Professional Services</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Our WhatsApp agent books orthodontic consultations even at midnight—every paid lead receives an instant reply and calendar link.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-6.jpg" alt="Oliver Wright" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Oliver Wright</h3><span class="text-white kx-marquee-role">Healthcare &amp; Aesthetic Clinics</span></div></div></div></div></div></div>
<div class="testimonial-row-2 swiper"><div class="swiper-wrapper"><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Their sub-5s n8n WhatsApp AI agent and booking funnel doubled qualified dermatology consultations without adding front-desk staff.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-4.jpg" alt="Dr. Hannah Carter" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Dr. Hannah Carter</h3><span class="text-white kx-marquee-role">Healthcare &amp; Aesthetic Clinics</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Server-side GTM and Offline CRM conversion tracking showed us exactly which ad sets closed deals, slashing wasted spend.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-9.jpg" alt="Tariq Al-Mansoor" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Tariq Al-Mansoor</h3><span class="text-white kx-marquee-role">Real Estate</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Unified Looker Studio reporting connected paid search, landing funnels, and enrolled students into one clean daily view.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-12.jpg" alt="Sofia Lindqvist" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Sofia Lindqvist</h3><span class="text-white kx-marquee-role">Education &amp; Admissions</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Our mobile ad landing pages load in under a second and feed qualified homeowners directly onto our estimator calendar.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-8.jpg" alt="Tom Gallagher" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Tom Gallagher</h3><span class="text-white kx-marquee-role">Home Improvement &amp; Contractors</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;We kept 100% ownership of our ad accounts, sGTM container, and n8n workflows from Day 1—total transparency.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-11.jpg" alt="Dr. Lukas Weber" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Dr. Lukas Weber</h3><span class="text-white kx-marquee-role">B2B Tech &amp; Professional Services</span></div></div></div></div><div class="testimonial-box-item swiper-slide"><div class="testimonial-box-item-inner border-rounded"><div class="testimonial-content text-white mb-3"><p>&ldquo;Moving to server-side GTM and fast mobile landing pages raised our qualified lead rate across Google, Bing, and ChatGPT Search.&rdquo;</p></div><div class="d-flex align-items-center gap-3 mt-auto"><div class="testimonial-pic flex-shrink-0"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-10.jpg" alt="Rachel Mitchell" class="img-fluid kx-marquee-avatar" loading="lazy" decoding="async"></div><div class="d-flex flex-column text-white gap-1"><h3 class="h6 mb-0 text-white">Rachel Mitchell</h3><span class="text-white kx-marquee-role">Education &amp; Admissions</span></div></div></div></div></div></div>
</div>
            <div class="block py-0 ">
                <div class="container-fluid">
                    <div class="row">
                        <div class="col-12 px-0">
                            <div class="marquee-slider-wrapper">
                                <div class="marquee-slider-items marquee-slider-left"><div class="marquee-slide"><span class="marquee-text">Next-Gen Search (GEO, AEO &amp; SEO)</span></div><div class="marquee-slide"><span class="marquee-text">Performance Marketing (Paid Ads)</span></div><div class="marquee-slide"><span class="marquee-text">Analytics &amp; Server-Side Tracking</span></div><div class="marquee-slide"><span class="marquee-text">Next-Gen Search (GEO, AEO &amp; SEO)</span></div><div class="marquee-slide"><span class="marquee-text">Performance Marketing (Paid Ads)</span></div><div class="marquee-slide"><span class="marquee-text">Analytics &amp; Server-Side Tracking</span></div></div>
                                <div class="marquee-slider-items marquee-image-slider swiper"><div class="swiper-wrapper">
<div class="marquee-slide swiper-slide kx-device-slide"><div class="kx-marquee-device-pic kx-marquee-device-pic--tablet"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_marquee_dev_01_search.png" alt="01 Next-Gen Search GEO AEO SEO studio tablet showcase" class="img-fluid" loading="lazy" decoding="async"></div></div>
<div class="marquee-slide swiper-slide kx-device-slide"><div class="kx-marquee-device-pic kx-marquee-device-pic--phone"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_marquee_dev_02_whatsapp.png" alt="04 WhatsApp AI sub-5s booking agent smartphone showcase" class="img-fluid" loading="lazy" decoding="async"></div></div>
<div class="marquee-slide swiper-slide kx-device-slide"><div class="kx-marquee-device-pic kx-marquee-device-pic--tablet"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_marquee_dev_03_tracking.png" alt="03 Server-Side GTM Meta CAPI Looker telemetry tablet showcase" class="img-fluid" loading="lazy" decoding="async"></div></div>
<div class="marquee-slide swiper-slide kx-device-slide"><div class="kx-marquee-device-pic kx-marquee-device-pic--phone"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_marquee_dev_04_funnel.png" alt="05 Fast mobile booking funnel smartphone showcase" class="img-fluid" loading="lazy" decoding="async"></div></div>
<div class="marquee-slide swiper-slide kx-device-slide"><div class="kx-marquee-device-pic kx-marquee-device-pic--tablet"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_marquee_dev_05_paid_ads.png" alt="02 Performance Marketing 7 ad platforms tablet showcase" class="img-fluid" loading="lazy" decoding="async"></div></div>
</div></div>
                                <div class="marquee-slider-items marquee-slider-right"><div class="marquee-slide"><span class="marquee-text">AI Automation &amp; WhatsApp Agents</span></div><div class="marquee-slide"><span class="marquee-text">Web &amp; Funnel Development</span></div><div class="marquee-slide"><span class="marquee-text">The Kinetix Growth Engine</span></div><div class="marquee-slide"><span class="marquee-text">AI Automation &amp; WhatsApp Agents</span></div><div class="marquee-slide"><span class="marquee-text">Web &amp; Funnel Development</span></div><div class="marquee-slide"><span class="marquee-text">The Kinetix Growth Engine</span></div></div>
                            </div>
                        </div>
                    </div></div></div></div>
            <div class="block ">
                <div class="container">
                    <div class="row align-items-start justify-content-between mb-4 mb-xl-5">
                        <div class="col-12 col-xl-6">
                            <h2 class="text-white" data-animate="blur-in">Systems your pipeline will <span>thank you</span> for</h2>
                        </div>
                        <div class="col-12 col-xl-5 text-start">
                            <div class="mt-xl-4 text-white" data-animate="fade-right">
                                <p>Creating high-converting funnels tailored to your offer, easy to track, and engineered to book calls automatically.</p>
                            </div>
                        </div>
                    </div>
                    <div class="row service-grid-row">
  <div class="col-12 col-lg-4 services-content-left">
    <div class="services-content-sticky">
      <div class="services-content-left-wrap" id="text-window">
        <div class="services-content-left-inner"><div class="service-card-left" data-aos="fade-up" data-aos-duration="500">
  <div class="service-content-box">
    <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
      <h3 class="h5 text-primary mb-0"><a href="<?php echo esc_url(home_url('/next-gen-search/')); ?>" style="color:inherit;text-decoration:none;">1. Next-Gen Search (GEO, AEO & SEO)</a></h3>
      <span class="kx-price-tag">System 01</span>
    </div>
    <hr>
    <div><p>5-system stack (SEO, AEO, GEO, AIO, SXO) so high-intent buyers find, cite, and choose you on Google, Maps, ChatGPT, and Perplexity. <a href="<?php echo esc_url(home_url('/next-gen-search/')); ?>">Explore service &rarr;</a></p></div>
  </div>
</div><div class="service-card-left" data-aos="fade-up" data-aos-duration="500">
  <div class="service-content-box">
    <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
      <h3 class="h5 text-primary mb-0"><a href="<?php echo esc_url(home_url('/performance-marketing/')); ?>" style="color:inherit;text-decoration:none;">2. Performance Marketing (Paid Ads)</a></h3>
      <span class="kx-price-tag">System 02</span>
    </div>
    <hr>
    <div><p>Omnichannel paid ads across Google, Meta, YouTube, LinkedIn, TikTok, Bing & ChatGPT Ads—engineered so every ad dollar is tracked to booked appointments. <a href="<?php echo esc_url(home_url('/performance-marketing/')); ?>">Explore service &rarr;</a></p></div>
  </div>
</div><div class="service-card-left" data-aos="fade-up" data-aos-duration="500">
  <div class="service-content-box">
    <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
      <h3 class="h5 text-primary mb-0"><a href="<?php echo esc_url(home_url('/analytics-tracking/')); ?>" style="color:inherit;text-decoration:none;">3. Analytics & Server-Side Tracking Setup</a></h3>
      <span class="kx-price-tag">System 03</span>
    </div>
    <hr>
    <div><p>GA4, Server-side GTM, Meta CAPI, Offline CRM Sync & Live Looker Studio Dashboard so ad platforms optimize on real revenue. <a href="<?php echo esc_url(home_url('/analytics-tracking/')); ?>">Explore service &rarr;</a></p></div>
  </div>
</div><div class="service-card-left" data-aos="fade-up" data-aos-duration="500">
  <div class="service-content-box">
    <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
      <h3 class="h5 text-primary mb-0"><a href="<?php echo esc_url(home_url('/ai-automation/')); ?>" style="color:inherit;text-decoration:none;">4. AI Automation & WhatsApp Agents</a></h3>
      <span class="kx-price-tag">System 04</span>
    </div>
    <hr>
    <div><p>Sub-5s AI reply, lead qualification & 24/7 calendar booking on n8n so no high-intent lead ever goes cold. <a href="<?php echo esc_url(home_url('/ai-automation/')); ?>">Explore service &rarr;</a></p></div>
  </div>
</div><div class="service-card-left" data-aos="fade-up" data-aos-duration="500">
  <div class="service-content-box">
    <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
      <h3 class="h5 text-primary mb-0"><a href="<?php echo esc_url(home_url('/web-funnel-development/')); ?>" style="color:inherit;text-decoration:none;">5. Web & Funnel Development</a></h3>
      <span class="kx-price-tag">System 05</span>
    </div>
    <hr>
    <div><p>Fast mobile-first landing pages, booking funnels & AI-ready websites engineered for speed, conversion, and structured AI search visibility. <a href="<?php echo esc_url(home_url('/web-funnel-development/')); ?>">Explore service &rarr;</a></p></div>
  </div>
</div></div>
      </div>
    </div>
  </div>
  <div class="col-12 col-lg-8 col-xl-7 offset-xl-1 services-content-right"><div class="service-card-right" data-aos="fade-up" data-aos-duration="500"><div class="row service-slide-images g-3"><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_01a.png" alt="5-System Next-Gen Search stack architecture" class="img-fluid" loading="lazy" decoding="async"></div></div><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_01b.png" alt="Compounding entity and citation search roadmap" class="img-fluid" loading="lazy" decoding="async"></div></div></div></div>
<div class="service-card-right" data-aos="fade-up" data-aos-duration="500"><div class="row service-slide-images g-3"><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_02a.png" alt="Omnichannel 7-platform paid acquisition intent capture" class="img-fluid" loading="lazy" decoding="async"></div></div><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_02b.png" alt="100% direct client ad account ownership governance" class="img-fluid" loading="lazy" decoding="async"></div></div></div></div>
<div class="service-card-right" data-aos="fade-up" data-aos-duration="500"><div class="row service-slide-images g-3"><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_03a.png" alt="GA4 Server-Side GTM Meta CAPI telemetry pipeline" class="img-fluid" loading="lazy" decoding="async"></div></div><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_03b.png" alt="Live Looker Studio revenue and ROAS dashboard" class="img-fluid" loading="lazy" decoding="async"></div></div></div></div>
<div class="service-card-right" data-aos="fade-up" data-aos-duration="500"><div class="row service-slide-images g-3"><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_04a.png" alt="24/7 WhatsApp lead qualification and calendar booking" class="img-fluid" loading="lazy" decoding="async"></div></div><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_04b.png" alt="Self-owned n8n workflow automation infrastructure" class="img-fluid" loading="lazy" decoding="async"></div></div></div></div>
<div class="service-card-right" data-aos="fade-up" data-aos-duration="500"><div class="row service-slide-images g-3"><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_05a.png" alt="Mobile-first sub-second booking funnel UX" class="img-fluid" loading="lazy" decoding="async"></div></div><div class="col-12 col-md-6"><div class="service-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_svc_05b.png" alt="Dedicated ad landing pages and conversion funnel stack" class="img-fluid" loading="lazy" decoding="async"></div></div></div></div>
  </div>
                </div>
                <div class="gaussian-blur-overlay d-none d-lg-block"></div>
            </div>
            <div class="block kx-pricing-section" id="growth-architecture">
  <div class="container">
    <div class="row justify-content-center mb-4 mb-lg-5">
      <div class="col-12 col-xl-8 text-center">
        <span class="kx-eyebrow">5 LOCKED CORE SERVICES &bull; BESPOKE GROWTH ARCHITECTURE</span>
        <h2 class="text-white mt-2">Five Systems, <span>One Growth Engine</span></h2>
        <p class="text-white-50 mt-2">You own 100% of ad accounts, server containers, n8n workflows, and dashboards from Day 1. Ad spend is billed directly to you.</p>
      </div>
    </div>
    <div class="row g-4 mb-4"><div class="col-12 col-md-6 col-lg-4">
  <a href="<?php echo esc_url(home_url('/next-gen-search/')); ?>" class="kx-service-card-link">
    <div class="kx-price-card">
      <span class="kx-p-num">01</span>
      <h4>Next-Gen Search (GEO, AEO & SEO)</h4>
      <div class="kx-p-val">5-System Stack</div>
      <p>Technical SEO, Answer Engine Optimisation (AEO), Generative Engine Optimisation (GEO), AI Overviews (AIO), and Search Experience (SXO) engineered for citations and booked calls.</p>
    </div>
  </a>
</div><div class="col-12 col-md-6 col-lg-4">
  <a href="<?php echo esc_url(home_url('/performance-marketing/')); ?>" class="kx-service-card-link">
    <div class="kx-price-card">
      <span class="kx-p-num">02</span>
      <h4>Performance Marketing (Paid Ads)</h4>
      <div class="kx-p-val">7 Ad Platforms</div>
      <p>Google, Meta, YouTube, LinkedIn, TikTok, Bing &amp; ChatGPT Ads precision-structured around high-intent booked appointments with zero ad spend markup.</p>
    </div>
  </a>
</div><div class="col-12 col-md-6 col-lg-4">
  <a href="<?php echo esc_url(home_url('/analytics-tracking/')); ?>" class="kx-service-card-link">
    <div class="kx-price-card">
      <span class="kx-p-num">03</span>
      <h4>Analytics & Server-Side Tracking Setup</h4>
      <div class="kx-p-val">99.4% Signal</div>
      <p>GA4, first-party Server-Side GTM, deduplicated Meta CAPI, Offline CRM Sync &amp; a Live Looker Studio Dashboard you own outright.</p>
    </div>
  </a>
</div><div class="col-12 col-md-6 col-lg-6">
  <a href="<?php echo esc_url(home_url('/ai-automation/')); ?>" class="kx-service-card-link">
    <div class="kx-price-card">
      <span class="kx-p-num">04</span>
      <h4>AI Automation & WhatsApp Agents</h4>
      <div class="kx-p-val">Under 5s Reply</div>
      <p>Sub-5s AI reply, intelligent lead qualification, CRM enrichment &amp; 24/7 calendar booking built on self-owned n8n workflows.</p>
    </div>
  </a>
</div><div class="col-12 col-md-6 col-lg-6">
  <a href="<?php echo esc_url(home_url('/web-funnel-development/')); ?>" class="kx-service-card-link">
    <div class="kx-price-card">
      <span class="kx-p-num">05</span>
      <h4>Web & Funnel Development</h4>
      <div class="kx-p-val">Speed &amp; Schema</div>
      <p>Fast mobile-first ad landing pages, multi-step booking funnels &amp; AI-ready websites built to convert traffic and win AI citations.</p>
    </div>
  </a>
</div></div>
    <div class="text-center mb-4 py-3">
      <div class="kx-eyebrow mb-3">TARGET INDUSTRIES WE SCALE EXCLUSIVELY</div>
      <div class="d-flex flex-wrap justify-content-center gap-2"><span class="kx-price-tag" style="padding:0.45rem 0.95rem;">Healthcare & Aesthetic Clinics</span><span class="kx-price-tag" style="padding:0.45rem 0.95rem;">Education & Admissions</span><span class="kx-price-tag" style="padding:0.45rem 0.95rem;">Real Estate</span><span class="kx-price-tag" style="padding:0.45rem 0.95rem;">Home Improvement & Contractors</span><span class="kx-price-tag" style="padding:0.45rem 0.95rem;">B2B Tech & Professional Services</span></div>
    </div>
    <div class="kx-flagship-box">
      <div class="row align-items-center g-4">
        <div class="col-12 col-lg-8">
          <span class="kx-flag-badge">FLAGSHIP SYSTEM &bull; ALL 5 INFRASTRUCTURES INTEGRATED</span>
          <h3 class="text-white mt-2 mb-3">The Kinetix Growth Engine</h3>
          <ul class="kx-flag-list">
            <li>1. Next-Gen Search (GEO, AEO &amp; SEO) &mdash; 5-system stack (SEO, AEO, GEO, AIO, SXO)</li>
            <li>2. Performance Marketing (Paid Ads) &mdash; Google, Meta, YouTube, LinkedIn, TikTok, Bing &amp; ChatGPT Ads</li>
            <li>3. Analytics &amp; Server-Side Tracking Setup &mdash; GA4, Server-side GTM, Meta CAPI, Offline CRM Sync &amp; Live Looker Studio Dashboard</li>
            <li>4. AI Automation &amp; WhatsApp Agents &mdash; Sub-5s AI reply, lead qualification &amp; 24/7 calendar booking on n8n</li>
            <li>5. Web &amp; Funnel Development &mdash; Fast mobile-first landing pages, booking funnels &amp; AI-ready websites</li>
          </ul>
        </div>
        <div class="col-12 col-lg-4 text-lg-end">
          <div class="kx-flag-price">Full-Stack <span>Deployment</span></div>
          <div class="kx-flag-mo">Tailored on Strategy Call</div>
          <a href="https://wa.me/919560567598" target="_blank" rel="noopener" class="btn btn-yellow mt-3">Book Free Audit</a>
        </div>
      </div>
    </div>
  </div>
</div>
            <div class="block accordion-block ">
                <div class="container position-relative z-1">
                    <div class="row justify-content-center">
                        <div class="col-12 col-lg-12 text-center mb-4 mb-xl-5">
                            <h2 class="text-white" data-animate="blur-in">Frequently Asked <span>Questions</span></h2>
                        </div>
                    </div>
                    <div class="row justify-content-center">
                        <div class="col-12 col-xl-9">
                            <div class="accordion-listing accordion" id="audiencesAccordion"><div class="accordion-item">
  <button class="h5 accordion-button mb-0 " type="button" data-bs-toggle="collapse" data-bs-target="#collapse0" aria-expanded="true" aria-controls="collapse0">How are Kinetix Revenue engagements scoped and structured?</button>
  <div id="collapse0" class="accordion-collapse collapse show" data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>We deploy five modular core systems: 1. Next-Gen Search (GEO, AEO &amp; SEO), 2. Performance Marketing (Paid Ads), 3. Analytics &amp; Server-Side Tracking Setup, 4. AI Automation &amp; WhatsApp Agents, and 5. Web &amp; Funnel Development—or integrate all five inside The Kinetix Growth Engine. Book a Free 15-Min Strategy &amp; AI Audit for a tailored growth architecture.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse1" aria-expanded="false" aria-controls="collapse1">What is included in The Kinetix Growth Engine flagship bundle?</button>
  <div id="collapse1" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>The Kinetix Growth Engine unites all 5 core systems: fast mobile-first landing pages & booking funnels, GA4 + Server-Side GTM + Meta CAPI + Offline CRM Sync + Live Looker Studio Dashboard, omnichannel Paid Ads management, Next-Gen Search (GEO, AEO & SEO), and 24/7 AI WhatsApp Agents built on n8n.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse2" aria-expanded="false" aria-controls="collapse2">Which industries does Kinetix Revenue work with?</button>
  <div id="collapse2" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>We focus exclusively on five high-value verticals: Healthcare & Aesthetic Clinics, Education & Admissions, Real Estate, Home Improvement & Contractors, and B2B Tech & Professional Services.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse3" aria-expanded="false" aria-controls="collapse3">What is included in Next-Gen Search (GEO, AEO & SEO)?</button>
  <div id="collapse3" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>Our 5-system search stack combines traditional SEO, Answer Engine Optimisation (AEO), Generative Engine Optimisation (GEO), AI Overview Capture (AIO), and Search Experience Optimisation (SXO) Get Custom Growth Architecture so buyers find and cite you across Google, Maps, ChatGPT, and Perplexity.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse4" aria-expanded="false" aria-controls="collapse4">Which ad platforms do you manage under Performance Marketing?</button>
  <div id="collapse4" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>We manage paid acquisition across Google, Meta, YouTube, LinkedIn, TikTok, Bing, and ChatGPT Ads. Ad spend is billed directly to your card, and you retain 100% ownership of all ad accounts and audiences from Day 1.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse5" aria-expanded="false" aria-controls="collapse5">Why do we need Analytics & Server-Side Tracking Setup?</button>
  <div id="collapse5" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>We deploy GA4, Server-Side GTM, Meta CAPI with deduplication, Offline CRM Sync, and a Live Looker Studio Dashboard so ad platforms optimize on real booked appointments and closed revenue instead of cookie-blocked browser guesses.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse6" aria-expanded="false" aria-controls="collapse6">How fast does the AI Automation & WhatsApp Agent respond?</button>
  <div id="collapse6" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>Built on n8n, our WhatsApp AI Agents reply in under 5 seconds 24/7, qualify prospect intent and budget, book directly onto your calendar, and sync every conversation with your CRM.</p></div></div>
  </div>
</div><div class="accordion-item">
  <button class="h5 accordion-button mb-0 collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#collapse7" aria-expanded="false" aria-controls="collapse7">What does Web & Funnel Development include?</button>
  <div id="collapse7" class="accordion-collapse collapse " data-bs-parent="#audiencesAccordion">
    <div class="accordion-body"><div><p>We engineer fast mobile-first ad landing pages, booking funnels, and AI-ready business websites built with clean semantic HTML, structured schema, server-side tracking hooks, and WhatsApp integration.</p></div></div>
  </div>
</div></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block py-0">
                <div class="container">
                    <div class="row justify-content-center align-items-center">
                        <div class="col-12 col-xl-12">
                            <div class="d-flex align-items-center stripe-content">
                                <div class="flex-shrink-0 z-1 ps-2">
                                    <div class="kx-stripe-avatars"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-5.jpg" alt="Global client" class="kx-stripe-avatar" loading="lazy" decoding="async"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-6.jpg" alt="Global client" class="kx-stripe-avatar" loading="lazy" decoding="async"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-7.jpg" alt="Global client" class="kx-stripe-avatar" loading="lazy" decoding="async"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/new/avatar-8.jpg" alt="Global client" class="kx-stripe-avatar" loading="lazy" decoding="async">
                                        <span class="kx-stripe-count">100+</span>
                                    </div>
                                </div>
                                <div class="flex-grow-1 ms-3">
                                    <div class="swiper stripeSwiper">
                                        <div class="swiper-wrapper">
                                            <div class="swiper-slide w-auto"> <span class="h5 text-white mb-0">Ready to Make Your Funnel Convert More?</span></div>
                                            <div class="swiper-slide w-auto"> <span class="h5 text-white mb-0">Let's Scale Your Revenue.</span></div>
                                            <div class="swiper-slide w-auto"> <span class="h5 text-white mb-0">Ready to Make Your Funnel Convert More?</span></div>
                                            <div class="swiper-slide w-auto"> <span class="h5 text-white mb-0">Let's Scale Your Revenue.</span></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="block latest-blog ">
                <div class="container-fluid px-xl-0">
                    <div class="row">
                        <div class="col-12 col-xl-3 pb-4 pb-xl-0">
                            <h2 data-animate="blur-in" class="text-white">Revenue <span>playbooks</span></h2>
                        </div>
                        <div class="col-12 col-xl-9">
                            <div class="blog-items swiper latest-blog-slider">
                                <div class="swiper-wrapper">
<?php
$kx_post_query = new WP_Query(array(
    'post_type'           => 'post',
    'post_status'         => 'publish',
    'posts_per_page'      => 8,
    'ignore_sticky_posts' => true,
));
if ($kx_post_query->have_posts()) :
    $kx_blog_idx = 0;
    while ($kx_post_query->have_posts()) :
        $kx_post_query->the_post();
        $kx_slide_color = ($kx_blog_idx % 2 === 0) ? 'yellow' : 'green';
        $kx_thumb_url = get_the_post_thumbnail_url(get_the_ID(), 'large');
        if (!$kx_thumb_url) {
            if (preg_match('/<img[^>]+src=["\']([^"\']+)["\']/i', get_the_content(), $kx_img_m)) {
                $kx_thumb_url = $kx_img_m[1];
            } else {
                $kx_fallback_num = ($kx_blog_idx % 8) + 1;
                $kx_thumb_url = get_template_directory_uri() . '/assets/images/cards/card_home_blog_0' . $kx_fallback_num . '.png';
            }
        }
        $kx_blog_idx++;
?>
                                    <div class="blog-item swiper-slide <?php echo esc_attr($kx_slide_color); ?>">
                                        <div class="blog-pic"><img src="<?php echo esc_url($kx_thumb_url); ?>" alt="<?php the_title_attribute(); ?>" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2"><?php echo esc_html(get_the_date('d F Y')); ?></span>
                                            <h3 class="h5"><?php the_title(); ?></h3> <span class="read-more"> <svg width="34" height="33"
                                                    viewbox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a href="<?php the_permalink(); ?>" class="read-more-link"
                                            aria-label="<?php the_title_attribute(); ?>"></a>
                                    </div>
<?php
    endwhile;
    wp_reset_postdata();
else :
?>
                                    <div class="blog-item swiper-slide yellow">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_01.png" alt="Technical SEO Checklist for AI Search Revenue playbook visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">27 August 2026</span>
                                            <h3 class="h5">The Technical SEO Checklist for AI Search Revenue
                                            </h3> <span class="read-more"> <svg width="34" height="33"
                                                    viewbox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a href="<?php echo esc_url(home_url('/technical-seo-checklist/')); ?>" class="read-more-link"
                                            aria-label="The Technical SEO Checklist for AI Search Revenue"></a>
                                    </div>
                                    <div class="blog-item swiper-slide green">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_02.png" alt="5-second WhatsApp booking consultation show-rate lift visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">13 August 2026</span>
                                            <h3 class="h5">How 5-Second WhatsApp Booking Doubles Consultation Show Rates</h3> <span class="read-more"> <svg width="34" height="33"
                                                    viewbox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a href="<?php echo esc_url(home_url('/blog/')); ?>" class="read-more-link"
                                            aria-label="How 5-Second WhatsApp Booking Doubles Consultation Show Rates"></a>
                                    </div>
                                    <div class="blog-item swiper-slide yellow">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_03.png" alt="AEO and GEO ChatGPT Perplexity citation guide visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">04 June 2026</span>
                                            <h3 class="h5">AEO &amp; GEO: How to Get Cited by ChatGPT &amp; Perplexity</h3> <span class="read-more"> <svg width="34" height="33"
                                                    viewbox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a
                                            href="<?php echo esc_url(home_url('/aeo-guide/')); ?>"
                                            class="read-more-link"
                                            aria-label="AEO for High-Ticket Firms: How to Get Cited by AI Search"></a>
                                    </div>
                                    <div class="blog-item swiper-slide green">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_04.png" alt="Server-side tracking sGTM Meta CAPI telemetry visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">10 April 2026</span>
                                            <h3 class="h5">Why Server-Side Tracking (sGTM + Meta CAPI) Beats Browser Pixels</h3> <span class="read-more"> <svg width="34"
                                                    height="33" viewbox="0 0 34 33" fill="none"
                                                    xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a
                                            href="<?php echo esc_url(home_url('/aeo-guide/')); ?>"
                                            class="read-more-link"
                                            aria-label="Why Server-Side Ad Tracking Beats Browser Pixels for High-Ticket ROAS"></a>
                                    </div>
                                    <div class="blog-item swiper-slide yellow">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_05.png" alt="High-converting booking funnel click-to-call conversion visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">19 March 2026</span>
                                            <h3 class="h5">Your Funnel Gets Clicks. But Does It Book Calls? Here’s How to Fix It.</h3> <span class="read-more"> <svg
                                                    width="34" height="33" viewbox="0 0 34 33" fill="none"
                                                    xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a
                                            href="<?php echo esc_url(home_url('/blog/')); ?>"
                                            class="read-more-link"
                                            aria-label="Your Funnel Gets Clicks. But Does It Book Calls? Here’s How to Fix It."></a>
                                    </div>
                                    <div class="blog-item swiper-slide green">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_06.png" alt="Lead response speed decay and pipeline cost visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">11 March 2026</span>
                                            <h3 class="h5">The True Cost of Slow Lead Response</h3> <span
                                                class="read-more"> <svg width="34" height="33" viewbox="0 0 34 33"
                                                    fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a href="<?php echo esc_url(home_url('/blog/')); ?>" class="read-more-link"
                                            aria-label="The True Cost of Slow Lead Response"></a>
                                    </div>
                                    <div class="blog-item swiper-slide yellow">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_07.png" alt="Paid ad tracking signal loss audit checklist visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">06 March 2026</span>
                                            <h3 class="h5">5 Signs Your Ad Tracking Is Wasting Budget (Not Scaling It)</h3> <span class="read-more"> <svg width="34" height="33"
                                                    viewbox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a
                                            href="<?php echo esc_url(home_url('/blog/')); ?>"
                                            class="read-more-link"
                                            aria-label="5 Signs Your Ad Tracking Is Wasting Budget (Not Scaling It)"></a>
                                    </div>
                                    <div class="blog-item swiper-slide green">
                                        <div class="blog-pic"><img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/cards/card_home_blog_08.png" alt="Why AI search crawlers skip client-side JS sites visual" class="img-fluid kx-media-cover" loading="lazy" decoding="async"></div>
                                        <div class="blog-content"> <span class="date mb-2">03 March 2026</span>
                                            <h3 class="h5">Your Business Is Invisible to AI – Here’s Why That Costs You Qualified Deals</h3> <span class="read-more">
                                                <svg width="34" height="33" viewbox="0 0 34 33" fill="none"
                                                    xmlns="http://www.w3.org/2000/svg">
                                                    <circle cx="17.0208" cy="16.8599" r="16.0884" fill="white"
                                                        fill-opacity="0.1"></circle>
                                                    <path
                                                        d="M14.5155 9.04471L22.7896 17.3187L14.5155 25.5928L13.0469 24.1241L19.8523 17.3187L13.0469 10.5134L14.5155 9.04471Z"
                                                        fill="#EEFF04"></path>
                                                </svg> </span>
                                        </div> <a
                                            href="<?php echo esc_url(home_url('/aeo-guide/')); ?>"
                                            class="read-more-link"
                                            aria-label="Your Business Is Invisible to AI – Here’s Why That Costs You Qualified Deals"></a>
                                    </div>
<?php endif; ?>
                                </div>
                                <div class="swiper-scrollbar"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="cta-section block overflow-hidden bg-white">
                <div class="rive-animation"><canvas id="ctaAnimation"></canvas></div>
                <div class="container">
                    <div class="row">
                        <div class="col-12 cta-section-content text-center">
          <img src="<?php echo esc_url(get_template_directory_uri()); ?>/assets/images/Kinetix_logo_for_light_bg.png" alt="Kinetix Revenue" class="kx-light-logo">
                            <h2 class="h3" data-animate="blur-in">Ready to scale faster?</h2>
                            <h3 class="h2 pb-4 fw-semibold" data-animate="fade-left"><span>Let&rsquo;s talk</span></h3>
                            <div class="btn-group" data-animate="fade-left"> <span class="bg-white"></span> <a
                                    class="cta-btn" href="https://wa.me/919560567598" target="_blank" rel="noopener"> <small>Book Free Audit</small>
                                    <small class="hover-text">let's scale!</small></a></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        
<?php
get_footer();
