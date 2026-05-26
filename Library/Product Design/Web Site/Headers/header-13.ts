/**
 * @file header-13.ts
 * @description Header-13 — Solid (dark) navbar with nav links only
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader13(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Solid, State=Default");
    navbar.name = "header-13";
    ConfigureNavbar(navbar, { showNav: true, showAction: false });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
