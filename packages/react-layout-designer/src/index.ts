// Component
export { LayoutDesigner } from './components/LayoutDesigner.js';
export type {
  LayoutAction,
  LayoutChangeMeta,
  LayoutDesignerProps,
} from './components/LayoutDesigner.js';
export type { LayoutDesignerClassNames, LayoutDesignerSlot } from './components/types.js';

// History
export { useLayoutHistory } from './hooks/useLayoutHistory.js';
export type {
  HistoryChangeMeta,
  LayoutHistory,
  LayoutHistoryControls,
  UseLayoutHistoryOptions,
} from './hooks/useLayoutHistory.js';

// Labels (i18n)
export { defaultLabels } from './labels.js';
export type { DesignerLabels } from './labels.js';

// Theming
export {
  darkTheme,
  densityPresets,
  lightTheme,
  themeToCssVars,
  tokenSpecs,
} from './theme/tokens.js';
export type {
  Density,
  LayoutDesignerTheme,
  ThemeToken,
  ThemeValues,
  TokenSpec,
} from './theme/tokens.js';
export { LayoutDesignerThemeProvider } from './theme/ThemeProvider.js';
export { useLayoutDesignerTheme } from './theme/context.js';
export type { ColorScheme, LayoutDesignerThemeOptions } from './theme/context.js';

// Model
export {
  createLayout,
  indexOf,
  insertStaticAfter,
  isLayoutEqual,
  isLocked,
  isValid,
  moveBy,
  normalizeOrders,
  orderedKeys,
  removeSection,
  reorder,
  setAlign,
  setHeading,
  setHeight,
  setShow,
  setText,
  setType,
  sortByOrder,
  syncWithDefinitions,
  toggle,
  uniqueKey,
  validate,
} from './model/layout.js';
export {
  HEADING_MAX,
  HEIGHT_MAX_MM,
  HEIGHT_MIN_MM,
  SECTION_KEY_PATTERN,
  TEXT_MAX,
} from './model/constants.js';
export {
  alignSchema,
  layoutSchema,
  layoutSectionDefinitionSchema,
  layoutSectionSchema,
  printSettingsSchema,
  sectionTypeSchema,
  targetSchema,
  targetSettingsSchema,
} from './model/schema.js';
export type {
  Align,
  IssueCode,
  IssueSeverity,
  LayoutIssue,
  LayoutSection,
  LayoutSectionDefinition,
  PrintSettings,
  SectionType,
  Target,
  TargetSettings,
} from './model/types.js';
