import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ConfirmService } from '../../core/confirm.service';
import { applyServerErrors, clearServerErrors, controlError, generateReference, todayIso } from '../../core/form.utils';
import { InventoryService } from '../../core/inventory.service';
import { ItemService } from '../../core/item.service';
import { Item, StockTransfer, TransferStatus, Warehouse } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { TransferService } from '../../core/transfer.service';
import { WarehouseService } from '../../core/warehouse.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { SpinnerComponent } from '../../shared/spinner.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

type StatusFilter = 'ALL' | TransferStatus;

@Component({
  selector: 'app-transfers',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    DatePipe,
    IconComponent,
    ModalComponent,
    EmptyStateComponent,
    SpinnerComponent,
    StatusBadgeComponent
  ],
  templateUrl: './transfers.component.html',
  styleUrl: './transfers.component.scss'
})
export class TransfersComponent implements OnInit {
  private readonly transferService = inject(TransferService);
  private readonly itemService = inject(ItemService);
  private readonly warehouseService = inject(WarehouseService);
  private readonly inventory = inject(InventoryService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  readonly transfers = signal<StockTransfer[]>([]);
  readonly items = signal<Item[]>([]);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly statusFilter = signal<StatusFilter>('ALL');
  readonly available = signal<number | null>(null);

  readonly formOpen = signal(false);
  readonly detailOpen = signal(false);
  readonly editing = signal<StockTransfer | null>(null);
  readonly selected = signal<StockTransfer | null>(null);
  readonly saving = signal(false);
  readonly today = todayIso();

  readonly form = this.fb.nonNullable.group({
    transferNumber: ['', [Validators.required, Validators.maxLength(40)]],
    itemId: [0, [Validators.required, Validators.min(1)]],
    fromWarehouseId: [0, [Validators.required, Validators.min(1)]],
    toWarehouseId: [0, [Validators.required, Validators.min(1)]],
    transferDate: [this.today, [Validators.required]],
    quantity: [0, [Validators.required, Validators.min(0.01)]],
    status: ['PENDING' as TransferStatus, [Validators.required]]
  });

  readonly pendingCount = computed(() => this.transfers().filter((t) => t.status === 'PENDING').length);
  readonly completedCount = computed(() => this.transfers().filter((t) => t.status === 'COMPLETED').length);
  readonly cancelledCount = computed(() => this.transfers().filter((t) => t.status === 'CANCELLED').length);

  readonly filteredTransfers = computed(() => {
    const query = this.search().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.transfers().filter((transfer) => {
      const matchesStatus = filter === 'ALL' || transfer.status === filter;
      const matchesQuery =
        !query ||
        transfer.transferNumber.toLowerCase().includes(query) ||
        transfer.itemCode.toLowerCase().includes(query) ||
        transfer.itemName.toLowerCase().includes(query) ||
        transfer.fromWarehouseName.toLowerCase().includes(query) ||
        transfer.toWarehouseName.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  constructor() {
    this.form.controls.itemId.valueChanges.subscribe(() => this.refreshAvailability());
    this.form.controls.fromWarehouseId.valueChanges.subscribe(() => this.refreshAvailability());
  }

  ngOnInit(): void {
    this.load();
    if (this.route.snapshot.queryParamMap.get('new')) {
      this.openCreate();
    }
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      transfers: this.transferService.list(),
      items: this.itemService.list(),
      warehouses: this.warehouseService.list()
    }).subscribe({
      next: (data) => {
        this.transfers.set(data.transfers);
        this.items.set(data.items);
        this.warehouses.set(data.warehouses);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  err(field: string): string | null {
    return controlError(this.form.get(field));
  }

  openCreate(): void {
    this.editing.set(null);
    this.available.set(null);
    this.form.reset({
      transferNumber: generateReference('TRF'),
      itemId: 0,
      fromWarehouseId: 0,
      toWarehouseId: 0,
      transferDate: this.today,
      quantity: 0,
      status: 'PENDING'
    });
    this.formOpen.set(true);
  }

  openEdit(transfer: StockTransfer): void {
    this.editing.set(transfer);
    this.form.reset({
      transferNumber: transfer.transferNumber,
      itemId: transfer.itemId,
      fromWarehouseId: transfer.fromWarehouseId,
      toWarehouseId: transfer.toWarehouseId,
      transferDate: transfer.transferDate,
      quantity: transfer.quantity,
      status: transfer.status
    });
    this.formOpen.set(true);
  }

  openDetail(transfer: StockTransfer): void {
    this.selected.set(transfer);
    this.detailOpen.set(true);
  }

  closeForm(): void {
    if (this.saving()) {
      return;
    }
    this.formOpen.set(false);
  }

  refreshAvailability(): void {
    const itemId = this.form.controls.itemId.value;
    const warehouseId = this.form.controls.fromWarehouseId.value;
    if (!itemId || !warehouseId) {
      this.available.set(null);
      return;
    }
    this.inventory.balances(warehouseId).subscribe({
      next: (balances) => {
        const row = balances.find((balance) => balance.itemId === itemId);
        let quantity = row?.quantity ?? 0;
        const editing = this.editing();
        if (
          editing &&
          editing.status === 'COMPLETED' &&
          editing.itemId === itemId &&
          editing.fromWarehouseId === warehouseId
        ) {
          quantity += editing.quantity;
        }
        this.available.set(quantity);
      }
    });
  }

  isInsufficient(): boolean {
    const available = this.available();
    return this.form.controls.status.value === 'COMPLETED' && available !== null && this.form.controls.quantity.value > available;
  }

  save(): void {
    clearServerErrors(this.form);
    if (this.form.controls.fromWarehouseId.value === this.form.controls.toWarehouseId.value) {
      this.form.controls.toWarehouseId.setErrors({ server: 'Destination must be different from the source warehouse.' });
      this.form.controls.toWarehouseId.markAsTouched();
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.isInsufficient()) {
      const available = this.available() ?? 0;
      this.form.controls.quantity.setErrors({
        server: `Only ${available} ${this.unitFor(this.form.controls.itemId.value)} available at the source warehouse.`
      });
      this.form.controls.quantity.markAsTouched();
      return;
    }
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      transferNumber: raw.transferNumber,
      itemId: raw.itemId,
      fromWarehouseId: raw.fromWarehouseId,
      toWarehouseId: raw.toWarehouseId,
      transferDate: raw.transferDate,
      quantity: raw.quantity,
      status: raw.status
    };
    const editing = this.editing();
    const request = editing
      ? this.transferService.update(editing.transferId, payload)
      : this.transferService.create(payload);

    request.subscribe({
      next: () => {
        this.toast.success(editing ? 'Transfer updated' : 'Transfer created', payload.transferNumber);
        this.saving.set(false);
        this.formOpen.set(false);
        this.load();
      },
      error: (error) => {
        this.saving.set(false);
        applyServerErrors(this.form, error?.error?.fieldErrors);
      }
    });
  }

  async markCompleted(transfer: StockTransfer): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Complete transfer?',
      message: `${transfer.quantity} ${transfer.unit} of ${transfer.itemName} will move from ${transfer.fromWarehouseName} to ${transfer.toWarehouseName}. Source stock must be sufficient.`,
      confirmText: 'Complete transfer'
    });
    if (!confirmed) {
      return;
    }
    this.transferService.updateStatus(transfer.transferId, 'COMPLETED').subscribe({
      next: () => {
        this.toast.success('Transfer completed', transfer.transferNumber);
        this.load();
      }
    });
  }

  async cancelTransfer(transfer: StockTransfer): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Cancel transfer?',
      message:
        transfer.status === 'COMPLETED'
          ? 'Cancelling a completed transfer reverses the stock movement in both warehouses. This is blocked if destination stock would become negative.'
          : 'This transfer will be marked as cancelled. No stock will move.',
      confirmText: 'Cancel transfer',
      danger: true
    });
    if (!confirmed) {
      return;
    }
    this.transferService.updateStatus(transfer.transferId, 'CANCELLED').subscribe({
      next: () => {
        this.toast.warning('Transfer cancelled', transfer.transferNumber);
        this.load();
      }
    });
  }

  reopen(transfer: StockTransfer): void {
    this.transferService.updateStatus(transfer.transferId, 'PENDING').subscribe({
      next: () => {
        this.toast.info('Transfer reopened', `${transfer.transferNumber} is pending again.`);
        this.load();
      }
    });
  }

  async remove(transfer: StockTransfer): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Delete transfer?',
      message: `Transfer ${transfer.transferNumber} will be permanently removed. If it was completed, its stock effect is reversed.`,
      confirmText: 'Delete transfer',
      danger: true
    });
    if (!confirmed) {
      return;
    }
    this.transferService.delete(transfer.transferId).subscribe({
      next: () => {
        this.toast.success('Transfer deleted', transfer.transferNumber);
        this.load();
      }
    });
  }

  itemLabel(id: number): string {
    const item = this.items().find((entry) => entry.itemId === id);
    return item ? `${item.itemName} (${item.itemCode})` : 'the selected item';
  }

  unitFor(id: number): string {
    return this.items().find((entry) => entry.itemId === id)?.unit ?? '';
  }

  warehouseLabel(id: number): string {
    return this.warehouses().find((entry) => entry.warehouseId === id)?.warehouseName ?? 'the selected warehouse';
  }
}
