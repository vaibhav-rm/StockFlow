import { Component, input } from '@angular/core';
import { IconComponent, IconName } from './icon.component';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [IconComponent],
  template: `
    <div class="stat-card" [attr.data-tone]="tone()">
      <div class="stat-top">
        <span class="stat-icon"><app-icon [name]="icon()" [size]="20" /></span>
        @if (hint()) {
          <span class="stat-hint">{{ hint() }}</span>
        }
      </div>
      <div class="stat-value">{{ value() }}</div>
      <div class="stat-label">{{ label() }}</div>
      @if (sub()) {
        <div class="stat-sub">{{ sub() }}</div>
      }
    </div>
  `,
  styles: [
    `
      .stat-card {
        position: relative;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 20px;
        box-shadow: var(--shadow-sm);
        overflow: hidden;
        transition: transform 0.2s ease, box-shadow 0.2s ease;
      }
      .stat-card::after {
        content: '';
        position: absolute;
        inset: auto -30px -60px auto;
        width: 140px;
        height: 140px;
        border-radius: 50%;
        background: var(--stat-soft, var(--primary-soft));
        opacity: 0.55;
        pointer-events: none;
      }
      .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
      .stat-card[data-tone='success'] {
        --stat-soft: var(--success-soft);
        --stat-color: var(--success);
      }
      .stat-card[data-tone='warning'] {
        --stat-soft: var(--warning-soft);
        --stat-color: var(--warning);
      }
      .stat-card[data-tone='danger'] {
        --stat-soft: var(--danger-soft);
        --stat-color: var(--danger);
      }
      .stat-card[data-tone='info'] {
        --stat-soft: var(--info-soft);
        --stat-color: var(--info);
      }
      .stat-card[data-tone='primary'] {
        --stat-soft: var(--primary-soft);
        --stat-color: var(--primary);
      }
      .stat-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
        position: relative;
        z-index: 1;
      }
      .stat-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: var(--stat-soft, var(--primary-soft));
        color: var(--stat-color, var(--primary));
      }
      .stat-hint {
        font-size: 11px;
        font-weight: 600;
        color: var(--text-subtle);
        background: var(--surface-2);
        border: 1px solid var(--border);
        padding: 4px 8px;
        border-radius: 999px;
      }
      .stat-value {
        font-size: 30px;
        font-weight: 800;
        letter-spacing: -0.03em;
        color: var(--text);
        position: relative;
        z-index: 1;
        line-height: 1.1;
      }
      .stat-label {
        margin-top: 4px;
        font-size: 13px;
        font-weight: 600;
        color: var(--text-muted);
        position: relative;
        z-index: 1;
      }
      .stat-sub {
        margin-top: 10px;
        font-size: 12px;
        color: var(--text-subtle);
        position: relative;
        z-index: 1;
      }
    `
  ]
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string | number | null>();
  readonly icon = input<IconName>('box');
  readonly tone = input<'primary' | 'success' | 'warning' | 'danger' | 'info'>('primary');
  readonly hint = input<string>('');
  readonly sub = input<string>('');
}
