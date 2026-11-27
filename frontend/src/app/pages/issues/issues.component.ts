import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ConfirmService } from '../../core/confirm.service';
import { applyServerErrors, clearServerErrors, controlError, generateReference, todayIso } from '../../core/form.utils';
import { InventoryService } from '../../core/inventory.service';
import { IssueService } from '../../core/issue.service';
import { ItemService } from '../../core/item.service';
import { Item, StockIssue, Warehouse } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { WarehouseService } from '../../core/warehouse.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { SpinnerComponent } from '../../shared/spinner.component';

@Component({
  selector: 'app-issues',
  standalone: true,
  imports: [ReactiveFormsModule, DecimalPipe, DatePipe, IconComponent, ModalComponent, EmptyStateComponent, SpinnerComponent],
  templateUrl: './issues.component.html',
  styleUrl: './issues.component.scss'
})
export class IssuesComponent implements OnInit {
  private readonly issueService = inject(IssueService);
  private readonly itemService = inject(ItemService);
  private readonly warehouseService = inject(WarehouseService);
  private readonly inventory = inject(InventoryService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);

  readonly issues = signal<StockIssue[]>([]);
  readonly items = signal<Item[]>([]);
  readonly warehouses = signal<Warehouse[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly available = signal<number | null>(null);

  readonly formOpen = signal(false);
  readonly detailOpen = signal(false);
  readonly editing = signal<StockIssue | null>(null);
  readonly selected = signal<StockIssue | null>(null);
  readonly saving = signal(false);
  readonly today = todayIso();

  readonly form = this.fb.nonNullable.group({
    issueNumber: ['', [Validators.required, Validators.maxLength(40)]],
    itemId: [0, [Validators.required, Validators.min(1)]],
    warehouseId: [0, [Validators.required, Validators.min(1)]],
    issueDate: [this.today, [Validators.required]],
    quantity: [0, [Validators.required, Validators.min(0.01)]],
    issuedTo: ['', [Validators.required, Validators.maxLength(120)]],
    purpose: ['', [Validators.required, Validators.maxLength(255)]]
  });

  readonly filteredIssues = computed(() => {
    const query = this.search().trim().toLowerCase();
    if (!query) {
      return this.issues();
    }
    return this.issues().filter(
      (issue) =>
        issue.issueNumber.toLowerCase().includes(query) ||
        issue.itemCode.toLowerCase().includes(query) ||
        issue.itemName.toLowerCase().includes(query) ||
        issue.warehouseName.toLowerCase().includes(query) ||
        issue.issuedTo.toLowerCase().includes(query) ||
        issue.purpose.toLowerCase().includes(query)
    );
  });

  constructor() {
    this.form.controls.itemId.valueChanges.subscribe(() => this.refreshAvailability());
    this.form.controls.warehouseId.valueChanges.subscribe(() => this.refreshAvailability());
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
      issues: this.issueService.list(),
      items: this.itemService.list(),
      warehouses: this.warehouseService.list()
    }).subscribe({
      next: (data) => {
        this.issues.set(data.issues);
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
      issueNumber: generateReference('ISS'),
      itemId: 0,
      warehouseId: 0,
      issueDate: this.today,
      quantity: 0,
      issuedTo: '',
      purpose: ''
    });
    this.formOpen.set(true);
  }

  openEdit(issue: StockIssue): void {
    this.editing.set(issue);
    this.form.reset({
      issueNumber: issue.issueNumber,
      itemId: issue.itemId,
      warehouseId: issue.warehouseId,
      issueDate: issue.issueDate,
      quantity: issue.quantity,
      issuedTo: issue.issuedTo,
      purpose: issue.purpose
    });
    this.formOpen.set(true);
  }

  openDetail(issue: StockIssue): void {
    this.selected.set(issue);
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
    const warehouseId = this.form.controls.warehouseId.value;
    if (!itemId || !warehouseId) {
      this.available.set(null);
      return;
    }
    this.inventory.balances(warehouseId).subscribe({
      next: (balances) => {
        const row = balances.find((balance) => balance.itemId === itemId);
        let quantity = row?.quantity ?? 0;
        const editing = this.editing();
        if (editing && editing.itemId === itemId && editing.warehouseId === warehouseId) {
          quantity += editing.quantity;
        }
        this.available.set(quantity);
      }
    });
  }

  isInsufficient(): boolean {
    const available = this.available();
    return available !== null && this.form.controls.quantity.value > available;
  }

  save(): void {
    clearServerErrors(this.form);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.isInsufficient()) {
      const available = this.available() ?? 0;
      this.form.controls.quantity.setErrors({
        server: `Only ${available} ${this.unitFor(this.form.controls.itemId.value)} available at this warehouse.`
      });
      this.form.controls.quantity.markAsTouched();
      return;
    }
    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      issueNumber: raw.issueNumber,
      itemId: raw.itemId,
      warehouseId: raw.warehouseId,
      issueDate: raw.issueDate,
      quantity: raw.quantity,
      issuedTo: raw.issuedTo,
      purpose: raw.purpose
    };
    const editing = this.editing();
    const request = editing
      ? this.issueService.update(editing.issueId, payload)
      : this.issueService.create(payload);

    request.subscribe({
      next: () => {
        this.toast.success(editing ? 'Issue updated' : 'Stock issued', payload.issueNumber);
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

  async remove(issue: StockIssue): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Delete issue?',
      message: `Issue ${issue.issueNumber} will be removed and its quantity will be returned to stock.`,
      confirmText: 'Delete issue',
      danger: true
    });
    if (!confirmed) {
      return;
    }
    this.issueService.delete(issue.issueId).subscribe({
      next: () => {
        this.toast.success('Issue deleted', issue.issueNumber);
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
