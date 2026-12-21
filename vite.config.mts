import * as path from 'node:path';
import dts from 'vite-plugin-dts';
import { defineConfig } from 'vitest/config';

const { NX_WORKSPACE_ROOT } = process.env;

// olo-locale/word imports olo-locale/grammar by name and keeps it external, so the two share no chunk.
const grammar = /^olo-locale\/grammar$/;

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: NX_WORKSPACE_ROOT ? '../../node_modules/.vite/packages/olo-locale' : './node_modules/.vite',
  plugins: [
    // olo-locale/word imports olo-locale/grammar by name, so the declarations keep the name.
    dts({
      tsconfigPath: path.join(import.meta.dirname, 'tsconfig.lib.json'),
      pathsToAliases: false,
      aliasesExclude: [grammar],
    }),
  ],
  build: {
    outDir: NX_WORKSPACE_ROOT ? '../../dist/packages/olo-locale' : './dist',
    emptyOutDir: true,
    sourcemap: true,
    target: 'es2022',
    lib: {
      entry: { index: 'src/index.ts', grammar: 'src/grammar/index.ts', word: 'src/word/index.ts' },
      formats: ['es'],
    },
    rolldownOptions: {
      // Zod is an optional peer dependency of olo-locale/word, so the app's single instance is used.
      external: [grammar, 'zod', /^zod\//],
    },
  },
  test: {
    name: 'olo-locale',
    alias: [{ find: grammar, replacement: path.join(import.meta.dirname, 'src/grammar/index.ts') }],
    watch: false,
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    coverage: {
      reportsDirectory: NX_WORKSPACE_ROOT ? '../../coverage/packages/olo-locale' : './coverage',
      provider: 'v8',
    },
  },
});
