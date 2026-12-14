import { describe, expect, it } from 'vitest';
import { AppConnectionStatus, EywariaTplPureCoreService } from '@eywaria-tpl-pure/core';

describe('EywariaTplPureCoreService.getStatus', () => {
  it('should expose boot time and connection state through the core API', () => {
    const bootTime = new Date('2026-01-02T03:04:05.000Z');
    const service = new EywariaTplPureCoreService({ now: () => bootTime });

    service.markConnectionConnected();

    expect(service.getStatus()).toEqual({
      bootedAt: bootTime.toISOString(),
      connection: { status: AppConnectionStatus.Connected },
    });
  });
});
