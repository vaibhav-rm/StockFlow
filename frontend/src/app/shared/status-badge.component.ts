import { Component, computed, input } from '@angular/core';

type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="badge" [attr.data-tone]="resolvedTone()">
      <span class="badge-dot"></span>
      {{ displayLabel() }}
    </span>
  `,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        line-height: 1.4;
        white-space: nowrap;
      }
      .badge-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }
      .badge[data-tone='success'] {
        color: var(--success);
        background: var(--success-soft);
      }
      .badge[data-tone='warning'] {
        color: var(--warning);
        background: var(--warning-soft);
      }
      .badge[data-tone='danger'] {
        color: var(--danger);
        background: var(--danger-soft);
      }
      .badge[data-tone='info'] {
        color: var(--info);
        background: var(--info-soft);
      }
      .badge[data-tone='neutral'] {
        color: var(--text-muted);
        background: var(--surface-2);
        border: 1px solid var(--border);
      }
    `
  ]
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<BadgeTone | ''>('');

  readonly displayLabel = computed(() => {
    const value = this.label();
    const map: Record<string, string> = {
      ACTIVE: 'Active',
      INACTIVE: 'Inactive',
      PENDING: 'Pending',
      COMPLETED: 'Completed',
      CANCELLED: 'Cancelled',
      RECEIVED: 'Received',
      ISSUED: 'Issued',
      LOW: 'Low stock',
      HEALTHY: 'In stock',
      NO_STOCK: 'No stock'
    };
    return map[value.toUpperCase()] ?? value;
  });

  readonly resolvedTone = computed<BadgeTone>(() => {
    if (this.tone()) {
      return this.tone() as BadgeTone;
    }
    switch (this.label().toUpperCase()) {
      case 'ACTIVE':
      case 'COMPLETED':
      case 'RECEIVED':
      case 'HEALTHY':
      case 'ISSUED':
        return 'success';
      case 'PENDING':
      case 'LOW':
        return 'warning';
      case 'CANCELLED':
      case 'INACTIVE':
        return 'danger';
      default:
        return 'neutral';
    }
  });
}
