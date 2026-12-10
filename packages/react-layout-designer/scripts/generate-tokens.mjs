// Writes src/tokens.css from src/theme/tokens.ts. Run with `pnpm tokens`.
import { writeFileSync } from 'node:fs';
import { renderTokenCss } from '../src/theme/tokens.ts';

const target = new URL('../src/tokens.css', import.meta.url);
writeFileSync(target, renderTokenCss());
console.log(`Wrote ${target.pathname}`);
