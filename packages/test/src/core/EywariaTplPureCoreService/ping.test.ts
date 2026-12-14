import { describe, expect, it } from 'vitest';
import { eywariaTplPureCoreAPI, EywariaTplPureCoreService } from '@eywaria-tpl-pure/core';

describe('EywariaTplPureCoreService.ping', () => {
  it('should expose the ping capability from core', () => {
    expect(new EywariaTplPureCoreService().ping()).toBe('pong');
  });

  it('should expose the shared core API instance from the core package', () => {
    expect(eywariaTplPureCoreAPI.ping()).toBe('pong');
  });
});
