import {
  HEADING_MAX,
  HEIGHT_MAX_MM,
  HEIGHT_MIN_MM,
  SECTION_KEY_PATTERN,
  TEXT_MAX,
} from './constants.js';
import type {
  Align,
  LayoutIssue,
  LayoutSection,
  LayoutSectionDefinition,
  SectionType,
  Target,
} from './types.js';

/*
 * Pure, immutable helpers for editing a layout. Every function returns a new array
 * (or the same array when nothing changed) and never mutates its input, so they are
 * safe to use directly in React state updates and easy to test in isolation.
 */

export const TARGETS: readonly Target[] = ['print', 'ui'];

/** Sections sorted by their order for a target. Ties keep their array order. */
export function sortByOrder(sections: readonly LayoutSection[], target: Target): LayoutSection[] {
  return sections
    .map((section, index) => ({ section, index }))
    .sort((a, b) => a.section[target].order - b.section[target].order || a.index - b.index)
    .map(({ section }) => section);
}

/** Keys in display order for a target. */
export function orderedKeys(sections: readonly LayoutSection[], target: Target): string[] {
  return sortByOrder(sections, target).map((section) => section.key);
}

function applyOrder(
  sections: readonly LayoutSection[],
  target: Target,
  keys: readonly string[],
): LayoutSection[] {
  const position = new Map(keys.map((key, index) => [key, index + 1]));
  let changed = false as boolean;
  const next = sections.map((section) => {
    const order = position.get(section.key) ?? section[target].order;
    if (order === section[target].order) return section;
    changed = true;
    return { ...section, [target]: { ...section[target], order } };
  });
  return changed ? next : (sections as LayoutSection[]);
}

/**
 * Rewrites `order` to 1..n for one target (or both when omitted), keeping the current
 * relative order. Use it to repair data from older versions or external sources.
 */
export function normalizeOrders(
  sections: readonly LayoutSection[],
  target?: Target,
): LayoutSection[] {
  const targets = target ? [target] : TARGETS;
  return targets.reduce<LayoutSection[]>(
    (acc, t) => applyOrder(acc, t, orderedKeys(acc, t)),
    sections as LayoutSection[],
  );
}

/**
 * Moves the section with `key` to `toIndex` (0-based position in the target's order).
 * The index is clamped to the list bounds. Orders for the other target are untouched.
 */
export function reorder(
  sections: readonly LayoutSection[],
  target: Target,
  key: string,
  toIndex: number,
): LayoutSection[] {
  const keys = orderedKeys(sections, target);
  const from = keys.indexOf(key);
  if (from === -1) return sections as LayoutSection[];
  const to = Math.max(0, Math.min(keys.length - 1, Math.trunc(toIndex)));
  keys.splice(from, 1);
  keys.splice(to, 0, key);
  return applyOrder(sections, target, keys);
}

/** Moves a section by `delta` positions (negative = up). */
export function moveBy(
  sections: readonly LayoutSection[],
  target: Target,
  key: string,
  delta: number,
): LayoutSection[] {
  const from = orderedKeys(sections, target).indexOf(key);
  if (from === -1) return sections as LayoutSection[];
  return reorder(sections, target, key, from + delta);
}

/** Position (0-based) of a section in a target's order, or -1. */
export function indexOf(sections: readonly LayoutSection[], target: Target, key: string): number {
  return orderedKeys(sections, target).indexOf(key);
}

function updateSection(
  sections: readonly LayoutSection[],
  key: string,
  update: (section: LayoutSection) => LayoutSection,
): LayoutSection[] {
  let changed = false as boolean;
  const next = sections.map((section) => {
    if (section.key !== key) return section;
    const updated = update(section);
    if (updated !== section) changed = true;
    return updated;
  });
  return changed ? next : (sections as LayoutSection[]);
}

function lockedReason(definitions: readonly LayoutSectionDefinition[], key: string): string | null {
  return definitions.find((definition) => definition.key === key)?.locked ?? null;
}

/** Whether a section is locked (can be moved but never hidden or made static). */
export function isLocked(definitions: readonly LayoutSectionDefinition[], key: string): boolean {
  return lockedReason(definitions, key) !== null;
}

/**
 * Shows or hides a section on one target. Hiding a locked section is a no-op,
 * so the rule holds even if a caller bypasses the disabled switch.
 */
export function setShow(
  sections: readonly LayoutSection[],
  target: Target,
  key: string,
  show: boolean,
  definitions: readonly LayoutSectionDefinition[] = [],
): LayoutSection[] {
  if (!show && isLocked(definitions, key)) return sections as LayoutSection[];
  return updateSection(sections, key, (section) =>
    section[target].show === show
      ? section
      : { ...section, [target]: { ...section[target], show } },
  );
}

/** Flips a section's visibility on one target. Locked sections stay visible. */
export function toggle(
  sections: readonly LayoutSection[],
  target: Target,
  key: string,
  definitions: readonly LayoutSectionDefinition[] = [],
): LayoutSection[] {
  const section = sections.find((s) => s.key === key);
  if (!section) return sections as LayoutSection[];
  return setShow(sections, target, key, !section[target].show, definitions);
}

export function setAlign(
  sections: readonly LayoutSection[],
  target: Target,
  key: string,
  align: Align,
): LayoutSection[] {
  return updateSection(sections, key, (section) =>
    section[target].align === align
      ? section
      : { ...section, [target]: { ...section[target], align } },
  );
}

/**
 * Sets the minimum printed height. Values are rounded and clamped to 1–200 mm;
 * `null` (or a non-finite number) clears it.
 */
export function setHeight(
  sections: readonly LayoutSection[],
  key: string,
  heightMm: number | null,
): LayoutSection[] {
  const value =
    heightMm === null || !Number.isFinite(heightMm)
      ? null
      : Math.min(HEIGHT_MAX_MM, Math.max(HEIGHT_MIN_MM, Math.round(heightMm)));
  return updateSection(sections, key, (section) =>
    section.print.heightMm === value
      ? section
      : { ...section, print: { ...section.print, heightMm: value } },
  );
}

/** Changes a section between dynamic and static. Locked sections can never be static. */
export function setType(
  sections: readonly LayoutSection[],
  key: string,
  type: SectionType,
  definitions: readonly LayoutSectionDefinition[] = [],
): LayoutSection[] {
  if (type === 'static' && isLocked(definitions, key)) return sections as LayoutSection[];
  return updateSection(sections, key, (section) =>
    section.type === type ? section : { ...section, type },
  );
}

export function setText(
  sections: readonly LayoutSection[],
  key: string,
  text: string,
): LayoutSection[] {
  return updateSection(sections, key, (section) =>
    section.text === text ? section : { ...section, text },
  );
}

export function setHeading(
  sections: readonly LayoutSection[],
  key: string,
  heading: string,
): LayoutSection[] {
  return updateSection(sections, key, (section) =>
    section.heading === heading ? section : { ...section, heading },
  );
}

/** A key based on `base` that is not used yet (`note`, `note_2`, `note_3`, ...). */
export function uniqueKey(sections: readonly LayoutSection[], base: string): string {
  const used = new Set(sections.map((section) => section.key));
  const stem = base.slice(0, 45);
  if (!used.has(stem)) return stem;
  let n = 2;
  while (used.has(`${stem}_${n}`)) n += 1;
  return `${stem}_${n}`;
}

/**
 * Inserts a new static section directly after `afterKey` on both targets.
 * Returns the new layout and the key that was created.
 */
export function insertStaticAfter(
  sections: readonly LayoutSection[],
  afterKey: string,
  heading = 'Note',
): { sections: LayoutSection[]; key: string } {
  const key = uniqueKey(sections, 'note');
  const anchor = sections.find((section) => section.key === afterKey);
  const created: LayoutSection = {
    key,
    heading,
    type: 'static',
    text: '',
    ui: { show: true, order: sections.length + 1, align: 'left' },
    print: { show: true, order: sections.length + 1, align: 'left', heightMm: null },
  };
  let next = normalizeOrders([...sections, created]);
  if (anchor) {
    for (const target of TARGETS) {
      next = reorder(next, target, key, indexOf(next, target, afterKey) + 1);
    }
  }
  return { sections: next, key };
}

/** Removes a section and closes the gap in both orders. */
export function removeSection(sections: readonly LayoutSection[], key: string): LayoutSection[] {
  if (!sections.some((section) => section.key === key)) return sections as LayoutSection[];
  return normalizeOrders(sections.filter((section) => section.key !== key));
}

/** A default layout: every definition shown, in definition order, left aligned. */
export function createLayout(definitions: readonly LayoutSectionDefinition[]): LayoutSection[] {
  return definitions.map((definition, index) => ({
    key: definition.key,
    heading: definition.label,
    type: 'dynamic',
    text: '',
    ui: { show: true, order: index + 1, align: 'left' },
    print: { show: true, order: index + 1, align: 'left', heightMm: null },
  }));
}

/**
 * Adds sections for definitions that are missing from the layout (appended, visible)
 * and forces locked sections back to visible and dynamic. Useful when definitions
 * grow after a layout was saved.
 */
export function syncWithDefinitions(
  sections: readonly LayoutSection[],
  definitions: readonly LayoutSectionDefinition[],
): LayoutSection[] {
  const present = new Set(sections.map((section) => section.key));
  const missing = createLayout(definitions.filter((definition) => !present.has(definition.key)));
  let next = [...sections];
  missing.forEach((section, index) => {
    const order = sections.length + index + 1;
    next.push({
      ...section,
      ui: { ...section.ui, order },
      print: { ...section.print, order },
    });
  });
  for (const definition of definitions) {
    if (definition.locked === null) continue;
    next = setType(next, definition.key, 'dynamic');
    for (const target of TARGETS) next = setShow(next, target, definition.key, true);
  }
  return normalizeOrders(next);
}

/** Structural equality for two layouts, ignoring array order. */
export function isLayoutEqual(a: readonly LayoutSection[], b: readonly LayoutSection[]): boolean {
  if (a.length !== b.length) return false;
  const byKey = new Map(b.map((section) => [section.key, section]));
  return a.every((left) => {
    const right = byKey.get(left.key);
    if (!right) return false;
    return (
      left.heading === right.heading &&
      left.type === right.type &&
      left.text === right.text &&
      left.ui.show === right.ui.show &&
      left.ui.order === right.ui.order &&
      left.ui.align === right.ui.align &&
      left.print.show === right.print.show &&
      left.print.order === right.print.order &&
      left.print.align === right.print.align &&
      left.print.heightMm === right.print.heightMm
    );
  });
}

/**
 * Checks a layout against the data contract and the definitions. Returns an empty
 * array when the layout can be saved. Warnings do not block saving.
 */
export function validate(
  sections: readonly LayoutSection[],
  definitions: readonly LayoutSectionDefinition[] = [],
): LayoutIssue[] {
  const issues: LayoutIssue[] = [];
  const definitionByKey = new Map(definitions.map((definition) => [definition.key, definition]));
  const seen = new Set<string>();

  const add = (issue: LayoutIssue) => issues.push(issue);

  for (const section of sections) {
    const { key } = section;
    if (!SECTION_KEY_PATTERN.test(key)) {
      add({
        code: 'invalid_key',
        severity: 'error',
        key,
        target: null,
        message: `"${key}" is not a valid key. Use lowercase letters, digits and underscores.`,
      });
    }
    if (seen.has(key)) {
      add({
        code: 'duplicate_key',
        severity: 'error',
        key,
        target: null,
        message: `The key "${key}" is used more than once.`,
      });
    }
    seen.add(key);

    const definition = definitionByKey.get(key);
    if (section.heading.trim() === '' && !definition) {
      // Defined sections are named by their label and may print without a heading.
      add({
        code: 'heading_required',
        severity: 'error',
        key,
        target: null,
        message: 'Give this section a heading so it can be identified.',
      });
    } else if (section.heading.length > HEADING_MAX) {
      add({
        code: 'heading_too_long',
        severity: 'error',
        key,
        target: null,
        message: `Keep the heading to ${HEADING_MAX} characters or fewer.`,
      });
    }

    if (section.text.length > TEXT_MAX) {
      add({
        code: 'text_too_long',
        severity: 'error',
        key,
        target: null,
        message: `Keep the text to ${TEXT_MAX} characters or fewer.`,
      });
    }
    if (section.type === 'static' && section.text.trim() === '') {
      add({
        code: 'static_text_empty',
        severity: 'warning',
        key,
        target: null,
        message: 'This static section has no text, so it prints only its heading.',
      });
    }

    const { heightMm } = section.print;
    if (
      heightMm !== null &&
      (!Number.isInteger(heightMm) || heightMm < HEIGHT_MIN_MM || heightMm > HEIGHT_MAX_MM)
    ) {
      add({
        code: 'height_out_of_range',
        severity: 'error',
        key,
        target: 'print',
        message: `Minimum height must be a whole number from ${HEIGHT_MIN_MM} to ${HEIGHT_MAX_MM} mm.`,
      });
    }

    if (definition?.locked) {
      for (const target of TARGETS) {
        if (!section[target].show) {
          add({
            code: 'locked_hidden',
            severity: 'error',
            key,
            target,
            message: `${definition.label} cannot be hidden: ${definition.locked}`,
          });
        }
      }
      if (section.type === 'static') {
        add({
          code: 'locked_static',
          severity: 'error',
          key,
          target: null,
          message: `${definition.label} cannot be static: ${definition.locked}`,
        });
      }
    }
    if (definitions.length > 0 && !definition && section.type === 'dynamic') {
      add({
        code: 'unknown_dynamic',
        severity: 'error',
        key,
        target: null,
        message: `"${key}" has no data source. Make it static or remove it.`,
      });
    }
  }

  for (const target of TARGETS) {
    const orders = sections.map((section) => section[target].order).sort((a, b) => a - b);
    if (orders.some((order, index) => order !== index + 1)) {
      add({
        code: 'order_not_contiguous',
        severity: 'error',
        key: null,
        target,
        message: `Orders for ${target === 'print' ? 'paper' : 'screen'} must run 1 to ${sections.length} without gaps or repeats.`,
      });
    }
  }

  for (const definition of definitions) {
    if (!seen.has(definition.key)) {
      add({
        code: 'missing_definition',
        severity: 'warning',
        key: definition.key,
        target: null,
        message: `${definition.label} is missing from this layout.`,
      });
    }
  }

  return issues;
}

/** True when `validate` reports no errors (warnings are allowed). */
export function isValid(issues: readonly LayoutIssue[]): boolean {
  return !issues.some((issue) => issue.severity === 'error');
}
