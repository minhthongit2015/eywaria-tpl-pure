export enum AppConnectionStatus {
  Idle = 'idle',
  Connecting = 'connecting',
  Connected = 'connected',
  Error = 'error',
}

export interface AppState {
  status: AppConnectionStatus;
  message?: string;
}

export type AppStateListener = (state: AppState) => void;

/**
 * UI-free state store owned behind `eywariaTplPureCoreAPI`.
 * Entry packages must use that API instance instead of importing this service directly.
 */
export class AppStateService {
  private state: AppState = { status: AppConnectionStatus.Idle };
  private readonly listeners = new Set<AppStateListener>();

  getState(): AppState {
    return this.state;
  }

  setState(next: AppState): void {
    this.state = next;
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  subscribe(listener: AppStateListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }
}
