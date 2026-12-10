import { ToggleGroup } from 'radix-ui';
import { useId } from 'react';
import { cn } from '../lib/cn.js';
import { HEADING_MAX, TEXT_MAX } from '../model/constants.js';
import type { RowContext, RowModel } from './types.js';
import { focusRing, inputBase } from './ui/styles.js';

interface SectionDetailsProps extends RowModel, RowContext {
  id: string;
}

const fieldLabel = 'rld:text-xs rld:font-medium rld:text-muted-foreground';

/** The expandable "more" area of a row: heading, content type and fixed text. */
export function SectionDetails({
  id,
  section,
  definition,
  labels,
  actions,
  classNames,
}: SectionDetailsProps) {
  const headingId = useId();
  const textId = useId();
  const typeHintId = useId();
  const locked = definition?.locked != null;
  const custom = definition === undefined;
  const typeHint = locked ? labels.lockedTypeHint : custom ? labels.customTypeHint : null;

  return (
    <div
      id={id}
      role="group"
      aria-label={labels.details(section.heading)}
      className={cn(
        'rld:grid rld:gap-3 rld:border-t rld:border-border rld:bg-muted/50 rld:px-(--rld-row-padding-x) rld:py-3 rld:ps-[calc(var(--rld-row-padding-x)+2.75rem)] rld:motion-safe:animate-fade-in',
        classNames.details,
      )}
    >
      <div className="rld:grid rld:gap-3 rld:@lg:grid-cols-[1fr_auto]">
        <div className="rld:grid rld:gap-1">
          <label htmlFor={headingId} className={fieldLabel}>
            {labels.headingField}
          </label>
          <input
            id={headingId}
            value={section.heading}
            maxLength={HEADING_MAX}
            placeholder={labels.headingPlaceholder}
            aria-invalid={(custom && section.heading.trim() === '') || undefined}
            onChange={(event) => actions.setHeading(section.key, event.target.value)}
            className={cn(inputBase, 'rld:h-8 rld:w-full rld:px-2.5')}
          />
        </div>
        <div className="rld:grid rld:gap-1">
          <span className={fieldLabel} id={`${typeHintId}-label`}>
            {labels.contentField}
          </span>
          <ToggleGroup.Root
            type="single"
            value={section.type}
            disabled={locked || custom}
            aria-labelledby={`${typeHintId}-label`}
            aria-describedby={typeHint ? typeHintId : undefined}
            onValueChange={(value) => {
              if (value === 'dynamic' || value === 'static') actions.setType(section.key, value);
            }}
            className="rld:inline-flex rld:h-8 rld:items-center rld:rounded-md rld:border rld:border-border rld:bg-muted rld:p-0.5"
          >
            {(['dynamic', 'static'] as const).map((type) => (
              <ToggleGroup.Item
                key={type}
                value={type}
                className={cn(
                  'rld:h-full rld:rounded-sm rld:px-2.5 rld:text-xs rld:font-medium rld:text-muted-foreground',
                  'rld:data-[state=on]:bg-card rld:data-[state=on]:text-foreground rld:data-[state=on]:shadow-card',
                  'rld:disabled:cursor-not-allowed rld:disabled:opacity-60',
                  focusRing,
                )}
              >
                {type === 'dynamic' ? labels.typeDynamic : labels.typeStatic}
              </ToggleGroup.Item>
            ))}
          </ToggleGroup.Root>
        </div>
      </div>
      {typeHint && (
        <p id={typeHintId} className="rld:-mt-1 rld:text-xs rld:text-muted-foreground">
          {typeHint}
        </p>
      )}
      {section.type === 'static' && (
        <div className="rld:grid rld:gap-1">
          <div className="rld:flex rld:items-baseline rld:justify-between">
            <label htmlFor={textId} className={fieldLabel}>
              {labels.textField}
            </label>
            <span className="rld:text-xs rld:text-muted-foreground rld:tabular-nums" aria-hidden>
              {labels.characterCount(section.text.length, TEXT_MAX)}
            </span>
          </div>
          <textarea
            id={textId}
            value={section.text}
            maxLength={TEXT_MAX}
            rows={3}
            placeholder={labels.textPlaceholder}
            onChange={(event) => actions.setText(section.key, event.target.value)}
            className={cn(inputBase, 'rld:min-h-20 rld:w-full rld:resize-y rld:px-2.5 rld:py-2')}
          />
        </div>
      )}
    </div>
  );
}
