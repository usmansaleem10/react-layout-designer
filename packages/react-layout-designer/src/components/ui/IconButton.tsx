import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../../lib/cn.js';
import { Hint } from './Hint.js';
import { iconButton } from './styles.js';

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Accessible name, also shown as the tooltip. */
  label: string;
  /** Tooltip content when it should say more than the label, e.g. a shortcut. */
  hint?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
}

/** Icon-only button that always has an accessible name and a tooltip. */
export function IconButton({ label, hint, className, children, ref, ...props }: IconButtonProps) {
  return (
    <Hint label={hint ?? label}>
      <button
        ref={ref}
        type="button"
        aria-label={label}
        className={cn(iconButton, className)}
        {...props}
      >
        {children}
      </button>
    </Hint>
  );
}
