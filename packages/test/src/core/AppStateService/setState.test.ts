import { describe, expect, it } from 'vitest';
import { AppConnectionStatus, AppStateService } from '@eywaria-tpl-pure/core';

describe('AppStateService.setState', () => {
  it('should replace the current state', () => {
    const service = new AppStateService();

    service.setState({ status: AppConnectionStatus.Error, message: 'boom' });

    expect(service.getState()).toEqual({ status: AppConnectionStatus.Error, message: 'boom' });
  });

  it('should notify every subscriber with the new state', () => {
    const service = new AppStateService();
    const seenByFirst: AppConnectionStatus[] = [];
    const seenBySecond: AppConnectionStatus[] = [];
    service.subscribe((state) => seenByFirst.push(state.status));
    service.subscribe((state) => seenBySecond.push(state.status));

    service.setState({ status: AppConnectionStatus.Connecting });

    expect(seenByFirst).toEqual([AppConnectionStatus.Idle, AppConnectionStatus.Connecting]);
    expect(seenBySecond).toEqual([AppConnectionStatus.Idle, AppConnectionStatus.Connecting]);
  });
});
