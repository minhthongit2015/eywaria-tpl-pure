import { describe, expect, it } from 'vitest';
import { AppConnectionStatus } from '@eywaria-tpl-pure/core';
import { eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';

describe('eywariaTplPureDef.api.core.getStatus', () => {
  it('should report the same boot time on every call', () => {
    const first = eywariaTplPureDef.api?.core.getStatus();
    const second = eywariaTplPureDef.api?.core.getStatus();

    expect(first?.bootedAt).toBeDefined();
    expect(second?.bootedAt).toBe(first?.bootedAt);
  });

  it('should report boot time as a valid ISO-8601 timestamp', () => {
    const status = eywariaTplPureDef.api?.core.getStatus();

    expect(new Date(status?.bootedAt ?? '').toISOString()).toBe(status?.bootedAt);
  });

  it('should report connection state from the core runtime', () => {
    const status = eywariaTplPureDef.api?.core.getStatus();

    expect(status?.connection.status).toBe(AppConnectionStatus.Idle);
  });
});
