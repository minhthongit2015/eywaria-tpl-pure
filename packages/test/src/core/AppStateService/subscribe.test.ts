import { describe, expect, it } from 'vitest';
import { AppConnectionStatus, AppStateService } from '@eywaria-tpl-pure/core';

describe('AppStateService.subscribe', () => {
  it('should call the listener immediately with the current state', () => {
    const service = new AppStateService();
    service.setState({ status: AppConnectionStatus.Connected });
    const seen: AppConnectionStatus[] = [];

    service.subscribe((state) => seen.push(state.status));

    expect(seen).toEqual([AppConnectionStatus.Connected]);
  });

  it('should stop notifying a listener once unsubscribed', () => {
    const service = new AppStateService();
    const seen: AppConnectionStatus[] = [];
    const unsubscribe = service.subscribe((state) => seen.push(state.status));

    unsubscribe();
    service.setState({ status: AppConnectionStatus.Error, message: 'boom' });

    expect(seen).toEqual([AppConnectionStatus.Idle]);
  });
});
