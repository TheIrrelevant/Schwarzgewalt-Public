/**
 * @file Lightweight Figma state check before style operations
 * @module engine/Style/Theme/preflight
 * @category engine
 * @depends engine/Style/Theme/types
 */

import type {
  CallFigmaTool,
  PreflightCheck,
  PreflightVariableCollectionInfo,
  StylePreflightResult,
} from './types'

const EXPECTED_COLLECTION_NAME = 'Schwarzgewalt Tokens'
const MIN_COLOR_VARIABLES = 20

interface CollectionEntry {
  id?: string
  name?: string
  variableCount?: number
  modes?: Array<{ name?: string }>
}

interface VariableEntry {
  id?: string
  name?: string
  resolvedType?: string
}

function buildCheck(label: string, passed: boolean, detail: string): PreflightCheck {
  return { label, passed, detail }
}

function parseCollection(raw: unknown): CollectionEntry[] {
  if (Array.isArray(raw)) return raw as CollectionEntry[]
  if (raw && typeof raw === 'object' && 'collections' in raw) {
    return (raw as { collections: CollectionEntry[] }).collections ?? []
  }
  return []
}

function parseVariables(raw: unknown): VariableEntry[] {
  if (Array.isArray(raw)) return raw as VariableEntry[]
  if (raw && typeof raw === 'object' && 'variables' in raw) {
    return (raw as { variables: VariableEntry[] }).variables ?? []
  }
  return []
}

export async function runStylePreflight(
  callFigmaTool: CallFigmaTool,
): Promise<StylePreflightResult> {
  const checks: PreflightCheck[] = []
  let collection: PreflightVariableCollectionInfo | null = null
  let colorVariableCount = 0

  // 1. Connection check — lightweight ping via document info
  const docResponse = await callFigmaTool('get_document_info')
  const docOk = docResponse.ok !== false && !docResponse.error
  checks.push(
    buildCheck(
      'Figma connection',
      docOk,
      docOk ? 'Connected to Figma document' : `Connection failed: ${docResponse.error ?? 'unknown error'}`,
    ),
  )

  if (!docOk) {
    return { ready: false, checks, collection, colorVariableCount }
  }

  // 2. Variable collection check — ensure Design System collection exists
  const collectionsResponse = await callFigmaTool('get_local_variable_collections')
  const collections = parseCollection(collectionsResponse.result)

  const dsCollection = collections.find(
    (c) => c.name === EXPECTED_COLLECTION_NAME,
  )

  const collectionFound = dsCollection != null
  checks.push(
    buildCheck(
      'Variable collection',
      collectionFound,
      collectionFound
        ? `Found "${EXPECTED_COLLECTION_NAME}" collection (${dsCollection.variableCount ?? 0} variables)`
        : `Missing "${EXPECTED_COLLECTION_NAME}" collection — run Generate step first`,
    ),
  )

  if (!collectionFound) {
    return { ready: false, checks, collection, colorVariableCount }
  }

  collection = {
    id: dsCollection.id ?? '',
    name: dsCollection.name ?? '',
    variableCount: dsCollection.variableCount ?? 0,
    modes: (dsCollection.modes ?? []).map((m) => m.name ?? 'Unknown'),
  }

  // 3. Color variables check — verify enough color tokens exist for theming
  const colorResponse = await callFigmaTool('get_local_variables', {
    resolvedType: 'COLOR',
  })
  const colorVars = parseVariables(colorResponse.result)
  colorVariableCount = colorVars.length

  const hasEnoughColors = colorVariableCount >= MIN_COLOR_VARIABLES
  checks.push(
    buildCheck(
      'Color variables',
      hasEnoughColors,
      hasEnoughColors
        ? `${colorVariableCount} color variables available for theming`
        : `Only ${colorVariableCount} color variables found (minimum ${MIN_COLOR_VARIABLES} required)`,
    ),
  )

  // 4. Mode check — Standard mode must exist, Light/Dark are optional (will be created)
  const hasStandardMode = collection.modes.some(
    (m) => m.toLowerCase() === 'mode 1' || m.toLowerCase() === 'standard',
  )
  checks.push(
    buildCheck(
      'Standard mode',
      hasStandardMode,
      hasStandardMode
        ? `Standard mode present (existing modes: ${collection.modes.join(', ')})`
        : `No Standard mode found in modes: ${collection.modes.join(', ')}`,
    ),
  )

  const ready = checks.every((c) => c.passed)
  return { ready, checks, collection, colorVariableCount }
}
