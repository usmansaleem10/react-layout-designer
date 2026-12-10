/**
 * Every string the designer renders. Pass a partial object to `labels` to translate
 * or reword; anything missing falls back to these English defaults.
 */
export interface DesignerLabels {
  toolbar: string;
  targetGroup: string;
  targetPrint: string;
  targetUi: string;
  undo: string;
  redo: string;
  reset: string;
  resetHint: string;
  unsaved: string;
  noChanges: string;
  sections: string;
  hiddenCount: (count: number) => string;
  preview: string;
  previewPrintCaption: string;
  previewUiCaption: string;
  previewEmpty: string;
  previewOverflow: string;
  noSampleData: string;
  shortcutHint: string;
  dragHandle: (heading: string) => string;
  show: (heading: string) => string;
  locked: string;
  alignGroup: (heading: string) => string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  minHeight: (heading: string) => string;
  minHeightPlaceholder: string;
  mm: string;
  heightError: string;
  details: (heading: string) => string;
  moreOptions: (heading: string) => string;
  moveUp: string;
  moveDown: string;
  moveToTop: string;
  moveToBottom: string;
  addTextBelow: string;
  remove: string;
  staticMeta: string;
  paediatricMeta: string;
  hiddenMeta: string;
  headingField: string;
  headingPlaceholder: string;
  contentField: string;
  typeDynamic: string;
  typeStatic: string;
  textField: string;
  textPlaceholder: string;
  characterCount: (count: number, max: number) => string;
  lockedTypeHint: string;
  customTypeHint: string;
  newSectionHeading: string;
  emptyTitle: string;
  emptyBody: string;
  issuesTitle: (errors: number, warnings: number) => string;
  screenReaderInstructions: string;
  pickedUp: (heading: string, position: number, total: number) => string;
  movedOver: (heading: string, position: number, total: number) => string;
  dropped: (heading: string, position: number, total: number) => string;
  cancelled: (heading: string) => string;
  moved: (heading: string, position: number, total: number) => string;
}

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

export const defaultLabels: DesignerLabels = {
  toolbar: 'Layout tools',
  targetGroup: 'Layout for',
  targetPrint: 'On paper',
  targetUi: 'On screen',
  undo: 'Undo',
  redo: 'Redo',
  reset: 'Reset',
  resetHint: 'Discard unsaved changes',
  unsaved: 'Unsaved changes',
  noChanges: 'No changes',
  sections: 'Sections',
  hiddenCount: (count) => `${count} hidden`,
  preview: 'Preview',
  previewPrintCaption: 'A4, 15 mm margins',
  previewUiCaption: 'As shown in the app',
  previewEmpty: 'Every section is hidden.',
  previewOverflow: 'Continues on the next page',
  noSampleData: 'No sample data',
  shortcutHint: 'Drag the handle, or press Alt + Arrow keys on a row, to reorder.',
  dragHandle: (heading) => `Drag to reorder ${heading}`,
  show: (heading) => `Show ${heading}`,
  locked: 'Always shown',
  alignGroup: (heading) => `Alignment for ${heading}`,
  alignLeft: 'Align left',
  alignCenter: 'Align centre',
  alignRight: 'Align right',
  minHeight: (heading) => `Minimum height on paper for ${heading}, in millimetres`,
  minHeightPlaceholder: 'auto',
  mm: 'mm',
  heightError: 'Enter a whole number from 1 to 200, or leave it empty.',
  details: (heading) => `Edit ${heading}`,
  moreOptions: (heading) => `More actions for ${heading}`,
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveToTop: 'Move to top',
  moveToBottom: 'Move to bottom',
  addTextBelow: 'Add text section below',
  remove: 'Remove section',
  staticMeta: 'Fixed text',
  paediatricMeta: 'Paediatric only',
  hiddenMeta: 'Hidden',
  headingField: 'Printed heading',
  headingPlaceholder: 'No heading',
  contentField: 'Content',
  typeDynamic: 'Document data',
  typeStatic: 'Fixed text',
  textField: 'Text to print',
  textPlaceholder: 'For example: Valid for 30 days. Not valid for controlled drugs.',
  characterCount: (count, max) => `${count} / ${max}`,
  lockedTypeHint: 'Locked sections always show document data.',
  customTypeHint: 'Added sections hold fixed text.',
  newSectionHeading: 'Note',
  emptyTitle: 'No sections to arrange',
  emptyBody: 'This document type has no layout sections yet.',
  issuesTitle: (errors, warnings) =>
    [
      errors > 0 ? `${errors} ${plural(errors, 'problem', 'problems')} to fix` : '',
      warnings > 0 ? `${warnings} ${plural(warnings, 'warning', 'warnings')}` : '',
    ]
      .filter(Boolean)
      .join(', '),
  screenReaderInstructions:
    'To pick up a section, press Space or Enter on its drag handle. Use the Up and Down arrow keys to move it, Space or Enter to drop it, or Escape to cancel. You can also press Alt with Up or Down on any control in a row to move that row.',
  pickedUp: (heading, position, total) =>
    `Picked up ${heading}. It is in position ${position} of ${total}.`,
  movedOver: (heading, position, total) => `${heading} moved to position ${position} of ${total}.`,
  dropped: (heading, position, total) => `${heading} dropped in position ${position} of ${total}.`,
  cancelled: (heading) => `Reordering cancelled. ${heading} returned to its place.`,
  moved: (heading, position, total) => `${heading} moved to position ${position} of ${total}.`,
};
