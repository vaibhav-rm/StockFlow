import { Component, inject } from '@angular/core';
import { ToastService } from '../core/toast.service';
import { IconComponent, IconName } from './icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [attr.data-type]="toast.type">
          <span class="toast-icon">
            <app-icon [name]="iconFor(toast.type)" [size]="18" />
          </span>
          <div class="toast-copy">
            <div class="toast-title">{{ toast.title }}</div>
            @if (toast.message) {
              <div class="toast-message">{{ toast.message }}</div>
            }
          </div>
          <button type="button" class="toast-close" aria-label="Dismiss" (click)="toastService.dismiss(toast.id)">
            <app-icon name="close" [size]="15" />
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        right: 22px;
        bottom: 22px;
        z-index: 2000;
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: min(390px, calc(100vw - 32px));
      }
      .toast {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 13px 14px;
        background: var(--surface);
        border-radius: 14px;
        border: 1px solid var(--border);
        border-left: 4px solid var(--toast-color, var(--primary));
        box-shadow: var(--shadow-lg);
        animation: slideIn 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .toast[data-type='success'] {
        --toast-color: var(--success);
        --toast-soft: var(--success-soft);
      }
      .toast[data-type='error'] {
        --toast-color: var(--danger);
        --toast-soft: var(--danger-soft);
      }
      .toast[data-type='warning'] {
        --toast-color: var(--warning);
        --toast-soft: var(--warning-soft);
      }
      .toast[data-type='info'] {
        --toast-color: var(--info);
        --toast-soft: var(--info-soft);
      }
      .toast-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        flex: 0 0 auto;
        border-radius: 10px;
        background: var(--toast-soft, var(--primary-soft));
        color: var(--toast-color, var(--primary));
      }
      .toast-copy {
        flex: 1;
        min-width: 0;
        padding-top: 1px;
      }
      .toast-title {
        font-size: 13.5px;
        font-weight: 700;
        color: var(--text);
      }
      .toast-message {
        margin-top: 2px;
        font-size: 12.5px;
        line-height: 1.5;
        color: var(--text-muted);
        overflow-wrap: anywhere;
      }
      .toast-close {
        flex: 0 0 auto;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 26px;
        height: 26px;
        border: none;
        border-radius: 8px;
        background: transparent;
        color: var(--text-subtle);
        cursor: pointer;
      }
      .toast-close:hover {
        background: var(--surface-2);
        color: var(--text);
      }
      @keyframes slideIn {
        from {
          opacity: 0;
          transform: translateX(16px);
        }
      }
      @media (max-width: 560px) {
        .toast-stack {
          right: 12px;
          left: 12px;
          bottom: 12px;
          width: auto;
        }
      }
    `
  ]
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);

  iconFor(type: string): IconName {
    switch (type) {
      case 'success':
        return 'check';
      case 'error':
        return 'alert';
      case 'warning':
        return 'alert';
      default:
        return 'info';
    }
  }
}
