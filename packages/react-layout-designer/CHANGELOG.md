# @usmansaleem10/react-layout-designer

## 0.1.0

### Minor Changes

- Initial release.
  - `LayoutDesigner`: controlled drag-and-drop designer for document sections with separate
    paper and screen layouts, locked sections, alignment, minimum printed height, fixed-text
    sections and a live A4 or on-screen preview.
  - Keyboard reordering (dnd-kit keyboard sensor and Alt+Arrow), screen-reader announcements,
    RTL support and fully replaceable labels.
  - `useLayoutHistory` for undo and redo with coalesced typing steps.
  - Pure model helpers (`reorder`, `toggle`, `setAlign`, `setHeight`, `normalizeOrders`,
    `validate` and more) and Zod schemas for the data contract.
  - Theming through `--rld-` CSS variables that fall back to shadcn/ui tokens, a `theme`
    prop, `LayoutDesignerThemeProvider`, light, dark and system colour schemes, two
    densities and slot class names.
