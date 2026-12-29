<!-- ---metadata---
name: schwarzgewalt
description: >
  Figma-native design automation platform that generates token-based design
  systems, component libraries, visual schematics, treatment styles, product
  screens, and imported custom components through deterministic React and
  TypeScript pipelines.
license: Proprietary - All Rights Reserved
metadata:
  author: Kraftreich
  version: "6.0"
  stack: React 19, TypeScript 5.9, Vite 7, Tailwind CSS v4, Vitest
  status: active
  last-updated: 2026-05-26
compatibility: Requires Node.js 20+, Figma Desktop, and the FigmaKraftwerk plugin bridge.
-->

# Schwarzgewalt

**Figma-native design system and product design automation by Kraftreich.**

Schwarzgewalt turns structured design decisions into working Figma systems. It creates variables, schematics, token-bound component sets, visual treatments, product screens, and custom imported components without hand-building the same design system foundations again and again.

> Choose the design direction. Connect Figma. Let the engine build the system.

---

## Generated Output

These are generated Kraftreich design-system artifacts produced for the Schwarzgewalt workflow: cover, system overview, foundation schematics, and component tier boards.

![Kraftreich Design System cover](assets/kraftreich-design-system/cover.png)

![Kraftreich Design System overview](assets/kraftreich-design-system/overview.png)

![Color system schematic](assets/kraftreich-design-system/color-system-schematic.png)

![Typography schematic](assets/kraftreich-design-system/typography-schematic.png)

![Grid system schematic](assets/kraftreich-design-system/grid-system-schematic.png)

![Interactive component tier](assets/kraftreich-design-system/tier-1-interactive-components.png)

![Feedback and navigation component tier](assets/kraftreich-design-system/tier-4-feedback-navigation.png)

---

## What Schwarzgewalt Builds

Schwarzgewalt is organized around three production surfaces:

| Surface | Output |
| --- | --- |
| **Design System** | Variables, schematics, component sets, treatments, anatomy, and token manifests |
| **Product Design** | Token-bound product screens generated from the active design system and selected components |
| **Custom Component** | Imported HTML/CSS components converted into Figma nodes, variants, aliases, and design-system bindings |

The application connects to Figma Desktop through the FigmaKraftwerk plugin bridge and executes deterministic scripts against the Figma Plugin API. The browser UI controls the workflow; Figma receives exact build operations.

Companion bridge repository: [FigmaKraftwerk-Public](https://github.com/TheIrrelevant/FigmaKraftwerk-Public).

---

## Core Workflow

### 1. Figma Connection

The first step connects Schwarzgewalt to a live Figma Desktop session.

- Starts the local FigmaKraftwerk bridge.
- Joins the plugin channel from the Figma plugin UI.
- Loads available Figma fonts from the active file.
- Unlocks the build steps only after the channel is valid.

### 2. Design System Generation

The design-system wizard moves through six phases:

| Phase | Purpose |
| --- | --- |
| **Overview** | Select the design direction and target system rules |
| **Color** | Configure primary, secondary, accent, neutral, and semantic palettes |
| **Typography** | Select available Figma fonts and generate type scales |
| **Spacing** | Define spacing, sizing, radius, grid, and indentation logic |
| **Components** | Choose the component sets to build |
| **Generation** | Create variables, schematics, components, anatomy, token manifests, and treatments |

Generated output includes:

- **Design variables** grouped into Figma-friendly paths for color, typography, spacing, sizing, shape, opacity, icon, accessibility, and utility roles.
- **Visual schematics** for color, typography, elevation, grid, iconography, and indentation.
- **38 token-bound component sets** across seven dependency tiers.
- **Treatment styles** for Flat, Soft, Glassmorphism, and Neumorphism surfaces.
- **Anatomy pages** that document component structure directly inside Figma.
- **Token manifests** used by downstream design automation and custom component binding.

### 3. Product Design Automation

The product design workflow turns the generated design system into usable screens.

- Supports web, app, desktop, and custom-component product types.
- Creates Figma pages and root frames for one-page or multi-page products.
- Executes section templates sequentially inside the selected frame.
- Resolves local variables, text styles, icons, and components from the active Figma file.
- Hydrates placeholder frames into real design-system component instances.
- Preserves layout sizing intent while replacing placeholders with imported components.

This lets Schwarzgewalt move from foundation generation to screen composition without leaving Figma.

### 4. Custom Component Import

The custom component workflow imports standalone HTML/CSS components into Figma and adapts them to the active design system.

| Phase | What Happens |
| --- | --- |
| **Details** | Paste or author the component HTML and CSS |
| **Builder** | Preview the component, detect colors/text/elevation, and map values to design-system tokens and styles |
| **Content** | Build the component in Figma through the deterministic walker pipeline |

The custom component engine:

- Captures DOM structure from an isolated preview iframe.
- Detects state branches such as hover, focus, active, disabled, checked, and selected.
- Emits a single Figma component or a multi-state component set.
- Converts CSS fills, typography, shadows, gradients, SVGs, opacity, transforms, and layout into Figma nodes.
- Binds supported properties to local variables and text styles.
- Creates aliases for reusable design-system mappings.
- Builds each imported component on a fresh Figma page for review.

---

## Deterministic Architecture

Schwarzgewalt is not a runtime image generator and it does not ask a model to improvise Figma code during execution. The product uses pre-built TypeScript pipelines that translate explicit user choices into repeatable Figma operations.

Same inputs produce the same structure:

- same variable paths
- same component hierarchy
- same variant naming
- same token bindings
- same exported documentation

AI-assisted development shaped the tool, but the running product is deterministic software.

---

## Engine Map

```text
src/
|-- components/
|   |-- StepMcp.tsx                  # FigmaKraftwerk connection and channel join
|   |-- StepDesignSystem.tsx         # Design-system wizard shell
|   |-- StepProductDesign.tsx        # Product design and custom component workflow
|   `-- CustomComponent/             # HTML/CSS import UI, preview, build panels
|-- engine/
|   |-- DesignSystem/                # Variables, schematics, components, anatomy, export
|   |-- ProductDesign/               # Page/frame executor, templates, runtime bindings
|   |-- CustomComponent/             # Walker, CSS parser, Figma emitter, alias binding
|   |-- Style/                       # Surface treatments and treatment-aware discovery
|   `-- figma/                       # Shared Figma script helpers
|-- core/
|   |-- tokens/                      # Token builders, registries, component token maps
|   |-- theming/                     # Color and theme utilities
|   `-- validation/                  # Wizard and phase validation
`-- types/                           # Wizard, product, component, token, and Figma types
```

Supporting libraries live in `Library/`:

- `Library/Design System/` - rule definitions for major design systems.
- `Library/Component Anatomy/` - structural component definitions.
- `Library/Component Tokens/` - per-component token references.
- `Library/Product Design/` - product design templates and section logic.
- `Library/Style/` - treatment and visual style resources.

---

## Component Library

Schwarzgewalt builds 38 components across seven dependency tiers.

| Tier | Components |
| --- | --- |
| **Foundation** | Avatar, Badge, Divider, Spinner, Skeleton, ProgressBar, Tag |
| **Interactive** | Button, IconButton, Link, Switch, ToggleButton |
| **Selection** | Checkbox, Radio |
| **Input** | TextInput, PasswordInput, TextArea, Range |
| **Composite** | Tooltip, Popover, Alert, Flag, EmptyState, Breadcrumb, Tabs, Stepper, Pagination, AvatarGroup, InlineMessage, Card, ScrollIndicator |
| **Complex** | Dialog, Select, Menu |
| **Layout** | AppBar, Sidebar, Navbar |

Component builders run by tier so dependencies can be created in the right order. Existing complete component pages can be skipped, and incomplete pages are cleaned before rebuilds.

---

## Treatment Styles

Treatments apply visual language to generated components through surface roles, not manual per-component overrides.

| Treatment | Character |
| --- | --- |
| **Flat** | Clean baseline with no added elevation |
| **Soft** | Subtle depth, rounded surfaces, quiet shadows |
| **Glassmorphism** | Frosted fills, blur, gradient strokes, translucent depth |
| **Neumorphism** | Layered highlights and shadows for sculpted surfaces |

Surface roles keep behavior consistent across the library:

| Role | Applied To |
| --- | --- |
| **none** | Divider, Spinner, Link |
| **inline** | Badge, Tag |
| **control** | Button, Checkbox, Switch |
| **contained** | Alert, Flag, Dialog |
| **overlay** | Tooltip, Popover, Menu |
| **persistent** | AppBar, Sidebar |

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3003`, connect Figma Desktop through the FigmaKraftwerk plugin channel, then walk through the wizard.

### Prerequisites

- Node.js 20+
- Figma Desktop
- FigmaKraftwerk plugin bridge

### Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Run TypeScript checks and create a production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run Vitest with coverage |

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 |
| Language | TypeScript 5.9 |
| Bundler | Vite 7 |
| Styling | Tailwind CSS v4 |
| Testing | Vitest |
| Figma Runtime | Figma Plugin API through FigmaKraftwerk |
| Bridge | Local WebSocket channel exposed by `vite-plugin-figma-bridge.ts` |
| Typography | Warbler + Avenir |

---

## Career Summary

Schwarzgewalt is a design automation platform for Figma. It demonstrates AI-assisted product development, deterministic design-system generation, token architecture, component automation, product screen composition, and custom component import from HTML/CSS into token-bound Figma structures.

---

## License

Proprietary - All Rights Reserved.
