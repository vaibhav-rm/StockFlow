import { Component, effect, HostListener, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (open()) {
      <div class="modal-backdrop" (click)="onBackdrop($event)">
        <div
          class="modal-panel"
          [class.modal-lg]="size() === 'lg'"
          role="dialog"
          aria-modal="true"
          (click)="$event.stopPropagation()"
        >
          <div class="modal-head">
            <div class="modal-title-group">
              <h2>{{ title() }}</h2>
              @if (subtitle()) {
                <p>{{ subtitle() }}</p>
              }
            </div>
            <button type="button" class="icon-btn" aria-label="Close" (click)="closed.emit()">
              <app-icon name="close" [size]="18" />
            </button>
          </div>
          <div class="modal-body">
            <ng-content />
          </div>
          @if (showFooter()) {
            <div class="modal-foot">
              <ng-content select=".modal-footer-slot" />
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [
    `
      .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        background: rgba(9, 14, 28, 0.58);
        backdrop-filter: blur(4px);
        animation: fadeIn 0.16s ease;
      }
      .modal-panel {
        width: min(620px, 100%);
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        background: var(--surface);
        border-radius: 20px;
        box-shadow: var(--shadow-lg);
        overflow: hidden;
        animation: slideUp 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .modal-panel.modal-lg {
        width: min(780px, 100%);
      }
      .modal-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 16px;
        padding: 20px 24px;
        border-bottom: 1px solid var(--border);
      }
      .modal-title-group h2 {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        letter-spacing: -0.01em;
        color: var(--text);
      }
      .modal-title-group p {
        margin: 4px 0 0;
        font-size: 13px;
        color: var(--text-muted);
      }
      .modal-body {
        padding: 22px 24px;
        overflow-y: auto;
      }
      .modal-foot {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 16px 24px;
        border-top: 1px solid var(--border);
        background: var(--surface-2);
      }
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
      }
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(14px) scale(0.985);
        }
      }
      @media (max-width: 560px) {
        .modal-backdrop {
          padding: 0;
          align-items: flex-end;
        }
        .modal-panel {
          max-height: 94vh;
          border-radius: 20px 20px 0 0;
        }
      }
    `
  ]
})
export class ModalComponent {
  readonly open = input<boolean>(false);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly size = input<'md' | 'lg'>('md');
  readonly showFooter = input<boolean>(true);
  readonly closeOnBackdrop = input<boolean>(true);
  readonly closed = output<void>();

  constructor() {
    effect(() => {
      document.body.style.overflow = this.open() ? 'hidden' : '';
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) {
      this.closed.emit();
    }
  }

  onBackdrop(event: MouseEvent): void {
    if (this.closeOnBackdrop()) {
      this.closed.emit();
    }
  }
}
