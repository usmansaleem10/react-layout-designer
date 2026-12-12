import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronRight, GripVertical, Lock } from 'lucide-react';
import { useId, useState, type CSSProperties, type KeyboardEvent, type Ref } from 'react';
import { cn } from '../lib/cn.js';
import { AlignControl } from './AlignControl.js';
import { HeightInput } from './HeightInput.js';
import { SectionDetails } from './SectionDetails.js';
import { SectionRowMenu } from './SectionRowMenu.js';
import type { RowContext, RowModel } from './types.js';
import { Hint } from './ui/Hint.js';
import { IconButton } from './ui/IconButton.js';
import { focusRing, touchTarget } from './ui/styles.js';
import { Switch } from './ui/Switch.js';

interface HandleProps {
  ref?: Ref<HTMLButtonElement>;
  attributes?: DraggableAttributes;
  listeners?: DraggableSyntheticListeners;
}

export interface SectionRowViewProps extends RowModel, RowContext {
  handle?: HandleProps;
  /** Rendered inside the drag overlay: no interaction, no ids. */
  overlay?: boolean;
  /** The slot left behind while the row is being dragged. */
  placeholder?: boolean;
  highlighted?: boolean;
}

const meta =
  'rld:inline-flex rld:items-center rld:rounded-sm rld:bg-muted rld:px-1.5 rld:text-[0.6875rem] rld:leading-5 rld:font-medium rld:text-muted-foreground';

/** One compact, presentational row. Wrapped by `SortableSectionRow` for drag and drop. */
export function SectionRowView(props: SectionRowViewProps) {
  const {
    section,
    definition,
    target,
    position,
    total,
    issues,
    expanded,
    labels,
    actions,
    classNames,
    allowCustomSections,
    handle,
    overlay = false,
    placeholder = false,
    highlighted = false,
  } = props;
  const id = useId();
  const lockId = `${id}-lock`;
  const detailsId = `${id}-details`;
  const heightErrorId = `${id}-height-error`;
  const [heightValid, setHeightValid] = useState(true);

  const settings = section[target];
  const lockReason = definition?.locked ?? null;
  // Defined sections are named by their stable label; the printed heading can differ.
  const heading = definition?.label ?? (section.heading.trim() || section.key);
  const hidden = !settings.show;
  const errors = issues.filter((issue) => issue.severity === 'error');
  const warnings = issues.filter((issue) => issue.severity === 'warning');

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    actions.move(section.key, event.key === 'ArrowUp' ? -1 : 1);
  };

  return (
    <div
      data-section-key={section.key}
      data-hidden={hidden || undefined}
      onKeyDown={overlay ? undefined : onKeyDown}
      onFocus={overlay ? undefined : () => actions.focusRow(section.key)}
      onBlur={
        overlay
          ? undefined
          : (event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) actions.focusRow(null);
            }
      }
      className={cn(
        'rld:@container rld:relative rld:bg-card',
        overlay && 'rld:rounded-lg rld:border rld:border-border rld:shadow-pop',
        placeholder && 'rld:bg-primary/5',
        classNames.row,
      )}
    >
      {placeholder && (
        <span
          aria-hidden
          className="rld:pointer-events-none rld:absolute rld:inset-x-2 rld:top-1/2 rld:z-10 rld:h-0.5 rld:-translate-y-1/2 rld:rounded-full rld:bg-primary"
        />
      )}
      <div
        className={cn(
          'rld:flex rld:min-h-(--rld-row-height) rld:flex-wrap rld:items-center rld:gap-x-(--rld-row-gap) rld:gap-y-1 rld:px-(--rld-row-padding-x) rld:py-1.5',
          placeholder && 'rld:opacity-0',
          highlighted && !overlay && 'rld:bg-accent/60',
        )}
      >
        <div className="rld:flex rld:min-w-0 rld:flex-1 rld:basis-48 rld:items-center rld:gap-(--rld-row-gap)">
          <button
            type="button"
            ref={handle?.ref}
            {...handle?.attributes}
            {...handle?.listeners}
            aria-label={labels.dragHandle(heading)}
            aria-describedby={handle?.attributes?.['aria-describedby']}
            tabIndex={overlay ? -1 : 0}
            className={cn(
              'rld:-ms-1.5 rld:inline-flex rld:h-8 rld:w-6 rld:shrink-0 rld:cursor-grab rld:touch-none rld:items-center rld:justify-center rld:rounded-md rld:text-muted-foreground',
              'rld:hover:bg-accent rld:hover:text-foreground rld:active:cursor-grabbing',
              focusRing,
              touchTarget,
              classNames.handle,
            )}
          >
            <GripVertical className="rld:size-4" aria-hidden />
          </button>
          <span
            className="rld:w-5 rld:shrink-0 rld:text-end rld:text-xs rld:text-muted-foreground rld:tabular-nums"
            aria-hidden
          >
            {position}
          </span>
          <div className="rld:min-w-0 rld:flex-1">
            <div className="rld:flex rld:min-w-0 rld:items-center rld:gap-1.5">
              <span
                className={cn(
                  'rld:truncate rld:font-medium',
                  hidden ? 'rld:text-muted-foreground' : 'rld:text-foreground',
                )}
              >
                {heading}
              </span>
              {lockReason !== null && (
                <Hint label={lockReason}>
                  <span
                    role="img"
                    tabIndex={overlay ? -1 : 0}
                    aria-label={`${labels.locked}: ${lockReason}`}
                    className={cn(
                      'rld:inline-flex rld:shrink-0 rld:rounded-sm rld:text-muted-foreground',
                      focusRing,
                    )}
                  >
                    <Lock className="rld:size-3.5" aria-hidden />
                  </span>
                </Hint>
              )}
            </div>
            {(section.type === 'static' || definition?.paediatricOnly === true || hidden) && (
              <div className="rld:mt-0.5 rld:flex rld:flex-wrap rld:gap-1">
                {hidden && <span className={meta}>{labels.hiddenMeta}</span>}
                {section.type === 'static' && <span className={meta}>{labels.staticMeta}</span>}
                {definition?.paediatricOnly === true && (
                  <span className={meta}>{labels.paediatricMeta}</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="rld:ms-auto rld:flex rld:items-center rld:gap-(--rld-row-gap)">
          {lockReason !== null ? (
            <Hint label={lockReason}>
              <span className="rld:inline-flex">
                <Switch
                  checked={settings.show}
                  onCheckedChange={() => undefined}
                  disabled
                  label={labels.show(heading)}
                  describedBy={overlay ? undefined : lockId}
                />
              </span>
            </Hint>
          ) : (
            <Switch
              checked={settings.show}
              onCheckedChange={(show) => actions.setShow(section.key, show)}
              label={labels.show(heading)}
            />
          )}
          <AlignControl
            value={settings.align}
            onChange={(align) => actions.setAlign(section.key, align)}
            heading={heading}
            labels={labels}
          />
          {target === 'print' && (
            <HeightInput
              value={section.print.heightMm}
              onChange={(heightMm) => actions.setHeight(section.key, heightMm)}
              heading={heading}
              labels={labels}
              errorId={heightErrorId}
              onValidityChange={setHeightValid}
            />
          )}
          <IconButton
            label={labels.details(heading)}
            aria-expanded={expanded}
            aria-controls={expanded ? detailsId : undefined}
            onClick={() => actions.toggleExpanded(section.key)}
          >
            <ChevronRight
              aria-hidden
              className={cn(
                'rld:size-4 rld:motion-safe:transition-transform rld:motion-safe:duration-(--rld-motion-duration) rld:rtl:-scale-x-100',
                expanded && 'rld:rotate-90 rld:rtl:-rotate-90',
              )}
            />
          </IconButton>
          <SectionRowMenu
            heading={heading}
            labels={labels}
            isFirst={position === 1}
            isLast={position === total}
            canAddText={allowCustomSections}
            removable={definition === undefined}
            onMove={(delta) => actions.move(section.key, delta)}
            onMoveToEdge={(edge) => actions.moveToEdge(section.key, edge)}
            onAddTextBelow={() => actions.addTextBelow(section.key)}
            onRemove={() => actions.remove(section.key)}
          />
        </div>
      </div>

      {lockReason !== null && !overlay && (
        <span id={lockId} className="rld:sr-only">
          {`${labels.locked}. ${lockReason}`}
        </span>
      )}

      {(!heightValid || errors.length > 0 || warnings.length > 0) && !overlay && (
        <ul className="rld:grid rld:gap-0.5 rld:px-(--rld-row-padding-x) rld:ps-[calc(var(--rld-row-padding-x)+2.75rem)] rld:pb-2 rld:text-xs">
          {!heightValid && (
            <li id={heightErrorId} className="rld:text-destructive">
              {labels.heightError}
            </li>
          )}
          {errors.map((issue) => (
            <li key={`${issue.code}-${issue.target ?? ''}`} className="rld:text-destructive">
              {issue.message}
            </li>
          ))}
          {warnings.map((issue) => (
            <li key={`${issue.code}-${issue.target ?? ''}`} className="rld:text-warning">
              {issue.message}
            </li>
          ))}
        </ul>
      )}

      {expanded && !overlay && <SectionDetails id={detailsId} {...props} />}
    </div>
  );
}

interface SortableSectionRowProps extends Omit<SectionRowViewProps, 'handle' | 'placeholder'> {
  reducedMotion: boolean;
}

/** A row registered with dnd-kit. The grip button is the only drag activator. */
export function SortableSectionRow({ reducedMotion, ...props }: SortableSectionRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: props.section.key });

  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition: reducedMotion ? undefined : transition,
  };

  return (
    <li ref={setNodeRef} style={style} className="rld:relative">
      <SectionRowView
        {...props}
        placeholder={isDragging}
        handle={{ ref: setActivatorNodeRef, attributes, listeners }}
      />
    </li>
  );
}
