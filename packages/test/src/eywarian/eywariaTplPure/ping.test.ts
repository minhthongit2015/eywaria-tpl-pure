import { describe, expect, it } from 'vitest';
import { eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';

describe('eywariaTplPureDef.api.core.ping', () => {
  it('should reply through the core API implementation', () => {
    expect(eywariaTplPureDef.api?.core.ping()).toBe('pong');
  });
});
