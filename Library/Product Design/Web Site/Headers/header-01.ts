/**
 * @file header-01.ts
 * @description Header-01 — single full-width Navbar instance (logo only)
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader01(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Transparent, State=Default");
    navbar.name = "header-01";
    ConfigureNavbar(navbar, { showNav: false, showAction: false });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
