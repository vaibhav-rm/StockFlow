import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';
import { IconComponent, IconName } from '../shared/icon.component';
import { ToastContainerComponent } from '../shared/toast-container.component';

interface NavItem {
  label: string;
  path: string;
  icon: IconName;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, ToastContainerComponent, ConfirmDialogComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss'
})
export class ShellComponent {
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly pageTitle = signal('Dashboard');
  readonly today = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  readonly groups: NavGroup[] = [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
        { label: 'Stock balances', path: '/balances', icon: 'layers' }
      ]
    },
    {
      label: 'Master data',
      items: [
        { label: 'Items', path: '/items', icon: 'box' },
        { label: 'Warehouses', path: '/warehouses', icon: 'warehouse' }
      ]
    },
    {
      label: 'Stock movements',
      items: [
        { label: 'Receipts', path: '/receipts', icon: 'receipt' },
        { label: 'Issues', path: '/issues', icon: 'issue' },
        { label: 'Transfers', path: '/transfers', icon: 'transfer' }
      ]
    }
  ];

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => {
        this.sidebarOpen.set(false);
        let route = this.router.routerState.root;
        while (route.firstChild) {
          route = route.firstChild;
        }
        this.pageTitle.set((route.snapshot.data['title'] as string) ?? 'Dashboard');
      });
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((value) => !value);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }
}
