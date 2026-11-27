import { Routes } from '@angular/router';
import { ShellComponent } from './layout/shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () => import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent)
      },
      {
        path: 'items',
        data: { title: 'Items' },
        loadComponent: () => import('./pages/items/items.component').then((m) => m.ItemsComponent)
      },
      {
        path: 'warehouses',
        data: { title: 'Warehouses' },
        loadComponent: () => import('./pages/warehouses/warehouses.component').then((m) => m.WarehousesComponent)
      },
      {
        path: 'receipts',
        data: { title: 'Stock receipts' },
        loadComponent: () => import('./pages/receipts/receipts.component').then((m) => m.ReceiptsComponent)
      },
      {
        path: 'issues',
        data: { title: 'Stock issues' },
        loadComponent: () => import('./pages/issues/issues.component').then((m) => m.IssuesComponent)
      },
      {
        path: 'transfers',
        data: { title: 'Stock transfers' },
        loadComponent: () => import('./pages/transfers/transfers.component').then((m) => m.TransfersComponent)
      },
      {
        path: 'balances',
        data: { title: 'Stock balances' },
        loadComponent: () => import('./pages/balances/balances.component').then((m) => m.BalancesComponent)
      },
      {
        path: '**',
        data: { title: 'Not found' },
        loadComponent: () => import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent)
      }
    ]
  }
];
