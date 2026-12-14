import { afterEach, describe, expect, it, vi } from 'vitest';
import { eywariaTplPureDef } from '@eywaria-tpl-pure/eywarian';

const bootstrapEywariaClientMock = vi.fn();

// `main()` reaches the network through exactly one function, so replacing that
// one keeps this test offline while still exercising the real core API instance,
// its state transitions, and the status lines an operator reads.
vi.mock('@eywaria-tpl-pure/client', () => ({
  bootstrapEywariaClient: bootstrapEywariaClientMock,
}));

const { main } = await import('@eywaria-tpl-pure/app');

function captureConsoleLog(): { lines: string[] } {
  const lines: string[] = [];
  vi.spyOn(console, 'log').mockImplementation((message?: unknown) => {
    lines.push(String(message));
  });
  return { lines };
}

describe('main', () => {
  afterEach(() => {
    bootstrapEywariaClientMock.mockReset();
    vi.restoreAllMocks();
  });

  it('registers the definition through the client package', async () => {
    bootstrapEywariaClientMock.mockResolvedValue({ client: { id: 'client' } });
    captureConsoleLog();

    await main();

    expect(bootstrapEywariaClientMock).toHaveBeenCalledTimes(1);
    const [definition] = bootstrapEywariaClientMock.mock.calls[0] as [unknown];
    expect(definition).toBe(eywariaTplPureDef);
  });

  it('logs idle, connecting, then connected on a successful bootstrap', async () => {
    bootstrapEywariaClientMock.mockResolvedValue({ client: { id: 'client' } });
    const { lines } = captureConsoleLog();

    await main();

    expect(lines).toEqual([
      '[eywaria-tpl-pure] idle',
      '[eywaria-tpl-pure] connecting',
      '[eywaria-tpl-pure] connected',
    ]);
  });

  it('logs the failure and rethrows when the bootstrap fails', async () => {
    bootstrapEywariaClientMock.mockRejectedValue(new Error('offline'));
    const { lines } = captureConsoleLog();

    await expect(main()).rejects.toThrow('offline');

    // The error state is reported before the throw: a process that dies silently
    // and one that dies with a reason look identical to whoever restarts it.
    expect(lines).toEqual([
      '[eywaria-tpl-pure] idle',
      '[eywaria-tpl-pure] connecting',
      '[eywaria-tpl-pure] error: offline',
    ]);
  });
});
