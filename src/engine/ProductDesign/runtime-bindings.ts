/**
 * @file Product Design runtime bindings — injects Figma resolver and binding helpers into template scripts
 * @module engine/ProductDesign/runtime-bindings
 * @category engine
 * @depends engine/ProductDesign/asset-resolver
 */

import type { ProductDesignRuntimeMaps } from './asset-resolver'

export function buildProductDesignRuntime(maps: ProductDesignRuntimeMaps): string {
  return `
    const __pdAssets = ${JSON.stringify(maps)};
    const __pdTokenAliases = {
      'color/color-dark': 'color/utility/dark',
      'color/color-light': 'color/utility/light',
    };

    function __pdResolve(mapName, name) {
      const resolvedName = mapName === 'tokens' && __pdTokenAliases[name] ? __pdTokenAliases[name] : name;
      const id = __pdAssets[mapName][resolvedName];
      if (!id) throw new Error('ProductDesign unresolved ' + mapName + ': ' + name);
      return id;
    }

    function ResolveToken(name) {
      return __pdResolve('tokens', name);
    }

    function ResolveTextStyle(name) {
      return __pdResolve('textStyles', name);
    }

    function ResolveIcon(name) {
      return __pdResolve('icons', name);
    }

    function ResolveComponent(name) {
      return __pdResolve('components', name);
    }

    function TokenResolver(name) {
      return ResolveToken(name);
    }

    function ComponentResolver(name) {
      return ResolveComponent(name);
    }

    function IconResolver(name) {
      return ResolveIcon(name);
    }

    function TextStyleResolver(name) {
      return ResolveTextStyle(name);
    }

    function ResolveTokenValue(name, fallback) {
      ResolveToken(name);
      return fallback;
    }

    async function __pdGetVariable(tokenName) {
      const id = ResolveToken(tokenName);
      const variable = await figma.variables.getVariableByIdAsync(id);
      if (!variable) throw new Error('ProductDesign variable not found: ' + tokenName + ' -> ' + id);
      return variable;
    }

    async function BindToken(node, property, tokenName) {
      const variable = await __pdGetVariable(tokenName);
      node.setBoundVariable(property, variable);
    }

    async function BindColor(node, tokenName, paintIndex = 0) {
      const variable = await __pdGetVariable(tokenName);
      const fills = Array.isArray(node.fills) && node.fills.length > 0
        ? [...node.fills]
        : [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      fills[paintIndex] = figma.variables.setBoundVariableForPaint(fills[paintIndex], 'color', variable);
      node.fills = fills;
    }

    async function ApplyFill(node, tokenName, fallbackColor) {
      node.fills = [{ type: 'SOLID', color: fallbackColor }];
      await BindColor(node, tokenName);
    }

    async function BindStrokeColor(node, tokenName, paintIndex = 0) {
      const variable = await __pdGetVariable(tokenName);
      const strokes = Array.isArray(node.strokes) && node.strokes.length > 0
        ? [...node.strokes]
        : [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }];
      strokes[paintIndex] = figma.variables.setBoundVariableForPaint(strokes[paintIndex], 'color', variable);
      node.strokes = strokes;
    }

    async function ApplyTextStyle(textNode, styleName) {
      const id = ResolveTextStyle(styleName);
      const style = await figma.getStyleByIdAsync(id);
      if (!style || style.type !== 'TEXT') throw new Error('ProductDesign text style not found: ' + styleName + ' -> ' + id);
      if (style.fontName && style.fontName !== figma.mixed) {
        await figma.loadFontAsync(style.fontName);
      }
      textNode.textStyleId = style.id;
    }

    async function __pdGetComponentLike(id, name) {
      const node = await figma.getNodeByIdAsync(id);
      if (!node) throw new Error('ProductDesign component not found: ' + name + ' -> ' + id);
      return node;
    }

    async function CreateComponentInstance(name) {
      const node = await __pdGetComponentLike(ResolveComponent(name), name);
      if (node.type === 'COMPONENT') return node.createInstance();
      if (node.type === 'COMPONENT_SET' && node.defaultVariant) return node.defaultVariant.createInstance();
      throw new Error('ProductDesign asset is not a component: ' + name);
    }

    function SetComponentPropertiesByName(instance, props) {
      const current = instance.componentProperties || {};
      const resolved = {};
      for (const [requestedName, value] of Object.entries(props)) {
        const key = Object.keys(current).find((candidate) => candidate === requestedName || candidate.split('#')[0] === requestedName);
        if (!key) throw new Error('ProductDesign component property not found: ' + requestedName + ' on ' + instance.name);
        resolved[key] = value;
      }
      instance.setProperties(resolved);
    }

    function SetExistingComponentPropertiesByName(instance, props) {
      const current = instance.componentProperties || {};
      const resolved = {};
      for (const [requestedName, value] of Object.entries(props)) {
        const key = Object.keys(current).find((candidate) => candidate === requestedName || candidate.split('#')[0] === requestedName);
        if (key) resolved[key] = value;
      }
      if (Object.keys(resolved).length > 0) instance.setProperties(resolved);
    }

    async function CreateComponentInstanceWithProperties(name, props) {
      const instance = await CreateComponentInstance(name);
      SetComponentPropertiesByName(instance, props);
      return instance;
    }

    function ConfigureButton(instance, options = {}) {
      const props = {};
      if ('label' in options) props.Label = options.label;
      if ('showLeadingIcon' in options) props['Show Leading Icon'] = options.showLeadingIcon;
      if ('showTrailingIcon' in options) props['Show Trailing Icon'] = options.showTrailingIcon;
      SetExistingComponentPropertiesByName(instance, props);
    }

    function ConfigureAvatar(instance, options = {}) {
      const props = {};
      if ('initials' in options) props.Initials = options.initials;
      if ('showImage' in options) props['Show Image'] = options.showImage;
      if ('showInitials' in options) props['Show Initials'] = options.showInitials;
      if ('showStatus' in options) props['Show Status'] = options.showStatus;
      if ('shape' in options) props.Shape = options.shape;
      if ('size' in options) props.Size = options.size;
      if ('status' in options) props.Status = options.status;
      SetExistingComponentPropertiesByName(instance, props);
    }

    function ConfigureLink(instance, options = {}) {
      const props = {};
      if ('label' in options) props.Label = options.label;
      SetExistingComponentPropertiesByName(instance, props);
    }

    function ConfigureTextInput(instance, options = {}) {
      const props = {};
      if ('placeholder' in options) props.Placeholder = options.placeholder;
      if ('value' in options) props.Value = options.value;
      SetExistingComponentPropertiesByName(instance, props);
    }

    function ConfigureTextArea(instance, options = {}) {
      const props = {};
      if ('placeholder' in options) props.Placeholder = options.placeholder;
      SetExistingComponentPropertiesByName(instance, props);
    }

    function ConfigureCheckbox(instance, options = {}) {
      const props = {};
      if ('label' in options) props.Label = options.label;
      if ('showLabel' in options) props['Show Label'] = options.showLabel;
      SetExistingComponentPropertiesByName(instance, props);
    }

    function ConfigureNavbar(instance, options = {}) {
      const props = {};
      if ('showNav' in options) props['Show Nav'] = options.showNav;
      if ('showAction' in options) props['Show Action'] = options.showAction;
      if ('type' in options) props.Type = options.type;
      if ('state' in options) props.State = options.state;
      SetComponentPropertiesByName(instance, props);
    }

    function ConfigureCard(instance, options = {}) {
      const props = {};
      if ('heading' in options) props.Heading = options.heading;
      if ('title' in options) props.Heading = options.title;
      if ('secondaryText' in options) props['Secondary Text'] = options.secondaryText;
      if ('subtitle' in options) props['Secondary Text'] = options.subtitle;
      if ('descriptionText' in options) props['Description Text'] = options.descriptionText;
      if ('descriptionValue' in options) props['Description Text'] = options.descriptionValue;
      if ('media' in options) props.Media = options.media;
      if ('description' in options) props.Description = options.description;
      if ('action' in options) props.Action = options.action;
      if ('primaryAction' in options) props['Primary Action'] = options.primaryAction;
      if ('secondaryAction' in options) props['Secondary Action'] = options.secondaryAction;
      if ('primaryActionText' in options) props['Primary Action Text'] = options.primaryActionText;
      if ('secondaryActionText' in options) props['Secondary Action Text'] = options.secondaryActionText;
      SetComponentPropertiesByName(instance, props);
    }

    function __pdParseComponentSpecName(name) {
      const slashIndex = name.indexOf('/');
      const spec = { component: slashIndex >= 0 ? name.slice(0, slashIndex) : name };
      if (slashIndex < 0) return spec;

      for (const part of name.slice(slashIndex + 1).split(',')) {
        const eqIndex = part.indexOf('=');
        if (eqIndex < 0) continue;
        const key = part.slice(0, eqIndex).trim();
        const rawValue = part.slice(eqIndex + 1).trim();
        spec[key] = rawValue === 'true' ? true : rawValue === 'false' ? false : rawValue;
      }

      return spec;
    }

    function __pdFindFirstText(node) {
      if (node.type === 'TEXT') return node;
      if (!('children' in node)) return null;

      for (const child of node.children) {
        const match = __pdFindFirstText(child);
        if (match) return match;
      }

      return null;
    }

    function __pdCopyLayoutSizing(source, target) {
      // Carry layoutSizing (FILL / HUG / FIXED) onto the instance so the
      // template's intent survives hydration. Never resize from the
      // placeholder — placeholders that were never explicitly sized would
      // otherwise drag a default 100x100 onto the hydrated instance and
      // squash the component's intrinsic dimensions.
      try { target.layoutSizingHorizontal = source.layoutSizingHorizontal; } catch (e) {}
      try { target.layoutSizingVertical = source.layoutSizingVertical; } catch (e) {}
    }

    function __pdGetComponentBaseName(name) {
      const slashIndex = name.indexOf('/');
      return slashIndex >= 0 ? name.slice(0, slashIndex) : name;
    }

    function __pdCanHydrateComponentName(name) {
      // Only hydrate explicit component names: exactly "Card" or any variant-style
      // name (containing a slash, e.g. "Avatar/Shape=circle, Size=md, Status=online").
      // This prevents primitive layer names (quote, heading, info, map, form) from
      // being mistakenly swapped for component instances when discovery happens to
      // include a same-named entry from the local library.
      return Boolean(__pdAssets.components[name]) && (name === 'Card' || name.indexOf('/') > 0);
    }

    function __pdGetTextContent(node, fallback) {
      const textNode = __pdFindFirstText(node);
      return textNode ? textNode.characters : fallback;
    }

    function __pdFindTextByNames(node, names) {
      const lowerNames = names.map(function(name) { return name.toLowerCase(); });
      let match = null;

      function walk(candidate) {
        if (match) return;
        if (candidate.type === 'TEXT') {
          const candidateName = (candidate.name || '').toLowerCase();
          if (lowerNames.some(function(name) { return candidateName.indexOf(name) >= 0; })) {
            match = candidate;
            return;
          }
        }
        if ('children' in candidate) {
          for (const child of candidate.children) walk(child);
        }
      }

      walk(node);
      return match;
    }

    function __pdCollectTextNodes(node) {
      const texts = [];
      function walk(candidate) {
        if (candidate.type === 'TEXT') {
          texts.push(candidate);
          return;
        }
        if ('children' in candidate) {
          for (const child of candidate.children) walk(child);
        }
      }
      walk(node);
      return texts;
    }

    function __pdFindActionText(node, index, fallback) {
      const actionTexts = __pdCollectTextNodes(node).filter(function(textNode) {
        const name = (textNode.name || '').toLowerCase();
        return name.indexOf('label') >= 0 || name.indexOf('button') >= 0 || name.indexOf('link') >= 0 || name.indexOf('action') >= 0;
      });
      return actionTexts[index] ? actionTexts[index].characters : fallback;
    }

    function __pdConfigureHydratedComponent(instance, source) {
      const baseName = __pdGetComponentBaseName(source.name);

      if (baseName === 'Button') {
        ConfigureButton(instance, {
          label: __pdGetTextContent(source, 'Button'),
          showLeadingIcon: false,
          showTrailingIcon: false,
        });
        return;
      }

      if (baseName === 'Link') {
        ConfigureLink(instance, { label: __pdGetTextContent(source, 'Link') });
        return;
      }

      if (baseName === 'TextInput') {
        ConfigureTextInput(instance, { placeholder: __pdGetTextContent(source, 'Enter text...') });
        return;
      }

      if (baseName === 'TextArea') {
        ConfigureTextArea(instance, { placeholder: __pdGetTextContent(source, 'Enter text...') });
        return;
      }

      if (baseName === 'Checkbox') {
        ConfigureCheckbox(instance, {
          label: __pdGetTextContent(source, 'Checkbox'),
          showLabel: false,
        });
        return;
      }

      if (baseName === 'Avatar') {
        ConfigureAvatar(instance, {
          showImage: false,
          showInitials: false,
          showStatus: true,
        });
        return;
      }

      if (baseName === 'Card') {
        const textNodes = __pdCollectTextNodes(source);
        const heading = __pdFindTextByNames(source, ['heading', 'title', 'name']) || textNodes[0] || null;
        const secondary = __pdFindTextByNames(source, ['secondary', 'subtitle', 'price', 'role', 'size', 'meta', 'eyebrow']);
        const description = __pdFindTextByNames(source, ['description', 'desc', 'lead', 'body', 'bio'])
          || (!secondary && textNodes.length === 2 ? textNodes[1] : null)
          || (textNodes.length >= 3 ? textNodes[2] : null);
        const primaryActionText = __pdFindActionText(source, 0, null);
        const secondaryActionText = __pdFindActionText(source, 1, null);
        ConfigureCard(instance, {
          heading: heading ? heading.characters : 'Card Title',
          secondaryText: secondary ? secondary.characters : '',
          descriptionText: description ? description.characters : '',
          description: Boolean(description),
          action: Boolean(primaryActionText || secondaryActionText),
          primaryAction: Boolean(primaryActionText),
          secondaryAction: Boolean(secondaryActionText),
          primaryActionText: primaryActionText || 'Learn more',
          secondaryActionText: secondaryActionText || 'Details',
        });
      }
    }

    async function HydrateComponentPlaceholders(scope) {
      const placeholders = [];

      function walk(node) {
        if (__pdCanHydrateComponentName(node.name)) {
          placeholders.push(node);
          return;
        }
        if ('children' in node) {
          for (const child of node.children) walk(child);
        }
      }

      walk(scope);

      let hydrated = 0;
      let hydratedRoot = scope;
      for (const placeholder of placeholders) {
        const parent = placeholder.parent;
        if (!parent || !('children' in parent)) continue;

        const index = parent.children.indexOf(placeholder);
        const instance = await CreateComponentInstance(placeholder.name);
        instance.name = placeholder.name;
        __pdConfigureHydratedComponent(instance, placeholder);

        parent.insertChild(index, instance);
        __pdCopyLayoutSizing(placeholder, instance);
        if (placeholder === scope) hydratedRoot = instance;
        placeholder.remove();
        hydrated++;
      }

      return { count: hydrated, root: hydratedRoot };
    }

    function __pdDisableClippingRecursive(node) {
      try { if ('clipsContent' in node) node.clipsContent = false; } catch (e) {}
      if ('children' in node) {
        for (const child of node.children) __pdDisableClippingRecursive(child);
      }
    }

    async function HydrateDesignSystemComponents(scope) {
      const result = await HydrateComponentPlaceholders(scope);
      __pdDisableClippingRecursive(scope);
      return { components: result };
    }

    async function CreateIconInstance(name) {
      const node = await __pdGetComponentLike(ResolveIcon(name), name);
      if (node.type === 'COMPONENT') return node.createInstance();
      throw new Error('ProductDesign asset is not an icon component: ' + name);
    }
  `
}
