/**
 * @file Generic JSON spec → Figma plugin API interpreter — pure JS source for use_figma sandbox
 * @module engine/custom-component/phase3-content/figma-interpreter
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5.b -- removed per-node pendingTextStyles queue. Text-style binding is now
 *              a single post-pass in the emitter entry that walks the created tree and applies
 *              one styleKey to every TEXT descendant.
 * @depends walker-types.ts
 */

/**
 * The interpreter source — a self-contained JavaScript snippet that defines a `buildFromSpec`
 * function plus helpers. The emitter (Phase 3) concatenates this with a `SPEC` JSON literal and
 * an entry-point call to produce the final `use_figma` payload.
 *
 * Constraints enforced (see reference_figma_use_skill):
 *   - No top-level await — text font loading is deferred to Phase 4 with a proper Promise chain.
 *   - No `figma.notify()`.
 *   - `setBoundVariableForPaint` not used here (Phase 3 will add alias binding).
 *
 * Caller-visible global symbols defined:
 *   - `buildFromSpec(spec, parent) -> node`
 *   - `__schwarzgewaltInterpret(spec, parent?) -> { rootId: string }` — entry helper that returns
 *     the created root's id (a serializable value safe to cross the sandbox boundary).
 */
export const FIGMA_INTERPRETER_SOURCE = `
function __sg_createNode(type) {
  if (type === 'FRAME') {
    var f = figma.createFrame();
    try { f.clipsContent = false; } catch (e) {}
    return f;
  }
  if (type === 'RECTANGLE') return figma.createRectangle();
  if (type === 'ELLIPSE') return figma.createEllipse();
  if (type === 'TEXT') return figma.createText();
  if (type === 'SVG') {
    // SVG nodes are constructed via figma.createNodeFromSvg(source) in buildFromSpec; this
    // branch is unreachable but kept defensive so an unknown-type error never surprises us.
    return null;
  }
  throw new Error('Unknown node type: ' + type);
}

function __sg_toPaint(walkerFill) {
  if (walkerFill.type === 'GRADIENT_LINEAR' || walkerFill.type === 'GRADIENT_RADIAL') {
    var stops = [];
    for (var i = 0; i < walkerFill.stops.length; i++) {
      var s = walkerFill.stops[i];
      var sc = s.color;
      stops.push({
        position: s.position,
        color: {
          r: sc.r, g: sc.g, b: sc.b,
          a: typeof sc.a === 'number' ? sc.a : 1
        }
      });
    }
    return {
      type: walkerFill.type,
      gradientStops: stops,
      gradientTransform: walkerFill.gradientTransform,
      opacity: 1
    };
  }
  var c = walkerFill.color;
  return {
    type: 'SOLID',
    color: { r: c.r, g: c.g, b: c.b },
    opacity: typeof c.a === 'number' ? c.a : 1
  };
}

var __sg_variableCache = null;
function __sg_resolveVariable(figmaPath) {
  if (!figmaPath) return null;
  if (__sg_variableCache === null) {
    __sg_variableCache = {};
    var all = figma.variables.getLocalVariables();
    for (var i = 0; i < all.length; i++) {
      __sg_variableCache[all[i].name] = all[i];
    }
  }
  return __sg_variableCache[figmaPath] || null;
}

function __sg_hasBinding(boundVariables, field) {
  return boundVariables && Object.prototype.hasOwnProperty.call(boundVariables, field);
}

function __sg_applyScalarBinding(node, field, figmaPath) {
  var variable = __sg_resolveVariable(figmaPath);
  if (variable === null) return false;
  if (typeof node.setBoundVariable !== 'function') return false;
  node.setBoundVariable(field, variable);
  return true;
}

function __sg_applyPaintBinding(paint, figmaPath) {
  var variable = __sg_resolveVariable(figmaPath);
  if (variable === null) return paint;
  if (!figma.variables || typeof figma.variables.setBoundVariableForPaint !== 'function') return paint;
  return figma.variables.setBoundVariableForPaint(paint, 'color', variable);
}

function __sg_applyGeometry(node, spec) {
  if (node.type !== 'TEXT' && typeof node.resize === 'function') {
    var w = spec.width > 0 ? spec.width : 0.01;
    var h = spec.height > 0 ? spec.height : 0.01;
    node.resize(w, h);
  }
  var bv = spec.boundVariables || null;
  if (__sg_hasBinding(bv, 'width')) __sg_applyScalarBinding(node, 'width', bv.width);
  if (__sg_hasBinding(bv, 'height')) __sg_applyScalarBinding(node, 'height', bv.height);
  // CSS rotates around box center (transform-origin: 50% 50%); Figma rotates around top-left.
  // Walker emits x/y as the unrotated top-left at the post-CSS-rotation position. Pre-compensate
  // so that after Figma rotates around top-left, the visual center matches the walker intent.
  var rot = (typeof spec.rotation === 'number') ? spec.rotation : 0;
  var px = (typeof spec.x === 'number') ? spec.x : 0;
  var py = (typeof spec.y === 'number') ? spec.y : 0;
  if (rot !== 0 && typeof spec.width === 'number' && typeof spec.height === 'number') {
    var rad = rot * Math.PI / 180;
    var c = Math.cos(rad), s = Math.sin(rad);
    var hw = spec.width / 2, hh = spec.height / 2;
    px = px + hw * (1 - c) - hh * s;
    py = py + hh * (1 - c) + hw * s;
  }
  node.x = px;
  node.y = py;
  if (rot !== 0) node.rotation = rot;
  var opacityBound = __sg_hasBinding(bv, 'opacity') && __sg_applyScalarBinding(node, 'opacity', bv.opacity);
  if (!opacityBound && typeof spec.opacity === 'number' && spec.opacity !== 1) {
    node.opacity = spec.opacity;
  }
}

function __sg_applyVisuals(node, spec) {
  var bv = spec.boundVariables || null;
  if (spec.fills && spec.fills.length && 'fills' in node) {
    var paints = [];
    for (var i = 0; i < spec.fills.length; i++) {
      var paint = __sg_toPaint(spec.fills[i]);
      if (i === 0 && __sg_hasBinding(bv, 'fills')) paint = __sg_applyPaintBinding(paint, bv.fills);
      paints.push(paint);
    }
    node.fills = paints;
  } else if ('fills' in node && node.type !== 'TEXT') {
    // Walker emitted no fill (transparent CSS background). Clear Figma's default
    // white fill so the node honours the source intent. TEXT nodes keep their
    // default character fill so glyphs stay visible.
    try { node.fills = []; } catch (e) {}
  }
  if (spec.strokes && spec.strokes.length && 'strokes' in node) {
    var strokePaints = [];
    for (var j = 0; j < spec.strokes.length; j++) {
      var strokePaint = __sg_toPaint(spec.strokes[j]);
      if (j === 0 && __sg_hasBinding(bv, 'strokes')) strokePaint = __sg_applyPaintBinding(strokePaint, bv.strokes);
      strokePaints.push(strokePaint);
    }
    node.strokes = strokePaints;
    var strokeWeightBound = __sg_hasBinding(bv, 'strokeWeight') && __sg_applyScalarBinding(node, 'strokeWeight', bv.strokeWeight);
    if (!strokeWeightBound && typeof spec.strokeWeight === 'number' && spec.strokeWeight > 0) {
      node.strokeWeight = spec.strokeWeight;
    }
  }
  if ('cornerRadius' in node) {
    var cornerBound = __sg_hasBinding(bv, 'cornerRadius') && __sg_applyScalarBinding(node, 'cornerRadius', bv.cornerRadius);
    if (!cornerBound && spec.cornerRadius != null) {
      node.cornerRadius = spec.cornerRadius;
    }
  }
}

function __sg_applyEffects(node, spec) {
  if (!spec.effects || !spec.effects.length) return;
  if (!('effects' in node)) return;
  var out = [];
  for (var i = 0; i < spec.effects.length; i++) {
    var e = spec.effects[i];
    var c = e.color;
    var effect = {
      type: e.type,
      color: { r: c.r, g: c.g, b: c.b, a: typeof c.a === 'number' ? c.a : 1 },
      offset: { x: e.offsetX, y: e.offsetY },
      radius: e.blur,
      spread: e.spread,
      visible: true,
      blendMode: 'NORMAL'
    };
    if (e.type === 'DROP_SHADOW') effect.showShadowBehindNode = false;
    out.push(effect);
  }
  node.effects = out;
}

function __sg_applyLayoutField(node, spec, field) {
  var bv = spec.boundVariables || null;
  var bound = __sg_hasBinding(bv, field) && __sg_applyScalarBinding(node, field, bv[field]);
  if (!bound && spec.layout && typeof spec.layout[field] === 'number') {
    node[field] = spec.layout[field];
  }
}

function __sg_applyLayout(node, spec) {
  if (!spec.layout) return;
  if (!('layoutMode' in node)) return;
  node.layoutMode = spec.layout.mode;
  __sg_applyLayoutField(node, spec, 'itemSpacing');
  __sg_applyLayoutField(node, spec, 'paddingTop');
  __sg_applyLayoutField(node, spec, 'paddingRight');
  __sg_applyLayoutField(node, spec, 'paddingBottom');
  __sg_applyLayoutField(node, spec, 'paddingLeft');
  node.primaryAxisAlignItems = spec.layout.primaryAlign;
  node.counterAxisAlignItems = spec.layout.counterAlign;
}

function __sg_buildSvgNode(spec, parent) {
  // figma.createNodeFromSvg(source) returns a Group / Frame containing the parsed vector
  // geometry. The geometry's intrinsic size may differ from the CSS-computed size, so we resize
  // to the spec dimensions after creation.
  if (typeof figma.createNodeFromSvg !== 'function') return null;
  var src = spec.svgSource || '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
  var node = figma.createNodeFromSvg(src);
  if (!node) return null;
  if (spec.name) node.name = spec.name;
  if (typeof node.resize === 'function' && spec.width > 0 && spec.height > 0) {
    node.resize(spec.width, spec.height);
  }
  if (typeof spec.x === 'number') node.x = spec.x;
  if (typeof spec.y === 'number') node.y = spec.y;
  if (typeof spec.rotation === 'number' && spec.rotation !== 0) node.rotation = spec.rotation;
  if (typeof spec.opacity === 'number' && spec.opacity !== 1 && 'opacity' in node) {
    node.opacity = spec.opacity;
  }
  if (parent && typeof parent.appendChild === 'function') parent.appendChild(node);
  return node;
}

function __sg_weightToInterStyle(w) {
  if (typeof w !== 'number' || !isFinite(w)) return 'Regular';
  if (w <= 150) return 'Thin';
  if (w <= 250) return 'ExtraLight';
  if (w <= 350) return 'Light';
  if (w <= 450) return 'Regular';
  if (w <= 550) return 'Medium';
  if (w <= 650) return 'SemiBold';
  if (w <= 750) return 'Bold';
  if (w <= 850) return 'ExtraBold';
  return 'Black';
}

function __sg_applyText(node, spec) {
  if (node.type !== 'TEXT' || !spec.text) return;
  // Walker-derived font + characters land here. The emitter's post-pass walks the resulting
  // tree and may rebind every TEXT node to a chosen library text style; that pass runs after
  // characters are set so the font swap is safe.
  var styleName = __sg_weightToInterStyle(spec.text.fontWeight);
  try { node.fontName = { family: 'Inter', style: styleName }; } catch (e) {
    try { node.fontName = { family: 'Inter', style: 'Regular' }; } catch (e2) {}
  }
  if (typeof spec.text.fontSize === 'number' && spec.text.fontSize > 0) {
    try { node.fontSize = spec.text.fontSize; } catch (e) {}
  }
  if (typeof spec.text.characters === 'string') {
    try { node.characters = spec.text.characters; } catch (e) {}
  }
}

function buildFromSpec(spec, parent) {
  if (spec.type === 'SVG') {
    return __sg_buildSvgNode(spec, parent);
  }
  var node = __sg_createNode(spec.type);
  if (spec.name) node.name = spec.name;
  __sg_applyText(node, spec);
  __sg_applyGeometry(node, spec);
  __sg_applyVisuals(node, spec);
  __sg_applyEffects(node, spec);
  __sg_applyLayout(node, spec);
  if (parent && typeof parent.appendChild === 'function') parent.appendChild(node);
  if (spec.children && spec.children.length) {
    for (var k = 0; k < spec.children.length; k++) {
      buildFromSpec(spec.children[k], node);
    }
  }
  return node;
}

function __schwarzgewaltInterpret(spec, parent) {
  __sg_variableCache = null;
  var target = parent || figma.currentPage;
  var root = buildFromSpec(spec, target);
  return { rootId: root.id };
}

function __sg_buildVariant(rootSpec, variantName) {
  var component = figma.createComponent();
  component.name = variantName;
  try { component.clipsContent = false; } catch (e) {}
  __sg_applyGeometry(component, rootSpec);
  __sg_applyVisuals(component, rootSpec);
  __sg_applyLayout(component, rootSpec);
  if (rootSpec.children && rootSpec.children.length) {
    for (var k = 0; k < rootSpec.children.length; k++) {
      buildFromSpec(rootSpec.children[k], component);
    }
  }
  return component;
}

function __schwarzgewaltInterpretComponentSet(spec, parent) {
  __sg_variableCache = null;
  var target = parent || figma.currentPage;
  var stateProperty = spec.stateProperty || 'State';
  var variants = [];
  for (var i = 0; i < spec.variants.length; i++) {
    var variantSpec = spec.variants[i];
    var variantName = stateProperty + '=' + variantSpec.stateKey;
    var component = __sg_buildVariant(variantSpec.root, variantName);
    variants.push(component);
  }
  var componentSet = figma.combineAsVariants(variants, target);
  if (spec.name) componentSet.name = spec.name;
  // Auto-layout the componentSet itself so variants line up horizontally with spacing
  // instead of overlapping. clipsContent off so rotated children that bleed past their
  // variant frame stay visible.
  try {
    componentSet.layoutMode = 'HORIZONTAL';
    componentSet.itemSpacing = 40;
    componentSet.paddingTop = 24;
    componentSet.paddingBottom = 24;
    componentSet.paddingLeft = 24;
    componentSet.paddingRight = 24;
    componentSet.primaryAxisSizingMode = 'AUTO';
    componentSet.counterAxisSizingMode = 'AUTO';
    componentSet.clipsContent = false;
  } catch (e) {}
  return {
    componentSetId: componentSet.id,
    variantIds: variants.map(function (v) { return v.id; }),
  };
}
`

/** Helper to assemble the final use_figma payload string from interpreter + spec JSON. */
export function buildInterpreterPayload(spec: unknown, options: { parentSelector?: string } = {}): string {
  const specLiteral = JSON.stringify(spec)
  const parentExpr =
    options.parentSelector !== undefined
      ? options.parentSelector
      : 'figma.currentPage'
  return `${FIGMA_INTERPRETER_SOURCE}\nvar __sg_result = __schwarzgewaltInterpret(${specLiteral}, ${parentExpr});\n__sg_result;`
}
