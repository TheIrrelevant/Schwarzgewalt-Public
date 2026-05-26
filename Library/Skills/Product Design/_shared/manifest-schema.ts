/**
 * @file SKILL.md frontmatter schema (Zod) for Schwarzgewalt skill manifests
 * @module library/skills/product-design/_shared/manifest-schema
 * @category type
 * @depends Library/Product Design/index.json
 */

import { z } from 'zod'

const ProductTypeSchema = z.enum(['web', 'desktop', 'app', 'custom-component'])

const ToneSchema = z.enum(['light', 'dark'])
const AlignmentSchema = z.enum(['centered', 'left', 'right', 'split', 'inline'])
const ColumnsSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5), z.literal(6)])
const HasComponentSchema = z.enum([
  'avatar', 'badge', 'bullet', 'button', 'card', 'checkbox', 'date',
  'form', 'heading', 'highlight', 'icon', 'image', 'input', 'label',
  'lead', 'link', 'login', 'logo', 'logos', 'map', 'meta', 'mockup',
  'nav', 'price', 'quote', 'register', 'social', 'totals',
])

const orList = <T extends z.ZodTypeAny>(item: T) => z.union([item, z.array(item)])

const RoleTagFilterSchema = z.object({
  tone: orList(ToneSchema).optional(),
  alignment: orList(AlignmentSchema).optional(),
  columns: orList(ColumnsSchema).optional(),
  has: z.array(HasComponentSchema).optional(),
}).strict()

const RoleSpecSchema = z.object({
  role: z.string().min(1),
  category: z.string().min(1),
  tags: RoleTagFilterSchema.optional(),
  optional: z.string().min(1).optional(),
  minFit: z.number().int().min(0).max(100).optional(),
  minUsage: z.number().int().min(0).max(100).optional(),
  minAesthetic: z.number().int().min(0).max(100).optional(),
  topN: z.number().int().min(1).max(50).optional(),
}).strict()

const SkillInputSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['boolean', 'string', 'integer']),
  default: z.union([z.boolean(), z.string(), z.number()]).optional(),
  required: z.boolean().optional(),
}).strict()

export const SubskillManifestSchema = z.object({
  name: z.string().min(1),
  product_type: ProductTypeSchema,
  description: z.string().optional(),
  triggers: z.array(z.string()).optional(),
  inputs: z.array(SkillInputSchema).optional(),
  rhythm: z.array(RoleSpecSchema).min(1),
}).strict()

const GateCheckSetSchema = z.array(z.string().min(1))

export const ParentGateManifestSchema = z.object({
  name: z.string().min(1),
  type: z.literal('gate'),
  product_type: ProductTypeSchema,
  description: z.string().optional(),
  checks: z.object({
    structure: GateCheckSetSchema.optional(),
    tokens: GateCheckSetSchema.optional(),
    layout: GateCheckSetSchema.optional(),
    brand: GateCheckSetSchema.optional(),
  }).strict(),
}).strict()

export type ProductTypeKey = z.infer<typeof ProductTypeSchema>
export type Tone = z.infer<typeof ToneSchema>
export type Alignment = z.infer<typeof AlignmentSchema>
export type Columns = z.infer<typeof ColumnsSchema>
export type HasComponent = z.infer<typeof HasComponentSchema>
export type RoleTagFilter = z.infer<typeof RoleTagFilterSchema>
export type RoleSpec = z.infer<typeof RoleSpecSchema>
export type SkillInput = z.infer<typeof SkillInputSchema>
export type SubskillManifest = z.infer<typeof SubskillManifestSchema>
export type ParentGateManifest = z.infer<typeof ParentGateManifestSchema>

export interface TemplateTag {
  readonly tone?: Tone
  readonly alignment?: Alignment
  readonly columns?: Columns
  readonly has?: ReadonlyArray<{ component: HasComponent; position?: 'left' | 'right' | 'center' | 'middle' }>
}
