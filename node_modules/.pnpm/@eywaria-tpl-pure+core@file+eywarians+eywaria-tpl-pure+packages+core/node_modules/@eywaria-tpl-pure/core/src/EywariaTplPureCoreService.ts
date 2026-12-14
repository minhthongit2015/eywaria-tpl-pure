import {
  AppConnectionStatus,
  AppStateService,
  type AppState,
  type AppStateListener,
} from './AppStateService';
import type {
  EywariaTplPureCoreAPI,
  EywariaTplPureLogSink,
  EywariaTplPureStatusSnapshot,
} from './EywariaTplPureCoreAPI';

export interface EywariaTplPureCoreServiceOptions {
  logger?: EywariaTplPureLogSink;
  now?: () => Date;
}

/**
 * Core-owned app runtime: app-facing bootstrap code and Eywarian API methods both delegate here.
 */
export class EywariaTplPureCoreService implements EywariaTplPureCoreAPI {
  private readonly bootedAt: string;
  private logger: EywariaTplPureLogSink;
  private readonly stateService = new AppStateService();

  constructor(options: EywariaTplPureCoreServiceOptions = {}) {
    this.bootedAt = (options.now?.() ?? new Date()).toISOString();
    this.logger = options.logger ?? (() => undefined);
  }

  ping(): string {
    return 'pong';
  }

  getStatus(): EywariaTplPureStatusSnapshot {
    return {
      bootedAt: this.bootedAt,
      connection: this.stateService.getState(),
    };
  }

  printLog(log: string): void {
    this.logger(`[eywaria-tpl-pure] ${log}`);
  }

  setLogger(logger: EywariaTplPureLogSink): void {
    this.logger = logger;
  }

  resetConnectionState(): void {
    this.setConnectionState({ status: AppConnectionStatus.Idle });
  }

  markConnectionConnecting(): void {
    this.setConnectionState({ status: AppConnectionStatus.Connecting });
  }

  markConnectionConnected(): void {
    this.setConnectionState({ status: AppConnectionStatus.Connected });
  }

  markConnectionError(message: string): void {
    this.setConnectionState({ status: AppConnectionStatus.Error, message });
  }

  subscribeToConnectionState(listener: AppStateListener): () => void {
    return this.stateService.subscribe(listener);
  }

  private setConnectionState(next: AppState): void {
    this.stateService.setState(next);
  }
}

export const eywariaTplPureCoreAPI: EywariaTplPureCoreAPI = new EywariaTplPureCoreService();
