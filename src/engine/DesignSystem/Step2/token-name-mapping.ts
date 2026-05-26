/**
 * @file Step 2 token name mapping from flat Schwarzgewalt token keys to grouped Figma variable paths
 * @module engine/step2/token-name-mapping
 * @category engine
 */

function toTailSegments(value: string): string[] {
  return value.split('-').filter(Boolean)
}

function mapColorToken(tokenName: string): string {
  const scaleMatch = tokenName.match(/^([a-z0-9]+)-(\d{2,3})$/i)
  if (scaleMatch) {
    const [, family, shade] = scaleMatch
    return `color/${family}/${shade}`
  }

  const containerMatch = tokenName.match(/^([a-z0-9]+)-container$/i)
  if (containerMatch) {
    return `color/${containerMatch[1]}/container`
  }

  if (tokenName === 'color-dark' || tokenName === 'color-light') {
    return `color/utility/${tokenName.replace('color-', '')}`
  }

  if (tokenName === 'background' || tokenName === 'foreground' || tokenName === 'outline' || tokenName === 'scrim') {
    return `color/utility/${tokenName}`
  }

  return `color/${tokenName.replace(/-/g, '/')}`
}

function mapTypographyToken(tokenName: string): string {
  if (tokenName.startsWith('font-size-')) {
    return `typography/size/${tokenName.replace('font-size-', '')}`
  }

  if (tokenName.startsWith('font-weight-')) {
    return `typography/weight/${tokenName.replace('font-weight-', '')}`
  }

  if (tokenName.startsWith('font-')) {
    return `typography/family/${tokenName.replace('font-', '')}`
  }

  if (tokenName.startsWith('line-height-')) {
    return `typography/line-height/${tokenName.replace('line-height-', '')}`
  }

  if (tokenName.startsWith('letter-spacing-')) {
    return `typography/letter-spacing/${tokenName.replace('letter-spacing-', '')}`
  }

  return `typography/${tokenName}`
}

export function mapSystemTokenNameToFigmaPath(tokenName: string): string {
  // Alias keys already use slash-separated Figma paths — return as-is
  if (tokenName.includes('/')) return tokenName

  const elevationFieldMatch = tokenName.match(/^elevation-(\d+)-(offset-x|offset-y|blur|spread|color)$/)
  if (elevationFieldMatch) {
    const [, level, field] = elevationFieldMatch
    return `elevation/${level}/${field}`
  }

  if (tokenName.startsWith('opacity-')) {
    return `opacity/${tokenName.replace('opacity-', '')}`
  }

  if (tokenName.startsWith('space-')) {
    return `spacing/space/${tokenName.replace('space-', '')}`
  }

  if (tokenName.startsWith('corner-')) {
    return `shape/corner/${tokenName.replace('corner-', '')}`
  }

  if (tokenName.startsWith('size-')) {
    return `sizing/size/${tokenName.replace('size-', '')}`
  }

  if (tokenName.startsWith('image-')) {
    return `sizing/image/${tokenName.replace('image-', '')}`
  }

  if (tokenName.startsWith('border-width-')) {
    return `border/width/${tokenName.replace('border-width-', '')}`
  }

  if (tokenName.startsWith('icon-stroke-')) {
    return `icon/stroke/${tokenName.replace('icon-stroke-', '')}`
  }

  if (tokenName.startsWith('icon-')) {
    return `icon/size/${tokenName.replace('icon-', '')}`
  }

  if (tokenName.startsWith('focus-ring-')) {
    return `a11y/focus-ring/${tokenName.replace('focus-ring-', '')}`
  }

  if (tokenName === 'contrast-min-text') {
    return 'a11y/contrast/min-text'
  }

  if (tokenName.startsWith('breakpoint-')) {
    return `grid/breakpoint/${tokenName.replace('breakpoint-', '')}`
  }

  if (tokenName.startsWith('container-')) {
    return `grid/container/${tokenName.replace('container-', '')}`
  }

  if (tokenName.startsWith('device-')) {
    return `grid/device/${tokenName.replace('device-', '')}`
  }

  if (tokenName.startsWith('grid-')) {
    return `grid/${tokenName.replace('grid-', '')}`
  }

  if (tokenName.startsWith('width-')) {
    return `width/${tokenName.replace('width-', '')}`
  }

  if (tokenName.startsWith('elevation-')) {
    return `elevation/${tokenName.replace('elevation-', '')}`
  }

  if (
    tokenName === 'background'
    || tokenName === 'foreground'
    || tokenName === 'outline'
    || tokenName === 'scrim'
    || tokenName === 'color-dark'
    || tokenName === 'color-light'
    || /^[a-z0-9]+-(\d{2,3})$/i.test(tokenName)
    || /^[a-z0-9]+-container$/i.test(tokenName)
  ) {
    return mapColorToken(tokenName)
  }

  if (
    tokenName.startsWith('font-')
    || tokenName.startsWith('line-height-')
    || tokenName.startsWith('letter-spacing-')
  ) {
    return mapTypographyToken(tokenName)
  }

  const fallbackSegments = toTailSegments(tokenName)
  return fallbackSegments.length > 1 ? fallbackSegments.join('/') : tokenName
}
