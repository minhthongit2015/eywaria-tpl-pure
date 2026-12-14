import { describe, expect, it, vi } from 'vitest';
import { EywariaTplPureCoreService } from '@eywaria-tpl-pure/core';

describe('EywariaTplPureCoreService.printLog', () => {
  it('should route log output through the injected core logger', () => {
    const logger = vi.fn();
    const service = new EywariaTplPureCoreService({ logger });

    service.printLog('hello');

    expect(logger).toHaveBeenCalledWith('[eywaria-tpl-pure] hello');
  });
});
