// Extracted to dist/styles.css at build time; consumers import it explicitly.
import './styles.css';

// Component
export { LayoutDesigner } from './components/LayoutDesigner';
export type {
  LayoutAction,
  LayoutChangeMeta,
  LayoutDesignerProps,
} from './components/LayoutDesigner';
export type { LayoutDesignerClassNames, LayoutDesignerSlot } from './components/types';

// History
export { useLayoutHistory } from './hooks/useLayoutHistory';
export type {
  HistoryChangeMeta,
  LayoutHistory,
  LayoutHistoryControls,
  UseLayoutHistoryOptions,
} from './hooks/useLayoutHistory';

// Labels (i18n)
export { defaultLabels } from './labels';
export type { DesignerLabels } from './labels';

// Theming
export { darkTheme, densityPresets, lightTheme, themeToCssVars, tokenSpecs } from './theme/tokens';
export type {
  Density,
  LayoutDesignerTheme,
  ThemeToken,
  ThemeValues,
  TokenSpec,
} from './theme/tokens';
export { LayoutDesignerThemeProvider } from './theme/ThemeProvider';
export { useLayoutDesignerTheme } from './theme/context';
export type { ColorScheme, LayoutDesignerThemeOptions } from './theme/context';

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
} from './model/layout';
export {
  alignSchema,
  HEADING_MAX,
  HEIGHT_MAX_MM,
  HEIGHT_MIN_MM,
  layoutSchema,
  layoutSectionDefinitionSchema,
  layoutSectionSchema,
  printSettingsSchema,
  SECTION_KEY_PATTERN,
  sectionTypeSchema,
  targetSchema,
  targetSettingsSchema,
  TEXT_MAX,
} from './model/schema';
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
} from './model/types';
