import { Component, inject } from '@angular/core';
import { ConfirmService } from '../core/confirm.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (confirm.state(); as state) {
      <div class="confirm-backdrop">
        <div class="confirm-panel" role="alertdialog" aria-modal="true">
          <div class="confirm-icon" [class.danger]="state.danger">
            <app-icon [name]="state.danger ? 'alert' : 'info'" [size]="22" />
          </div>
          <h2>{{ state.title }}</h2>
          <p>{{ state.message }}</p>
          <div class="confirm-actions">
            <button type="button" class="btn btn-secondary" (click)="confirm.resolve(false)">
              {{ state.cancelText || 'Cancel' }}
            </button>
            <button
              type="button"
              class="btn"
              [class.btn-danger]="state.danger"
              [class.btn-primary]="!state.danger"
              (click)="confirm.resolve(true)"
            >
              {{ state.confirmText || 'Confirm' }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .confirm-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1200;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(9, 14, 28, 0.6);
        backdrop-filter: blur(4px);
        animation: fadeIn 0.16s ease;
      }
      .confirm-panel {
        width: min(420px, 100%);
        background: var(--surface);
        border-radius: 20px;
        padding: 26px;
        box-shadow: var(--shadow-lg);
        text-align: center;
        animation: slideUp 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .confirm-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 52px;
        height: 52px;
        border-radius: 16px;
        background: var(--primary-soft);
        color: var(--primary);
        margin-bottom: 14px;
      }
      .confirm-icon.danger {
        background: var(--danger-soft);
        color: var(--danger);
      }
      h2 {
        margin: 0 0 8px;
        font-size: 18px;
        font-weight: 700;
        color: var(--text);
      }
      p {
        margin: 0 0 22px;
        font-size: 13.5px;
        line-height: 1.6;
        color: var(--text-muted);
      }
      .confirm-actions {
        display: flex;
        gap: 10px;
        justify-content: center;
      }
      .confirm-actions .btn {
        flex: 1;
        justify-content: center;
      }
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
      }
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(12px) scale(0.98);
        }
      }
    `
  ]
})
export class ConfirmDialogComponent {
  readonly confirm = inject(ConfirmService);
}
