---
name: corporate
product_type: web
description: Corporate / enterprise homepage — header, hero, capabilities grid, leadership team, contact strip, footer.
triggers:
  - corporate
  - enterprise
  - company
  - business homepage
inputs:
  - name: include_team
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
    minAesthetic: 84
    topN: 5
  - role: capabilities
    category: features
    tags:
      tone: light
      columns: [3, 4]
    minAesthetic: 84
    topN: 5
  - role: trust-signals
    category: testimonials
    tags:
      alignment: centered
    minAesthetic: 84
    topN: 5
  - role: team
    category: teams
    tags:
      columns: [3, 4]
    minAesthetic: 86
    topN: 5
    optional: include_team
  - role: contact
    category: contacts
    tags:
      alignment: split
    minAesthetic: 84
    topN: 5
    optional: include_contact
  - role: footer
    category: footer
    tags:
      columns: [4, 5]
    minAesthetic: 80
    topN: 5
---

# Corporate rhythm — author notes

Enterprise homepage flow:
- Header with nav (multiple service / product lines need top-level navigation)
- Hero: split with image + CTA (e.g. "Talk to sales", "View capabilities")
- Capabilities: 3 or 4 column feature grid surfaces service lines
- Trust signals: centered testimonials from named clients
- Team: optional, useful when leadership is a differentiator
- Contact: split layout (form + address + map)

Footer columns 4-5 fit the typical enterprise footer (Products / Company / Resources / Legal).
