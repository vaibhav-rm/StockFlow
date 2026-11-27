import { DatePipe, DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { InventoryService } from '../../core/inventory.service';
import { DashboardSummary, Movement } from '../../core/models';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent, IconName } from '../../shared/icon.component';
import { SpinnerComponent } from '../../shared/spinner.component';
import { StatCardComponent } from '../../shared/stat-card.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    DecimalPipe,
    DatePipe,
    TitleCasePipe,
    IconComponent,
    StatCardComponent,
    StatusBadgeComponent,
    EmptyStateComponent,
    SpinnerComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private readonly inventory = inject(InventoryService);

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(true);

  readonly healthyCount = computed(() => {
    const data = this.summary();
    return data ? Math.max(data.totalItems - data.lowStockCount, 0) : 0;
  });

  readonly healthyPercent = computed(() => {
    const data = this.summary();
    if (!data || data.totalItems === 0) {
      return 100;
    }
    return Math.round((this.healthyCount() / data.totalItems) * 100);
  });

  readonly maxWarehouseStock = computed(() => {
    const data = this.summary();
    if (!data || data.warehouseStock.length === 0) {
      return 0;
    }
    return Math.max(...data.warehouseStock.map((warehouse) => warehouse.totalQuantity), 0);
  });

  readonly topLowStock = computed(() => this.summary()?.lowStockItems.slice(0, 5) ?? []);

  readonly remainingLowStock = computed(() => Math.max((this.summary()?.lowStockItems.length ?? 0) - 5, 0));

  readonly healthDonutStyle = computed(
    () => `conic-gradient(#10b981 0 ${this.healthyPercent()}%, #fbbf24 ${this.healthyPercent()}% 100%)`
  );

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.inventory.dashboard().subscribe({
      next: (data) => {
        this.summary.set(data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  barWidth(total: number): number {
    const max = this.maxWarehouseStock();
    if (!max) {
      return 0;
    }
    return Math.max(Math.round((total / max) * 100), total > 0 ? 6 : 0);
  }

  movementIcon(type: Movement['type']): IconName {
    switch (type) {
      case 'RECEIPT':
        return 'receipt';
      case 'ISSUE':
        return 'issue';
      default:
        return 'transfer';
    }
  }

  lowPercent(available: number, reorder: number): number {
    if (!reorder) {
      return 0;
    }
    return Math.min(Math.max((available / reorder) * 100, 0), 100);
  }
}
