---
name: ecommerce
product_type: web
description: E-commerce homepage — header with mega-nav, promo hero, trust strip, categories, featured products, deals band, best sellers, promo banners, testimonials, blog posts, newsletter, footer. Modeled on the Oneus / electronics-shop pattern.
triggers:
  - ecommerce
  - shop
  - online store
  - marketplace
  - storefront
  - retail
inputs:
  - name: include_service_strip
    type: boolean
    default: true
  - name: include_categories
    type: boolean
    default: true
  - name: include_deals_banner
    type: boolean
    default: true
  - name: include_best_sellers
    type: boolean
    default: true
  - name: include_promo_banners
    type: boolean
    default: true
  - name: include_testimonials
    type: boolean
    default: true
  - name: include_blog_posts
    type: boolean
    default: true
  - name: include_newsletter
    type: boolean
    default: true
rhythm:
  - role: header
    category: header
    tags:
      tone: light
      has: [nav]
    minAesthetic: 84
    topN: 5
  - role: hero
    category: contents
    tags:
      alignment: split
      has: [image, button]
    minAesthetic: 84
    topN: 5
  - role: service-strip
    category: features
    tags:
      tone: light
      columns: [3, 4]
      has: [icon]
    minAesthetic: 84
    topN: 5
    optional: include_service_strip
  - role: categories
    category: features
    tags:
      tone: light
      columns: [3, 4]
    minAesthetic: 84
    topN: 5
    optional: include_categories
  - role: featured-products
    category: product-grid
    tags:
      columns: [3, 4]
    minAesthetic: 86
    topN: 5
  - role: deals-banner
    category: call-to-action
    tags:
      tone: dark
      alignment: centered
    minAesthetic: 82
    topN: 5
    optional: include_deals_banner
  - role: best-sellers
    category: product-grid
    tags:
      columns: [3, 4]
    minAesthetic: 86
    topN: 5
    optional: include_best_sellers
  - role: promo-banners
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
    optional: include_promo_banners
  - role: testimonials
    category: testimonials
    tags:
      columns: [2, 3]
    minAesthetic: 84
    topN: 5
    optional: include_testimonials
  - role: blog-posts
    category: gallery
    tags:
      columns: 3
    minAesthetic: 82
    topN: 4
    optional: include_blog_posts
  - role: newsletter
    category: forms
    tags:
      alignment: centered
      columns: 1
    minAesthetic: 82
    topN: 5
    optional: include_newsletter
  - role: footer
    category: footer
    tags:
      columns: [4, 5]
    minAesthetic: 80
    topN: 5
---

# Ecommerce rhythm — author notes

Modelled on the Oneus (electronics shop) reference — 28 sections, 11
product banners, 9 icon-lists (mega-nav + footer columns), 5 icon-boxes
(trust strip), 5 product carousels, 2 blog widgets. Filter accordion is
intentionally NOT in the homepage rhythm — that belongs on the category
listing page, not the storefront.

Section-by-section:
- **Hero** — Contents split with `[image, button]`. Lands on the
  CTA-bearing variants for a seasonal promo banner.
- **Service strip** — Features 3-4 col with `has: [icon]`. The trust band
  ("Free delivery / Support 24/7 / Secure Payment / Reliable / Guarantee").
- **Categories** — Features 3-4 col without the icon constraint. Renders
  as category tiles ("Electronics / Fashion / Home / ...").
- **Featured products** — Product Grid 3-4 col. Card hydration produces
  product cards (image + title + price).
- **Deals banner** — dark Call-to-Action between product grids. Seasonal
  promo / sale callout.
- **Best sellers** — second Product Grid row. avoidDuplicates lands on a
  different layout than featured-products.
- **Promo banners** — Gallery 3-4 col. Image-led category-banner cards.
- **Testimonials** — Testimonials 2-3 col. Customer reviews.
- **Blog posts** — Gallery 3 col. Latest articles / buyer's guides.
- **Newsletter** — single-column Forms template. Email capture.
- **Footer** — 4-5 column footer (rich shop footer with multiple link
  groups: Shop / Help / Account / Legal / Social).

12 sections by default. Disable service-strip / categories / blog-posts to
collapse to a leaner 9-section storefront.
