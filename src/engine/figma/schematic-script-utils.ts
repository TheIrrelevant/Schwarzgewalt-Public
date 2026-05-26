/**
 * @file Shared JS code fragments for use_figma schematic scripts
 * @module engine/figma/schematic-script-utils
 * @category engine
 * @depends engine/figma/use-figma-runner
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change initial creation — Phase 2 shared utilities
 */

import { mapSystemTokenNameToFigmaPath } from '../DesignSystem/Step2/token-name-mapping'

/**
 * Pre-compute a token name -> Figma variable path lookup map.
 * Embed this in use_figma scripts so they can resolve variable IDs.
 */
export function buildTokenPathMap(tokenNames: readonly string[]): Record<string, string> {
  const map: Record<string, string> = {}
  for (const name of tokenNames) {
    map[name] = mapSystemTokenNameToFigmaPath(name)
  }
  return map
}

/**
 * JS code preamble that runs inside use_figma.
 * Sets up variable registry, text style registry, and helper functions.
 * Uses helpers.variables.bind() for variable binding (Kraftwerk runtime).
 * Uses raw figma.* for node creation.
 */
export function scriptPreamble(tokenPathMap: Record<string, string>): string {
  return `
    // --- Preamble: registries + helpers ---
    const TOKEN_PATH_MAP = ${JSON.stringify(tokenPathMap)};

    function tokenToPath(name) {
      return TOKEN_PATH_MAP[name] || name;
    }

    // Variable registry: figmaPath -> variableId
    const _allVars = await helpers.variables.all();
    const VAR_REG = {};
    for (const v of _allVars) { VAR_REG[v.name] = v.id; }

    // Text style registry: styleName -> styleId + fontName
    const _allStyles = figma.getLocalTextStyles();
    const STYLE_REG = {};
    for (const s of _allStyles) {
      STYLE_REG[s.name] = { id: s.id, fontName: s.fontName };
    }

    function getVarId(tokenName) {
      const path = tokenToPath(tokenName);
      const id = VAR_REG[path];
      if (!id) throw new Error('Variable not found: ' + tokenName + ' (' + path + ')');
      return id;
    }

    function getStyleInfo(styleName) {
      const info = STYLE_REG[styleName];
      if (!info) throw new Error('Text style not found: ' + styleName);
      return info;
    }

    function parseColor(raw) {
      if (typeof raw !== 'string') return { r: 0, g: 0, b: 0 };
      const rgbaMatch = raw.match(/rgba?\\(([^)]+)\\)/);
      if (rgbaMatch) {
        const p = rgbaMatch[1].split(',').map(s => parseFloat(s.trim()));
        const c = { r: (p[0]||0)/255, g: (p[1]||0)/255, b: (p[2]||0)/255 };
        if (p.length >= 4) c.a = p[3];
        return c;
      }
      let h = raw.replace('#','');
      if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      if (h.length >= 6) {
        const r = parseInt(h.substring(0,2),16)/255;
        const g = parseInt(h.substring(2,4),16)/255;
        const b = parseInt(h.substring(4,6),16)/255;
        if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
          const c = { r, g, b };
          if (h.length === 8) {
            c.a = parseInt(h.substring(6,8),16)/255;
          }
          return c;
        }
      }
      return { r: 0, g: 0, b: 0 };
    }

    // --- Node creation helpers (raw figma.*) ---

    function makeFrame(opts) {
      const f = figma.createFrame();
      if (opts.name) f.name = opts.name;
      if (opts.parent) opts.parent.appendChild(f);
      f.resize(opts.width || 100, opts.height || 100);
      if (opts.layoutMode) {
        f.layoutMode = opts.layoutMode;
        f.primaryAxisSizingMode = 'AUTO';
        f.counterAxisSizingMode = 'AUTO';
      }
      if (opts.itemSpacing !== undefined) f.itemSpacing = opts.itemSpacing;
      if (opts.paddingTop !== undefined) f.paddingTop = opts.paddingTop;
      if (opts.paddingRight !== undefined) f.paddingRight = opts.paddingRight;
      if (opts.paddingBottom !== undefined) f.paddingBottom = opts.paddingBottom;
      if (opts.paddingLeft !== undefined) f.paddingLeft = opts.paddingLeft;
      if (opts.primaryAxisAlignItems) f.primaryAxisAlignItems = opts.primaryAxisAlignItems;
      if (opts.counterAxisAlignItems) f.counterAxisAlignItems = opts.counterAxisAlignItems;
      if (opts.fillH) f.layoutSizingHorizontal = 'FILL';
      if (opts.fillV) f.layoutSizingVertical = 'FILL';
      if (opts.noFill) f.fills = [];
      _n++;
      return f;
    }

    async function makeText(opts) {
      const t = figma.createText();
      if (opts.name) t.name = opts.name;
      if (opts.parent) opts.parent.appendChild(t);

      if (opts.style) {
        const info = getStyleInfo(opts.style);
        await figma.loadFontAsync(info.fontName);
        t.textStyleId = info.id;
      } else {
        await figma.loadFontAsync(t.fontName);
      }

      if (opts.text !== undefined) t.characters = opts.text;
      if (opts.fillH) t.layoutSizingHorizontal = 'FILL';
      _n++;
      return t;
    }

    function makeRect(opts) {
      const r = figma.createRectangle();
      if (opts.name) r.name = opts.name;
      if (opts.parent) opts.parent.appendChild(r);
      r.resize(opts.width || 100, opts.height || 100);
      if (opts.cornerRadius !== undefined) r.cornerRadius = opts.cornerRadius;
      _n++;
      return r;
    }

    function makeLine(opts) {
      const l = figma.createLine();
      if (opts.name) l.name = opts.name;
      if (opts.parent) opts.parent.appendChild(l);
      l.resize(opts.length || 100, 0);
      if (opts.strokeWeight !== undefined) l.strokeWeight = opts.strokeWeight;
      _n++;
      return l;
    }

    // --- Variable binding (raw Figma Plugin API) ---

    function bindFill(node, tokenName) {
      const v = figma.variables.getVariableById(getVarId(tokenName));
      if (!v || !node.fills || node.fills.length === 0) return;
      const fills = [...node.fills];
      fills[0] = figma.variables.setBoundVariableForPaint(fills[0], 'color', v);
      node.fills = fills;
    }

    function bindStroke(node, tokenName) {
      const v = figma.variables.getVariableById(getVarId(tokenName));
      if (!v || !node.strokes || node.strokes.length === 0) return;
      const strokes = [...node.strokes];
      strokes[0] = figma.variables.setBoundVariableForPaint(strokes[0], 'color', v);
      node.strokes = strokes;
    }

    function bindGradientStop(node, stopIndex, tokenName) {
      const v = figma.variables.getVariableById(getVarId(tokenName));
      if (!v || !node.fills || node.fills.length === 0) return;
      const fills = [...node.fills];
      const stops = [...fills[0].gradientStops];
      stops[stopIndex] = {
        ...stops[stopIndex],
        boundVariables: { color: { type: 'VARIABLE_ALIAS', id: v.id } },
      };
      fills[0] = { ...fills[0], gradientStops: stops };
      node.fills = fills;
    }

    function bindEffectProp(node, effectIndex, prop, tokenName) {
      const v = figma.variables.getVariableById(getVarId(tokenName));
      if (!v) return;
      const effects = [...node.effects];
      effects[effectIndex] = figma.variables.setBoundVariableForEffect(effects[effectIndex], prop, v);
      node.effects = effects;
    }

    let _n = 0;
    // --- End preamble ---
  `
}
