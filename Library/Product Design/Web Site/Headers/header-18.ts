/**
 * @file header-18.ts
 * @description Header-18 — Solid (dark) navbar with primary nav, secondary nav and light button
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader18(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Solid, State=Default");
    navbar.name = "header-18";
    ConfigureNavbar(navbar, { showNav: true, showAction: true });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
