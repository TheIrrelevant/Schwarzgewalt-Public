/**
 * @file header-06.ts
 * @description Header-06 — Transparent navbar (logo left, nav + button right)
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader06(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Transparent, State=Default");
    navbar.name = "header-06";
    ConfigureNavbar(navbar, { showNav: true, showAction: true });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
