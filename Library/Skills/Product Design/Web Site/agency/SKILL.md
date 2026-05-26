---
name: agency
product_type: web
description: Creative or digital agency site — header, statement hero, work gallery, services grid, team, testimonials, contact, footer.
triggers:
  - agency
  - studio
  - creative agency
  - digital agency
inputs:
  - name: include_team
    type: boolean
    default: true
  - name: include_testimonials
    type: boolean
    default: true
rhythm:
  - role: header
    category: header
    tags:
      tone: light
    minAesthetic: 84
    topN: 5
  - role: statement
    category: contents
    tags:
      alignment: split
      has: [image]
    minAesthetic: 85
    topN: 5
  - role: work-gallery
    category: gallery
    tags:
      columns: [3, 4]
    minAesthetic: 84
    topN: 4
  - role: services
    category: features
    tags:
      tone: light
      columns: [3, 4]
    minAesthetic: 84
    topN: 5
  - role: team
    category: teams
    tags:
      columns: [3, 4]
    minAesthetic: 86
    topN: 5
    optional: include_team
  - role: testimonials
    category: testimonials
    tags:
      alignment: [centered, split]
    minAesthetic: 84
    topN: 5
    optional: include_testimonials
  - role: contact
    category: contacts
    tags:
      alignment: [centered, split]
    minAesthetic: 82
    topN: 5
  - role: footer
    category: footer
    tags:
      columns: [3, 4]
    minAesthetic: 80
    topN: 5
---

# Agency rhythm — author notes

Creative agency flow leans on visual surface area:
- Statement hero: image + bold headline (no CTA button required — agencies show, don't sell)
- Work gallery: 3-4 column case-study grid is the centerpiece
- Services: features grid lists what the agency offers
- Team: optional, founder/principal-led agencies skip it
- Testimonials: optional, useful when the agency leans on social proof
- Contact: prominent (clients reach out — not the other way around)

Statement-hero filter intentionally drops the `button` requirement (agencies often
omit the inline CTA, relying on the dedicated Contact section).
