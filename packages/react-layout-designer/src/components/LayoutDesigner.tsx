import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import { restrictToVerticalAxis, restrictToWindowEdges } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { LayoutList } from 'lucide-react';
import { Direction, Tooltip } from 'radix-ui';
import { flushSync } from 'react-dom';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { LayoutHistoryControls } from '../hooks/useLayoutHistory.js';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.js';
import { defaultLabels, type DesignerLabels } from '../labels.js';
import { cn } from '../lib/cn.js';
import { isApplePlatform, isTextField } from '../lib/platform.js';
import * as model from '../model/layout.js';
import type {
  LayoutIssue,
  LayoutSection,
  LayoutSectionDefinition,
  Target,
} from '../model/types.js';
import { mergeThemeOptions, useLayoutDesignerTheme, type ColorScheme } from '../theme/context.js';
import { themeToCssVars, type Density, type LayoutDesignerTheme } from '../theme/tokens.js';
import { PortalContainerContext } from './context.js';
import { PaperPreview, ScreenPreview, type RenderSectionPreview } from './previews.js';
import { SectionRowView, SortableSectionRow } from './SectionRow.js';
import { Toolbar } from './Toolbar.js';
import type { LayoutDesignerClassNames, RowActions } from './types.js';

export type LayoutAction =
  | 'reorder'
  | 'show'
  | 'align'
  | 'height'
  | 'type'
  | 'text'
  | 'heading'
  | 'add'
  | 'remove'
  | 'reset';

export interface LayoutChangeMeta {
  action: LayoutAction;
  /** Section that changed, or null for layout-wide changes such as reset. */
  key: string | null;
  target: Target | null;
  /** Typing changes share a key so undo history can merge them into one step. */
  coalesceKey?: string | undefined;
}

export interface LayoutDesignerProps {
  /** Sections the document type offers, with lock reasons. */
  definitions: readonly LayoutSectionDefinition[];
  /** Current layout (controlled). */
  value: readonly LayoutSection[];
  /** Called with the next layout after every edit. */
  onChange: (next: LayoutSection[], meta: LayoutChangeMeta) => void;
  /** Preview content for dynamic sections, keyed by section key. */
  sampleData?: Readonly<Record<string, ReactNode>> | undefined;
  /**
   * Full control over a section's preview body. Return `undefined` to fall back to
   * `sampleData` (dynamic) or the section text (static).
   */
  renderSectionPreview?: ((section: LayoutSection, target: Target) => ReactNode) | undefined;
  /**
   * Replaces the whole built-in preview, for example with HTML the server renders. Gets every
   * section of the layout (hidden ones included) and the current target. While a row is
   * dragged, the orders are the projected ones, so debounce any request made from it.
   */
  renderPreview?: ((sections: readonly LayoutSection[], target: Target) => ReactNode) | undefined;
  /**
   * Whether users can add their own fixed-text sections. Turn it off when the document type
   * only accepts the sections in `definitions`. Existing ones can still be removed.
   * Defaults to `true`.
   */
  allowCustomSections?: boolean | undefined;
  /** Last saved layout. Enables the dirty indicator and the Reset button. */
  baseline?: readonly LayoutSection[] | undefined;
  /** Undo/redo controls, typically from `useLayoutHistory`. Enables buttons and shortcuts. */
  history?: LayoutHistoryControls | undefined;
  /** Controlled target. */
  target?: Target | undefined;
  /** Initial target when uncontrolled. Defaults to `print`. */
  defaultTarget?: Target | undefined;
  onTargetChange?: ((target: Target) => void) | undefined;
  /** Override any user-facing string, e.g. to translate. */
  labels?: Partial<DesignerLabels> | undefined;
  /** Interface direction. Logical CSS properties make the layout mirror correctly. */
  dir?: 'ltr' | 'rtl' | undefined;
  /**
   * Direction of the document shown in the preview. Defaults to `dir`; set it when the
   * interface and the document differ, e.g. an Urdu interface printing English reports.
   */
  documentDir?: 'ltr' | 'rtl' | undefined;
  /** Token overrides written as CSS variables on the root. */
  theme?: LayoutDesignerTheme | undefined;
  colorScheme?: ColorScheme | undefined;
  density?: Density | undefined;
  /** Extra class names per slot. */
  classNames?: LayoutDesignerClassNames | undefined;
  /** Accessible name of the whole designer. */
  'aria-label'?: string | undefined;
}

type ActiveDrag = { key: string; overKey: string | null } | null;

/**
 * Drag-and-drop designer for document layouts. Controlled: it never stores the layout
 * itself, it only calls `onChange` with the result of a pure model helper.
 */
export function LayoutDesigner(props: LayoutDesignerProps) {
  const {
    definitions,
    value,
    onChange,
    sampleData,
    renderSectionPreview,
    renderPreview,
    allowCustomSections = true,
    baseline,
    history,
    defaultTarget = 'print',
    onTargetChange,
    dir = 'ltr',
    classNames = {},
  } = props;
  const documentDir = props.documentDir ?? dir;

  const labels = useMemo<DesignerLabels>(
    () => ({ ...defaultLabels, ...props.labels }),
    [props.labels],
  );
  const themeOptions = mergeThemeOptions(useLayoutDesignerTheme(), {
    theme: props.theme,
    colorScheme: props.colorScheme,
    density: props.density,
  });

  const [uncontrolledTarget, setUncontrolledTarget] = useState<Target>(defaultTarget);
  const target = props.target ?? uncontrolledTarget;
  const setTarget = (next: Target) => {
    setUncontrolledTarget(next);
    onTargetChange?.(next);
  };

  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [drag, setDrag] = useState<ActiveDrag>(null);
  const [message, setMessage] = useState('');
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const definitionByKey = useMemo(
    () => new Map(definitions.map((definition) => [definition.key, definition])),
    [definitions],
  );
  const sorted = useMemo(() => model.sortByOrder(value, target), [value, target]);
  const keys = useMemo(() => sorted.map((section) => section.key), [sorted]);
  const issues = useMemo(() => model.validate(value, definitions), [value, definitions]);
  const issuesByKey = useMemo(() => {
    const map = new Map<string, LayoutIssue[]>();
    for (const issue of issues) {
      if (issue.key === null) continue;
      if (issue.target !== null && issue.target !== target) continue;
      map.set(issue.key, [...(map.get(issue.key) ?? []), issue]);
    }
    return map;
  }, [issues, target]);
  const layoutIssues = issues.filter((issue) => issue.key === null || !keys.includes(issue.key));
  const dirty = baseline ? !model.isLayoutEqual(value, baseline) : undefined;
  const hiddenCount = sorted.filter((section) => !section[target].show).length;

  // While dragging, the preview follows the projected order, not the committed one.
  const previewSections = useMemo(() => {
    if (!drag?.overKey || drag.overKey === drag.key) return sorted;
    const from = keys.indexOf(drag.key);
    const to = keys.indexOf(drag.overKey);
    if (from === -1 || to === -1) return sorted;
    return arrayMove(sorted, from, to);
  }, [drag, keys, sorted]);

  /** The layout as it would be if the dragged row were dropped now. */
  const projectedLayout = () =>
    drag?.overKey ? model.reorder(value, target, drag.key, keys.indexOf(drag.overKey)) : value;

  const position = (key: string) => keys.indexOf(key) + 1;
  const headingOf = (key: UniqueIdentifier) => {
    const label = definitionByKey.get(String(key))?.label;
    if (label) return label;
    return value.find((s) => s.key === key)?.heading.trim() ?? String(key);
  };

  const commit = (
    next: LayoutSection[],
    action: LayoutAction,
    key: string | null,
    coalesceKey?: string,
  ) => {
    if (next === value) return;
    onChange(next, { action, key, target: key === null ? null : target, coalesceKey });
  };

  const moveTo = (key: string, toIndex: number) => {
    const next = model.reorder(value, target, key, toIndex);
    if (next === value) return;
    const focused = document.activeElement;
    // Commit synchronously so focus can be restored right away: React may move the
    // focused row's DOM node when reordering, which drops focus in some browsers.
    flushSync(() => {
      commit(next, 'reorder', key);
    });
    if (
      focused instanceof HTMLElement &&
      focused.isConnected &&
      document.activeElement !== focused
    ) {
      focused.focus();
    }
    setMessage(labels.moved(headingOf(key), model.indexOf(next, target, key) + 1, next.length));
  };

  const actions: RowActions = {
    setShow: (key, show) => {
      commit(model.setShow(value, target, key, show, definitions), 'show', key);
    },
    setAlign: (key, align) => {
      commit(model.setAlign(value, target, key, align), 'align', key);
    },
    setHeight: (key, heightMm) => {
      commit(model.setHeight(value, key, heightMm), 'height', key, `height:${key}`);
    },
    setType: (key, type) => {
      commit(model.setType(value, key, type, definitions), 'type', key);
    },
    setText: (key, text) => {
      commit(model.setText(value, key, text), 'text', key, `text:${key}`);
    },
    setHeading: (key, heading) => {
      commit(model.setHeading(value, key, heading), 'heading', key, `heading:${key}`);
    },
    move: (key, delta) => {
      moveTo(key, position(key) - 1 + delta);
    },
    moveToEdge: (key, edge) => {
      moveTo(key, edge === 'top' ? 0 : keys.length - 1);
    },
    addTextBelow: (key) => {
      const result = model.insertStaticAfter(value, key, labels.newSectionHeading);
      setExpanded((current) => new Set(current).add(result.key));
      commit(result.sections, 'add', result.key);
    },
    remove: (key) => {
      commit(model.removeSection(value, key), 'remove', key);
    },
    toggleExpanded: (key) => {
      setExpanded((current) => {
        const next = new Set(current);
        if (!next.delete(key)) next.add(key);
        return next;
      });
    },
    focusRow: setFocusedKey,
  };

  // Undo/redo shortcuts while focus is inside the designer (or nowhere in particular).
  useEffect(() => {
    if (!history) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey) return;
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'z') return;
      const active = document.activeElement;
      const inside = active === document.body || (active && rootRef.current?.contains(active));
      if (!inside || isTextField(event.target)) return;
      event.preventDefault();
      if (event.shiftKey) history.redo();
      else history.undo();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [history]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      labels.pickedUp(headingOf(active.id), position(String(active.id)), keys.length),
    onDragOver: ({ active, over }) =>
      over
        ? labels.movedOver(headingOf(active.id), position(String(over.id)), keys.length)
        : undefined,
    onDragEnd: ({ active, over }) =>
      over
        ? labels.dropped(headingOf(active.id), position(String(over.id)), keys.length)
        : labels.cancelled(headingOf(active.id)),
    onDragCancel: ({ active }) => labels.cancelled(headingOf(active.id)),
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    setDrag({ key: String(active.id), overKey: null });
  };
  const onDragOver = ({ active, over }: DragOverEvent) => {
    setDrag({ key: String(active.id), overKey: over ? String(over.id) : null });
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDrag(null);
    if (!over || active.id === over.id) return;
    commit(
      model.reorder(value, target, String(active.id), keys.indexOf(String(over.id))),
      'reorder',
      String(active.id),
    );
  };

  const renderSection: RenderSectionPreview = (section, previewTarget) => {
    const custom = renderSectionPreview?.(section, previewTarget);
    if (custom !== undefined) return custom;
    if (section.type === 'static') {
      return <p className="rld:whitespace-pre-line">{section.text}</p>;
    }
    return (
      sampleData?.[section.key] ?? (
        <p className="rld:italic rld:opacity-60">{labels.noSampleData}</p>
      )
    );
  };

  const rowModel = (section: LayoutSection, index: number) => ({
    section,
    definition: definitionByKey.get(section.key),
    target,
    position: index + 1,
    total: sorted.length,
    issues: issuesByKey.get(section.key) ?? [],
    expanded: expanded.has(section.key),
    labels,
    actions,
    classNames,
    allowCustomSections,
  });

  const activeSection = drag ? sorted.find((section) => section.key === drag.key) : undefined;
  const highlightKey = drag?.key ?? focusedKey;
  const empty = definitions.length === 0 && value.length === 0;

  const rootStyle = themeToCssVars(themeOptions.theme ?? {}) as CSSProperties;
  const scheme = themeOptions.colorScheme;

  const panel = cn(
    'rld:min-w-0 rld:overflow-hidden rld:rounded-xl rld:border rld:border-border rld:bg-card rld:text-card-foreground rld:shadow-card',
    classNames.panel,
  );

  return (
    <Direction.Provider dir={dir}>
      <Tooltip.Provider delayDuration={400} skipDelayDuration={200}>
        <PortalContainerContext.Provider value={portalContainer}>
          <div
            ref={rootRef}
            dir={dir}
            role="region"
            aria-label={props['aria-label'] ?? 'Layout designer'}
            data-rld-scheme={scheme && scheme !== 'inherit' ? scheme : undefined}
            data-rld-density={themeOptions.density ?? 'comfortable'}
            style={rootStyle}
            className={cn('rld-root rld:text-foreground', classNames.root)}
          >
            {empty ? (
              <div
                className={cn(
                  panel,
                  'rld:flex rld:flex-col rld:items-center rld:gap-2 rld:px-6 rld:py-14 rld:text-center',
                  classNames.empty,
                )}
              >
                <span className="rld:mb-1 rld:inline-flex rld:size-10 rld:items-center rld:justify-center rld:rounded-full rld:bg-muted rld:text-muted-foreground">
                  <LayoutList className="rld:size-5" aria-hidden />
                </span>
                <p className="rld:font-medium">{labels.emptyTitle}</p>
                <p className="rld:max-w-sm rld:text-muted-foreground">{labels.emptyBody}</p>
              </div>
            ) : (
              <div className="rld:@container">
                <div className="rld:grid rld:items-start rld:gap-4 rld:@5xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
                  <div className={panel}>
                    <Toolbar
                      target={target}
                      onTargetChange={setTarget}
                      labels={labels}
                      history={history}
                      dirty={dirty}
                      onReset={
                        baseline
                          ? () => commit(model.normalizeOrders([...baseline]), 'reset', null)
                          : undefined
                      }
                      shortcutModifier={isApplePlatform() ? '⌘' : 'Ctrl'}
                      className={classNames.toolbar}
                    />
                    <div className="rld:flex rld:items-baseline rld:justify-between rld:gap-2 rld:px-(--rld-panel-padding) rld:pt-3 rld:pb-2">
                      <h2 className="rld:text-xs rld:font-medium rld:text-muted-foreground">
                        {labels.sections}
                        <span className="rld:ms-1.5 rld:tabular-nums">{sorted.length}</span>
                        {hiddenCount > 0 && (
                          <span className="rld:ms-1.5">· {labels.hiddenCount(hiddenCount)}</span>
                        )}
                      </h2>
                      <p className="rld:hidden rld:text-xs rld:text-muted-foreground rld:@md:block">
                        {labels.shortcutHint}
                      </p>
                    </div>

                    {layoutIssues.length > 0 && (
                      <div
                        role="alert"
                        className="rld:mx-(--rld-panel-padding) rld:mb-2 rld:rounded-md rld:border rld:border-destructive/40 rld:bg-destructive/5 rld:px-3 rld:py-2 rld:text-xs"
                      >
                        <p className="rld:font-medium rld:text-destructive">
                          {labels.issuesTitle(
                            layoutIssues.filter((i) => i.severity === 'error').length,
                            layoutIssues.filter((i) => i.severity === 'warning').length,
                          )}
                        </p>
                        <ul className="rld:mt-1 rld:grid rld:gap-0.5 rld:text-muted-foreground">
                          {layoutIssues.map((issue) => (
                            <li key={`${issue.code}-${issue.key ?? ''}-${issue.target ?? ''}`}>
                              {issue.message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <DndContext
                      sensors={sensors}
                      collisionDetection={closestCenter}
                      modifiers={[restrictToVerticalAxis]}
                      accessibility={{
                        announcements,
                        screenReaderInstructions: { draggable: labels.screenReaderInstructions },
                      }}
                      onDragStart={onDragStart}
                      onDragOver={onDragOver}
                      onDragEnd={onDragEnd}
                      onDragCancel={() => setDrag(null)}
                    >
                      <SortableContext items={keys} strategy={verticalListSortingStrategy}>
                        <ol
                          aria-label={labels.sections}
                          className={cn(
                            'rld:max-h-[min(70dvh,52rem)] rld:divide-y rld:divide-border rld:overflow-y-auto rld:border-t rld:border-border',
                            classNames.list,
                          )}
                        >
                          {sorted.map((section, index) => (
                            <SortableSectionRow
                              key={section.key}
                              {...rowModel(section, index)}
                              reducedMotion={reducedMotion}
                              highlighted={focusedKey === section.key}
                            />
                          ))}
                        </ol>
                      </SortableContext>
                      <DragOverlay
                        modifiers={[restrictToWindowEdges]}
                        dropAnimation={
                          reducedMotion
                            ? null
                            : { duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
                        }
                      >
                        {activeSection ? (
                          // A visual copy only: screen readers follow the real row.
                          <div aria-hidden inert>
                            <SectionRowView
                              {...rowModel(activeSection, keys.indexOf(activeSection.key))}
                              overlay
                            />
                          </div>
                        ) : null}
                      </DragOverlay>
                    </DndContext>
                  </div>

                  <div
                    className={cn(panel, 'rld:@5xl:sticky rld:@5xl:top-4', classNames.preview)}
                    role="region"
                    aria-label={labels.preview}
                  >
                    <div className="rld:flex rld:items-baseline rld:justify-between rld:border-b rld:border-border rld:px-(--rld-panel-padding) rld:py-3">
                      <h2 className="rld:font-medium">{labels.preview}</h2>
                      <p className="rld:text-xs rld:text-muted-foreground">
                        {target === 'print' ? labels.previewPrintCaption : labels.previewUiCaption}
                      </p>
                    </div>
                    <div className="rld:bg-canvas rld:p-(--rld-panel-padding)">
                      {renderPreview ? (
                        renderPreview(projectedLayout(), target)
                      ) : target === 'print' ? (
                        <PaperPreview
                          sections={previewSections}
                          target={target}
                          labels={labels}
                          renderSection={renderSection}
                          highlightKey={highlightKey}
                          classNames={classNames}
                          dir={documentDir}
                        />
                      ) : (
                        <ScreenPreview
                          sections={previewSections}
                          target={target}
                          labels={labels}
                          renderSection={renderSection}
                          highlightKey={highlightKey}
                          classNames={classNames}
                          dir={documentDir}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            <p aria-live="polite" aria-atomic="true" className="rld:sr-only">
              {message}
            </p>
            <div ref={setPortalContainer} />
          </div>
        </PortalContainerContext.Provider>
      </Tooltip.Provider>
    </Direction.Provider>
  );
}
