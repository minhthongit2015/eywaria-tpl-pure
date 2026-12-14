import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // `vi.resetModules()` + dynamic `import()` in the nodeWebsocketTransportProvider tests
    // forces a cold re-transform of the whole workspace dependency graph on first use —
    // generous to avoid flakiness on slower machines, not a sign of slow production code.
    testTimeout: 20000,
  },
});
