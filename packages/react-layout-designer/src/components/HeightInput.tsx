import { useState } from 'react';
import type { DesignerLabels } from '../labels.js';
import { cn } from '../lib/cn.js';
import { HEIGHT_MAX_MM, HEIGHT_MIN_MM } from '../model/constants.js';
import { inputBase, touchTarget } from './ui/styles.js';

interface HeightInputProps {
  value: number | null;
  onChange: (heightMm: number | null) => void;
  heading: string;
  labels: DesignerLabels;
  errorId: string;
  onValidityChange: (valid: boolean) => void;
}

function parse(draft: string): number | null | undefined {
  const trimmed = draft.trim();
  if (trimmed === '') return null;
  if (!/^\d+$/.test(trimmed)) return undefined;
  const n = Number(trimmed);
  return n >= HEIGHT_MIN_MM && n <= HEIGHT_MAX_MM ? n : undefined;
}

/**
 * Minimum printed height in mm. Keeps a local draft so an invalid entry can be shown
 * and explained instead of being silently clamped; only valid values reach the model.
 */
export function HeightInput({
  value,
  onChange,
  heading,
  labels,
  errorId,
  onValidityChange,
}: HeightInputProps) {
  const [draft, setDraft] = useState(value === null ? '' : String(value));
  const [syncedValue, setSyncedValue] = useState(value);

  // Pick up outside changes (undo, reset) without an effect.
  if (value !== syncedValue) {
    setSyncedValue(value);
    setDraft(value === null ? '' : String(value));
  }

  const invalid = parse(draft) === undefined;

  return (
    <div className="rld:flex rld:shrink-0 rld:items-center rld:gap-1">
      <input
        type="text"
        inputMode="numeric"
        value={draft}
        placeholder={labels.minHeightPlaceholder}
        aria-label={labels.minHeight(heading)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const parsed = parse(next);
          onValidityChange(parsed !== undefined);
          if (parsed !== undefined && parsed !== value) {
            setSyncedValue(parsed);
            onChange(parsed);
          }
        }}
        className={cn(
          inputBase,
          touchTarget,
          'rld:h-7 rld:w-14 rld:px-2 rld:text-end rld:tabular-nums',
        )}
      />
      <span className="rld:text-xs rld:text-muted-foreground" aria-hidden>
        {labels.mm}
      </span>
    </div>
  );
}
