import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import lib from '../../packages/react-layout-designer/package.json' with { type: 'json' };

const libRoot = resolve(import.meta.dirname, '../../packages/react-layout-designer');
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

export default defineConfig(({ command }) => ({
  plugins: [react(), tailwindcss()],
  // In dev, point the package name at its source for instant HMR. Production builds
  // resolve the package normally, so the demo ships against the built `dist`.
  resolve:
    command === 'serve'
      ? {
          alias: [
            {
              find: new RegExp(`^${escape(lib.name)}/styles\\.css$`),
              replacement: `${libRoot}/src/styles.css`,
            },
            { find: new RegExp(`^${escape(lib.name)}$`), replacement: `${libRoot}/src/index.ts` },
          ],
        }
      : {},
  server: { port: 5173 },
  preview: { port: 4173 },
}));
