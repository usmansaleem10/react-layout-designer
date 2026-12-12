import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { insertStaticAfter, orderedKeys, setType } from '../model/layout.js';
import type { LayoutSection } from '../model/types.js';
import { definitions, keysOf, makeLayout } from '../test/fixtures.js';
import { Harness } from '../test/Harness.js';
import { LayoutDesigner } from './LayoutDesigner.js';

const rowOrder = () =>
  within(screen.getByRole('list', { name: 'Sections' }))
    .getAllByRole('listitem')
    .map((item) => item.querySelector('[data-section-key]')?.getAttribute('data-section-key'));

const previewOrder = () =>
  Array.from(document.querySelectorAll('[data-preview-key]')).map((el) =>
    el.getAttribute('data-preview-key'),
  );

function setup(props: Parameters<typeof Harness>[0] = {}) {
  const user = userEvent.setup();
  const onLayout = vi.fn<(sections: LayoutSection[]) => void>();
  const utils = render(<Harness onLayout={onLayout} {...props} />);
  const last = () => onLayout.mock.lastCall?.[0] ?? [];
  return { user, onLayout, last, ...utils };
}

describe('LayoutDesigner', () => {
  it('renders one row per section in order, with preview sections', () => {
    setup();
    expect(rowOrder()).toEqual(['patient', 'vitals', 'growth', 'medicines', 'advice']);
    expect(previewOrder()).toEqual(['patient', 'vitals', 'growth', 'medicines', 'advice']);
    expect(screen.getByRole('button', { name: 'Drag to reorder Vitals' })).toBeInTheDocument();
    expect(screen.getByText('Paediatric only')).toBeInTheDocument();
    expect(screen.getByText('Hamza Ali')).toBeInTheDocument();
  });

  it('hides an optional section on the current target and removes it from the preview', async () => {
    const { user, last } = setup();
    const toggle = screen.getByRole('switch', { name: 'Show Vitals' });
    expect(toggle).toBeChecked();

    await user.click(toggle);

    expect(screen.getByRole('switch', { name: 'Show Vitals' })).not.toBeChecked();
    const vitals = last().find((s) => s.key === 'vitals');
    expect(vitals?.print.show).toBe(false);
    expect(vitals?.ui.show).toBe(true);
    expect(previewOrder()).not.toContain('vitals');
    expect(screen.getByText('1 hidden', { exact: false })).toBeInTheDocument();
  });

  it('keeps locked sections visible and explains why', async () => {
    const { user, onLayout } = setup();
    const toggle = screen.getByRole('switch', { name: 'Show Patient details' });

    expect(toggle).toBeDisabled();
    expect(toggle).toHaveAccessibleDescription('Always shown. Required to identify the patient.');
    expect(
      screen.getByRole('img', { name: 'Always shown: Required to identify the patient.' }),
    ).toBeInTheDocument();

    await user.click(toggle);
    expect(onLayout).not.toHaveBeenCalled();
    expect(toggle).toBeChecked();
  });

  it('changes alignment for the current target only', async () => {
    const { user, last } = setup();
    const group = screen.getByRole('radiogroup', { name: 'Alignment for Advice' });

    await user.click(within(group).getByRole('radio', { name: 'Align right' }));

    expect(within(group).getByRole('radio', { name: 'Align right' })).toBeChecked();
    expect(last().find((s) => s.key === 'advice')?.print.align).toBe('right');
    expect(last().find((s) => s.key === 'advice')?.ui.align).toBe('left');
    const preview = document.querySelector<HTMLElement>('[data-preview-key="advice"]');
    expect(preview?.style.textAlign).toBe('right');
  });

  it('reorders with Alt+Arrow on a focused row and keeps focus on the control', async () => {
    const { user, last } = setup();
    const handle = screen.getByRole('button', { name: 'Drag to reorder Vitals' });
    handle.focus();

    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(rowOrder()).toEqual(['patient', 'growth', 'vitals', 'medicines', 'advice']);
    expect(orderedKeys(last(), 'print')).toEqual([
      'patient',
      'growth',
      'vitals',
      'medicines',
      'advice',
    ]);
    expect(previewOrder()).toEqual(['patient', 'growth', 'vitals', 'medicines', 'advice']);
    expect(screen.getByRole('button', { name: 'Drag to reorder Vitals' })).toHaveFocus();
    expect(screen.getByText('Vitals moved to position 3 of 5.')).toBeInTheDocument();

    await user.keyboard('{Alt>}{ArrowUp}{ArrowUp}{ArrowUp}{/Alt}');
    expect(rowOrder()[0]).toBe('vitals');
    // On-screen order is independent.
    expect(orderedKeys(last(), 'ui')).toEqual([
      'patient',
      'vitals',
      'growth',
      'medicines',
      'advice',
    ]);
  });

  it('reorders the on-screen layout after switching target', async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole('radio', { name: 'On screen' }));
    expect(screen.queryByRole('textbox', { name: /Minimum height/ })).not.toBeInTheDocument();
    expect(screen.getByTestId('screen-preview')).toBeInTheDocument();

    screen.getByRole('switch', { name: 'Show Advice' }).focus();
    await user.keyboard('{Alt>}{ArrowUp}{/Alt}');
    expect(orderedKeys(last(), 'ui').slice(-2)).toEqual(['advice', 'medicines']);
    expect(orderedKeys(last(), 'print').at(-1)).toBe('advice');
  });

  it('undoes and redoes with the toolbar and keyboard shortcuts', async () => {
    const { user } = setup({ withHistory: true });
    const undo = screen.getByRole('button', { name: 'Undo' });
    const redo = screen.getByRole('button', { name: 'Redo' });
    expect(undo).toBeDisabled();

    await user.click(screen.getByRole('switch', { name: 'Show Vitals' }));
    expect(within(screen.getByRole('toolbar')).getByRole('status')).toHaveTextContent(
      'Unsaved changes',
    );

    await user.click(undo);
    expect(screen.getByRole('switch', { name: 'Show Vitals' })).toBeChecked();
    expect(within(screen.getByRole('toolbar')).getByRole('status')).toHaveTextContent('No changes');

    await user.click(redo);
    expect(screen.getByRole('switch', { name: 'Show Vitals' })).not.toBeChecked();

    screen.getByRole('button', { name: 'Drag to reorder Advice' }).focus();
    await user.keyboard('{Control>}z{/Control}');
    expect(screen.getByRole('switch', { name: 'Show Vitals' })).toBeChecked();
    await user.keyboard('{Control>}{Shift>}z{/Shift}{/Control}');
    expect(screen.getByRole('switch', { name: 'Show Vitals' })).not.toBeChecked();
  });

  it('resets to the baseline', async () => {
    const { user } = setup({ withHistory: true });
    const reset = screen.getByRole('button', { name: 'Reset' });
    expect(reset).toBeDisabled();
    await user.click(screen.getByRole('switch', { name: 'Show Advice' }));
    await user.click(reset);
    expect(screen.getByRole('switch', { name: 'Show Advice' })).toBeChecked();
    expect(reset).toBeDisabled();
  });

  it('validates the minimum height input and only commits valid values', async () => {
    const { user, last, onLayout } = setup();
    const input = screen.getByRole('textbox', {
      name: 'Minimum height on paper for Advice, in millimetres',
    });

    await user.type(input, '300');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(
      'Enter a whole number from 1 to 200, or leave it empty.',
    );
    expect(last().find((s) => s.key === 'advice')?.print.heightMm).toBe(30);

    await user.clear(input);
    await user.type(input, '45');
    expect(input).toBeValid();
    expect(last().find((s) => s.key === 'advice')?.print.heightMm).toBe(45);
    expect(onLayout).toHaveBeenCalled();
  });

  it('edits a static section in the details area and shows validation warnings', async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole('button', { name: 'Edit Advice' }));
    const details = screen.getByRole('group', { name: 'Edit Advice' });

    await user.click(within(details).getByRole('radio', { name: 'Fixed text' }));
    expect(
      screen.getByText('This static section has no text, so it prints only its heading.'),
    ).toBeInTheDocument();

    await user.type(within(details).getByRole('textbox', { name: 'Text to print' }), 'Rest well');
    expect(last().find((s) => s.key === 'advice')?.text).toBe('Rest well');
    expect(within(screen.getByTestId('paper-page')).getByText('Rest well')).toBeInTheDocument();
    expect(screen.queryByText(/has no text/)).not.toBeInTheDocument();
  });

  it('does not let a locked section become static', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Edit Patient details' }));
    const details = screen.getByRole('group', { name: 'Edit Patient details' });
    expect(within(details).getByRole('radio', { name: 'Fixed text' })).toBeDisabled();
    expect(
      within(details).getByText('Locked sections always show document data.'),
    ).toBeInTheDocument();
  });

  it('moves, adds and removes sections from the row menu', async () => {
    const { user, last } = setup();
    await user.click(screen.getByRole('button', { name: 'More actions for Advice' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Move to top' }));
    expect(rowOrder()[0]).toBe('advice');

    await user.click(screen.getByRole('button', { name: 'More actions for Advice' }));
    expect(screen.getByRole('menuitem', { name: 'Move up' })).toHaveAttribute('data-disabled');
    expect(screen.queryByRole('menuitem', { name: 'Remove section' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Add text section below' }));
    expect(rowOrder().slice(0, 2)).toEqual(['advice', 'note']);
    expect(last().find((s) => s.key === 'note')?.type).toBe('static');

    await user.click(screen.getByRole('button', { name: 'More actions for Note' }));
    await user.click(screen.getByRole('menuitem', { name: 'Remove section' }));
    expect(rowOrder()).not.toContain('note');
  });

  it('shows layout-wide validation problems', () => {
    const broken = makeLayout().map((s) =>
      s.key === 'advice' ? { ...s, ui: { ...s.ui, order: 9 } } : s,
    );
    render(<LayoutDesigner definitions={definitions} value={broken} onChange={() => undefined} />);
    expect(screen.getByRole('alert')).toHaveTextContent('1 problem to fix');
    expect(screen.getByRole('alert')).toHaveTextContent('Orders for screen must run 1 to 5');
  });

  it('shows an error on a locked section that bad data made static', () => {
    const value = setType(makeLayout(), 'patient', 'static');
    render(<LayoutDesigner definitions={definitions} value={value} onChange={() => undefined} />);
    expect(screen.getByText(/Patient details cannot be static/)).toBeInTheDocument();
  });

  it('renders an empty state without definitions', () => {
    render(<LayoutDesigner definitions={[]} value={[]} onChange={() => undefined} />);
    expect(screen.getByText('No sections to arrange')).toBeInTheDocument();
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument();
  });

  it('applies labels, direction, theme tokens, scheme, density and class names', () => {
    render(
      <LayoutDesigner
        definitions={definitions}
        value={makeLayout()}
        onChange={() => undefined}
        dir="rtl"
        labels={{ targetPrint: 'کاغذ پر', show: (heading) => `دکھائیں ${heading}` }}
        theme={{ colorPrimary: 'rebeccapurple', radius: '2px' }}
        colorScheme="dark"
        density="compact"
        classNames={{ root: 'host-root', row: 'host-row' }}
      />,
    );
    const root = screen.getByRole('region', { name: 'Layout designer' });
    expect(root).toHaveAttribute('dir', 'rtl');
    expect(root).toHaveAttribute('data-rld-scheme', 'dark');
    expect(root).toHaveAttribute('data-rld-density', 'compact');
    expect(root).toHaveClass('rld-root', 'host-root');
    expect(root.style.getPropertyValue('--rld-color-primary')).toBe('rebeccapurple');
    expect(root.style.getPropertyValue('--rld-radius')).toBe('2px');
    expect(screen.getByRole('radio', { name: 'کاغذ پر' })).toBeInTheDocument();
    expect(screen.getByRole('switch', { name: 'دکھائیں Vitals' })).toBeInTheDocument();
    expect(document.querySelectorAll('.host-row')).toHaveLength(5);
    expect(screen.getByTestId('paper-page')).toHaveAttribute('dir', 'rtl');
  });

  it('uses renderSectionPreview before sample data', () => {
    render(
      <LayoutDesigner
        dir="rtl"
        documentDir="ltr"
        definitions={definitions}
        value={makeLayout()}
        onChange={() => undefined}
        defaultTarget="ui"
        sampleData={{ vitals: 'from sample data' }}
        renderSectionPreview={(section, target) =>
          section.key === 'advice' ? `custom ${target}` : undefined
        }
      />,
    );
    expect(screen.getByText('custom ui')).toBeInTheDocument();
    expect(screen.getByTestId('screen-preview')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByText('from sample data')).toBeInTheDocument();
    expect(screen.getAllByText('No sample data').length).toBeGreaterThan(0);
  });

  it('replaces the built-in preview with renderPreview, given the current layout and target', async () => {
    const { user } = setup({
      renderPreview: (sections, target) => (
        <p data-testid="host-preview">{`${target}: ${orderedKeys(sections, target).join(' ')}`}</p>
      ),
    });
    const preview = within(screen.getByRole('region', { name: 'Preview' })).getByTestId(
      'host-preview',
    );
    expect(preview).toHaveTextContent('print: patient vitals growth medicines advice');
    expect(screen.queryByTestId('paper-page')).not.toBeInTheDocument();

    screen.getByRole('switch', { name: 'Show Vitals' }).focus();
    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(preview).toHaveTextContent('print: patient growth vitals medicines advice');

    await user.click(screen.getByRole('radio', { name: 'On screen' }));
    expect(preview).toHaveTextContent('ui: patient vitals growth medicines advice');
    expect(screen.queryByTestId('screen-preview')).not.toBeInTheDocument();
  });

  it('gives renderPreview the projected order while a row is dragged', async () => {
    const { user, onLayout } = setup({
      renderPreview: (sections, target) => (
        <p data-testid="host-preview">{orderedKeys(sections, target).join(' ')}</p>
      ),
    });
    // jsdom has no layout: stack the rows so the keyboard sensor can find the next one.
    const rect = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        // The row itself, anything inside it, or a wrapper around it (its list item, the overlay).
        const row = this.closest('[data-section-key]') ?? this.querySelector('[data-section-key]');
        const index = keysOf(makeLayout()).indexOf(row?.getAttribute('data-section-key') ?? '');
        return new DOMRect(0, Math.max(index, 0) * 50, 300, 50);
      });
    try {
      screen.getByRole('button', { name: 'Drag to reorder Vitals' }).focus();
      await user.keyboard('[Space]');
      await screen.findByText('Vitals moved to position 2 of 5.');
      await user.keyboard('{ArrowDown}');
      await waitFor(() => {
        expect(screen.getByTestId('host-preview')).toHaveTextContent(
          'patient growth vitals medicines advice',
        );
      });
      expect(onLayout).not.toHaveBeenCalled();

      await user.keyboard('{Escape}');
      await waitFor(() => {
        expect(screen.getByTestId('host-preview')).toHaveTextContent(
          'patient vitals growth medicines advice',
        );
      });
    } finally {
      rect.mockRestore();
    }
  });

  it('does not offer new sections when allowCustomSections is false, but can remove old ones', async () => {
    const initial = insertStaticAfter(makeLayout(), 'advice', 'Note').sections;
    const { user, last } = setup({ allowCustomSections: false, initial });

    await user.click(screen.getByRole('button', { name: 'More actions for Advice' }));
    expect(await screen.findByRole('menuitem', { name: 'Move to top' })).toBeInTheDocument();
    expect(
      screen.queryByRole('menuitem', { name: 'Add text section below' }),
    ).not.toBeInTheDocument();
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'More actions for Note' }));
    await user.click(await screen.findByRole('menuitem', { name: 'Remove section' }));
    expect(keysOf(last())).toEqual(keysOf(makeLayout()));
  });

  it('supports a controlled target', async () => {
    const user = userEvent.setup();
    const onTargetChange = vi.fn();
    render(
      <LayoutDesigner
        definitions={definitions}
        value={makeLayout()}
        onChange={() => undefined}
        target="ui"
        onTargetChange={onTargetChange}
      />,
    );
    await user.click(screen.getByRole('radio', { name: 'On paper' }));
    expect(onTargetChange).toHaveBeenCalledWith('print');
    expect(screen.getByRole('radio', { name: 'On screen' })).toBeChecked();
  });
});
