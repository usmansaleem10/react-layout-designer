import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { ToggleGroup } from 'radix-ui';
import type { DesignerLabels } from '../labels.js';
import { cn } from '../lib/cn.js';
import type { Align } from '../model/types.js';
import { Hint } from './ui/Hint.js';
import { focusRing, touchTarget } from './ui/styles.js';

interface AlignControlProps {
  value: Align;
  onChange: (align: Align) => void;
  heading: string;
  labels: DesignerLabels;
}

const options = [
  { value: 'left', Icon: AlignLeft, label: 'alignLeft' },
  { value: 'center', Icon: AlignCenter, label: 'alignCenter' },
  { value: 'right', Icon: AlignRight, label: 'alignRight' },
] as const;

/**
 * Three-way alignment toggle. Alignment is physical (left edge of the paper), so the
 * group is always laid out left to right, even in right-to-left interfaces.
 */
export function AlignControl({ value, onChange, heading, labels }: AlignControlProps) {
  return (
    <ToggleGroup.Root
      type="single"
      dir="ltr"
      value={value}
      onValueChange={(next) => {
        if (next === 'left' || next === 'center' || next === 'right') onChange(next);
      }}
      aria-label={labels.alignGroup(heading)}
      className="rld:inline-flex rld:shrink-0 rld:items-center rld:rounded-md rld:border rld:border-border rld:bg-muted rld:p-0.5"
    >
      {options.map(({ value: option, Icon, label }) => (
        <Hint key={option} label={labels[label]}>
          <ToggleGroup.Item
            value={option}
            aria-label={labels[label]}
            // Not data-state: the tooltip trigger around this button overwrites it.
            className={cn(
              'rld:inline-flex rld:size-6 rld:items-center rld:justify-center rld:rounded-sm rld:text-muted-foreground',
              'rld:hover:text-foreground rld:aria-checked:bg-card rld:aria-checked:text-foreground rld:aria-checked:shadow-card',
              'rld:motion-safe:transition-colors rld:motion-safe:duration-(--rld-motion-duration)',
              focusRing,
              touchTarget,
            )}
          >
            <Icon className="rld:size-3.5" aria-hidden />
          </ToggleGroup.Item>
        </Hint>
      ))}
    </ToggleGroup.Root>
  );
}
