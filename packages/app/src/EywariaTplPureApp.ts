import type { AppLifecycle } from '@eywaria-libs/eywarian-vite/dev-mode';
import type { StandaloneEywarianConnection } from '@eywaria-tpl-pure/client';
import { main } from './main';

/**
 * The app as something that can be started and stopped: `start` begins connecting through `main`,
 * `stop` ends the connection - also one still waiting for its server.
 *
 * `start` does not wait for the connection. Development mode's cleanup waits for a start in flight
 * before it calls `stop`, so a start that held the dial could not be stopped for as long as
 * the server stayed down. Whoever must know the outcome awaits `connected()`.
 */
export class EywariaTplPureApp implements AppLifecycle {
  private connecting: Promise<StandaloneEywarianConnection | undefined> | undefined;
  /** Cancels the connection being opened; aborted by `stop`. */
  private opening: AbortController | undefined;

  async start(): Promise<void> {
    const opening = new AbortController();
    this.opening = opening;
    const connecting = main({ signal: opening.signal }).catch((error: unknown) => {
      // Ended by `stop`: no connection, and nothing went wrong.
      if (opening.signal.aborted) return undefined;
      throw error;
    });
    // `main` has already reported a refusal in the connection state; this keeps a refusal nobody
    // awaits (a development run) from also ending the process as an unhandled rejection.
    connecting.catch(() => undefined);
    this.connecting = connecting;
  }

  /**
   * The connection once it is up; `undefined` when `stop` ended it first (or `start` never ran).
   * Rejects when the server refused it - a refused key, an unregistered eywarian.
   */
  connected(): Promise<StandaloneEywarianConnection | undefined> {
    return this.connecting ?? Promise.resolve(undefined);
  }

  async stop(): Promise<void> {
    this.opening?.abort(new Error('the pure eywarian is stopping'));
    this.opening = undefined;
    const handle = await this.connecting?.catch(() => undefined);
    this.connecting = undefined;
    await handle?.dispose();
  }
}
