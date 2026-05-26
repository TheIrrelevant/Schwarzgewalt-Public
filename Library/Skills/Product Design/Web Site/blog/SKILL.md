---
name: blog
product_type: web
description: Blog homepage — header, image hero, category bar, featured post grid, CTA band, second post grid, trending topics, newsletter, footer. Editorial lifestyle blog density.
triggers:
  - blog
  - publication
  - news site
  - content site
  - magazine
  - editorial
inputs:
  - name: include_hero
    type: boolean
    default: true
  - name: include_categories
    type: boolean
    default: true
  - name: include_cta_band
    type: boolean
    default: true
  - name: include_more_posts
    type: boolean
    default: true
  - name: include_trending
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
      has: [image]
    minAesthetic: 84
    topN: 5
    optional: include_hero
  - role: categories-bar
    category: filter-bar
    minAesthetic: 76
    topN: 2
    optional: include_categories
  - role: featured-grid
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
  - role: cta-band
    category: call-to-action
    tags:
      tone: dark
      alignment: centered
    minAesthetic: 82
    topN: 5
    optional: include_cta_band
  - role: more-posts
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
    optional: include_more_posts
  - role: trending-topics
    category: features
    tags:
      tone: light
      columns: [3, 4]
    minAesthetic: 82
    topN: 5
    optional: include_trending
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
      columns: [3, 4]
    minAesthetic: 80
    topN: 5
---

# Blog rhythm — author notes

Modelled on the La Feminite / lifestyle-blog pattern. The reference page has
~26 elementor sections and runs four separate post grids; we approximate the
same density with three post-bearing rows (featured-grid, more-posts,
trending-topics) plus a CTA band that gives the page rhythmic breathing room.

Section-by-section:
- **Hero** — Contents split (image-heavy headline + lead), not a single Blog
  card. The `has: [image]` filter keeps the pool to image-bearing variants;
  the absence of `button` lets quieter editorial heroes through.
- **Categories bar** — Filter Bar (chips + search). filter-bar-02 is the
  richer variant; either filter-bar template satisfies the role.
- **Featured grid** — first Gallery row. Card hydration produces post-card
  visuals (image + headline + body). Tag filter `columns: [3, 4]` favours
  the dense gallery-05 / gallery-06 templates.
- **CTA band** — dark Call to Action between the two grids. Adds contrast
  and a conversion point mid-scroll.
- **More posts** — second Gallery row. avoidDuplicates ensures it lands on
  a different Gallery template than featured-grid.
- **Trending topics** — Features grid. Cells render as topic / category
  tiles (icon + label) — a useful "explore by topic" affordance.
- **Newsletter** — single-column Forms template (email + submit).
- **Footer** — multi-column Footers template.

Why Gallery instead of Blog category for the post grids: each Library Blog
template is a single post card (HyperUI ports). Gallery templates are
multi-card grids hydrated from the same DS Card component, so visually
they read as a post collection — and they give us 4-card and 8-card
density without new mining.
