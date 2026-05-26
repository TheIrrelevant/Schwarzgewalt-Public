---
name: landing
product_type: web
description: Single-page conversion landing — minimal flow built for one CTA. Header, hero, features, CTA strip, footer.
triggers:
  - landing
  - landing page
  - conversion page
inputs:
  - name: include_features
    type: boolean
    default: true
rhythm:
  - role: header
    category: header
    tags:
      tone: light
      alignment: [centered, split]
    minAesthetic: 84
    topN: 5
  - role: hero
    category: contents
    tags:
      alignment: split
      has: [image, button]
    minAesthetic: 85
    topN: 5
  - role: features
    category: features
    tags:
      tone: light
      columns: [3, 4]
    minAesthetic: 86
    topN: 5
    optional: include_features
  - role: cta
    category: call-to-action
    tags:
      tone: dark
      alignment: centered
    minAesthetic: 84
    topN: 5
  - role: footer
    category: footer
    tags:
      columns: [3, 4]
    minAesthetic: 80
    topN: 5
---

# Landing rhythm — author notes

Stripped-down conversion page: hero -> (optional features) -> dark CTA strip -> footer.
No social proof, no pricing — the page exists to drive a single action.

If the product is recognised enough to skip features (e.g. a coming-soon launch
page), set `include_features: false` and the rhythm collapses to 4 sections.
