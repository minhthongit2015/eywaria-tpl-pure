import { createServer } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EywariaTplPureApp } from '@eywaria-tpl-pure/app/EywariaTplPureApp';

/**
 * A stopped app must not be kept alive by a connection still waiting for an Eywaria server that is
 * not up. Two things held it: `start` awaited the dial, and development mode's cleanup waits for a
 * start in flight before it calls `stop` - so the stop came only when the connection's retries ran
 * out (about 105 s). `start` now returns at once and `stop` aborts the dial.
 *
 * Against the real client dialling a real closed loopback port, so the connection is really in a
 * retry wait when the app stops. The bound is 2 s against the policy's 105.
 */
const BOUND_MS = 2_000;

/** A loopback port nothing listens on: bound once to learn a free number, then released. */
async function closedPort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (address === null || typeof address === 'string') throw new Error('no port');
  await new Promise<void>((resolve) => server.close(() => resolve()));
  return address.port;
}

describe('EywariaTplPureApp', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('starts without waiting for its server, and stops while the connection still waits', async () => {
    vi.stubEnv('EYWARIA_SERVER_WEB_SOCKET_URL', `ws://127.0.0.1:${await closedPort()}/ws`);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const lines: string[] = [];
    vi.spyOn(console, 'log').mockImplementation((message?: unknown) => {
      lines.push(String(message));
    });
    const app = new EywariaTplPureApp();

    await app.start();
    // A refused dial: the connection is now waiting to try again.
    await vi.waitFor(() => expect(warn).toHaveBeenCalled(), { timeout: 5_000 });
    const stopping = Date.now();
    await app.stop();

    expect(Date.now() - stopping).toBeLessThan(BOUND_MS);
    // Stopped is not refused: no connection, and no error in the state.
    await expect(app.connected()).resolves.toBeUndefined();
    expect(lines.filter((line) => line.includes('error'))).toEqual([]);
  });
});
