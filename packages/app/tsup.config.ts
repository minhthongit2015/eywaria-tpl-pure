import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node22',
  outDir: 'dist',
  clean: true,
  sourcemap: true,
  // `@eywaria-tpl-pure/*` and `@eywaria/*` are workspace packages whose `main`/`types` point at raw
  // .ts source (no build step of their own) with extensionless relative imports — Node's runtime
  // ESM loader can't resolve those. Bundling them here resolves everything at build time instead;
  // real published npm dependencies (ws, socket.io, ...) stay external and load normally at runtime.
  noExternal: [/^@eywaria-tpl-pure\//, /^@eywaria\//],
  // `@eywaria-libs/eywarian-vite/dev-mode` is development tooling the entry imports dynamically on a
  // source run only. tsup bundles devDependencies unless told otherwise, so without this the
  // production bundle would carry it as an unreachable chunk.
  external: [/^@eywaria-libs\/eywarian-vite(?:\/|$)/],
  // Bundled CommonJS (`ws`, under the `@eywaria/*` sources) calls `require` for Node's own modules,
  // which an ES module lacks: without this the build exits at start (`Dynamic require of "events"`).
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
});
