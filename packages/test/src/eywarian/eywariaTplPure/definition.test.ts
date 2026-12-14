import { describe, expect, it } from 'vitest';
import { EYWARIA_EYWARIAN_TYPE, eywarianId } from '@eywaria/eywarian-core';
import { eywariaTplPureAPI, eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';

describe('eywariaTplPureDef definition', () => {
  it('should identify itself as an eywarian entity with a stable id', () => {
    expect(eywariaTplPureDef.type).toBe(EYWARIA_EYWARIAN_TYPE);
    expect(eywariaTplPureDef.id).toBe(eywarianId('eywaria-tpl-pure'));
  });

  it('should carry a human-readable name and description', () => {
    expect(eywariaTplPureDef.info.name).toBe('Pure Eywarian App');
    expect(eywariaTplPureDef.info.description?.length).toBeGreaterThan(0);
  });

  it('should expose the shared API proxy instance', () => {
    expect(eywariaTplPureDef.api).toBe(eywariaTplPureAPI);
  });
});
