import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmService } from '../../core/confirm.service';
import { applyServerErrors, clearServerErrors, controlError } from '../../core/form.utils';
import { Warehouse } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { WarehouseService } from '../../core/warehouse.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { SpinnerComponent } from '../../shared/spinner.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

type StatusFilter = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-warehouses',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, ModalComponent, EmptyStateComponent, SpinnerComponent, StatusBadgeComponent],
  templateUrl: './warehouses.component.html',
  styleUrl: './warehouses.component.scss'
})
export class WarehousesComponent implements OnInit {
  private readonly warehouseService = inject(WarehouseService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  readonly warehouses = signal<Warehouse[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly statusFilter = signal<StatusFilter>('all');

  readonly formOpen = signal(false);
  readonly detailOpen = signal(false);
  readonly editing = signal<Warehouse | null>(null);
  readonly selected = signal<Warehouse | null>(null);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    warehouseCode: [
      '',
      [
        Validators.required,
        Validators.maxLength(40),
        Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9_-]*$/)
      ]
    ],
    warehouseName: ['', [Validators.required, Validators.maxLength(120)]],
    address: ['', [Validators.maxLength(255)]],
    city: ['', [Validators.maxLength(80)]],
    contactPerson: ['', [Validators.maxLength(120)]],
    active: [true]
  });

  readonly activeCount = computed(() => this.warehouses().filter((warehouse) => warehouse.active).length);
  readonly inactiveCount = computed(() => this.warehouses().filter((warehouse) => !warehouse.active).length);

  readonly filteredWarehouses = computed(() => {
    const query = this.search().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.warehouses().filter((warehouse) => {
      const matchesStatus =
        filter === 'all' || (filter === 'active' ? warehouse.active : !warehouse.active);
      const matchesQuery =
        !query ||
        warehouse.warehouseCode.toLowerCase().includes(query) ||
        warehouse.warehouseName.toLowerCase().includes(query) ||
        (warehouse.city ?? '').toLowerCase().includes(query) ||
        (warehouse.contactPerson ?? '').toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.warehouseService.list().subscribe({
      next: (warehouses) => {
        this.warehouses.set(warehouses);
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
      warehouseCode: '',
      warehouseName: '',
      address: '',
      city: '',
      contactPerson: '',
      active: true
    });
    this.formOpen.set(true);
  }

  openEdit(warehouse: Warehouse): void {
    this.editing.set(warehouse);
    this.form.reset({
      warehouseCode: warehouse.warehouseCode,
      warehouseName: warehouse.warehouseName,
      address: warehouse.address ?? '',
      city: warehouse.city ?? '',
      contactPerson: warehouse.contactPerson ?? '',
      active: warehouse.active
    });
    this.formOpen.set(true);
  }

  openDetail(warehouse: Warehouse): void {
    this.selected.set(warehouse);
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
      warehouseCode: raw.warehouseCode,
      warehouseName: raw.warehouseName,
      address: raw.address || null,
      city: raw.city || null,
      contactPerson: raw.contactPerson || null,
      active: raw.active
    };
    const editing = this.editing();
    const request = editing
      ? this.warehouseService.update(editing.warehouseId, payload)
      : this.warehouseService.create(payload);

    request.subscribe({
      next: () => {
        this.toast.success(editing ? 'Warehouse updated' : 'Warehouse created', payload.warehouseName);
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

  async remove(warehouse: Warehouse): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Delete warehouse?',
      message: `"${warehouse.warehouseName}" will be permanently removed. Warehouses with stock movement history cannot be deleted — deactivate them instead.`,
      confirmText: 'Delete warehouse',
      danger: true
    });
    if (!confirmed) {
      return;
    }
    this.warehouseService.delete(warehouse.warehouseId).subscribe({
      next: () => {
        this.toast.success('Warehouse deleted', warehouse.warehouseName);
        this.load();
      }
    });
  }

  async toggleActive(warehouse: Warehouse): Promise<void> {
    const nextState = !warehouse.active;
    const confirmed = await this.confirm.confirm({
      title: nextState ? 'Activate warehouse?' : 'Deactivate warehouse?',
      message: nextState
        ? `"${warehouse.warehouseName}" will be available for new movements.`
        : `"${warehouse.warehouseName}" will be hidden from new movements but its history stays intact.`,
      confirmText: nextState ? 'Activate' : 'Deactivate',
      danger: !nextState
    });
    if (!confirmed) {
      return;
    }
    this.warehouseService
      .update(warehouse.warehouseId, {
        warehouseCode: warehouse.warehouseCode,
        warehouseName: warehouse.warehouseName,
        address: warehouse.address,
        city: warehouse.city,
        contactPerson: warehouse.contactPerson,
        active: nextState
      })
      .subscribe({
        next: () => {
          this.toast.success(nextState ? 'Warehouse activated' : 'Warehouse deactivated', warehouse.warehouseName);
          this.load();
        }
      });
  }
}
