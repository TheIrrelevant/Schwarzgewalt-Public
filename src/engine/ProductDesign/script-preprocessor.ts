/**
 * @file Product Design script preprocessor — normalizes resolver calls and injects runtime binding helpers
 * @module engine/ProductDesign/script-preprocessor
 * @category engine
 * @depends engine/ProductDesign/asset-resolver
 * @depends engine/ProductDesign/runtime-bindings
 */

import type { ProductDesignResolver } from './asset-resolver'
import { buildProductDesignRuntime } from './runtime-bindings'

export function preProcessProductDesignScript(script: string, resolver: ProductDesignResolver): string {
  const normalizedScript = injectComponentHydration(
    stripHydratedComponentPlaceholderOverrides(stripHardcodedTypography(normalizeLegacyResolverNames(script))),
  )
  return `${buildProductDesignRuntime(resolver.toRuntimeMaps())}\n${normalizedScript}`
}

function normalizeLegacyResolverNames(script: string): string {
  return script
    .replace(/\bTokenResolver\(/g, 'ResolveToken(')
    .replace(/\bComponentResolver\(/g, 'ResolveComponent(')
    .replace(/\bIconResolver\(/g, 'ResolveIcon(')
    .replace(/\bTextStyleResolver\(/g, 'ResolveTextStyle(')
}

function injectComponentHydration(script: string): string {
  let hydratedScript = script
  for (const varName of ['section', 'header', 'footer']) {
    const jsonReturnPattern = new RegExp(
      `return JSON\\.stringify\\(\\{ id: ${varName}\\.id, name: ${varName}\\.name \\}\\);`,
      'g',
    )
    const objectReturnPattern = new RegExp(`return \\{ id: ${varName}\\.id, name: ${varName}\\.name \\};`, 'g')
    const replacement =
      `const __pdHydration = await HydrateDesignSystemComponents(${varName});\n` +
      `    const __pdResult = __pdHydration.components.root || ${varName};`

    hydratedScript = hydratedScript
      .replace(
        jsonReturnPattern,
        `${replacement}\n    return JSON.stringify({ id: __pdResult.id, name: __pdResult.name });`,
      )
      .replace(objectReturnPattern, `${replacement}\n    return { id: __pdResult.id, name: __pdResult.name };`)
  }

  return hydratedScript
}

function stripHardcodedTypography(script: string): string {
  return script
    .replace(/\b[\w.]+\s*\.\s*fontName\s*=\s*\{[^;]*\};\s*/g, '')
    .replace(/\b[\w.]+\s*\.\s*fontSize\s*=\s*[^;]+;\s*/g, '')
    .replace(/\b[\w.]+\s*\.\s*lineHeight\s*=\s*[^;]+;\s*/g, '')
    .replace(/\b[\w.]+\s*\.\s*letterSpacing\s*=\s*[^;]+;\s*/g, '')
    .replace(/\b[\w.]+\s*\.\s*textStyleId\s*=\s*[^;]+;\s*/g, '')
}

function stripHydratedComponentPlaceholderOverrides(script: string): string {
  const hydratedPlaceholderVars = findHydratedComponentPlaceholderVars(script)
  if (hydratedPlaceholderVars.size === 0) return script

  const placeholderDescendants = findPlaceholderDirectDescendants(script, hydratedPlaceholderVars)

  // Note: layoutSizingHorizontal / layoutSizingVertical are intentionally NOT
  // in staleProperties — the template author's FILL / FIXED intent must
  // survive on the placeholder so __pdCopyLayoutSizing can carry it onto the
  // hydrated component instance. HUG on a placeholder is invalid (placeholder
  // has its layoutMode stripped → not auto-layout) and is handled separately
  // below by hugLayoutSizingPattern.
  const staleProperties = [
    'layoutMode',
    'primaryAxisSizingMode',
    'counterAxisSizingMode',
    'primaryAxisAlignItems',
    'counterAxisAlignItems',
    'paddingTop',
    'paddingBottom',
    'paddingLeft',
    'paddingRight',
    'itemSpacing',
    'cornerRadius',
    'fills',
    'strokes',
    'strokeWeight',
    'topLeftRadius',
    'topRightRadius',
    'bottomLeftRadius',
    'bottomRightRadius',
    'effects',
    'clipsContent',
  ]

  return script
    .split('\n')
    .filter((line) => {
      for (const varName of hydratedPlaceholderVars) {
        const escapedVarName = escapeRegExp(varName)
        const propertyPattern = new RegExp(`^\\s*${escapedVarName}\\s*\\.\\s*(?:${staleProperties.join('|')})\\s*=`)
        const resizePattern = new RegExp(`^\\s*${escapedVarName}\\s*\\.\\s*resize\\(`)
        const bindingPattern = new RegExp(
          `^\\s*await\\s+(?:BindToken|BindColor|ApplyFill|BindStrokeColor)\\(\\s*${escapedVarName}\\b`,
        )
        // HUG on a plain (stripped) placeholder is rejected by Figma:
        // "HUG can only be set on auto-layout frames or text children of
        // auto-layout frames". Drop these so the script can execute.
        const hugLayoutSizingPattern = new RegExp(
          `^\\s*${escapedVarName}\\s*\\.\\s*layoutSizing(?:Horizontal|Vertical)\\s*=\\s*['"]HUG['"]`,
        )

        if (
          propertyPattern.test(line) ||
          resizePattern.test(line) ||
          bindingPattern.test(line) ||
          hugLayoutSizingPattern.test(line)
        ) {
          return false
        }
      }

      // Direct children of a placeholder live inside a plain (stripped) frame
      // for the duration of script execution. Any layoutSizing assignment on
      // them is rejected by Figma ("FILL/HUG can only be set on children of
      // auto-layout frames"). The descendants are themselves discarded post-
      // hydration when placeholder.remove() runs in HydrateComponentPlaceholders,
      // so silently dropping these layoutSizing lines costs nothing.
      for (const descName of placeholderDescendants) {
        const escapedDescName = escapeRegExp(descName)
        const descLayoutSizingPattern = new RegExp(
          `^\\s*${escapedDescName}\\s*\\.\\s*layoutSizing(?:Horizontal|Vertical)\\s*=`,
        )
        if (descLayoutSizingPattern.test(line)) {
          return false
        }
      }

      return true
    })
    .join('\n')
}

function findHydratedComponentPlaceholderVars(script: string): Set<string> {
  const vars = new Set<string>()
  const placeholderPattern =
    /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*figma\.(?:createFrame|createEllipse|createRectangle|createLine)\(\);\s*(?:\r?\n\s*)?\1\s*\.\s*name\s*=\s*"(?:Card|[A-Z][A-Za-z]+\/[^"]*)";/g

  for (const match of script.matchAll(placeholderPattern)) {
    vars.add(match[1])
  }

  return vars
}

function findPlaceholderDirectDescendants(script: string, placeholders: Set<string>): Set<string> {
  const descendants = new Set<string>()
  for (const placeholder of placeholders) {
    const pattern = new RegExp(
      `\\b${escapeRegExp(placeholder)}\\s*\\.\\s*appendChild\\s*\\(\\s*([A-Za-z_$][\\w$]*)\\s*\\)`,
      'g',
    )
    for (const match of script.matchAll(pattern)) {
      descendants.add(match[1])
    }
  }
  return descendants
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
