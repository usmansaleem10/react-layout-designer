/** Horizontal alignment of a section's content. Values are physical (paper has a left edge). */
export type Align = 'left' | 'center' | 'right';

/** Where a layout is rendered. Each target has its own visibility, order and alignment. */
export type Target = 'ui' | 'print';

export type SectionType = 'dynamic' | 'static';

export interface TargetSettings {
  show: boolean;
  /** 1-based position, contiguous within a target. */
  order: number;
  align: Align;
}

export interface PrintSettings extends TargetSettings {
  /** Minimum height on paper in millimetres (1–200), or null for "as tall as the content". */
  heightMm: number | null;
}

export interface LayoutSection {
  /** Stable identifier, matches /^[a-z][a-z0-9_]{0,49}$/. */
  key: string;
  /** Heading printed above the section, max 80 characters. */
  heading: string;
  /** `dynamic` sections print document data; `static` sections print fixed `text`. */
  type: SectionType;
  /** Text a static section prints, max 1000 characters. */
  text: string;
  ui: TargetSettings;
  print: PrintSettings;
}

export interface LayoutSectionDefinition {
  key: string;
  label: string;
  /** Reason the section can never be hidden or made static, or null if it is optional. */
  locked: string | null;
  paediatricOnly: boolean;
}

export type IssueSeverity = 'error' | 'warning';

export type IssueCode =
  | 'invalid_key'
  | 'duplicate_key'
  | 'heading_required'
  | 'heading_too_long'
  | 'text_too_long'
  | 'static_text_empty'
  | 'height_out_of_range'
  | 'order_not_contiguous'
  | 'locked_hidden'
  | 'locked_static'
  | 'unknown_dynamic'
  | 'missing_definition';

export interface LayoutIssue {
  code: IssueCode;
  severity: IssueSeverity;
  /** Section the issue belongs to, or null for layout-wide issues. */
  key: string | null;
  target: Target | null;
  message: string;
}
