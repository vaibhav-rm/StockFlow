import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { InventoryService } from '../../core/inventory.service';
import { StockBalance, Warehouse } from '../../core/models';
import { WarehouseService } from '../../core/warehouse.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { SpinnerComponent } from '../../shared/spinner.component';
import { StatCardComponent } from '../../shared/stat-card.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-balances',
  standalone: true,
  imports: [DecimalPipe, RouterLink, IconComponent, EmptyStateComponent, SpinnerComponent, StatCardComponent, StatusBadgeComponent],
  templateUrl: './balances.component.html',
  styleUrl: './balances.component.scss'
})
export class BalancesComponent implements OnInit {
  private readonly inventory = inject(InventoryService);
  private readonly warehouseService = inject(WarehouseService);
  private readonly router = inject(Router);

  readonly balances = signal<StockBalance[]>([]);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly lowOnly = signal(false);
  readonly warehouseId = signal<number | null>(null);

  readonly filteredBalances = computed(() => {
    const query = this.search().trim().toLowerCase();
    const lowOnly = this.lowOnly();
    return this.balances().filter((balance) => {
      const matchesLow = !lowOnly || balance.lowStock;
      const matchesQuery =
        !query ||
        balance.itemCode.toLowerCase().includes(query) ||
        balance.itemName.toLowerCase().includes(query) ||
        balance.category.toLowerCase().includes(query) ||
        balance.warehouseName.toLowerCase().includes(query) ||
        balance.warehouseCode.toLowerCase().includes(query);
      return matchesLow && matchesQuery;
    });
  });

  readonly totalQuantity = computed(() =>
    this.filteredBalances().reduce((total, balance) => total + Number(balance.quantity), 0)
  );

  readonly distinctItems = computed(() => new Set(this.filteredBalances().map((balance) => balance.itemId)).size);

  readonly lowStockLines = computed(() => this.filteredBalances().filter((balance) => balance.lowStock).length);

  readonly warehouseCount = computed(
    () => new Set(this.filteredBalances().map((balance) => balance.warehouseId)).size
  );

  ngOnInit(): void {
    this.warehouseService.list().subscribe({
      next: (warehouses) => this.warehouses.set(warehouses)
    });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.inventory.balances(this.warehouseId() ?? undefined).subscribe({
      next: (balances) => {
        this.balances.set(balances);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  setWarehouse(value: string): void {
    this.warehouseId.set(value ? Number(value) : null);
    this.load();
  }

  levelPercent(quantity: number, reorder: number): number {
    if (reorder <= 0) {
      return quantity > 0 ? 100 : 0;
    }
    return Math.min(Math.max((quantity / reorder) * 100, 0), 100);
  }

  goToReceipts(): void {
    this.router.navigate(['/receipts'], { queryParams: { new: 1 } });
  }
}
