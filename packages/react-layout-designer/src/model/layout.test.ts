import { describe, expect, it } from 'vitest';
import { definitions, makeLayout } from '../test/fixtures.js';
import {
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
} from './layout.js';
import type { LayoutSection } from './types.js';

const codes = (sections: LayoutSection[]) => validate(sections, definitions).map((i) => i.code);

describe('createLayout', () => {
  it('creates one visible, left-aligned dynamic section per definition in order', () => {
    const layout = createLayout(definitions);
    expect(layout.map((s) => s.key)).toEqual([
      'patient',
      'vitals',
      'growth',
      'medicines',
      'advice',
    ]);
    expect(layout[0]).toEqual({
      key: 'patient',
      heading: 'Patient details',
      type: 'dynamic',
      text: '',
      ui: { show: true, order: 1, align: 'left' },
      print: { show: true, order: 1, align: 'left', heightMm: null },
    });
    expect(validate(layout, definitions)).toEqual([]);
  });
});

describe('sortByOrder / orderedKeys', () => {
  it('sorts by the target order and keeps array order on ties', () => {
    const layout = makeLayout().map((s, i) => ({ ...s, ui: { ...s.ui, order: i < 2 ? 9 : 1 } }));
    expect(orderedKeys(layout, 'ui')).toEqual([
      'growth',
      'medicines',
      'advice',
      'patient',
      'vitals',
    ]);
    expect(sortByOrder(layout, 'print').map((s) => s.key)).toEqual(
      orderedKeys(makeLayout(), 'print'),
    );
  });
});

describe('reorder', () => {
  it('moves a section to a new index and keeps orders contiguous', () => {
    const next = reorder(makeLayout(), 'print', 'advice', 0);
    expect(orderedKeys(next, 'print')).toEqual([
      'advice',
      'patient',
      'vitals',
      'growth',
      'medicines',
    ]);
    expect(next.map((s) => s.print.order).sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('does not touch the other target', () => {
    const before = makeLayout();
    const next = reorder(before, 'print', 'patient', 4);
    expect(orderedKeys(next, 'ui')).toEqual(orderedKeys(before, 'ui'));
  });

  it('clamps out-of-range indexes', () => {
    expect(orderedKeys(reorder(makeLayout(), 'ui', 'vitals', 99), 'ui').at(-1)).toBe('vitals');
    expect(orderedKeys(reorder(makeLayout(), 'ui', 'vitals', -3), 'ui')[0]).toBe('vitals');
  });

  it('returns the same array for unknown keys or no-op moves', () => {
    const layout = makeLayout();
    expect(reorder(layout, 'ui', 'nope', 0)).toBe(layout);
    expect(reorder(layout, 'ui', 'vitals', 1)).toBe(layout);
  });

  it('does not mutate its input', () => {
    const layout = makeLayout();
    const snapshot = structuredClone(layout);
    reorder(layout, 'ui', 'advice', 0);
    expect(layout).toEqual(snapshot);
  });
});

describe('moveBy / indexOf', () => {
  it('moves up and down by a delta', () => {
    const layout = makeLayout();
    expect(indexOf(moveBy(layout, 'ui', 'growth', -1), 'ui', 'growth')).toBe(1);
    expect(indexOf(moveBy(layout, 'ui', 'growth', 2), 'ui', 'growth')).toBe(4);
  });

  it('is a no-op at the edges and for unknown keys', () => {
    const layout = makeLayout();
    expect(moveBy(layout, 'ui', 'patient', -1)).toBe(layout);
    expect(moveBy(layout, 'ui', 'advice', 1)).toBe(layout);
    expect(moveBy(layout, 'ui', 'nope', 1)).toBe(layout);
    expect(indexOf(layout, 'ui', 'nope')).toBe(-1);
  });
});

describe('normalizeOrders', () => {
  it('repairs gaps and duplicates while keeping relative order', () => {
    const layout = makeLayout().map((s, i) => ({
      ...s,
      ui: { ...s.ui, order: [10, 10, 3, 50, 7][i] ?? 0 },
      print: { ...s.print, order: [2, 4, 6, 8, 10][i] ?? 0 },
    }));
    const next = normalizeOrders(layout);
    expect(orderedKeys(next, 'ui')).toEqual(['growth', 'advice', 'patient', 'vitals', 'medicines']);
    expect(next.map((s) => s.ui.order)).toEqual([3, 4, 1, 5, 2]);
    expect(next.map((s) => s.print.order)).toEqual([1, 2, 3, 4, 5]);
  });

  it('can limit itself to one target and returns the same array when already normal', () => {
    const layout = makeLayout();
    expect(normalizeOrders(layout)).toBe(layout);
    const broken = layout.map((s) => ({ ...s, ui: { ...s.ui, order: s.ui.order * 2 } }));
    const onlyPrint = normalizeOrders(broken, 'print');
    expect(onlyPrint.map((s) => s.ui.order)).toEqual([2, 4, 6, 8, 10]);
  });
});

describe('setShow / toggle', () => {
  it('hides and shows an optional section per target', () => {
    const hidden = toggle(makeLayout(), 'print', 'vitals', definitions);
    expect(hidden.find((s) => s.key === 'vitals')?.print.show).toBe(false);
    expect(hidden.find((s) => s.key === 'vitals')?.ui.show).toBe(true);
    const shown = toggle(hidden, 'print', 'vitals', definitions);
    expect(shown.find((s) => s.key === 'vitals')?.print.show).toBe(true);
  });

  it('never hides a locked section', () => {
    const layout = makeLayout();
    expect(toggle(layout, 'print', 'patient', definitions)).toBe(layout);
    expect(setShow(layout, 'ui', 'medicines', false, definitions)).toBe(layout);
  });

  it('allows showing a locked section that was hidden by bad data', () => {
    const layout = makeLayout().map((s) =>
      s.key === 'patient' ? { ...s, ui: { ...s.ui, show: false } } : s,
    );
    expect(
      toggle(layout, 'ui', 'patient', definitions).find((s) => s.key === 'patient')?.ui.show,
    ).toBe(true);
  });

  it('is a no-op for unknown keys and unchanged values', () => {
    const layout = makeLayout();
    expect(toggle(layout, 'ui', 'nope')).toBe(layout);
    expect(setShow(layout, 'ui', 'vitals', true)).toBe(layout);
  });
});

describe('setAlign', () => {
  it('changes alignment on one target only', () => {
    const next = setAlign(makeLayout(), 'print', 'advice', 'right');
    const advice = next.find((s) => s.key === 'advice');
    expect(advice?.print.align).toBe('right');
    expect(advice?.ui.align).toBe('left');
  });

  it('returns the same array when nothing changes', () => {
    const layout = makeLayout();
    expect(setAlign(layout, 'ui', 'advice', 'left')).toBe(layout);
  });
});

describe('setHeight', () => {
  it.each([
    [40, 40],
    [0, 1],
    [-5, 1],
    [250, 200],
    [12.6, 13],
  ])('stores %s mm as %s mm', (input, expected) => {
    expect(
      setHeight(makeLayout(), 'advice', input).find((s) => s.key === 'advice')?.print.heightMm,
    ).toBe(expected);
  });

  it('clears the height with null or non-finite values', () => {
    const withHeight = setHeight(makeLayout(), 'advice', 30);
    expect(
      setHeight(withHeight, 'advice', null).find((s) => s.key === 'advice')?.print.heightMm,
    ).toBeNull();
    expect(
      setHeight(withHeight, 'advice', Number.NaN).find((s) => s.key === 'advice')?.print.heightMm,
    ).toBeNull();
  });
});

describe('setType / setText / setHeading', () => {
  it('makes an optional section static and back', () => {
    const next = setType(makeLayout(), 'advice', 'static', definitions);
    expect(next.find((s) => s.key === 'advice')?.type).toBe('static');
    expect(
      setType(next, 'advice', 'dynamic', definitions).find((s) => s.key === 'advice')?.type,
    ).toBe('dynamic');
  });

  it('never makes a locked section static', () => {
    const layout = makeLayout();
    expect(setType(layout, 'patient', 'static', definitions)).toBe(layout);
  });

  it('updates text and heading', () => {
    let next = setText(makeLayout(), 'advice', 'Drink plenty of fluids.');
    next = setHeading(next, 'advice', 'Instructions');
    const advice = next.find((s) => s.key === 'advice');
    expect(advice?.text).toBe('Drink plenty of fluids.');
    expect(advice?.heading).toBe('Instructions');
    expect(setHeading(next, 'advice', 'Instructions')).toBe(next);
    expect(setText(next, 'advice', 'Drink plenty of fluids.')).toBe(next);
  });
});

describe('isLocked', () => {
  it('reads the lock from definitions', () => {
    expect(isLocked(definitions, 'patient')).toBe(true);
    expect(isLocked(definitions, 'advice')).toBe(false);
    expect(isLocked(definitions, 'unknown')).toBe(false);
  });
});

describe('uniqueKey / insertStaticAfter / removeSection', () => {
  it('generates keys that are not used yet', () => {
    const layout = makeLayout();
    expect(uniqueKey(layout, 'note')).toBe('note');
    expect(uniqueKey(layout, 'vitals')).toBe('vitals_2');
  });

  it('inserts a static section after the anchor on both targets', () => {
    const layout = reorder(makeLayout(), 'ui', 'vitals', 4);
    const { sections, key } = insertStaticAfter(layout, 'vitals');
    expect(key).toBe('note');
    expect(orderedKeys(sections, 'print')).toEqual([
      'patient',
      'vitals',
      'note',
      'growth',
      'medicines',
      'advice',
    ]);
    expect(orderedKeys(sections, 'ui').slice(-2)).toEqual(['vitals', 'note']);
    expect(sections.find((s) => s.key === 'note')?.type).toBe('static');

    const second = insertStaticAfter(sections, 'note');
    expect(second.key).toBe('note_2');
  });

  it('appends when the anchor does not exist', () => {
    const { sections, key } = insertStaticAfter(makeLayout(), 'missing', 'Footer');
    expect(orderedKeys(sections, 'print').at(-1)).toBe(key);
    expect(sections.find((s) => s.key === key)?.heading).toBe('Footer');
  });

  it('removes a section and closes the gap', () => {
    const { sections } = insertStaticAfter(makeLayout(), 'patient');
    const next = removeSection(sections, 'note');
    expect(next).toHaveLength(5);
    expect(validate(next, definitions)).toEqual([]);
    expect(removeSection(next, 'note')).toBe(next);
  });
});

describe('syncWithDefinitions', () => {
  it('appends missing definitions and re-shows locked sections', () => {
    const partial = normalizeOrders(
      makeLayout()
        .filter((s) => s.key !== 'advice')
        .map((s) =>
          s.key === 'patient'
            ? { ...s, type: 'static' as const, print: { ...s.print, show: false } }
            : s,
        ),
    );
    const next = syncWithDefinitions(partial, definitions);
    expect(orderedKeys(next, 'print').at(-1)).toBe('advice');
    const patient = next.find((s) => s.key === 'patient');
    expect(patient?.type).toBe('dynamic');
    expect(patient?.print.show).toBe(true);
    expect(validate(next, definitions)).toEqual([]);
  });
});

describe('isLayoutEqual', () => {
  it('compares structurally and ignores array order', () => {
    const layout = makeLayout();
    expect(isLayoutEqual(layout, [...layout].reverse())).toBe(true);
    expect(isLayoutEqual(layout, layout.slice(1))).toBe(false);
    expect(isLayoutEqual(layout, setAlign(layout, 'ui', 'advice', 'center'))).toBe(false);
    const renamed = layout.map((s) => (s.key === 'advice' ? { ...s, key: 'other' } : s));
    expect(isLayoutEqual(layout, renamed)).toBe(false);
  });
});

describe('validate', () => {
  it('accepts a default layout', () => {
    expect(validate(makeLayout(), definitions)).toEqual([]);
    expect(isValid([])).toBe(true);
  });

  it('flags invalid and duplicate keys', () => {
    const layout = makeLayout();
    const first = layout[0]!;
    const bad = [
      ...layout,
      {
        ...first,
        key: 'Bad-Key',
        ui: { ...first.ui, order: 6 },
        print: { ...first.print, order: 6 },
      },
    ];
    expect(codes(bad)).toContain('invalid_key');
    const dup = [
      ...layout,
      { ...first, ui: { ...first.ui, order: 6 }, print: { ...first.print, order: 6 } },
    ];
    expect(codes(dup)).toContain('duplicate_key');
  });

  it('flags heading, text and height problems', () => {
    let layout = setHeading(makeLayout(), 'advice', 'x'.repeat(81));
    layout = setType(layout, 'growth', 'static');
    layout = layout.map((s) =>
      s.key === 'medicines'
        ? { ...s, text: 'y'.repeat(1001), print: { ...s.print, heightMm: 500 } }
        : s,
    );
    const issues = validate(layout, definitions);
    expect(issues.map((i) => i.code)).toEqual(
      expect.arrayContaining([
        'heading_too_long',
        'static_text_empty',
        'text_too_long',
        'height_out_of_range',
      ]),
    );
    expect(issues.find((i) => i.code === 'static_text_empty')?.severity).toBe('warning');
    expect(isValid(issues)).toBe(false);
    expect(isValid(issues.filter((i) => i.severity === 'warning'))).toBe(true);
  });

  it('requires a heading only for sections without a definition', () => {
    const { sections, key } = insertStaticAfter(setHeading(makeLayout(), 'vitals', ''), 'advice');
    const issues = validate(setHeading(sections, key, ' '), definitions);
    expect(issues.filter((i) => i.code === 'heading_required').map((i) => i.key)).toEqual([key]);
  });

  it('flags locked sections that are hidden or static', () => {
    const layout = makeLayout().map((s) =>
      s.key === 'patient' ? { ...s, type: 'static' as const, ui: { ...s.ui, show: false } } : s,
    );
    const issues = validate(layout, definitions);
    expect(
      issues
        .filter((i) => i.key === 'patient' && i.severity === 'error')
        .map((i) => [i.code, i.target]),
    ).toEqual([
      ['locked_hidden', 'ui'],
      ['locked_static', null],
    ]);
  });

  it('flags non-contiguous orders per target', () => {
    const layout = makeLayout().map((s) =>
      s.key === 'advice' ? { ...s, ui: { ...s.ui, order: 9 } } : s,
    );
    const issues = validate(layout, definitions);
    expect(issues).toEqual([
      expect.objectContaining({ code: 'order_not_contiguous', target: 'ui', key: null }),
    ]);
  });

  it('flags dynamic sections without a definition and definitions without a section', () => {
    const layout = normalizeOrders(
      makeLayout()
        .filter((s) => s.key !== 'advice')
        .concat({ ...makeLayout()[0]!, key: 'mystery', heading: 'Mystery' }),
    );
    expect(codes(layout)).toEqual(['unknown_dynamic', 'missing_definition']);
    // Without definitions, unknown keys are allowed.
    expect(validate(layout)).toEqual([]);
  });
});
