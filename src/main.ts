import { eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';
import {
  bootstrapEywariaClient,
  type StandaloneEywarianConnection,
} from '@eywaria-tpl-pure/client';
import { eywariaTplPureCoreAPI } from '@eywaria-tpl-pure/core';

eywariaTplPureCoreAPI.setLogger((message) => {
  console.log(message);
});

/**
 * Application bootstrap: the composition root wires the other three packages together.
 * `core` owns features and app state, `client` owns the connection to the Eywaria server, and
 * `eywarian` is the contract that gets registered once connected.
 *
 * Returns the client handle, so whoever runs this can release the connection again. `signal` ends
 * the connection while it is still waiting for a server that is not up: aborted, `main` rejects with
 * its reason at once.
 */
export async function main(
  options: { readonly signal?: AbortSignal } = {},
): Promise<StandaloneEywarianConnection> {
  eywariaTplPureCoreAPI.resetConnectionState();
  const unsubscribe = eywariaTplPureCoreAPI.subscribeToConnectionState((current) => {
    console.log(
      `[eywaria-tpl-pure] ${current.status}${current.message ? `: ${current.message}` : ''}`,
    );
  });

  eywariaTplPureCoreAPI.markConnectionConnecting();

  try {
    const handle = await bootstrapEywariaClient(
      eywariaTplPureDef,
      options.signal ? { signal: options.signal } : {},
    );
    eywariaTplPureCoreAPI.markConnectionConnected();
    return handle;
  } catch (error) {
    // Stopped while connecting is not a failure: back to idle, with nothing to report.
    if (options.signal?.aborted) eywariaTplPureCoreAPI.resetConnectionState();
    else
      eywariaTplPureCoreAPI.markConnectionError(
        error instanceof Error ? error.message : String(error),
      );
    throw error;
  } finally {
    unsubscribe();
  }
}
