import { main } from './main';
import { EywariaTplPureApp } from './EywariaTplPureApp';

export { main };
export { EywariaTplPureApp };

async function run(): Promise<void> {
  const app = new EywariaTplPureApp();

  // From source (`pnpm dev`): Ctrl+C and signals clean up, Ctrl+R restarts. The import is dynamic
  // so the bundle never carries development tooling.
  if (new URL('.', import.meta.url).pathname.endsWith('/src/')) {
    const { runInDevelopment } = await import('@eywaria-libs/eywarian-vite/dev-mode');
    runInDevelopment(app, { name: 'eywaria-tpl-pure', hot: Reflect.get(import.meta, 'hot') });
    return;
  }

  // The handlers come first: a signal while the connection still waits for its server stops it.
  const shutdown = (signal: NodeJS.Signals): void => {
    console.log(`[eywaria-tpl-pure] received ${signal}, shutting down`);
    void app.stop().finally(() => process.exit(0));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  await app.start();
  // A pure eywarian is its connection: one the server refuses ends the process, non-zero.
  await app.connected();
}

if (process.env.NODE_ENV !== 'test') {
  run().catch((error: unknown) => {
    console.error('[eywaria-tpl-pure] fatal error during bootstrap', error);
    process.exit(1);
  });
}
