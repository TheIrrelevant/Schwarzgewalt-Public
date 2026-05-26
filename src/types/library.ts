/**
 * @file Library data types for design system profiles and references
 * @module types/library
 * @category type
 */

// ── Design System Index ──────────────────────────────────────────
// Matches Design-Systems-Rules.json (index file)

export interface DesignSystemIndexEntry {
  name: string
  description: string
  path: string
}

export interface DesignSystemIndex {
  systemName: string
  version: string
  systems: Record<string, DesignSystemIndexEntry>
}

// ── Design System Rule (individual JSON) ─────────────────────────
// Matches Library/Design System/*.json structure

export interface ComponentVariantRule {
  [property: string]: string
}

export interface ComponentRule {
  base: Record<string, string>
  variants: Record<string, ComponentVariantRule>
}

export interface DesignSystemRule {
  systemId: string
  name: string
  description: string
  design: string[]
  keyCharacteristics: string[]
  frameworkFocus: string
  components: Record<string, ComponentRule>
}

// Flattened entry for UI listing (derived from index)
export interface DesignSystemListItem {
  id: string
  name: string
  description: string
}

// ── Designer Signature ───────────────────────────────────────────
// Matches Designers-Signatures.json structure

export interface DesignerSignature {
  name: string
  knownFor: string
  signature_role: string
}

// ── Library ───────────────────────────────────────────────────────

export interface Library {
  designSystems: DesignSystemListItem[]
  designers: DesignerSignature[]
}
