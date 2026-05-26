# ---metadata---
# type: script
# description: Generate component variant matrix from anatomy definitions for all design systems.
# category: scripts
# ---end-metadata---

import json
import os

target_file = "/Users/yamacozkan/Desktop/Kraftreich/Tools/Schwarzgewalt/Library/Design-Systems-Rules.json"

components_list = [
    "button", "toggle_button", "split_button", "text_input", "text_area", "checkbox", 
    "radio_group", "select", "combobox", "date_picker", "file_upload", "slider",
    "tabs", "breadcrumb", "accordion", "pagination", "stepper", "menu",
    "drawer", "dialog", "popover", "tooltip", "toast", "alert", "progress_bar", 
    "skeleton", "spinner", "avatar", "badge", "card", "tag", "divider", "table",
    "number_input", "password_input", "pin_input", "rating", "icon_button",
    "link", "box", "flex", "grid", "container", "empty_state", "list",
    "appbar", "sidebar", "carousel", "tree_view"
]

systems_data = [
    ("material-design-3", "Material Design 3 (Material You)", "Dynamic color with tonal color palettes", {"btn_rad": "{tokens.radius.full}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "elevation": "{tokens.elevation.level_1}", "elevation_hover": "{tokens.elevation.level_2}"}),
    ("apple-hig", "Human Interface Guidelines", "Vibrancy and translucent materials", {"btn_rad": "{tokens.radius.lg}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.xl}", "inp_bg": "{tokens.colors.surface.variant}", "blur": "{tokens.blur.md}", "elevation": "{tokens.elevation.level_2}", "elevation_hover": "{tokens.elevation.level_3}"}),
    ("fluent-design", "Fluent Design System", "Acrylic material (frosted glass blur)", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.subtle}", "blur": "{tokens.blur.lg}"}),
    ("carbon-design", "Carbon Design System", "2x grid system", {"btn_rad": "{tokens.radius.none}", "inp_rad": "{tokens.radius.none}", "crd_rad": "{tokens.radius.none}", "inp_bg": "{tokens.colors.surface.variant}", "border_bottom": "{tokens.colors.border.strong}"}),
    ("salesforce-lightning", "Lightning Design System", "Blueprint-based architecture", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("adobe-spectrum", "Spectrum", "Four platform scales", {"btn_rad": "{tokens.radius.full}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("atlassian-design", "Atlassian Design System", "Playful spot illustrations", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.subtle}"}),
    ("sap-fiori", "Fiori Design Guidelines", "Floorplan-based page types", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.none}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("ant-design", "Ant Design", "Clean, business-oriented aesthetic", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("chakra-ui", "Chakra UI", "Composable component architecture", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("radix-ui", "Radix UI", "Completely unstyled", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.default}"}),
    ("shadcn-ui", "shadcn/ui", "Copy-paste ownership model", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("tailwind-ui", "Tailwind UI", "Utility-first CSS approach", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}", "elevation": "{tokens.elevation.level_1}"}),
    ("bootstrap", "Bootstrap", "12-column responsive grid", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("mui", "MUI (Material UI)", "Comprehensive theme customization", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "elevation": "{tokens.elevation.level_1}", "elevation_hover": "{tokens.elevation.level_2}"}),
    ("mantine", "Mantine", "Built-in form management", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("primer", "Primer", "Content-first, minimal chrome", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.default}"}),
    ("shopify-polaris", "Polaris", "Commerce-specific patterns", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("twilio-paste", "Paste", "Design tokens as foundational layer", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("stripe-elements", "Stripe Elements / Stripe UI", "Payment-focused components", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.subtle}", "elevation": "{tokens.elevation.level_1}"}),
    ("zendesk-garden", "Garden", "Support/helpdesk workflow patterns", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.subtle}"}),
    ("workday-canvas", "Canvas Design System", "Strict accessibility standards", {"btn_rad": "{tokens.radius.full}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.default}"}),
    ("servicenow-now", "NOW Design System", "ITSM and workflow-centric", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("vercel-geist", "Geist", "Monochromatic black/white palette", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.lg}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.subtle}"}),
    ("linear-design", "Linear (Design Language)", "Glass-morphism and subtle gradients", {"btn_rad": "{tokens.radius.md}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.subtle}", "blur": "{tokens.blur.sm}"}),
    ("figma-ui", "Figma UI / FigJam UI", "Compact, tool-dense interface", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.transparent}"}),
    ("notion-design", "Notion (Design Language)", "Block-based content model", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.default}"}),
    ("discord-design", "Discord (Design Language)", "Dark mode as default", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.transparent}"}),
    ("uswds", "US Web Design System (USWDS)", "WCAG 2.1 AA accessibility", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("govuk-design", "GOV.UK Design System", "Radically simple, no-decoration", {"btn_rad": "{tokens.radius.none}", "inp_rad": "{tokens.radius.none}", "crd_rad": "{tokens.radius.none}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("aus-gov-design", "Australian Government Design System (GOLD)", "Plain English content guidelines", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.default}", "border_color": "{tokens.colors.border.strong}"}),
    ("uber-base-web", "Base Web", "Map aware components", {"btn_rad": "{tokens.radius.none}", "inp_rad": "{tokens.radius.none}", "crd_rad": "{tokens.radius.none}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.transparent}"}),
    ("airbnb-dls", "DLS (Design Language System)", "Rounded corners throughout", {"btn_rad": "{tokens.radius.xl}", "inp_rad": "{tokens.radius.lg}", "crd_rad": "{tokens.radius.xl}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.subtle}", "elevation": "{tokens.elevation.level_1}"}),
    ("spotify-encore", "Encore", "Dark interface, dynamic color", {"btn_rad": "{tokens.radius.full}", "inp_rad": "{tokens.radius.md}", "crd_rad": "{tokens.radius.md}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.transparent}"}),
    ("pinterest-gestalt", "Gestalt", "Masonry grid layout", {"btn_rad": "{tokens.radius.full}", "inp_rad": "{tokens.radius.full}", "crd_rad": "{tokens.radius.xl}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.transparent}"}),
    ("palantir-blueprint", "Blueprint", "Data-dense, desktop-first", {"btn_rad": "{tokens.radius.sm}", "inp_rad": "{tokens.radius.sm}", "crd_rad": "{tokens.radius.sm}", "inp_bg": "{tokens.colors.surface.variant}", "border_color": "{tokens.colors.border.strong}", "elevation": "{tokens.elevation.none}"})
]

def generate_sizes():
    return {
        "sm": {
            "padding_x": "{tokens.spacing.sm}",
            "padding_y": "{tokens.spacing.xs}",
            "font_size": "{tokens.typography.size.sm}",
            "icon_size": "{tokens.sizing.icon.sm}",
            "gap": "{tokens.spacing.xs}"
        },
        "md": {
            "padding_x": "{tokens.spacing.md}",
            "padding_y": "{tokens.spacing.sm}",
            "font_size": "{tokens.typography.size.md}",
            "icon_size": "{tokens.sizing.icon.md}",
            "gap": "{tokens.spacing.sm}"
        },
        "lg": {
            "padding_x": "{tokens.spacing.lg}",
            "padding_y": "{tokens.spacing.md}",
            "font_size": "{tokens.typography.size.lg}",
            "icon_size": "{tokens.sizing.icon.lg}",
            "gap": "{tokens.spacing.md}"
        }
    }

def get_base_variants(comp, rules):
    # Generates base and variants depending on component type
    base = {}
    variants = {}
    
    # Defaults
    if comp in ["button", "toggle_button", "split_button", "icon_button"]:
        base["border_radius"] = rules["btn_rad"]
        base["font_weight"] = "{tokens.typography.weight.medium}"
        if "elevation" in rules:
            base["elevation"] = rules["elevation"]
            
        variants = {
            "primary": {
                "background_color": "{tokens.colors.primary.base}",
                "text_color": "{tokens.colors.primary.on_base}",
                "border_color": "transparent",
                "background_color_hover": "{tokens.colors.primary.hover}",
                "background_color_active": "{tokens.colors.primary.active}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "secondary": {
                "background_color": "{tokens.colors.secondary.base}",
                "text_color": "{tokens.colors.secondary.on_base}",
                "border_color": rules.get("border_color", "transparent"),
                "background_color_hover": "{tokens.colors.secondary.hover}",
                "background_color_active": "{tokens.colors.secondary.active}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "outline": {
                "background_color": "transparent",
                "text_color": "{tokens.colors.text.default}",
                "border_color": "{tokens.colors.border.strong}",
                "background_color_hover": "{tokens.colors.surface.hover}",
                "border_color_hover": "{tokens.colors.primary.base}",
                "background_color_active": "{tokens.colors.surface.active}",
                "border_color_disabled": "{tokens.colors.border.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "danger": {
                "background_color": "{tokens.colors.danger.base}",
                "text_color": "{tokens.colors.danger.on_base}",
                "border_color": "transparent",
                "background_color_hover": "{tokens.colors.danger.hover}",
                "background_color_active": "{tokens.colors.danger.active}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "success": {
                "background_color": "{tokens.colors.success.base}",
                "text_color": "{tokens.colors.success.on_base}",
                "border_color": "transparent",
                "background_color_hover": "{tokens.colors.success.hover}",
                "background_color_active": "{tokens.colors.success.active}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "warning": {
                "background_color": "{tokens.colors.warning.base}",
                "text_color": "{tokens.colors.warning.on_base}",
                "border_color": "transparent",
                "background_color_hover": "{tokens.colors.warning.hover}",
                "background_color_active": "{tokens.colors.warning.active}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "info": {
                "background_color": "{tokens.colors.info.base}",
                "text_color": "{tokens.colors.info.on_base}",
                "border_color": "transparent",
                "background_color_hover": "{tokens.colors.info.hover}",
                "background_color_active": "{tokens.colors.info.active}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "ghost": {
                "background_color": "transparent",
                "text_color": "{tokens.colors.primary.base}",
                "border_color": "transparent",
                "background_color_hover": "{tokens.colors.primary.surface}",
                "background_color_active": "{tokens.colors.surface.active}",
                "background_color_disabled": "transparent",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            },
            "link": {
                "background_color": "transparent",
                "text_color": "{tokens.colors.primary.base}",
                "border_color": "transparent",
                "text_decoration_hover": "underline",
                "background_color_active": "transparent",
                "background_color_disabled": "transparent",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}"
            }
        }
        
        # Add special hover elevations for systems like Material/Apple
        if "elevation_hover" in rules:
            for v in variants.values():
                v["elevation_hover"] = rules["elevation_hover"]

    elif comp in ["text_input", "text_area", "select", "combobox", "date_picker", "file_upload", "number_input", "password_input", "pin_input"]:
        base["border_radius"] = rules["inp_rad"]
        if "blur" in rules:
            base["backdrop_filter"] = rules["blur"]
        
        variants = {
            "outline": {
                "background_color": rules["inp_bg"],
                "text_color": "{tokens.colors.text.default}",
                "border_color": "{tokens.colors.border.default}",
                "background_color_hover": "{tokens.colors.surface.hover}",
                "border_color_hover": "{tokens.colors.border.strong}",
                "background_color_active": "{tokens.colors.surface.active}",
                "border_color_active": "{tokens.colors.primary.base}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "border_color_disabled": "{tokens.colors.border.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}",
                "border_color_invalid": "{tokens.colors.danger.base}",
                "box_shadow_invalid": "{tokens.colors.danger.focus_ring}",
                "border_color_focus_within": "{tokens.colors.primary.base}",
                "box_shadow_focus_within": "{tokens.colors.focus.ring}"
            },
            "filled": {
                "background_color": "{tokens.colors.surface.variant}",
                "text_color": "{tokens.colors.text.default}",
                "border_color": "transparent",
                "border_bottom": "{tokens.colors.border.strong}",
                "background_color_hover": "{tokens.colors.surface.hover}",
                "border_color_hover": "{tokens.colors.border.strong}",
                "background_color_active": "{tokens.colors.surface.active}",
                "border_bottom_active": "{tokens.colors.primary.base}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "border_color_disabled": "{tokens.colors.border.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}",
                "border_bottom_invalid": "{tokens.colors.danger.base}",
                "border_bottom_focus_within": "{tokens.colors.primary.base}"
            },
            "flushed": {
                "background_color": "transparent",
                "text_color": "{tokens.colors.text.default}",
                "border_color": "transparent",
                "border_bottom": "{tokens.colors.border.default}",
                "background_color_hover": "transparent",
                "border_bottom_hover": "{tokens.colors.border.strong}",
                "background_color_active": "transparent",
                "border_bottom_active": "{tokens.colors.primary.base}",
                "background_color_disabled": "transparent",
                "border_bottom_disabled": "{tokens.colors.border.disabled}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}",
                "border_bottom_invalid": "{tokens.colors.danger.base}",
                "border_bottom_focus_within": "{tokens.colors.primary.base}"
            }
        }
    elif comp in ["card", "dialog", "drawer", "popover", "menu", "appbar", "sidebar"]:
        base["border_radius"] = rules.get("crd_rad", "{tokens.radius.md}")
        base["background_color"] = "{tokens.colors.surface.default}"
        if "blur" in rules:
            base["backdrop_filter"] = rules["blur"]
            
        variants = {
            "elevated": {
                "elevation": "{tokens.elevation.level_2}",
                "border_color": "transparent"
            },
            "outline": {
                "elevation": "{tokens.elevation.none}",
                "border_color": "{tokens.colors.border.default}"
            },
            "filled": {
                "elevation": "{tokens.elevation.none}",
                "background_color": "{tokens.colors.surface.variant}",
                "border_color": "transparent"
            }
        }
    elif comp in ["checkbox", "radio_group", "slider"]:
        base["border_radius"] = rules.get("btn_rad", "{tokens.radius.full}")
        if comp == "checkbox":
            base["border_radius"] = "{tokens.radius.sm}"
            
        variants = {
            "default": {
                "background_color": "{tokens.colors.surface.variant}",
                "border_color": "{tokens.colors.border.strong}",
                "background_color_hover": "{tokens.colors.surface.hover}",
                "background_color_active": "{tokens.colors.primary.base}",
                "border_color_active": "{tokens.colors.primary.base}",
                "background_color_disabled": "{tokens.colors.surface.disabled}",
                "border_color_disabled": "{tokens.colors.border.disabled}",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}",
                "background_color_selected": "{tokens.colors.primary.base}",
                "border_color_selected": "{tokens.colors.primary.base}",
                "border_color_invalid": "{tokens.colors.danger.base}",
                "box_shadow_invalid": "{tokens.colors.danger.focus_ring}"
            }
        }
    elif comp in ["badge", "tag", "toast", "alert"]:
        base["border_radius"] = rules.get("btn_rad", "{tokens.radius.sm}")
        variants = {
            "subtle": {
                "background_color": "{tokens.colors.surface.variant}",
                "text_color": "{tokens.colors.text.default}",
                "border_color": "{tokens.colors.border.default}"
            },
            "solid": {
                "background_color": "{tokens.colors.surface.default}",
                "text_color": "{tokens.colors.text.default}",
                "border_color": "{tokens.colors.border.strong}"
            },
            "success_subtle": {
                "background_color": "{tokens.colors.success.surface}",
                "text_color": "{tokens.colors.success.base}",
                "border_color": "{tokens.colors.success.base}"
            },
            "success_solid": {
                "background_color": "{tokens.colors.success.base}",
                "text_color": "{tokens.colors.success.on_base}",
                "border_color": "transparent"
            },
            "danger_subtle": {
                "background_color": "{tokens.colors.danger.surface}",
                "text_color": "{tokens.colors.danger.base}",
                "border_color": "{tokens.colors.danger.base}"
            },
            "danger_solid": {
                "background_color": "{tokens.colors.danger.base}",
                "text_color": "{tokens.colors.danger.on_base}",
                "border_color": "transparent"
            },
            "warning_subtle": {
                "background_color": "{tokens.colors.warning.surface}",
                "text_color": "{tokens.colors.warning.base}",
                "border_color": "{tokens.colors.warning.base}"
            },
            "warning_solid": {
                "background_color": "{tokens.colors.warning.base}",
                "text_color": "{tokens.colors.warning.on_base}",
                "border_color": "transparent"
            },
            "info_subtle": {
                "background_color": "{tokens.colors.info.surface}",
                "text_color": "{tokens.colors.info.base}",
                "border_color": "{tokens.colors.info.base}"
            },
            "info_solid": {
                "background_color": "{tokens.colors.info.base}",
                "text_color": "{tokens.colors.info.on_base}",
                "border_color": "transparent"
            }
        }
    elif comp in ["skeleton", "spinner", "progress_bar", "rating", "carousel"]:
        base["border_radius"] = "{tokens.radius.full}"
        variants = {
            "default": {
                "background_color": "{tokens.colors.surface.variant}",
                "foreground_color": "{tokens.colors.primary.base}"
            },
            "success": {
                "background_color": "{tokens.colors.surface.variant}",
                "foreground_color": "{tokens.colors.success.base}"
            },
            "error": {
                "background_color": "{tokens.colors.surface.variant}",
                "foreground_color": "{tokens.colors.danger.base}"
            }
        }
    else:
        # Default fallback for generic components like tabs, breadcrumbs, list, tree_view, box, flex, grid, container, empty_state, link etc.
        base["border_radius"] = rules.get("btn_rad", "{tokens.radius.sm}")
        variants = {
            "default": {
                "background_color": "transparent",
                "text_color": "{tokens.colors.text.default}",
                "text_color_hover": "{tokens.colors.primary.base}",
                "text_color_active": "{tokens.colors.primary.active}",
                "text_color_disabled": "{tokens.colors.text.disabled}",
                "border_color": "transparent",
                "box_shadow_focus_visible": "{tokens.colors.focus.ring}",
                "text_color_selected": "{tokens.colors.primary.base}",
                "border_bottom_selected": "{tokens.colors.primary.base}"
            }
        }
        
    return base, variants

def build():
    output_dir = "/Users/yamacozkan/Desktop/Kraftreich/Tools/Schwarzgewalt/Library/Design System"
    os.makedirs(output_dir, exist_ok=True)
    
    index_data = {
        "systemName": "Design-Systems-Index",
        "version": "1.2.0",
        "systems": {}
    }

    for index, (sys_id, sys_name, sys_desc, sys_rules) in enumerate(systems_data):
        system_filename = f"{sys_id}.json"
        system_filepath = os.path.join(output_dir, system_filename)

        system_data = {
            "systemId": sys_id,
            "name": sys_name,
            "description": sys_desc,
            "components": {}
        }
        
        for comp in components_list:
            base, variants = get_base_variants(comp, sys_rules)
            
            comp_obj = {
                "base": base,
                "variants": variants,
            }
            
            # Add sizes unless it's a structural component without textual sizing
            if comp not in ["divider"]:
                comp_obj["sizes"] = generate_sizes()
            else:
                comp_obj["sizes"] = {
                    "default": {"thickness": "{tokens.spacing.xxs}"}
                }
            system_data["components"][comp] = comp_obj
        
        # Write the individual system file
        with open(system_filepath, "w") as f:
            json.dump(system_data, f, indent=4)
            
        # Add to the index file
        index_data["systems"][sys_id] = {
            "name": sys_name,
            "description": sys_desc,
            "path": f"./Design System/{system_filename}"
        }

    # Write the index file (overwriting the old massive file)
    with open(target_file, "w") as f:
        json.dump(index_data, f, indent=4)

    print(f"Successfully generated {len(components_list)} component matrixes for {len(systems_data)} design systems.")
    print(f"Split completed. Index file is at {target_file}")

if __name__ == "__main__":
    build()
