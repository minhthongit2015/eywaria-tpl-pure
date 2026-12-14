import { describe, expect, it } from 'vitest';
import { AppConnectionStatus, AppStateService } from '@eywaria-tpl-pure/core';

describe('AppStateService.getState', () => {
  it('should start idle', () => {
    expect(new AppStateService().getState()).toEqual({ status: AppConnectionStatus.Idle });
  });

  it('should return the most recently set state', () => {
    const service = new AppStateService();

    service.setState({ status: AppConnectionStatus.Connected });

    expect(service.getState()).toEqual({ status: AppConnectionStatus.Connected });
  });
});
