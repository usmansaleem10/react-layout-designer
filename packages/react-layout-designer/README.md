# @usmansaleem10/react-layout-designer

An accessible, themeable drag-and-drop designer for document layouts in React. Users reorder, show, hide, align and size the sections of a printed document and of its on-screen view, and see the result live on a true-scale A4 page. It was built for the prescription and report layouts of a white-label hospital information system.

![Designer with the A4 preview](https://raw.githubusercontent.com/usmansaleem10/react-layout-designer/main/docs/screenshots/light-paper.png)

## Install

```sh
pnpm add @usmansaleem10/react-layout-designer
```

Requires React 19.

## Usage

```tsx
import {
  LayoutDesigner,
  createLayout,
  useLayoutHistory,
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
  { key: 'advice', label: 'Advice', locked: null, paediatricOnly: false },
];

export function LayoutSettings() {
  const history = useLayoutHistory(() => createLayout(definitions));
  return (
    <LayoutDesigner
      definitions={definitions}
      value={history.value}
      onChange={history.set}
      history={history}
      sampleData={{ patient: <p>Hamza Ali · MR-00045678</p> }}
    />
  );
}
```

## Highlights

- Separate paper and screen layouts, each with its own order, visibility and alignment. Paper also has a minimum height per section.
- Locked sections can be moved but never hidden. The reason is shown in a tooltip and linked to the switch.
- Keyboard drag and drop with screen-reader announcements, Alt+Arrow reordering, and undo/redo with Cmd/Ctrl+Z.
- Pure model helpers (`reorder`, `toggle`, `setAlign`, `setHeight`, `normalizeOrders`, `validate`) and Zod schemas.
- Theming through `--rld-` CSS variables that fall back to shadcn/ui tokens. Also a `theme` prop, a provider, light, dark and system schemes, compact density and slot class names.
- Replaceable labels for translation, plus RTL support.
- No global CSS: prefixed utilities, no preflight, and everything scoped to `.rld-root`.

Full documentation, the token table and the architecture notes are in the [repository README](https://github.com/usmansaleem10/react-layout-designer#readme).

## License

MIT
