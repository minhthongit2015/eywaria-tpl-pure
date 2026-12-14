import type { AppState, AppStateListener } from './AppStateService';

export type EywariaTplPureLogSink = (message: string) => void;

export interface EywariaTplPureStatusSnapshot {
  bootedAt: string;
  connection: AppState;
}

export interface EywariaTplPureCoreAPI {
  /** @eywariaEffect read */
  ping(): string;
  /** @eywariaEffect read */
  getStatus(): EywariaTplPureStatusSnapshot;
  printLog(log: string): void;
  setLogger(logger: EywariaTplPureLogSink): void;
  resetConnectionState(): void;
  markConnectionConnecting(): void;
  markConnectionConnected(): void;
  markConnectionError(message: string): void;
  subscribeToConnectionState(listener: AppStateListener): () => void;
}
