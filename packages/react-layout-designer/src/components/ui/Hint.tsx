import { Tooltip } from 'radix-ui';
import type { ReactElement, ReactNode } from 'react';
import { usePortalContainer } from '../context.js';

interface HintProps {
  label: ReactNode;
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
}

/** Tooltip for a single trigger. The trigger keeps its own accessible name. */
export function Hint({ label, children, side = 'top' }: HintProps) {
  const container = usePortalContainer();
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal container={container}>
        <Tooltip.Content
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className="rld:z-50 rld:max-w-64 rld:rounded-md rld:bg-foreground rld:px-2 rld:py-1 rld:text-xs rld:leading-snug rld:text-background rld:shadow-pop rld:motion-safe:animate-fade-in"
        >
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
