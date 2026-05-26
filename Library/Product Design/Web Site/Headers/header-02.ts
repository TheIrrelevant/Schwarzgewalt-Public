/**
 * @file header-02.ts
 * @description Header-02 — Transparent navbar, logo only (centered visual variant)
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader02(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Transparent, State=Default");
    navbar.name = "header-02";
    ConfigureNavbar(navbar, { showNav: false, showAction: false });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
