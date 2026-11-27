import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
}

export interface ConfirmState extends ConfirmOptions {
  id: number;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
  private readonly _state = signal<ConfirmState | null>(null);
  readonly state = this._state.asReadonly();
  private resolver?: (value: boolean) => void;
  private sequence = 0;

  confirm(options: ConfirmOptions): Promise<boolean> {
    if (this.resolver) {
      this.resolver(false);
    }
    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
      this._state.set({ ...options, id: ++this.sequence });
    });
  }

  resolve(value: boolean): void {
    this.resolver?.(value);
    this.resolver = undefined;
    this._state.set(null);
  }
}
