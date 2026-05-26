---
name: web-site
type: gate
product_type: web
description: Post-build validation gate for any Web Site subskill. Runs after the rhythm completes and reports structural, token, layout, and brand violations.
checks:
  structure:
    - all rhythm roles produced a Figma frame
    - no role failed to resolve a template
  tokens:
    - all fills resolve to DS color tokens (no hardcoded hex)
    - all paddings / gaps / radii bound to spacing tokens
    - all text uses textStyleId (no raw fontName / fontSize)
  layout:
    - root frame width bound to grid/device/desktop
    - no fixed pixel widths inside (HUG / FILL only)
    - rhythm frames stacked vertically in the order declared by the subskill
  brand:
    - accent color used at most twice per artifact
    - typography hierarchy respects the active scale (one h1, max two h2 levels)
    - no cross-treatment shadows on a flat-treatment artifact
---

# Web Site gate — author notes

This gate is the final acceptance step for any Web subskill (portfolio, saas,
landing, blog, ...). It does not block the build; failures are surfaced as a
punch list that the user can address by re-rolling specific roles or adjusting
inputs.

Phase 1 only implements the `structure` checks. The `tokens`, `layout`, and
`brand` rule sets are listed for future implementation — they require Figma
round-trip access (post-build introspection) which is out of Phase 1 scope.
