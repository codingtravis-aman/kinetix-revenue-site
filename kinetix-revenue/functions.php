<?php
/**
 * Kinetix Revenue Theme Functions
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', array('search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script'));
});

/**
 * Helper to get theme asset URI safely.
 */
function kinetix_asset($path) {
    return esc_url(get_template_directory_uri() . '/' . ltrim($path, '/'));
}

/**
 * Auto-create pages & assign templates on theme activation in LocalWP / WordPress.
 */
add_action('after_switch_theme', function () {
    $pages = array(
        array('title' => 'Home', 'slug' => 'home', 'template' => ''),
        array('title' => 'About', 'slug' => 'about', 'template' => 'templates/template-about.php'),
        array('title' => 'AI Excellence', 'slug' => 'ai-excellence', 'template' => 'templates/template-ai-excellence.php'),
        array('title' => 'AI Website Audit', 'slug' => 'ai-website-audit', 'template' => 'templates/template-ai-website-audit.php'),
        array('title' => 'Contact', 'slug' => 'contact', 'template' => 'templates/template-contact.php'),
        array('title' => 'Work', 'slug' => 'work', 'template' => 'templates/template-work.php'),
        array('title' => 'Blog', 'slug' => 'blog', 'template' => 'templates/template-blog.php'),
        array('title' => 'Technical SEO Checklist', 'slug' => 'technical-seo-checklist', 'template' => 'templates/template-technical-seo-checklist.php'),
        array('title' => 'AEO Guide', 'slug' => 'aeo-guide', 'template' => 'templates/template-aeo-guide.php'),
        array('title' => 'Next-Gen Search (GEO, AEO & SEO)', 'slug' => 'next-gen-search', 'template' => 'templates/template-next-gen-search.php'),
        array('title' => 'Performance Marketing (Paid Ads)', 'slug' => 'performance-marketing', 'template' => 'templates/template-performance-marketing.php'),
        array('title' => 'Analytics & Server-Side Tracking Setup', 'slug' => 'analytics-tracking', 'template' => 'templates/template-analytics-tracking.php'),
        array('title' => 'AI Automation & WhatsApp Agents', 'slug' => 'ai-automation', 'template' => 'templates/template-ai-automation.php'),
        array('title' => 'Web & Funnel Development', 'slug' => 'web-funnel-development', 'template' => 'templates/template-web-funnel-development.php'),
    );

    $home_id = 0;
    foreach ($pages as $p) {
        $existing = get_page_by_path($p['slug']);
        if (!$existing) {
            $id = wp_insert_post(array(
                'post_title'  => $p['title'],
                'post_name'   => $p['slug'],
                'post_status' => 'publish',
                'post_type'   => 'page',
            ));
        } else {
            $id = $existing->ID;
        }
        if ($id && !is_wp_error($id) && !empty($p['template'])) {
            update_post_meta($id, '_wp_page_template', $p['template']);
        }
        if ($p['slug'] === 'home' && $id && !is_wp_error($id)) {
            $home_id = $id;
        }
    }

    if ($home_id) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', $home_id);
    }
});
