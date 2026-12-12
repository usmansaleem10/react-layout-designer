import type {
  Align,
  LayoutIssue,
  LayoutSection,
  LayoutSectionDefinition,
  SectionType,
  Target,
} from '../model/types.js';
import type { DesignerLabels } from '../labels.js';

/** Slots that accept extra class names through the `classNames` prop. */
export type LayoutDesignerSlot =
  | 'root'
  | 'toolbar'
  | 'panel'
  | 'list'
  | 'row'
  | 'handle'
  | 'details'
  | 'preview'
  | 'page'
  | 'screen'
  | 'previewSection'
  | 'empty';

export type LayoutDesignerClassNames = Partial<Record<LayoutDesignerSlot, string>>;

/** Everything a row can ask the designer to do. Keys identify the section. */
export interface RowActions {
  setShow: (key: string, show: boolean) => void;
  setAlign: (key: string, align: Align) => void;
  setHeight: (key: string, heightMm: number | null) => void;
  setType: (key: string, type: SectionType) => void;
  setText: (key: string, text: string) => void;
  setHeading: (key: string, heading: string) => void;
  move: (key: string, delta: number) => void;
  moveToEdge: (key: string, edge: 'top' | 'bottom') => void;
  addTextBelow: (key: string) => void;
  remove: (key: string) => void;
  toggleExpanded: (key: string) => void;
  focusRow: (key: string | null) => void;
}

export interface RowModel {
  section: LayoutSection;
  definition: LayoutSectionDefinition | undefined;
  target: Target;
  /** 1-based position in the current target. */
  position: number;
  total: number;
  issues: readonly LayoutIssue[];
  expanded: boolean;
}

export interface RowContext {
  labels: DesignerLabels;
  actions: RowActions;
  classNames: LayoutDesignerClassNames;
  /** Whether the row menu offers to add a fixed-text section. */
  allowCustomSections: boolean;
}
