import { Component, input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  standalone: true,
  template: `
    <div class="spinner-wrap" [style.padding]="padding()">
      <span class="spinner" [style.width.px]="size()" [style.height.px]="size()"></span>
      @if (label()) {
        <span class="spinner-label">{{ label() }}</span>
      }
    </div>
  `,
  styles: [
    `
      .spinner-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
        color: var(--text-muted);
      }
      .spinner {
        display: inline-block;
        border: 2.5px solid var(--primary-soft);
        border-top-color: var(--primary);
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
      }
      .spinner-label {
        font-size: 13px;
        font-weight: 500;
      }
      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
    `
  ]
})
export class SpinnerComponent {
  readonly size = input<number>(22);
  readonly label = input<string>('');
  readonly padding = input<string>('40px');
}
