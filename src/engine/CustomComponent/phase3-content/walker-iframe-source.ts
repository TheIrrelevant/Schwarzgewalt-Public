/**
 * @file Iframe-side walker source — runs in the sandboxed preview, captures multi-state snapshots
 * @module engine/custom-component/phase3-content/walker-iframe-source
 * @category engine
 * @last-updated 2026-05-18T00:00:00Z
 * @last-model amelia(claude-opus-4-7)
 * @last-change Phase 5.b — drop per-selector textStyleAssignments. Text-style binding is now a
 *              single post-pass on every created TEXT node in the figma emitter; the iframe no
 *              longer carries any per-node textStyleId.
 * @depends walker-types.ts
 * @depends walker.ts
 */

/**
 * Self-contained JS source for the iframe. Embedded into the preview document by compose-srcdoc.
 * Listens for `walker:capture` messages from the parent and replies with `walker:result` or
 * `walker:error`. Source is duplicated logic with `walker.ts` — `walker.ts` is tested in node,
 * this string ships to the browser. Keep both in sync when changing walk semantics.
 *
 * Constraints:
 *   - Must run under `sandbox="allow-scripts"` (no DOM access to parent — only postMessage).
 *   - Synchronous walk; no async fonts / images.
 *   - Output shape MUST match the WalkerNode type from walker-types.ts.
 */
export const WALKER_IFRAME_SOURCE = `
(function() {
  var OVERRIDE_STYLE_ID = '__sg_walker_override';

  function roundTo(v, d) {
    var f = Math.pow(10, d);
    return Math.round(v * f) / f;
  }

  function parsePx(value) {
    var n = parseFloat(value);
    return isFinite(n) ? n : 0;
  }

  function parseColor(value) {
    if (!value || value === 'transparent' || value === 'rgba(0, 0, 0, 0)') return null;
    var m = value.match(/^rgba?\\(\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*,\\s*(\\d+(?:\\.\\d+)?)\\s*(?:,\\s*(\\d+(?:\\.\\d+)?)\\s*)?\\)$/);
    if (!m) return null;
    var a = m[4] !== undefined ? Number(m[4]) : 1;
    if (a === 0) return null;
    return { r: Number(m[1]) / 255, g: Number(m[2]) / 255, b: Number(m[3]) / 255, a: a };
  }

  function extractRotation(value) {
    if (!value || value === 'none') return 0;
    var m = value.match(/matrix\\(\\s*([-\\d.eE]+)\\s*,\\s*([-\\d.eE]+)\\s*,\\s*([-\\d.eE]+)\\s*,\\s*([-\\d.eE]+)\\s*,\\s*([-\\d.eE]+)\\s*,\\s*([-\\d.eE]+)\\s*\\)/);
    if (m) return roundTo(-Math.atan2(Number(m[2]), Number(m[1])) * (180 / Math.PI), 4);
    var m3 = value.match(/matrix3d\\(([^)]+)\\)/);
    if (m3) {
      var parts = m3[1].split(',').map(function (s) { return Number(s.trim()); });
      if (parts.length === 16) return roundTo(-Math.atan2(parts[1], parts[0]) * (180 / Math.PI), 4);
    }
    return 0;
  }

  function mapJustify(v) {
    if (v === 'flex-end' || v === 'end') return 'MAX';
    if (v === 'center') return 'CENTER';
    if (v === 'space-between') return 'SPACE_BETWEEN';
    return 'MIN';
  }
  function mapAlign(v) {
    if (v === 'flex-end' || v === 'end') return 'MAX';
    if (v === 'center') return 'CENTER';
    return 'MIN';
  }
  function isFlexOrGrid(d) {
    return d === 'flex' || d === 'inline-flex' || d === 'grid' || d === 'inline-grid';
  }

  function stripFontFamily(v) {
    return v.split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  }

  function resolveCornerRadius(raw, w, h) {
    if (!raw) return null;
    if (raw.indexOf('%') === raw.length - 1) {
      var pct = parseFloat(raw) / 100;
      if (!isFinite(pct)) return null;
      return roundTo(pct * Math.min(w, h), 2);
    }
    var px = parsePx(raw);
    return px > 0 ? px : null;
  }

  function classifyNodeType(input) {
    if (input.isTextLeaf) return 'TEXT';
    if (
      !input.hasElementChildren &&
      input.width > 0 &&
      Math.abs(input.width - input.height) < 0.5 &&
      input.cornerRadius != null &&
      input.cornerRadius >= input.width / 2 - 0.5
    ) return 'ELLIPSE';
    if (!input.hasElementChildren && !isFlexOrGrid(input.display)) return 'RECTANGLE';
    return 'FRAME';
  }

  function deriveRole(tagName, classNames, index, parentRole) {
    var role;
    if (classNames.length > 0) role = classNames[0];
    else if (parentRole) role = parentRole + '-child-' + index;
    else role = tagName + '-' + index;
    return { tagName: tagName, classNames: classNames, role: role };
  }

  function isVisible(el, style) {
    if (style.display === 'none') return false;
    if (style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    var r = el.getBoundingClientRect();
    return !(r.width === 0 && r.height === 0);
  }

  function extractFills(style) {
    var fills = [];
    var bg = parseColor(style.backgroundColor);
    if (bg) fills.push({ type: 'SOLID', color: bg });
    var g = extractGradientFill(style.backgroundImage);
    if (g !== null) fills.push(g);
    return fills;
  }

  function extractStroke(style) {
    var w = parsePx(style.borderTopWidth);
    if (w > 0 && style.borderTopStyle !== 'none' && style.borderTopStyle !== 'hidden') {
      var c = parseColor(style.borderTopColor);
      if (c) return { strokes: [{ type: 'SOLID', color: c }], weight: w };
    }
    var ow = parsePx(style.outlineWidth);
    if (ow > 0 && style.outlineStyle !== 'none' && style.outlineStyle !== 'hidden') {
      var oc = parseColor(style.outlineColor);
      if (oc) return { strokes: [{ type: 'SOLID', color: oc }], weight: ow };
    }
    return { strokes: [], weight: null };
  }

  function extractOpacity(style) {
    var o = parseFloat(style.opacity);
    if (!isFinite(o)) return 1;
    return Math.max(0, Math.min(1, o));
  }

  function extractLayout(style) {
    if (!isFlexOrGrid(style.display)) return null;
    var dir = style.flexDirection;
    var mode = (dir === 'column' || dir === 'column-reverse') ? 'VERTICAL' : 'HORIZONTAL';
    var rowGap = parsePx(style.rowGap || style.gap);
    var colGap = parsePx(style.columnGap || style.gap);
    return {
      mode: mode,
      itemSpacing: mode === 'VERTICAL' ? rowGap : colGap,
      paddingTop: parsePx(style.paddingTop),
      paddingRight: parsePx(style.paddingRight),
      paddingBottom: parsePx(style.paddingBottom),
      paddingLeft: parsePx(style.paddingLeft),
      primaryAlign: mapJustify(style.justifyContent),
      counterAlign: mapAlign(style.alignItems),
    };
  }

  function extractText(el, style) {
    for (var i = 0; i < el.childNodes.length; i++) {
      if (el.childNodes[i].nodeType === 1) return null;
    }
    var chars = (el.textContent || '').trim();
    if (chars.length === 0) return null;
    var lh = style.lineHeight === 'normal' ? null : (parsePx(style.lineHeight) || null);
    var ls = style.letterSpacing === 'normal' ? null : (parsePx(style.letterSpacing) || null);
    return {
      characters: chars,
      fontFamily: stripFontFamily(style.fontFamily),
      fontSize: parsePx(style.fontSize),
      fontWeight: parseInt(style.fontWeight, 10) || 400,
      lineHeight: lh,
      letterSpacing: ls,
    };
  }

  var TO_SIDE_ANGLES = {
    'to top': 0, 'to right top': 45, 'to top right': 45,
    'to right': 90, 'to right bottom': 135, 'to bottom right': 135,
    'to bottom': 180, 'to left bottom': 225, 'to bottom left': 225,
    'to left': 270, 'to left top': 315, 'to top left': 315
  };

  function splitTopLevelArgs(input) {
    var out = []; var depth = 0; var start = 0;
    for (var i = 0; i < input.length; i++) {
      var ch = input.charAt(i);
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        out.push(input.slice(start, i).replace(/^\\s+|\\s+$/g, ''));
        start = i + 1;
      }
    }
    var tail = input.slice(start).replace(/^\\s+|\\s+$/g, '');
    if (tail.length > 0) out.push(tail);
    return out;
  }

  function splitStopTokens(input) {
    var tokens = []; var depth = 0; var buf = '';
    for (var i = 0; i < input.length; i++) {
      var ch = input.charAt(i);
      if (ch === '(') { depth++; buf += ch; continue; }
      if (ch === ')') { depth--; buf += ch; continue; }
      if (depth === 0 && /\\s/.test(ch)) {
        if (buf.length > 0) { tokens.push(buf); buf = ''; }
        continue;
      }
      buf += ch;
    }
    if (buf.length > 0) tokens.push(buf);
    if (tokens.length === 0) return { color: '', positions: [] };
    return { color: tokens[0], positions: tokens.slice(1) };
  }

  function parsePosition(token) {
    var m = token.match(/^(-?\\d*\\.?\\d+)\\s*%$/);
    if (!m) return null;
    var v = parseFloat(m[1]) / 100;
    if (!isFinite(v)) return null;
    if (v < 0) return 0;
    if (v > 1) return 1;
    return v;
  }

  function fillStopPositions(raw) {
    var n = raw.length;
    var r = raw.slice();
    if (r[0] === null) r[0] = 0;
    if (r[n - 1] === null) r[n - 1] = 1;
    var i = 0;
    while (i < n) {
      if (r[i] !== null) { i++; continue; }
      var j = i;
      while (j < n && r[j] === null) j++;
      var prev = i === 0 ? 0 : r[i - 1];
      var next = j < n ? r[j] : 1;
      var gaps = j - i + 1;
      for (var k = 0; k < j - i; k++) {
        r[i + k] = prev + ((next - prev) * (k + 1)) / gaps;
      }
      i = j;
    }
    for (var m2 = 1; m2 < n; m2++) {
      if (r[m2] < r[m2 - 1]) r[m2] = r[m2 - 1];
    }
    return r;
  }

  function parseLinearGradient(value) {
    var v = value.replace(/^\\s+|\\s+$/g, '');
    if (v.indexOf('linear-gradient(') !== 0) return null;
    if (v.charAt(v.length - 1) !== ')') return null;
    var inner = v.slice('linear-gradient('.length, -1).replace(/^\\s+|\\s+$/g, '');
    if (inner.length === 0) return null;
    var args = splitTopLevelArgs(inner);
    if (args.length < 2) return null;
    var angle = 180;
    var stopArgs = args;
    var first = args[0];
    var degMatch = first.match(/^(-?\\d+(?:\\.\\d+)?)\\s*deg$/i);
    if (degMatch) {
      angle = parseFloat(degMatch[1]);
      stopArgs = args.slice(1);
    } else if (first.toLowerCase().indexOf('to ') === 0) {
      var key = first.toLowerCase().replace(/\\s+/g, ' ').replace(/^\\s+|\\s+$/g, '');
      var mapped = TO_SIDE_ANGLES[key];
      if (mapped === undefined) return null;
      angle = mapped;
      stopArgs = args.slice(1);
    } else if (first.match(/^(-?\\d+(?:\\.\\d+)?)\\s*(turn|rad|grad)$/i)) {
      return null;
    }
    var colors = []; var positions = [];
    for (var a = 0; a < stopArgs.length; a++) {
      var st = splitStopTokens(stopArgs[a]);
      var color = parseColor(st.color);
      if (!color) continue;
      if (st.positions.length === 0) {
        colors.push(color); positions.push(null); continue;
      }
      for (var p = 0; p < st.positions.length; p++) {
        var pos = parsePosition(st.positions[p]);
        if (pos === null) return null;
        colors.push(color); positions.push(pos);
      }
    }
    if (colors.length < 2) return null;
    var filled = fillStopPositions(positions);
    var stops = [];
    for (var s = 0; s < colors.length; s++) stops.push({ color: colors[s], position: filled[s] });
    var normalised = ((angle % 360) + 360) % 360;
    return { angle: normalised, stops: stops };
  }

  function round6(n) { return Math.round(n * 1000000) / 1000000; }

  function gradientTransformFromAngle(angle) {
    var rad = angle * Math.PI / 180;
    var dx = Math.sin(rad);
    var dy = -Math.cos(rad);
    var sx = 0.5 - dx / 2;
    var sy = 0.5 - dy / 2;
    var ex = 0.5 + dx / 2;
    var ey = 0.5 + dy / 2;
    var ddx = ex - sx;
    var ddy = ey - sy;
    var lenSq = ddx * ddx + ddy * ddy || 1;
    var a = ddx / lenSq;
    var b = ddy / lenSq;
    var c = -sx * a - sy * b;
    var d = -ddy / lenSq;
    var e = ddx / lenSq;
    var f = -sx * d - sy * e;
    return [[round6(a), round6(b), round6(c)], [round6(d), round6(e), round6(f)]];
  }

  function takeFirstBackgroundLayer(value) {
    var depth = 0;
    for (var i = 0; i < value.length; i++) {
      var ch = value.charAt(i);
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) return value.slice(0, i).replace(/^\\s+|\\s+$/g, '');
    }
    return value.replace(/^\\s+|\\s+$/g, '');
  }

  function parseRadialGradient(value) {
    var v = value.replace(/^\\s+|\\s+$/g, '');
    if (v.indexOf('radial-gradient(') !== 0) return null;
    if (v.charAt(v.length - 1) !== ')') return null;
    var inner = v.slice('radial-gradient('.length, -1).replace(/^\\s+|\\s+$/g, '');
    if (inner.length === 0) return null;
    var args = splitTopLevelArgs(inner);
    if (args.length < 2) return null;
    var first = args[0].toLowerCase();
    var stopArgs = args;
    if (first.indexOf('rgb(') !== 0 && first.indexOf('rgba(') !== 0) {
      stopArgs = args.slice(1);
    }
    if (stopArgs.length < 2) return null;
    var colors = []; var positions = [];
    for (var a = 0; a < stopArgs.length; a++) {
      var st = splitStopTokens(stopArgs[a]);
      var color = parseColor(st.color);
      if (!color) continue;
      if (st.positions.length === 0) {
        colors.push(color); positions.push(null); continue;
      }
      for (var p = 0; p < st.positions.length; p++) {
        var pos = parsePosition(st.positions[p]);
        if (pos === null) return null;
        colors.push(color); positions.push(pos);
      }
    }
    if (colors.length < 2) return null;
    var filled = fillStopPositions(positions);
    var stops = [];
    for (var s = 0; s < colors.length; s++) stops.push({ color: colors[s], position: filled[s] });
    return { stops: stops };
  }

  function radialGradientTransform() {
    return [[1, 0, 0], [0, 1, 0]];
  }

  function extractGradientFill(bgImage) {
    if (!bgImage || bgImage === 'none') return null;
    var first = takeFirstBackgroundLayer(bgImage);
    if (first === null) return null;
    var lin = parseLinearGradient(first);
    if (lin !== null) {
      return { type: 'GRADIENT_LINEAR', stops: lin.stops, gradientTransform: gradientTransformFromAngle(lin.angle) };
    }
    var rad = parseRadialGradient(first);
    if (rad !== null) {
      return { type: 'GRADIENT_RADIAL', stops: rad.stops, gradientTransform: radialGradientTransform() };
    }
    return null;
  }

  function parseHexColor(value) {
    if (!value || value.charAt(0) !== '#') return null;
    var hex = value.slice(1);
    var len = hex.length;
    if (len !== 3 && len !== 4 && len !== 6 && len !== 8) return null;
    function pick(start, count) {
      var slice = hex.substr(start, count);
      var repeated = count === 1 ? slice + slice : slice;
      var n = parseInt(repeated, 16);
      return isFinite(n) ? n : -1;
    }
    var r, g, b, a;
    if (len === 3 || len === 4) {
      r = pick(0, 1); g = pick(1, 1); b = pick(2, 1);
      a = len === 4 ? pick(3, 1) : 255;
    } else {
      r = pick(0, 2); g = pick(2, 2); b = pick(4, 2);
      a = len === 8 ? pick(6, 2) : 255;
    }
    if (r < 0 || g < 0 || b < 0 || a < 0 || a === 0) return null;
    return { r: r / 255, g: g / 255, b: b / 255, a: a / 255 };
  }

  function parseBoxShadowSegment(segment) {
    // Tokenise: respect parenthesis depth so colour functions keep their commas.
    var tokens = [];
    var depth = 0;
    var buf = '';
    for (var i = 0; i < segment.length; i++) {
      var ch = segment.charAt(i);
      if (ch === '(') { depth++; buf += ch; continue; }
      if (ch === ')') { depth--; buf += ch; continue; }
      if (depth === 0 && /\\s/.test(ch)) {
        if (buf.length > 0) { tokens.push(buf); buf = ''; }
        continue;
      }
      buf += ch;
    }
    if (buf.length > 0) tokens.push(buf);
    if (tokens.length === 0) return null;
    var inset = false;
    var rest = [];
    for (var t = 0; t < tokens.length; t++) {
      if (tokens[t].toLowerCase() === 'inset') inset = true;
      else rest.push(tokens[t]);
    }
    var lengths = [];
    var nonLength = [];
    for (var r2 = 0; r2 < rest.length; r2++) {
      var m = rest[r2].match(/^(-?\\d*\\.?\\d+)(px|rem|em)?$/);
      if (m) {
        var n = parseFloat(m[1]);
        if (!isFinite(n)) { nonLength.push(rest[r2]); continue; }
        var unit = m[2];
        if (unit === undefined) { if (n === 0) lengths.push(0); else nonLength.push(rest[r2]); }
        else if (unit === 'px') lengths.push(n);
        else if (unit === 'rem' || unit === 'em') lengths.push(n * 16);
        else nonLength.push(rest[r2]);
      } else {
        nonLength.push(rest[r2]);
      }
    }
    if (lengths.length < 2) return null;
    return {
      inset: inset,
      offsetX: lengths[0],
      offsetY: lengths[1],
      blur: lengths[2] !== undefined ? lengths[2] : 0,
      spread: lengths[3] !== undefined ? lengths[3] : 0,
      color: (nonLength[0] || '#000000').toLowerCase()
    };
  }

  function parseBoxShadow(value) {
    if (!value || value === 'none') return [];
    var segments = [];
    var depth = 0;
    var start = 0;
    for (var i = 0; i < value.length; i++) {
      var ch = value.charAt(i);
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        var s = value.slice(start, i).replace(/^\\s+|\\s+$/g, '');
        if (s.length > 0) segments.push(s);
        start = i + 1;
      }
    }
    var tail = value.slice(start).replace(/^\\s+|\\s+$/g, '');
    if (tail.length > 0) segments.push(tail);
    var out = [];
    for (var k = 0; k < segments.length; k++) {
      var layer = parseBoxShadowSegment(segments[k]);
      if (layer !== null) out.push(layer);
    }
    return out;
  }

  function extractEffects(style) {
    var layers = parseBoxShadow(style.boxShadow);
    var effects = [];
    for (var i = 0; i < layers.length; i++) {
      var l = layers[i];
      var color = parseHexColor(l.color) || parseColor(l.color);
      if (!color) continue;
      effects.push({
        type: l.inset ? 'INNER_SHADOW' : 'DROP_SHADOW',
        offsetX: l.offsetX, offsetY: l.offsetY,
        blur: l.blur, spread: l.spread,
        color: color
      });
    }
    return effects;
  }

  function parsePseudoContent(raw) {
    if (!raw) return { kind: 'none', value: '' };
    var t = ('' + raw).replace(/^\\s+|\\s+$/g, '');
    if (t.length === 0 || t === 'none' || t === 'normal') return { kind: 'none', value: '' };
    if (/\\b(?:url|attr|counter|counters|image|image-set|linear-gradient|radial-gradient|var)\\s*\\(/i.test(t)) {
      return { kind: 'unsupported', value: '' };
    }
    if (/\\b(?:open-quote|close-quote|no-open-quote|no-close-quote)\\b/i.test(t)) {
      return { kind: 'unsupported', value: '' };
    }
    var dm = t.match(/^"((?:[^"\\\\]|\\\\.)*)"$/);
    if (dm) return { kind: 'text', value: dm[1].replace(/\\\\(.)/g, '$1') };
    var sm = t.match(/^'((?:[^'\\\\]|\\\\.)*)'$/);
    if (sm) return { kind: 'text', value: sm[1].replace(/\\\\(.)/g, '$1') };
    return { kind: 'unsupported', value: '' };
  }

  function synthesizePseudoNode(parentRole, side, style, content) {
    if (content.kind === 'none' || content.kind === 'unsupported') return null;
    var w = parsePx(style.width);
    var h = parsePx(style.height);
    var pseudoIsText = content.kind === 'text' && content.value.length > 0;
    var fills;
    if (pseudoIsText) {
      var ptc = parseColor(style.color);
      fills = ptc ? [{ type: 'SOLID', color: ptc }] : [];
    } else {
      var bg = parseColor(style.backgroundColor);
      fills = bg ? [{ type: 'SOLID', color: bg }] : [];
    }
    var bw = parsePx(style.borderTopWidth);
    var bs = style.borderTopStyle;
    var bc = (bw > 0 && bs !== 'none' && bs !== 'hidden') ? parseColor(style.borderTopColor) : null;
    var strokes = bc ? [{ type: 'SOLID', color: bc }] : [];
    var sw = bc ? bw : null;
    var cr = resolveCornerRadius(style.borderTopLeftRadius, w, h);
    var o = parseFloat(style.opacity);
    if (!isFinite(o)) o = 1;
    if (o < 0) o = 0;
    if (o > 1) o = 1;
    var isTextLeaf = content.kind === 'text' && content.value.length > 0;
    if (!isTextLeaf) {
      var hasVisual = fills.length > 0 || strokes.length > 0;
      if (!hasVisual && w === 0 && h === 0) return null;
    }
    var text = null;
    if (isTextLeaf) {
      var lh = style.lineHeight === 'normal' ? null : (parsePx(style.lineHeight) || null);
      var ls = style.letterSpacing === 'normal' ? null : (parsePx(style.letterSpacing) || null);
      text = {
        characters: content.value,
        fontFamily: stripFontFamily(style.fontFamily),
        fontSize: parsePx(style.fontSize),
        fontWeight: parseInt(style.fontWeight, 10) || 400,
        lineHeight: lh,
        letterSpacing: ls,
      };
    }
    var role = parentRole + '-' + side;
    var type = classifyNodeType({
      width: w, height: h, cornerRadius: cr,
      hasElementChildren: false, isTextLeaf: isTextLeaf, display: style.display,
    });
    // Resolve x/y from absolute-positioning hints (top/left + transform translate).
    var topPx = parsePx(style.top);
    var leftPx = parsePx(style.left);
    var tx = 0, ty = 0;
    var tform = style.transform;
    if (tform && tform !== 'none') {
      var m2 = tform.match(/matrix\\(([^)]+)\\)/);
      if (m2) {
        var ps2 = m2[1].split(',');
        if (ps2.length === 6) {
          var pv4 = parseFloat(ps2[4]); var pv5 = parseFloat(ps2[5]);
          if (isFinite(pv4)) tx = pv4;
          if (isFinite(pv5)) ty = pv5;
        }
      } else {
        var m3 = tform.match(/matrix3d\\(([^)]+)\\)/);
        if (m3) {
          var ps3 = m3[1].split(',');
          if (ps3.length === 16) {
            var pv12 = parseFloat(ps3[12]); var pv13 = parseFloat(ps3[13]);
            if (isFinite(pv12)) tx = pv12;
            if (isFinite(pv13)) ty = pv13;
          }
        }
      }
    }
    return {
      type: type,
      name: role,
      origin: { tagName: side === 'before' ? '::before' : '::after', classNames: [], role: role },
      width: roundTo(w, 2),
      height: roundTo(h, 2),
      x: roundTo(leftPx + tx, 2), y: roundTo(topPx + ty, 2),
      rotation: 0, opacity: o,
      fills: fills, strokes: strokes, strokeWeight: sw,
      cornerRadius: cr, effects: [], text: text, layout: null,
      svgSource: null, children: [],
    };
  }

  function extractPseudoChild(el, side, parentRole) {
    var ps = window.getComputedStyle(el, side === 'before' ? '::before' : '::after');
    var content = parsePseudoContent(ps.content);
    if (content.kind === 'none' || content.kind === 'unsupported') return null;
    return synthesizePseudoNode(parentRole, side, ps, content);
  }

  function walk(el, parentRect, index, parentRole) {
    var style = window.getComputedStyle(el);
    if (!isVisible(el, style)) return null;
    var classNames = [];
    for (var ci = 0; ci < el.classList.length; ci++) classNames.push(el.classList[ci]);
    var tagLower = el.tagName.toLowerCase();
    var origin = deriveRole(tagLower, classNames, index, parentRole);
    var rect = el.getBoundingClientRect();
    var cw = parsePx(style.width) || rect.width;
    var ch = parsePx(style.height) || rect.height;
    var rotation = extractRotation(style.transform);
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var x = roundTo(cx - cw / 2 - parentRect.x, 2);
    var y = roundTo(cy - ch / 2 - parentRect.y, 2);

    if (tagLower === 'svg') {
      var svgName = origin.classNames.length > 0 ? origin.classNames[0] : origin.role;
      return {
        type: 'SVG',
        name: svgName,
        origin: origin,
        width: roundTo(cw, 2),
        height: roundTo(ch, 2),
        x: x, y: y,
        rotation: rotation,
        opacity: extractOpacity(style),
        fills: [], strokes: [], strokeWeight: null,
        cornerRadius: null, effects: [],
        text: null, layout: null,
        svgSource: el.outerHTML,
        children: []
      };
    }

    var fills = extractFills(style);
    var sd = extractStroke(style);
    var cr = resolveCornerRadius(style.borderTopLeftRadius, cw, ch);
    var opacity = extractOpacity(style);
    var layout = null;
    var effects = extractEffects(style);

    var childEls = [];
    for (var k = 0; k < el.children.length; k++) childEls.push(el.children[k]);
    var beforeNode = extractPseudoChild(el, 'before', origin.role);
    var afterNode = extractPseudoChild(el, 'after', origin.role);
    var hasChildren = childEls.length > 0 || beforeNode !== null || afterNode !== null;
    var text = hasChildren ? null : extractText(el, style);
    var isTextLeaf = text !== null;

    // TEXT leaves: replace background-derived fills with text colour (CSS color).
    if (isTextLeaf) {
      var tc = parseColor(style.color);
      if (tc) fills = [{ type: 'SOLID', color: tc }];
    }

    var type = classifyNodeType({
      width: cw,
      height: ch,
      cornerRadius: cr,
      hasElementChildren: hasChildren,
      isTextLeaf: isTextLeaf,
      display: style.display,
    });

    var nextParent = { x: rect.left, y: rect.top };
    var children = [];
    if (beforeNode !== null) children.push(beforeNode);
    for (var ci2 = 0; ci2 < childEls.length; ci2++) {
      var cn = walk(childEls[ci2], nextParent, ci2, origin.role);
      if (cn !== null) children.push(cn);
    }
    if (afterNode !== null) children.push(afterNode);
    // Re-express child positions in parent's UNROTATED local frame so Figma can rotate the
    // parent and have children follow correctly (no double-rotation).
    if (rotation !== 0 && children.length > 0) {
      var pcx = rect.left + rect.width / 2;
      var pcy = rect.top + rect.height / 2;
      // delta_local = R(walker_rotation) * delta_iframe. See walker.ts for derivation.
      var rad = rotation * Math.PI / 180;
      var cosR = Math.cos(rad);
      var sinR = Math.sin(rad);
      var plcx = cw / 2;
      var plcy = ch / 2;
      for (var ix = 0; ix < children.length; ix++) {
        var ch_ = children[ix];
        var ccx = rect.left + ch_.x + ch_.width / 2;
        var ccy = rect.top + ch_.y + ch_.height / 2;
        var dx = ccx - pcx;
        var dy = ccy - pcy;
        var ldx = dx * cosR - dy * sinR;
        var ldy = dx * sinR + dy * cosR;
        ch_.x = roundTo(plcx + ldx - ch_.width / 2, 2);
        ch_.y = roundTo(plcy + ldy - ch_.height / 2, 2);
      }
    }
    var name = origin.classNames.length > 0 ? origin.classNames[0] : origin.role;
    return {
      type: type,
      name: name,
      origin: origin,
      width: roundTo(cw, 2),
      height: roundTo(ch, 2),
      x: x,
      y: y,
      rotation: rotation,
      opacity: opacity,
      fills: fills,
      strokes: sd.strokes,
      strokeWeight: sd.weight,
      cornerRadius: cr,
      effects: effects,
      text: text,
      layout: layout,
      svgSource: null,
      children: children,
    };
  }

  function walkDocument(root) {
    var r = root.getBoundingClientRect();
    var node = walk(root, { x: r.left, y: r.top }, 0, null);
    if (node !== null) return node;
    return {
      type: 'FRAME', name: 'root',
      origin: { tagName: 'div', classNames: [], role: 'root' },
      width: 0, height: 0, x: 0, y: 0,
      rotation: 0, opacity: 1,
      fills: [], strokes: [], strokeWeight: null,
      cornerRadius: null, effects: [], text: null, layout: null, svgSource: null, children: [],
    };
  }

  function applyOverrideCss(css) {
    var existing = document.getElementById(OVERRIDE_STYLE_ID);
    if (existing) existing.remove();
    if (css === null || css === '') return;
    var style = document.createElement('style');
    style.id = OVERRIDE_STYLE_ID;
    // Disable CSS transitions/animations during capture so getComputedStyle() returns
    // the TARGET value immediately (otherwise the walker reads the in-flight value
    // at the start of the transition, before the new transform has taken effect).
    style.textContent = '*, *::before, *::after { transition: none !important; animation: none !important; }\\n' + css;
    document.head.appendChild(style);
    // Force reflow so computed styles reflect the override.
    void document.body.offsetHeight;
  }

  function captureRoot() {
    var root = document.body.firstElementChild;
    if (!root) {
      return {
        type: 'FRAME', name: 'root',
        origin: { tagName: 'div', classNames: [], role: 'root' },
        width: 0, height: 0, x: 0, y: 0,
        rotation: 0, opacity: 1,
        fills: [], strokes: [], strokeWeight: null,
        cornerRadius: null, text: null, layout: null, children: [],
      };
    }
    return walkDocument(root);
  }

  function handleCapture(request) {
    var states = [];
    for (var i = 0; i < request.states.length; i++) {
      var s = request.states[i];
      applyOverrideCss(s.overrideCss);
      states.push({ stateKey: s.stateKey, root: captureRoot() });
    }
    // Restore: remove the override so the iframe returns to its base render.
    applyOverrideCss(null);
    return {
      kind: 'walker:result',
      requestId: request.requestId,
      result: { componentName: request.componentName, states: states },
    };
  }

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || data.kind !== 'walker:capture') return;
    try {
      var response = handleCapture(data);
      event.source.postMessage(response, event.origin || '*');
    } catch (err) {
      event.source.postMessage({
        kind: 'walker:error',
        requestId: data.requestId,
        message: err && err.message ? String(err.message) : String(err),
      }, event.origin || '*');
    }
  });
})();
`
