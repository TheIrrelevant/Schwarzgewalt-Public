---
name: portfolio
product_type: web
description: Personal or studio portfolio — header, statement hero, mission, services, values, about, featured work gallery, process, testimonials, journal, CTA, contact, footer. Modeled on the Minnaro / studio-portfolio pattern.
triggers:
  - portfolio
  - personal site
  - agency showcase
  - studio
  - design portfolio
inputs:
  - name: include_mission
    type: boolean
    default: true
  - name: include_services
    type: boolean
    default: true
  - name: include_values
    type: boolean
    default: true
  - name: include_about_bio
    type: boolean
    default: true
  - name: include_process
    type: boolean
    default: true
  - name: include_testimonials
    type: boolean
    default: true
  - name: include_journal
    type: boolean
    default: true
  - name: include_cta_band
    type: boolean
    default: true
  - name: include_contact
    type: boolean
    default: true
rhythm:
  - role: header
    category: header
    tags:
      tone: light
    minAesthetic: 80
    topN: 5
  - role: hero
    category: contents
    tags:
      alignment: split
      has: [image, button]
    minAesthetic: 85
    topN: 5
  - role: mission
    category: contents
    tags:
      alignment: centered
    minAesthetic: 75
    topN: 5
    optional: include_mission
  - role: services
    category: features
    tags:
      tone: light
      columns: [3, 4]
      has: [icon]
    minAesthetic: 80
    topN: 5
    optional: include_services
  - role: values
    category: features
    tags:
      tone: light
      columns: [3, 4]
    minAesthetic: 80
    topN: 5
    optional: include_values
  - role: about-bio
    category: contents
    tags:
      alignment: split
      has: [image]
    minAesthetic: 80
    topN: 5
    optional: include_about_bio
  - role: featured-work
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
  - role: process
    category: features
    tags:
      tone: light
      columns: 3
    minAesthetic: 80
    topN: 5
    optional: include_process
  - role: testimonials
    category: testimonials
    tags:
      columns: [2, 3]
    minAesthetic: 84
    topN: 5
    optional: include_testimonials
  - role: journal
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
    optional: include_journal
  - role: cta-band
    category: call-to-action
    tags:
      tone: dark
      alignment: centered
    minAesthetic: 82
    topN: 5
    optional: include_cta_band
  - role: contact
    category: contacts
    tags:
      alignment: split
    minAesthetic: 80
    topN: 5
    optional: include_contact
  - role: footer
    category: footer
    tags:
      columns: [3, 4]
    minAesthetic: 80
    topN: 5
---

# Portfolio rhythm — author notes

Modelled on the Minnaro (interior-design studio) reference — 69 headings,
29 images, 4 loop carousels, 3 blog excerpts. Studio portfolios lean on
visual surface area and statements of intent rather than dense feature
grids.

Section-by-section:
- **Hero** — Contents split with `[image, button]`. Studios often skip a
  hard CTA, but the filter keeps the variant rich enough to read as the
  homepage hero.
- **Mission** — centered Contents block. Short manifesto / philosophy.
- **Services** — Features 3-4 col with `has: [icon]`. The "Design / Build /
  Furnish" three-tile grid.
- **Values** — Features 3-4 col without the icon constraint. Renders as
  principle tiles ("Guided by empathy. Grounded in simplicity.").
- **About bio** — Contents split with `has: [image]` (no button).
  avoidDuplicates picks a different contents variant than the hero.
- **Featured work** — Gallery 3-4 col. The heart of the page; Card
  hydration produces project-card visuals.
- **Process** — Features 3 col. Numbered-step tiles.
- **Testimonials** — Testimonials 2-3 col.
- **Journal** — Gallery 3-4 col. Blog-excerpt cards. avoidDuplicates picks
  a different gallery layout from featured-work.
- **CTA band** — dark Call-to-Action.
- **Contact** — Contacts split (form + meta).
- **Footer** — multi-column footer.

Default-on across the board produces 13 sections. Disable services /
values / process / journal / cta-band to collapse to a 7-section minimal
portfolio.
