/**
 * @file Shared JS code fragments for use_figma component builder scripts
 * @module engine/figma/component-script-utils
 * @category engine
 * @depends engine/figma/schematic-script-utils
 * @last-updated 2026-04-13T00:00:00Z
 * @last-model amelia(claude-family)
 * @last-change Phase 3.0 — component preamble extending schematic preamble
 */

import { scriptPreamble, buildTokenPathMap } from './schematic-script-utils'

export { buildTokenPathMap }

/**
 * Full preamble for component builder scripts.
 * Includes everything from schematic preamble + component-specific helpers:
 * makeComponent, combineVariants, addProperty, setReference,
 * makeInstance, makeInstanceById, scanByTypes, findVectorChild,
 * findComponent, findComponentSet, bindSpacing, bindCornerRadius,
 * setStroke, clearFill
 */
export function componentPreamble(tokenPathMap: Record<string, string>): string {
  return `
    ${scriptPreamble(tokenPathMap)}

    // --- Component helpers ---

    /**
     * Page reference — set by wrapWithPageContext before preamble runs.
     * _TARGET_PAGE_NODE is a direct getNodeById reference (not figma.currentPage).
     * Used by makeComponent and combineVariants for reliable page targeting.
     */
    let _COMPONENT_PAGE = (typeof _TARGET_PAGE_NODE !== 'undefined') ? _TARGET_PAGE_NODE : figma.currentPage;

    /**
     * Create a ComponentNode (supports same auto-layout as Frame).
     * Use this instead of makeFrame when the node will become a variant.
     * Note: ComponentNode gets default #FFFFFF fill — use noFill:true to clear.
     */
    function makeComponent(opts) {
      const c = figma.createComponent();
      if (opts.name) c.name = opts.name;
      const parent = opts.parent || _COMPONENT_PAGE;
      parent.appendChild(c);
      c.resize(opts.width || 100, opts.height || 100);
      if (opts.layoutMode) {
        c.layoutMode = opts.layoutMode;
        c.primaryAxisSizingMode = 'AUTO';
        c.counterAxisSizingMode = 'AUTO';
      }
      if (opts.itemSpacing !== undefined) c.itemSpacing = opts.itemSpacing;
      if (opts.paddingTop !== undefined) c.paddingTop = opts.paddingTop;
      if (opts.paddingRight !== undefined) c.paddingRight = opts.paddingRight;
      if (opts.paddingBottom !== undefined) c.paddingBottom = opts.paddingBottom;
      if (opts.paddingLeft !== undefined) c.paddingLeft = opts.paddingLeft;
      if (opts.primaryAxisAlignItems) c.primaryAxisAlignItems = opts.primaryAxisAlignItems;
      if (opts.counterAxisAlignItems) c.counterAxisAlignItems = opts.counterAxisAlignItems;
      if (opts.fillH) c.layoutSizingHorizontal = 'FILL';
      if (opts.fillV) c.layoutSizingVertical = 'FILL';
      if (opts.hugH) c.layoutSizingHorizontal = 'HUG';
      if (opts.hugV) c.layoutSizingVertical = 'HUG';
      if (opts.noFill) c.fills = [];
      if (opts.cornerRadius !== undefined) c.cornerRadius = opts.cornerRadius;
      if (opts.strokeWeight !== undefined) {
        c.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
        c.strokeWeight = opts.strokeWeight;
      }
      _n++;
      return c;
    }

    /**
     * Combine an array of ComponentNodes into a ComponentSet (variants).
     * After combine: apply GRID layout + rename_node (Figma defaults name).
     * Returns the ComponentSetNode.
     */
    function combineVariants(components, name) {
      const set = figma.combineAsVariants(components, _COMPONENT_PAGE);
      if (name) set.name = name;
      set.clipsContent = false;
      _n++;
      return set;
    }

    /**
     * Apply GRID layout to a component set after combine.
     * columnCount: number of columns in the grid.
     */
    function applyGrid(set, columnCount, spacing) {
      set.layoutMode = 'HORIZONTAL';
      set.layoutWrap = 'WRAP';
      set.counterAxisAlignContent = 'AUTO';
      if (columnCount) set.maxWidth = columnCount * 300;
      if (spacing !== undefined) {
        set.itemSpacing = spacing;
        set.counterAxisSpacing = spacing;
      }
      set.paddingTop = 32;
      set.paddingRight = 32;
      set.paddingBottom = 32;
      set.paddingLeft = 32;
    }

    /**
     * Add a component property to a component or component set.
     * type: 'TEXT' | 'BOOLEAN' | 'INSTANCE_SWAP' | 'VARIANT'
     * Returns the property ID string.
     */
    function addProperty(component, name, type, defaultValue) {
      return component.addComponentProperty(name, type, defaultValue);
    }

    /**
     * Set a property reference on a child node.
     * refField: 'characters' | 'visible' | 'mainComponent'
     */
    function setReference(node, refField, propertyId) {
      const refs = { ...(node.componentPropertyReferences || {}) };
      refs[refField] = propertyId;
      node.componentPropertyReferences = refs;
    }

    /**
     * Create an instance of a ComponentNode.
     * Optionally append to parent.
     */
    function makeInstance(component, parent) {
      const inst = component.createInstance();
      if (parent) parent.appendChild(inst);
      _n++;
      return inst;
    }

    /**
     * Create an instance from a component ID string.
     * Resolves the component first, then instantiates.
     */
    function makeInstanceById(componentId, parent) {
      const comp = figma.getNodeById(componentId);
      if (!comp || comp.type !== 'COMPONENT') {
        throw new Error('Component not found: ' + componentId);
      }
      return makeInstance(comp, parent);
    }

    /**
     * Recursively scan a node tree for children matching given types.
     * Returns flat array of matching nodes.
     */
    function scanByTypes(node, types) {
      const results = [];
      const typeSet = new Set(types);
      function walk(n) {
        if (typeSet.has(n.type)) results.push(n);
        if ('children' in n) for (const child of n.children) walk(child);
      }
      walk(node);
      return results;
    }

    /**
     * Find the first vector-like child in a node (icon vector resolution).
     * IMPORTANT: Resolve BEFORE combine_as_variants — IDs become stale after.
     * Icons are stroke-only: bind stroke to this child, never the frame.
     */
    function findVectorChild(node) {
      const primary = ['VECTOR', 'BOOLEAN_OPERATION'];
      const fallback = ['STAR', 'POLYGON', 'ELLIPSE', 'LINE'];
      let found = null;
      function walk(n, types) {
        if (found) return;
        if (types.includes(n.type)) { found = n; return; }
        if ('children' in n) for (const child of n.children) walk(child, types);
      }
      walk(node, primary);
      if (!found) walk(node, fallback);
      return found;
    }

    /**
     * Find a local component by name across all pages.
     */
    function findComponent(name) {
      for (const page of figma.root.children) {
        const found = page.findOne(n => n.type === 'COMPONENT' && n.name === name);
        if (found) return found;
      }
      return null;
    }

    /**
     * Find a local component set by name across all pages.
     */
    function findComponentSet(name) {
      for (const page of figma.root.children) {
        const found = page.findOne(n => n.type === 'COMPONENT_SET' && n.name === name);
        if (found) return found;
      }
      return null;
    }

    /**
     * Bind a numeric variable to a node property (spacing, padding, etc.).
     * Uses setBoundVariable for float-type bindings.
     */
    function bindSpacing(node, property, tokenName) {
      const varId = getVarId(tokenName);
      const v = figma.variables.getVariableById(varId);
      if (!v) return;
      node.setBoundVariable(property, v);
    }

    /**
     * Bind corner radius variable to all four corners.
     */
    function bindCornerRadius(node, tokenName) {
      bindSpacing(node, 'topLeftRadius', tokenName);
      bindSpacing(node, 'topRightRadius', tokenName);
      bindSpacing(node, 'bottomLeftRadius', tokenName);
      bindSpacing(node, 'bottomRightRadius', tokenName);
    }

    /**
     * Set stroke with weight and optionally bind a stroke color variable.
     * Must set baseline stroke FIRST, then bind — reverse order overwrites binding.
     */
    function setStroke(node, weight, tokenName) {
      node.strokes = [{ type: 'SOLID', color: { r: 0.5, g: 0.5, b: 0.5 } }];
      node.strokeWeight = weight;
      if (tokenName) bindStroke(node, tokenName);
    }

    /**
     * Clear all fills from a node.
     * Use after: makeComponent (default #FFFFFF fill), icon instance frames.
     */
    function clearFill(node) {
      node.fills = [];
    }

    /**
     * Set FILL sizing on a node.
     * Only works on children of auto-layout frames.
     * Call AFTER move_node / appendChild, not at creation time.
     */
    function setFillSizing(node, horizontal, vertical) {
      if (horizontal) node.layoutSizingHorizontal = 'FILL';
      if (vertical) node.layoutSizingVertical = 'FILL';
    }

    /**
     * Set node visibility (use instead of opacity for hiding layers).
     * BOOLEAN visibility > opacity 0 (opacity keeps auto-layout space).
     */
    function setVisible(node, visible) {
      node.visible = visible;
    }

    // --- End component helpers ---
  `
}

/**
 * Builder result type — returned by each component's use_figma script.
 */
export interface ComponentScriptResult {
  readonly componentSetId: string
  readonly createdNodes: number
}

/**
 * Split-call result for large components (>100 variants).
 * First call returns variant component IDs, second call assembles.
 */
export interface VariantBuildResult {
  readonly componentIds: readonly string[]
  readonly createdNodes: number
}
