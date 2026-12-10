import { Monitor, Printer, Redo2, RotateCcw, Undo2 } from 'lucide-react';
import { ToggleGroup } from 'radix-ui';
import type { LayoutHistoryControls } from '../hooks/useLayoutHistory.js';
import type { DesignerLabels } from '../labels.js';
import { cn } from '../lib/cn.js';
import type { Target } from '../model/types.js';
import { Hint } from './ui/Hint.js';
import { IconButton } from './ui/IconButton.js';
import { focusRing, outlineButton, touchTarget } from './ui/styles.js';

interface ToolbarProps {
  target: Target;
  onTargetChange: (target: Target) => void;
  labels: DesignerLabels;
  history: LayoutHistoryControls | undefined;
  dirty: boolean | undefined;
  onReset: (() => void) | undefined;
  shortcutModifier: string;
  className: string | undefined;
}

const targets = [
  { value: 'print', Icon: Printer, label: 'targetPrint' },
  { value: 'ui', Icon: Monitor, label: 'targetUi' },
] as const;

export function Toolbar({
  target,
  onTargetChange,
  labels,
  history,
  dirty,
  onReset,
  shortcutModifier,
  className,
}: ToolbarProps) {
  return (
    <div
      role="toolbar"
      aria-label={labels.toolbar}
      className={cn(
        'rld:flex rld:flex-wrap rld:items-center rld:gap-2 rld:border-b rld:border-border rld:px-(--rld-panel-padding) rld:py-2',
        className,
      )}
    >
      <ToggleGroup.Root
        type="single"
        value={target}
        onValueChange={(value) => {
          if (value === 'print' || value === 'ui') onTargetChange(value);
        }}
        aria-label={labels.targetGroup}
        className="rld:inline-flex rld:h-(--rld-control-size) rld:items-center rld:rounded-md rld:bg-muted rld:p-0.5"
      >
        {targets.map(({ value, Icon, label }) => (
          <ToggleGroup.Item
            key={value}
            value={value}
            className={cn(
              'rld:inline-flex rld:h-full rld:items-center rld:gap-1.5 rld:rounded-sm rld:px-3 rld:font-medium rld:text-muted-foreground',
              'rld:hover:text-foreground rld:data-[state=on]:bg-card rld:data-[state=on]:text-foreground rld:data-[state=on]:shadow-card',
              'rld:motion-safe:transition-colors rld:motion-safe:duration-(--rld-motion-duration)',
              focusRing,
              touchTarget,
            )}
          >
            <Icon className="rld:size-4" aria-hidden />
            {labels[label]}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>

      <div className="rld:ms-auto rld:flex rld:items-center rld:gap-1">
        {dirty !== undefined && (
          <span
            role="status"
            className="rld:me-2 rld:inline-flex rld:items-center rld:gap-1.5 rld:text-xs rld:text-muted-foreground"
          >
            <span
              aria-hidden
              className={cn(
                'rld:size-1.5 rld:rounded-full',
                dirty ? 'rld:bg-primary' : 'rld:bg-input',
              )}
            />
            {dirty ? labels.unsaved : labels.noChanges}
          </span>
        )}
        {history && (
          <>
            <IconButton
              label={labels.undo}
              hint={`${labels.undo} (${shortcutModifier}+Z)`}
              aria-keyshortcuts={`${shortcutModifier === '⌘' ? 'Meta' : 'Control'}+Z`}
              disabled={!history.canUndo}
              onClick={history.undo}
            >
              <Undo2 className="rld:size-4 rld:rtl:-scale-x-100" aria-hidden />
            </IconButton>
            <IconButton
              label={labels.redo}
              hint={`${labels.redo} (Shift+${shortcutModifier}+Z)`}
              aria-keyshortcuts={`Shift+${shortcutModifier === '⌘' ? 'Meta' : 'Control'}+Z`}
              disabled={!history.canRedo}
              onClick={history.redo}
            >
              <Redo2 className="rld:size-4 rld:rtl:-scale-x-100" aria-hidden />
            </IconButton>
          </>
        )}
        {onReset && (
          <Hint label={labels.resetHint}>
            <button
              type="button"
              className={cn(outlineButton, 'rld:ms-1')}
              disabled={dirty === false}
              onClick={onReset}
            >
              <RotateCcw className="rld:size-3.5 rld:rtl:-scale-x-100" aria-hidden />
              {labels.reset}
            </button>
          </Hint>
        )}
      </div>
    </div>
  );
}
