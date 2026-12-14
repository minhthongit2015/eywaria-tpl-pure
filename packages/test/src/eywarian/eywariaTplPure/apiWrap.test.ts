import { afterEach, describe, expect, it } from 'vitest';
import { AppConnectionStatus, eywariaTplPureCoreAPI } from '@eywaria-tpl-pure/core';
import { eywariaTplPureAPI } from '@eywaria-tpl-pure/eywarian';

describe('eywariaTplPureAPI core wrapping', () => {
  afterEach(() => {
    eywariaTplPureCoreAPI.resetConnectionState();
  });

  it('should wrap the shared core API instance', () => {
    eywariaTplPureCoreAPI.markConnectionConnected();

    expect(eywariaTplPureAPI.core.getStatus().connection.status).toBe(
      AppConnectionStatus.Connected,
    );
  });

  it('should expose core capabilities through a nested API branch', () => {
    expect(eywariaTplPureAPI.core.ping()).toBe('pong');
  });
});
