/**
 * @file header-03.ts
 * @description Header-03 — Transparent navbar with nav links only
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader03(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Transparent, State=Default");
    navbar.name = "header-03";
    ConfigureNavbar(navbar, { showNav: true, showAction: false });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
