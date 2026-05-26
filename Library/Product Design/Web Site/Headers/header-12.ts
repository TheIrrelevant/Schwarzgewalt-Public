/**
 * @file header-12.ts
 * @description Header-12 — Solid (dark) navbar, centered logo only
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader12(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Solid, State=Default");
    navbar.name = "header-12";
    ConfigureNavbar(navbar, { showNav: false, showAction: false });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
