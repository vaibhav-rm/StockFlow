import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <div class="not-found">
      <div class="not-found-icon"><app-icon name="box" [size]="34" /></div>
      <span class="not-found-code">404</span>
      <h2>This aisle does not exist</h2>
      <p>The page you are looking for could not be found in the warehouse.</p>
      <a class="btn btn-primary" routerLink="/dashboard">
        <app-icon name="dashboard" [size]="17" />
        Back to dashboard
      </a>
    </div>
  `,
  styles: [
    `
      .not-found {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 80px 20px;
        gap: 6px;
      }
      .not-found-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 76px;
        height: 76px;
        border-radius: 22px;
        background: var(--primary-soft);
        color: var(--primary);
        margin-bottom: 12px;
      }
      .not-found-code {
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.2em;
        color: var(--text-subtle);
      }
      h2 {
        font-size: 24px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--text);
      }
      p {
        margin: 4px 0 18px;
        font-size: 13.5px;
        color: var(--text-muted);
      }
    `
  ]
})
export class NotFoundComponent {}
