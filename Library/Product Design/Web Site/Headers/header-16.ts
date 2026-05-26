/**
 * @file header-16.ts
 * @description Header-16 — Solid (dark) navbar (logo left, nav + outline button right)
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader16(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Solid, State=Default");
    navbar.name = "header-16";
    ConfigureNavbar(navbar, { showNav: true, showAction: true });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
