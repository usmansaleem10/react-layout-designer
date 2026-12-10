/** Shared class strings so controls look and behave the same everywhere. */
export const focusRing =
  'rld:outline-none rld:focus-visible:ring-2 rld:focus-visible:ring-ring rld:focus-visible:ring-offset-1 rld:focus-visible:ring-offset-card';

/** 44px minimum hit area on touch screens (WCAG 2.5.5). */
export const touchTarget = 'rld:pointer-coarse:min-h-11 rld:pointer-coarse:min-w-11';

const transition =
  'rld:motion-safe:transition-colors rld:motion-safe:duration-(--rld-motion-duration)';

export const iconButton = [
  'rld:inline-flex rld:size-(--rld-control-size) rld:shrink-0 rld:items-center rld:justify-center rld:rounded-md rld:text-muted-foreground',
  'rld:hover:bg-accent rld:hover:text-accent-foreground rld:disabled:pointer-events-none rld:disabled:opacity-40',
  transition,
  focusRing,
  touchTarget,
].join(' ');

export const outlineButton = [
  'rld:inline-flex rld:h-(--rld-control-size) rld:items-center rld:justify-center rld:gap-1.5 rld:rounded-md rld:border rld:border-border rld:bg-card rld:px-3 rld:font-medium rld:text-foreground',
  'rld:hover:bg-accent rld:disabled:pointer-events-none rld:disabled:opacity-50',
  transition,
  focusRing,
  touchTarget,
].join(' ');

export const inputBase = [
  'rld:rounded-md rld:border rld:border-input rld:bg-card rld:text-foreground rld:placeholder:text-muted-foreground',
  'rld:aria-invalid:border-destructive rld:aria-invalid:ring-1 rld:aria-invalid:ring-destructive',
  'rld:focus-visible:border-ring',
  focusRing,
].join(' ');
