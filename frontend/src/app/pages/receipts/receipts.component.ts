import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ConfirmService } from '../../core/confirm.service';
import { applyServerErrors, clearServerErrors, controlError, generateReference, todayIso } from '../../core/form.utils';
import { ItemService } from '../../core/item.service';
import { Item, StockReceipt, Warehouse } from '../../core/models';
import { ReceiptService } from '../../core/receipt.service';
import { ToastService } from '../../core/toast.service';
import { WarehouseService } from '../../core/warehouse.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { SpinnerComponent } from '../../shared/spinner.component';

@Component({
  selector: 'app-receipts',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe, DatePipe, IconComponent, ModalComponent, EmptyStateComponent, SpinnerComponent],
  templateUrl: './receipts.component.html',
  styleUrl: './receipts.component.scss'
})
export class ReceiptsComponent implements OnInit {
  private readonly receiptService = inject(ReceiptService);
  private readonly itemService = inject(ItemService);
  private readonly warehouseService = inject(WarehouseService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  readonly receipts = signal<StockReceipt[]>([]);
  readonly items = signal<Item[]>([]);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');

  readonly formOpen = signal(false);
  readonly detailOpen = signal(false);
  readonly editing = signal<StockReceipt | null>(null);
  readonly selected = signal<StockReceipt | null>(null);
  readonly saving = signal(false);
  readonly today = todayIso();

  readonly form = this.fb.nonNullable.group({
    receiptNumber: ['', [Validators.required, Validators.maxLength(40)]],
    itemId: [0, [Validators.required, Validators.min(1)]],
    warehouseId: [0, [Validators.required, Validators.min(1)]],
    receiptDate: [this.today, [Validators.required]],
    quantity: [0, [Validators.required, Validators.min(0.01)]],
    referenceNumber: ['', [Validators.maxLength(80)]],
    remarks: ['', [Validators.maxLength(255)]]
  });

  readonly filteredReceipts = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) {
      return this.receipts();
    }
    return this.receipts().filter(
      (receipt) =>
        receipt.receiptNumber.toLowerCase().includes(query) ||
        receipt.itemCode.toLowerCase().includes(query) ||
        receipt.itemName.toLowerCase().includes(query) ||
        receipt.warehouseName.toLowerCase().includes(query) ||
        (receipt.referenceNumber ?? '').toLowerCase().includes(query)
    );
  });

  ngOnInit(): void {
    this.load();
    if (this.route.snapshot.queryParamMap.get('new')) {
      this.openCreate();
    }
  }

  load(): void {
    this.loading.set(true);
    forkJoin({
      receipts: this.receiptService.list(),
      items: this.itemService.list(),
      warehouses: this.warehouseService.list()
    }).subscribe({
      next: (data) => {
        this.receipts.set(data.receipts);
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
    this.form.reset({
      receiptNumber: generateReference('RCV'),
      itemId: 0,
      warehouseId: 0,
      receiptDate: this.today,
      quantity: 0,
      referenceNumber: '',
      remarks: ''
    });
    this.formOpen.set(true);
  }

  openEdit(receipt: StockReceipt): void {
    this.editing.set(receipt);
    this.form.reset({
      receiptNumber: receipt.receiptNumber,
      itemId: receipt.itemId,
      warehouseId: receipt.warehouseId,
      receiptDate: receipt.receiptDate,
      quantity: receipt.quantity,
      referenceNumber: receipt.referenceNumber ?? '',
      remarks: receipt.remarks ?? ''
    });
    this.formOpen.set(true);
  }

  openDetail(receipt: StockReceipt): void {
    this.selected.set(receipt);
    this.detailOpen.set(true);
  }

  closeForm(): void {
    if (this.saving()) {
      return;
    }
    this.formOpen.set(false);
  }

  save(): void {
    clearServerErrors(this.form);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      receiptNumber: raw.receiptNumber,
      itemId: raw.itemId,
      warehouseId: raw.warehouseId,
      receiptDate: raw.receiptDate,
      quantity: raw.quantity,
      referenceNumber: raw.referenceNumber || null,
      remarks: raw.remarks || null
    };
    const editing = this.editing();
    const request = editing
      ? this.receiptService.update(editing.receiptId, payload)
      : this.receiptService.create(payload);

    request.subscribe({
      next: () => {
        this.toast.success(editing ? 'Receipt updated' : 'Stock received', payload.receiptNumber);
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

  async remove(receipt: StockReceipt): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Delete receipt?',
      message: `Receipt ${receipt.receiptNumber} will be removed and its quantity reversed from stock. This is blocked if it would make stock negative.`,
      confirmText: 'Delete receipt',
      danger: true
    });
    if (!confirmed) {
      return;
    }
    this.receiptService.delete(receipt.receiptId).subscribe({
      next: () => {
        this.toast.success('Receipt deleted', receipt.receiptNumber);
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
