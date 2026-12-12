import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Ellipsis,
  TextCursorInput,
  Trash2,
} from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import type { ReactNode } from 'react';
import type { DesignerLabels } from '../labels.js';
import { cn } from '../lib/cn.js';
import { usePortalContainer } from './context.js';
import { Hint } from './ui/Hint.js';
import { iconButton } from './ui/styles.js';

interface SectionRowMenuProps {
  heading: string;
  labels: DesignerLabels;
  isFirst: boolean;
  isLast: boolean;
  canAddText: boolean;
  removable: boolean;
  onMove: (delta: number) => void;
  onMoveToEdge: (edge: 'top' | 'bottom') => void;
  onAddTextBelow: () => void;
  onRemove: () => void;
}

const itemClass = cn(
  'rld:flex rld:h-8 rld:cursor-default rld:items-center rld:gap-2 rld:rounded-sm rld:px-2 rld:outline-none rld:select-none',
  'rld:data-disabled:pointer-events-none rld:data-disabled:opacity-40 rld:data-highlighted:bg-accent rld:data-highlighted:text-accent-foreground',
  'rld:pointer-coarse:h-11',
);

interface ItemProps {
  icon: ReactNode;
  children: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
}

function Item({ icon, children, onSelect, disabled, destructive }: ItemProps) {
  return (
    <DropdownMenu.Item
      disabled={disabled ?? false}
      onSelect={onSelect}
      className={cn(itemClass, destructive && 'rld:text-destructive')}
    >
      <span
        aria-hidden
        className={cn(
          'rld:[&>svg]:size-4',
          destructive ? 'rld:text-destructive' : 'rld:text-muted-foreground',
        )}
      >
        {icon}
      </span>
      {children}
    </DropdownMenu.Item>
  );
}

const separator = 'rld:-mx-1 rld:my-1 rld:h-px rld:bg-border';

/** The row's single overflow menu. The destructive action is last and in red. */
export function SectionRowMenu({
  heading,
  labels,
  isFirst,
  isLast,
  canAddText,
  removable,
  onMove,
  onMoveToEdge,
  onAddTextBelow,
  onRemove,
}: SectionRowMenuProps) {
  const container = usePortalContainer();
  return (
    <DropdownMenu.Root modal={false}>
      <Hint label={labels.moreOptions(heading)}>
        <DropdownMenu.Trigger aria-label={labels.moreOptions(heading)} className={iconButton}>
          <Ellipsis className="rld:size-4" aria-hidden />
        </DropdownMenu.Trigger>
      </Hint>
      <DropdownMenu.Portal container={container}>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={8}
          className="rld:z-50 rld:min-w-52 rld:rounded-lg rld:border rld:border-border rld:bg-popover rld:p-1 rld:text-popover-foreground rld:shadow-pop rld:motion-safe:animate-fade-in"
        >
          <Item icon={<ArrowUp />} disabled={isFirst} onSelect={() => onMove(-1)}>
            {labels.moveUp}
          </Item>
          <Item icon={<ArrowDown />} disabled={isLast} onSelect={() => onMove(1)}>
            {labels.moveDown}
          </Item>
          <Item icon={<ArrowUpToLine />} disabled={isFirst} onSelect={() => onMoveToEdge('top')}>
            {labels.moveToTop}
          </Item>
          <Item
            icon={<ArrowDownToLine />}
            disabled={isLast}
            onSelect={() => onMoveToEdge('bottom')}
          >
            {labels.moveToBottom}
          </Item>
          {canAddText && (
            <>
              <DropdownMenu.Separator className={separator} />
              <Item icon={<TextCursorInput />} onSelect={onAddTextBelow}>
                {labels.addTextBelow}
              </Item>
            </>
          )}
          {removable && (
            <>
              <DropdownMenu.Separator className={separator} />
              <Item icon={<Trash2 />} destructive onSelect={onRemove}>
                {labels.remove}
              </Item>
            </>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
