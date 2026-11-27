import { Component, input, output } from '@angular/core';
import { IconComponent, IconName } from './icon.component';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="empty-state">
      <div class="empty-icon"><app-icon [name]="icon()" [size]="26" /></div>
      <h3>{{ title() }}</h3>
      <p>{{ message() }}</p>
      @if (actionLabel()) {
        <button type="button" class="btn btn-primary btn-sm" (click)="action.emit()">
          <app-icon name="plus" [size]="16" />
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
  styles: [
    `
      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 56px 24px;
        gap: 6px;
      }
      .empty-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 64px;
        height: 64px;
        border-radius: 18px;
        background: var(--primary-soft);
        color: var(--primary);
        margin-bottom: 8px;
      }
      h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 700;
        color: var(--text);
      }
      p {
        margin: 0 0 12px;
        font-size: 13px;
        color: var(--text-muted);
        max-width: 380px;
        line-height: 1.6;
      }
    `
  ]
})
export class EmptyStateComponent {
  readonly icon = input<IconName>('box');
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly actionLabel = input<string>('');
  readonly action = output<void>();
}
