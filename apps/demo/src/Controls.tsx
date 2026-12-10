import { Switch, ToggleGroup } from 'radix-ui';
import type { ReactNode } from 'react';

const focus =
  'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background';

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={label}
      onValueChange={(next) => {
        const match = options.find((option) => option.value === next);
        if (match) onChange(match.value);
      }}
      className="bg-muted inline-flex h-8 items-center rounded-md p-0.5"
    >
      {options.map((option) => (
        <ToggleGroup.Item
          key={option.value}
          value={option.value}
          aria-label={option.title}
          title={option.title}
          className={`text-muted-foreground hover:text-foreground data-[state=on]:bg-card data-[state=on]:text-foreground inline-flex h-full items-center gap-1.5 rounded-[calc(var(--radius)-2px)] px-2.5 text-xs font-medium data-[state=on]:shadow-sm ${focus}`}
        >
          {option.label}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="text-muted-foreground inline-flex h-8 cursor-pointer items-center gap-2 text-xs font-medium">
      <Switch.Root
        checked={checked}
        onCheckedChange={onChange}
        className={`bg-border data-[state=checked]:bg-primary relative inline-flex h-4.5 w-8 items-center rounded-full ${focus}`}
      >
        <Switch.Thumb className="bg-card block size-3.5 translate-x-0.5 rounded-full shadow-sm transition-transform data-[state=checked]:translate-x-4 rtl:-translate-x-0.5 rtl:data-[state=checked]:-translate-x-4" />
      </Switch.Root>
      {label}
    </label>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground text-xs">{label}</span>
      {children}
    </div>
  );
}
