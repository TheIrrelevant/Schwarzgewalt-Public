---
name: saas
product_type: web
description: Enterprise / IT SaaS landing — header, hero with CTA, value prop, services grid, industries, partner logos, testimonials, case studies, CTA band, pricing, FAQ, contact, footer. Modeled on the Tecnologia / IT-services pattern.
triggers:
  - saas
  - software platform
  - product landing
  - saas landing
  - it services
inputs:
  - name: include_value_prop
    type: boolean
    default: true
  - name: include_services
    type: boolean
    default: true
  - name: include_industries
    type: boolean
    default: true
  - name: include_partner_logos
    type: boolean
    default: true
  - name: include_testimonials
    type: boolean
    default: true
  - name: include_case_studies
    type: boolean
    default: true
  - name: include_cta_band
    type: boolean
    default: true
  - name: include_pricing
    type: boolean
    default: true
  - name: include_faq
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
      has: [nav]
    minAesthetic: 84
    topN: 5
  - role: hero
    category: contents
    tags:
      alignment: split
      has: [image, button]
    minAesthetic: 85
    topN: 5
  - role: value-prop
    category: contents
    tags:
      alignment: centered
    minAesthetic: 78
    topN: 5
    optional: include_value_prop
  - role: services
    category: features
    tags:
      tone: light
      columns: [3, 4]
      has: [icon]
    minAesthetic: 84
    topN: 5
    optional: include_services
  - role: industries
    category: features
    tags:
      tone: light
      columns: [2, 3]
    minAesthetic: 82
    topN: 5
    optional: include_industries
  - role: partner-logos
    category: contents
    tags:
      has: [logos]
    minAesthetic: 80
    topN: 5
    optional: include_partner_logos
  - role: testimonials
    category: testimonials
    tags:
      columns: [2, 3]
    minAesthetic: 84
    topN: 5
    optional: include_testimonials
  - role: case-studies
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
    optional: include_case_studies
  - role: cta-band
    category: call-to-action
    tags:
      tone: dark
      alignment: centered
    minAesthetic: 82
    topN: 5
    optional: include_cta_band
  - role: pricing
    category: pricings
    tags:
      columns: 3
    minAesthetic: 88
    topN: 5
    optional: include_pricing
  - role: faq
    category: faq
    minAesthetic: 78
    topN: 3
    optional: include_faq
  - role: contact
    category: contacts
    tags:
      alignment: split
    minAesthetic: 82
    topN: 5
    optional: include_contact
  - role: footer
    category: footer
    tags:
      columns: [3, 4]
    minAesthetic: 80
    topN: 5
---

# SaaS rhythm — author notes

Modelled on the Tecnologia (IT services) reference — 43 elementor sections,
57 headings, 25 buttons, 18 images, 11 nav menus. We approximate that
density with 13 roles (twelve sections by default after header):

- **Hero** — Contents split with `[image, button]` lands on the CTA-bearing
  variants (contents-14 / 17 / 27 in the live index).
- **Value prop** — centered Contents block to amplify the hero's promise
  in 2-3 sentences.
- **Services** — Features 3-4 col with `has: [icon]` (11 candidates) — the
  service cards (Managed Services / Consulting / Cyber Security / ...).
- **Industries** — Features 2-3 col, looser filter; renders as use-case
  tiles ("Solving IT challenges in every industry").
- **Partner logos** — Contents with `has: [logos]` (single-template pool;
  contents-24 gets picked deterministically until the Library grows).
- **Testimonials** — Testimonials 2-3 col.
- **Case studies** — Gallery 3-4 col. Card hydration produces
  story / case-study cards.
- **CTA band** — dark Call-to-Action between case studies and pricing.
- **Pricing** — 3-tier Pricings.
- **FAQ** — accordion.
- **Contact** — Contacts split (form + meta).
- **Footer** — 3-4 column footer.

Every body section after the hero is opt-out, so `landing` is just `saas`
with most flags set to false. We keep the role `header`, `hero`, `footer`
mandatory so the artifact always has a viable skeleton.
