/**
 * @file discover-text-styles -- builds a use_figma payload that returns the current Figma file's
 *       local text styles (id + name). Replaces the stale docs/discovery/text-styles.json manifest
 *       at runtime so node ids match the current document and `setTextStyleIdAsync` succeeds.
 * @module engine/custom-component/phase3-content/discover-text-styles
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change v1 -- replace stale manifest with live discovery so cross-file binding works
 */

/**
 * Pure script string that the use_figma bridge will execute. Returns the list of local text
 * styles as `[{id, name}]`. Sandbox auto-wraps in an async function so `await` and `return`
 * are both legal at the top level.
 */
export const DISCOVER_TEXT_STYLES_SCRIPT = `
var __sg_styles = await figma.getLocalTextStylesAsync();
var __sg_out = [];
for (var i = 0; i < __sg_styles.length; i++) {
  var __sg_s = __sg_styles[i];
  // Style.key is the published library key -- present once a style has been published in any
  // version of the file. We carry it alongside the local id so cross-file builds can resolve
  // via figma.importStyleByKeyAsync(key) in the working file. Local-only styles (never
  // published) have key === '' -- the post-pass falls back to the local id in that case.
  __sg_out.push({ id: __sg_s.id, key: __sg_s.key || '', name: __sg_s.name });
}
return { textStyles: __sg_out };
`.trim()
