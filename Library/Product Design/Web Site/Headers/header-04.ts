/**
 * @file header-04.ts
 * @description Header-04 — Transparent navbar with logo, nav and actions (logo+nav left, social+button right)
 * @category Headers
 * @author Amelia
 * @created 2026-05-05
 */
export function buildHeader04(rootFrameId: string): string {
  return `
    const root = figma.getNodeById("${rootFrameId}");
    if (!root) throw new Error('Root frame not found');

    const navbar = await CreateComponentInstance("Navbar/Type=Transparent, State=Default");
    navbar.name = "header-04";
    ConfigureNavbar(navbar, { showNav: true, showAction: true });
    root.appendChild(navbar);
    navbar.layoutSizingHorizontal = "FILL";
    navbar.layoutSizingVertical = "HUG";

    return JSON.stringify({ id: navbar.id, name: navbar.name });
  `;
}
