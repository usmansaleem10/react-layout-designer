# react-layout-designer

An accessible, themeable drag-and-drop designer for document layouts in React. Users reorder, show, hide, align and size the sections of a printed document and of its on-screen view, and see the result live on a true-scale A4 page.

I built it for a white-label hospital information system, where every hospital arranges its own prescriptions and lab reports. It replaces an older screen where each row was about 380 px tall, with up/down arrow buttons, a "Mandatory" lock beside a "Show" checkbox and a separate alignment dropdown per row, and a single-column preview.

![Designer with the A4 preview, light theme](docs/screenshots/light-paper.png)

| Dark theme, teal brand                                                 | Right to left, Urdu labels, compact, plum brand                       |
| ---------------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![Dark theme with on-screen preview](docs/screenshots/dark-screen.png) | ![RTL layout with Urdu labels](docs/screenshots/rtl-compact-plum.png) |
| **Dragging: the preview follows the projected order**                  | **Row details and the row menu**                                      |
| ![A section being dragged](docs/screenshots/dragging.png)              | ![Details panel and row menu](docs/screenshots/details-and-menu.png)  |

## Features

- **Two layouts per document.** "On paper" and "On screen" each have their own order, visibility and alignment. Paper also has a minimum height per section, drawn as ruled space.
- **Fast, compact rows.** Each row is at least 52 px tall and holds a drag handle, position, name, lock, show switch, three-way alignment, minimum height, an expandable details area and one overflow menu.
- **Drag and drop that works without a mouse.** Pointer and keyboard sensors from dnd-kit, a drag overlay, a drop indicator, auto-scroll, screen-reader announcements, plus Alt+Arrow to move the focused row.
- **Locked sections.** A section can be locked with a reason. It can still be moved, but never hidden or turned into fixed text. The switch is disabled, and the reason is shown in a tooltip and linked with `aria-describedby`.
- **Live preview.** A true-aspect A4 page scaled to fit, with margins, alignment and reserved heights, or a card-style screen preview. It updates while you drag.
- **Undo and redo.** `useLayoutHistory` records changes, merges typing into single steps, and wires into the toolbar and Cmd/Ctrl+Z.
- **Pure, tested model.** Every edit is a pure function (`reorder`, `toggle`, `setAlign`, `setHeight`, `normalizeOrders`, `validate`, ...) with Zod schemas for the data contract.
- **White-label theming.** Every visual value is an `--rld-` CSS variable that falls back to shadcn/ui variables, so it matches a shadcn app with no setup. There is also a typed `theme` prop, light, dark and system schemes, two densities and slot class names.
- **Ready for other languages.** Every string can be replaced, `dir="rtl"` mirrors the layout through logical CSS properties, and `documentDir` lets an Urdu interface preview English documents.
- **No side effects on the host.** Utilities are prefixed (`rld:`), there is no preflight, the reset is scoped to `.rld-root`, and theme values are never written to `:root`.

## Quick start

```sh
pnpm add @usmansaleem10/react-layout-designer
```

React 19 is a peer dependency. dnd-kit, Radix, Zod and lucide-react come in as dependencies.

```tsx
import {
  LayoutDesigner,
  createLayout,
  useLayoutHistory,
  type LayoutSection,
  type LayoutSectionDefinition,
} from '@usmansaleem10/react-layout-designer';
import '@usmansaleem10/react-layout-designer/styles.css';

const definitions: LayoutSectionDefinition[] = [
  {
    key: 'patient',
    label: 'Patient details',
    locked: 'Required to identify the patient.',
    paediatricOnly: false,
  },
  { key: 'vitals', label: 'Vitals', locked: null, paediatricOnly: false },
  {
    key: 'medicines',
    label: 'Medicines',
    locked: 'A prescription must list its medicines.',
    paediatricOnly: false,
  },
  { key: 'advice', label: 'Advice', locked: null, paediatricOnly: false },
];

export function PrescriptionLayoutSettings({ saved }: { saved?: LayoutSection[] }) {
  const initial = saved ?? createLayout(definitions);
  const history = useLayoutHistory(initial);

  return (
    <LayoutDesigner
      definitions={definitions}
      value={history.value}
      onChange={history.set}
      history={history}
      baseline={initial}
      sampleData={{
        patient: <p>Hamza Ali · MR-00045678 · 6 y · Male · 19 kg</p>,
        medicines: <p>Azithromycin 200 mg / 5 mL · 4.75 mL once daily · 3 days</p>,
      }}
    />
  );
}
```

`onChange` gets the whole next layout, so saving is one request with the array you received. Run `validate(layout, definitions)` before saving to block invalid data.

## API

### `<LayoutDesigner>`

| Prop                                          | Type                                         | Default             | Description                                                                                                                                                                  |
| --------------------------------------------- | -------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definitions`                                 | `LayoutSectionDefinition[]`                  | required            | Sections the document type offers, with lock reasons.                                                                                                                        |
| `value`                                       | `LayoutSection[]`                            | required            | The current layout. The component is controlled.                                                                                                                             |
| `onChange`                                    | `(next, meta) => void`                       | required            | Called after every edit. `meta` has `action`, `key`, `target` and a `coalesceKey` for typing.                                                                                |
| `sampleData`                                  | `Record<string, ReactNode>`                  |                     | Preview content for dynamic sections, by key.                                                                                                                                |
| `renderSectionPreview`                        | `(section, target) => ReactNode`             |                     | Full control over a section's preview. Return `undefined` to fall back.                                                                                                      |
| `renderPreview`                               | `(sections, target) => ReactNode`            |                     | Replaces the whole built-in preview, for example with HTML your server renders. See [Your own preview](#your-own-preview).                                                   |
| `allowCustomSections`                         | `boolean`                                    | `true`              | Set to `false` when a document only accepts the sections in `definitions`. The row menu then has no "Add text section below"; existing custom sections can still be removed. |
| `baseline`                                    | `LayoutSection[]`                            |                     | The last saved layout. Turns on the dirty indicator and Reset.                                                                                                               |
| `history`                                     | `LayoutHistoryControls`                      |                     | Undo/redo controls, usually from `useLayoutHistory`. Turns on the buttons and shortcuts.                                                                                     |
| `target` / `defaultTarget` / `onTargetChange` | `'print' \| 'ui'`                            | `'print'`           | Controlled or uncontrolled target.                                                                                                                                           |
| `labels`                                      | `Partial<DesignerLabels>`                    | English             | Replace any string. Some are functions, for example `dragHandle(heading)`.                                                                                                   |
| `dir`                                         | `'ltr' \| 'rtl'`                             | `'ltr'`             | Interface direction.                                                                                                                                                         |
| `documentDir`                                 | `'ltr' \| 'rtl'`                             | `dir`               | Direction of the previewed document.                                                                                                                                         |
| `theme`                                       | `LayoutDesignerTheme`                        |                     | Token overrides, written as CSS variables on the root.                                                                                                                       |
| `colorScheme`                                 | `'inherit' \| 'light' \| 'dark' \| 'system'` | `'inherit'`         | See [Theming](#theming).                                                                                                                                                     |
| `density`                                     | `'comfortable' \| 'compact'`                 | `'comfortable'`     | Row height, padding and control size.                                                                                                                                        |
| `classNames`                                  | `Partial<Record<Slot, string>>`              |                     | Extra classes for `root`, `toolbar`, `panel`, `list`, `row`, `handle`, `details`, `preview`, `page`, `screen`, `previewSection`, `empty`.                                    |
| `aria-label`                                  | `string`                                     | `'Layout designer'` | Accessible name of the region.                                                                                                                                               |

### Your own preview

If your server already renders the document, show that instead, so the preview always matches the printout:

```tsx
<LayoutDesigner
  {...props}
  renderPreview={(sections, target) => <ServerPreview sections={sections} target={target} />}
/>
```

`sections` is the whole layout, hidden sections included. While a row is dragged it has the order the layout would get if the row were dropped, so wait for it to settle before sending a request.

### `useLayoutHistory(initial, { limit = 100 })`

Returns `{ value, set, undo, redo, reset, canUndo, canRedo, past, future }`. `set(next, { coalesceKey })` merges consecutive changes that share a key, so a typed paragraph is undone in one step. `reset(next)` replaces the value and clears history, for example after loading or saving.

### Model helpers

All of them are pure and return a new array, or the same array when nothing changed. That makes them safe in React state and cheap to compare.

| Helper                                                                 | What it does                                                      |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `createLayout(definitions)`                                            | Default layout: everything shown, in definition order.            |
| `reorder(sections, target, key, toIndex)`                              | Moves a section to a 0-based position on one target.              |
| `moveBy(sections, target, key, delta)`                                 | Moves a section up (negative) or down.                            |
| `toggle(sections, target, key, definitions)` / `setShow(...)`          | Shows or hides. Never hides a locked section.                     |
| `setAlign(sections, target, key, align)`                               | Sets `left`, `center` or `right`.                                 |
| `setHeight(sections, key, mm \| null)`                                 | Rounds and clamps to 1–200 mm. `null` clears it.                  |
| `setType`, `setText`, `setHeading`                                     | Edit content. `setType` never makes a locked section static.      |
| `insertStaticAfter`, `removeSection`                                   | Add a fixed-text section, or remove one.                          |
| `normalizeOrders(sections, target?)`                                   | Repairs gaps and duplicates to 1..n while keeping relative order. |
| `syncWithDefinitions(sections, definitions)`                           | Adds missing sections and restores locked ones.                   |
| `validate(sections, definitions)`                                      | Returns `LayoutIssue[]` with codes, severities and messages.      |
| `isValid(issues)`, `isLayoutEqual(a, b)`, `sortByOrder`, `orderedKeys` | Utilities.                                                        |

Zod schemas are exported too: `layoutSectionSchema`, `layoutSchema`, `layoutSectionDefinitionSchema` and their parts. Use them to parse API responses.

## Data model

```ts
type Align = 'left' | 'center' | 'right';
type Target = 'ui' | 'print';

interface LayoutSection {
  key: string; // /^[a-z][a-z0-9_]{0,49}$/
  heading: string; // max 80, may be empty for defined sections
  type: 'dynamic' | 'static'; // dynamic = document data, static = fixed text the hospital writes
  text: string; // printed by static sections, max 1000
  ui: { show: boolean; order: number; align: Align };
  print: { show: boolean; order: number; align: Align; heightMm: number | null }; // 1–200 mm
}

interface LayoutSectionDefinition {
  key: string;
  label: string;
  locked: string | null; // reason it can never be hidden or made static
  paediatricOnly: boolean;
}
```

`order` is 1-based and contiguous within each target. The two targets are ordered independently. Alignment is physical (paper has a left edge), so `left` stays left in right-to-left interfaces.

## Theming

Import the stylesheet once. It works with or without Tailwind in the host app.

Every visual value is a CSS custom property on `.rld-root`. In the default `inherit` scheme each colour reads the matching shadcn/ui variable first, for example `--rld-color-primary: var(--primary, oklch(0.52 0.17 258))`. A shadcn-based app therefore gets matching colours, radius and font with no configuration, including its `.dark` mode.

There are three ways to change it, from broadest to most specific:

```tsx
// 1. Plain CSS, anywhere in your app.
.rld-root { --rld-color-primary: oklch(0.55 0.1 185); --rld-radius: 0.375rem; }

// 2. A provider shared by every designer below it.
<LayoutDesignerThemeProvider theme={{ colorPrimary: 'oklch(0.55 0.1 185)' }} density="compact">
  <App />
</LayoutDesignerThemeProvider>

// 3. Props on one designer (they win over the provider).
<LayoutDesigner theme={brand} colorScheme="system" classNames={{ row: 'hover:bg-muted/40' }} ... />
```

`colorScheme` options:

- `inherit` (default): use the host's shadcn variables and follow a `.dark` or `[data-theme="dark"]` ancestor.
- `light` or `dark`: use the built-in palette whatever the host does.
- `system`: use the built-in palette and follow `prefers-color-scheme`.

`lightTheme`, `darkTheme`, `densityPresets` and `tokenSpecs` are exported, so you can build pickers or documentation from them.

### Tokens

| `theme` key              | CSS variable                     | shadcn/ui fallback     | Default (light / dark)                                                                                                                                    | Used for                                              |
| ------------------------ | -------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `colorBackground`        | `--rld-color-background`         | `--background`         | `oklch(0.985 0.002 260)` / `oklch(0.16 0.005 260)`                                                                                                        | Page background behind panels                         |
| `colorForeground`        | `--rld-color-foreground`         | `--foreground`         | `oklch(0.22 0.01 260)` / `oklch(0.94 0.004 260)`                                                                                                          | Default text                                          |
| `colorCard`              | `--rld-color-card`               | `--card`               | `oklch(1 0 0)` / `oklch(0.2 0.006 260)`                                                                                                                   | Panel and row background                              |
| `colorCardForeground`    | `--rld-color-card-foreground`    | `--card-foreground`    | `oklch(0.22 0.01 260)` / `oklch(0.94 0.004 260)`                                                                                                          | Text on panels                                        |
| `colorPopover`           | `--rld-color-popover`            | `--popover`            | `oklch(1 0 0)` / `oklch(0.22 0.007 260)`                                                                                                                  | Menu background                                       |
| `colorPopoverForeground` | `--rld-color-popover-foreground` | `--popover-foreground` | `oklch(0.22 0.01 260)` / `oklch(0.94 0.004 260)`                                                                                                          | Menu text                                             |
| `colorMuted`             | `--rld-color-muted`              | `--muted`              | `oklch(0.965 0.003 260)` / `oklch(0.24 0.007 260)`                                                                                                        | Subtle fills: segmented controls, hidden rows         |
| `colorMutedForeground`   | `--rld-color-muted-foreground`   | `--muted-foreground`   | `oklch(0.5 0.015 260)` / `oklch(0.7 0.012 260)`                                                                                                           | Secondary text and icons                              |
| `colorAccent`            | `--rld-color-accent`             | `--accent`             | `oklch(0.955 0.006 260)` / `oklch(0.27 0.009 260)`                                                                                                        | Hover background                                      |
| `colorAccentForeground`  | `--rld-color-accent-foreground`  | `--accent-foreground`  | `oklch(0.22 0.01 260)` / `oklch(0.94 0.004 260)`                                                                                                          | Text on hover background                              |
| `colorPrimary`           | `--rld-color-primary`            | `--primary`            | `oklch(0.52 0.17 258)` / `oklch(0.7 0.15 258)`                                                                                                            | Brand colour: switches, drop indicator, highlights    |
| `colorPrimaryForeground` | `--rld-color-primary-foreground` | `--primary-foreground` | `oklch(0.99 0 0)` / `oklch(0.16 0.01 260)`                                                                                                                | Text on the brand colour                              |
| `colorBorder`            | `--rld-color-border`             | `--border`             | `oklch(0.91 0.005 260)` / `oklch(0.29 0.008 260)`                                                                                                         | Hairline dividers and panel borders                   |
| `colorInput`             | `--rld-color-input`              | `--input`              | `oklch(0.86 0.007 260)` / `oklch(0.36 0.01 260)`                                                                                                          | Input borders and the off state of switches           |
| `colorRing`              | `--rld-color-ring`               | `--ring`               | `oklch(0.6 0.16 258)` / `oklch(0.72 0.14 258)`                                                                                                            | Focus ring                                            |
| `colorDestructive`       | `--rld-color-destructive`        | `--destructive`        | `oklch(0.55 0.2 27)` / `oklch(0.7 0.18 25)`                                                                                                               | Errors and destructive actions                        |
| `colorWarning`           | `--rld-color-warning`            | –                      | `oklch(0.55 0.12 70)` / `oklch(0.8 0.13 80)`                                                                                                              | Validation warnings                                   |
| `colorCanvas`            | `--rld-color-canvas`             | –                      | `var(--rld-color-muted)`                                                                                                                                  | Backdrop behind the preview page                      |
| `colorPaper`             | `--rld-color-paper`              | –                      | `oklch(1 0 0)`                                                                                                                                            | Paper in the print preview (stays white in dark mode) |
| `colorPaperForeground`   | `--rld-color-paper-foreground`   | –                      | `oklch(0.2 0.01 260)`                                                                                                                                     | Text on paper                                         |
| `colorPaperMuted`        | `--rld-color-paper-muted`        | –                      | `oklch(0.48 0.012 260)`                                                                                                                                   | Headings and labels on paper                          |
| `colorPaperRule`         | `--rld-color-paper-rule`         | –                      | `oklch(0.9 0.005 260)`                                                                                                                                    | Ruled lines marking reserved space on paper           |
| `radius`                 | `--rld-radius`                   | `--radius`             | `0.5rem`                                                                                                                                                  | Base corner radius (controls); cards use radius + 4px |
| `fontSans`               | `--rld-font-sans`                | `--font-sans`          | `Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`                                                                          | Interface font stack                                  |
| `fontSize`               | `--rld-font-size`                | –                      | `0.875rem`                                                                                                                                                | Base interface font size                              |
| `shadowCard`             | `--rld-shadow-card`              | –                      | `0 1px 2px oklch(0.2 0.01 260 / 0.05), 0 1px 3px oklch(0.2 0.01 260 / 0.06)` / `0 1px 2px oklch(0 0 0 / 0.4)`                                             | Resting elevation for cards and the paper             |
| `shadowPop`              | `--rld-shadow-pop`               | –                      | `0 10px 30px -8px oklch(0.2 0.02 260 / 0.25), 0 2px 6px oklch(0.2 0.02 260 / 0.08)` / `0 12px 32px -8px oklch(0 0 0 / 0.6), 0 2px 6px oklch(0 0 0 / 0.3)` | Elevation for menus, tooltips and the drag overlay    |
| `motionDuration`         | `--rld-motion-duration`          | –                      | `150ms`                                                                                                                                                   | Duration of hover and state transitions               |
| `rowHeight`              | `--rld-row-height`               | –                      | `3.25rem` (compact `2.5rem`)                                                                                                                              | Minimum height of a section row (density)             |
| `rowPaddingX`            | `--rld-row-padding-x`            | –                      | `0.75rem` (compact `0.5rem`)                                                                                                                              | Horizontal padding inside a row (density)             |
| `rowGap`                 | `--rld-row-gap`                  | –                      | `0.5rem` (compact `0.375rem`)                                                                                                                             | Gap between controls in a row (density)               |
| `controlSize`            | `--rld-control-size`             | –                      | `2rem` (compact `1.75rem`)                                                                                                                                | Size of icon buttons (density)                        |
| `panelPadding`           | `--rld-panel-padding`            | –                      | `1rem` (compact `0.75rem`)                                                                                                                                | Padding inside panels and the toolbar (density)       |

### How the CSS stays out of your way

- Every class carries the `rld:` prefix (Tailwind v4 `prefix(rld)`), so nothing clashes with your utilities.
- Theme values are inlined into the utilities, so no variables are written to `:root`.
- There is no preflight. A small reset is scoped to `.rld-root` with zero specificity.
- Styles live in the `components` cascade layer. Your Tailwind utilities, passed through `classNames`, override them, and so does unlayered CSS.
- Tooltips and menus portal into a node inside the root, so they inherit the theme, density and direction.

## Architecture

```
packages/react-layout-designer/src
  model/        pure helpers, constants, Zod schemas, types (no React)
  hooks/        useLayoutHistory, usePrefersReducedMotion
  theme/        token source of truth, provider; tokens.css is generated from it
  components/   LayoutDesigner, SectionRow, Toolbar, previews, small UI primitives
apps/demo       the demo site, which imports the package by name
```

- **Controlled component, pure model.** `LayoutDesigner` keeps no copy of the layout. Every interaction calls a model helper and passes the result to `onChange`. Business rules, such as "locked sections are never hidden", live in the model, so they hold even if the UI is bypassed. They are also tested without rendering anything.
- **dnd-kit sensors.** The grip button is the only drag activator: a pointer sensor with a 4 px activation distance, and a keyboard sensor with sortable coordinates. While dragging, the preview renders the projected order from `onDragOver`, so the page updates before the drop. The drag overlay is a visual copy marked `aria-hidden` and `inert`.
- **History outside the component.** Undo/redo is a small reducer hook the host owns. The designer only needs `undo`, `redo`, `canUndo` and `canRedo`. A host that already has history, such as a form library or server drafts, can pass its own.
- **Tokens from one source.** `theme/tokens.ts` defines every token, its shadcn fallback and its light and dark values. `pnpm tokens` renders `tokens.css`, and a unit test fails if the two drift apart.
- **Packaging.** ESM only, one output file per source module for tree shaking, declarations with `.js` specifiers for Node16 resolution, checked with publint and are-the-types-wrong. Importing only the model helpers costs about 1 kB (Zod stays out).

## Accessibility

- **Keyboard drag and drop.** Focus a grip, press Space or Enter to lift, use the arrow keys to move, Space or Enter to drop, Escape to cancel. Alt+Up and Alt+Down move the row from any control inside it, and focus stays where it was.
- **Announcements.** Pick-up, move, drop and cancel are announced with section names and positions ("Advice moved to position 4 of 11."). Alt+Arrow moves use a polite live region. All messages can be replaced through `labels`.
- **Names and descriptions.** Every icon-only control has an `aria-label` and a tooltip. Locked switches are disabled, with the reason in `aria-describedby`. Invalid heights get `aria-invalid` and a linked error message.
- **Focus and touch.** Visible focus rings use `--rld-color-ring`. Controls grow to 44 px on coarse pointers.
- **Motion.** Transitions use only transform, opacity and colour, last 150–300 ms, and are turned off under `prefers-reduced-motion`. That includes dnd-kit's drop animation.
- **RTL.** Layout uses logical properties (`ms-`, `pe-`, `text-start`). Direction-indicating icons flip. The alignment control stays physical on purpose.
- **Checked.** axe-core runs in the e2e suite against the light and dark themes (WCAG 2.1 A and AA).

## Design decisions and trade-offs

- **The handle is the only drag activator.** Rows are full of switches and inputs. Making the whole row draggable would fight with them and with text selection.
- **Hidden sections stay in the list, muted.** People need to find them again. Hiding a row only affects the document.
- **One overflow menu per row.** Rarely used actions (move to top or bottom, add a text section, remove) go in one menu instead of a row of buttons. Remove only appears for sections you added, and it is last and red.
- **Height drafts stay local.** The minimum-height input keeps a local draft, so an entry like "300" is shown and explained instead of quietly clamped. Only valid values reach the model. The model helper still clamps, for callers that use it directly.
- **Rows show the definition label, not the printed heading.** A hospital may print "Rx" over the medicines. The settings screen keeps calling it "Medicines", and defined sections may print with no heading at all.
- **Prefixed Tailwind instead of CSS Modules.** It keeps the source readable for Tailwind users and produces one small stylesheet (about 5 kB brotli). The cost is the `rld:` prefix in the source.
- **The paper preview is approximate.** It shows one A4 page with real proportions and margins, and flags overflow. It does not paginate. The host's print pipeline remains the source of truth.

## Testing

```sh
pnpm test        # Vitest + Testing Library, with coverage
pnpm test:e2e    # Playwright: mouse drag, keyboard drag, Alt+Arrow, undo/redo, axe scan
pnpm screenshots # regenerates docs/screenshots
```

- **Unit tests** cover every model helper (including locked rules, per-target ordering, clamping and immutability), the Zod schemas, the history hook (coalescing, limits, redo truncation) and token generation.
- **Component tests** cover show/hide, locked sections, alignment, Alt+Arrow reordering with focus kept, target switching, undo/redo by button and shortcut, reset, height validation, fixed-text editing, menu actions, validation messages, the empty state, labels, RTL, theming and the provider.
- **End-to-end tests** drag with a real mouse and check the list and the A4 preview, including the projected order mid-drag. They also cover keyboard drag, cancel, Alt+Arrow with undo, and tooltips.

## Development

```sh
pnpm install
pnpm dev          # demo with hot reload against the library source
pnpm build        # library (ESM + types + CSS), then the demo against the built package
pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e
pnpm check:package && pnpm size
```

Releases use [Changesets](https://github.com/changesets/changesets). Add one with `pnpm changeset`. On `main`, the release workflow opens a version PR and publishes to npm with provenance when it is merged.

The package scope is set in one place, `packages/react-layout-designer/package.json`. To rename it, change `name` there and update the import specifiers (`grep -r "@usmansaleem10/react-layout-designer"`).

## Roadmap

- Multi-page paper preview with page breaks and "keep together" per section.
- Section width (full or half) for two-column print layouts.
- Paper sizes other than A4 (Letter, A5) and per-document margins.
- Storybook with interaction tests for each slot.
- An optional virtualised list for documents with very many sections.

## License

MIT, Muhammad Usman Saleem
