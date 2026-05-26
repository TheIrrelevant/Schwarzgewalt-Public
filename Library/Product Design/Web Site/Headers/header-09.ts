/**
 * @file header-09.ts
 * @description Header-09 — Transparent navbar (logo left, nav center, Log In right)
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader09(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Transparent, State=Default");
    navbar.name = "header-09";
    ConfigureNavbar(navbar, { showNav: true, showAction: true });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
