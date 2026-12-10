import { Switch as RadixSwitch } from 'radix-ui';
import { cn } from '../../lib/cn.js';
import { focusRing } from './styles.js';

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  describedBy?: string | undefined;
}

export function Switch({ checked, onCheckedChange, label, disabled, describedBy }: SwitchProps) {
  return (
    <RadixSwitch.Root
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled ?? false}
      aria-label={label}
      aria-describedby={describedBy}
      className={cn(
        'rld:relative rld:inline-flex rld:h-5 rld:w-9 rld:shrink-0 rld:items-center rld:rounded-full',
        'rld:bg-input rld:disabled:cursor-not-allowed rld:disabled:opacity-60 rld:data-[state=checked]:bg-primary',
        'rld:motion-safe:transition-colors rld:motion-safe:duration-(--rld-motion-duration)',
        // Larger hit area on touch screens without changing the visual size.
        'rld:pointer-coarse:after:absolute rld:pointer-coarse:after:-inset-3 rld:pointer-coarse:after:content-[""]',
        focusRing,
      )}
    >
      <RadixSwitch.Thumb
        className={cn(
          'rld:block rld:size-4 rld:rounded-full rld:bg-card rld:shadow-card',
          'rld:translate-x-0.5 rld:data-[state=checked]:translate-x-[1.125rem]',
          'rld:rtl:-translate-x-0.5 rld:rtl:data-[state=checked]:-translate-x-[1.125rem]',
          'rld:motion-safe:transition-transform rld:motion-safe:duration-(--rld-motion-duration)',
        )}
      />
    </RadixSwitch.Root>
  );
}
