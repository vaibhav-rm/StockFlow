import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmService } from '../../core/confirm.service';
import { applyServerErrors, clearServerErrors, controlError } from '../../core/form.utils';
import { ItemService } from '../../core/item.service';
import { Item } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { EmptyStateComponent } from '../../shared/empty-state.component';
import { IconComponent } from '../../shared/icon.component';
import { ModalComponent } from '../../shared/modal.component';
import { SpinnerComponent } from '../../shared/spinner.component';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

type StatusFilter = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    IconComponent,
    ModalComponent,
    EmptyStateComponent,
    SpinnerComponent,
    StatusBadgeComponent
  ],
  templateUrl: './items.component.html',
  styleUrl: './items.component.scss'
})
export class ItemsComponent implements OnInit {
  private readonly itemService = inject(ItemService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);
  private readonly fb = inject(FormBuilder);

  readonly items = signal<Item[]>([]);
  readonly loading = signal(true);
  readonly search = signal('');
  readonly statusFilter = signal<StatusFilter>('all');

  readonly formOpen = signal(false);
  readonly detailOpen = signal(false);
  readonly editing = signal<Item | null>(null);
  readonly selected = signal<Item | null>(null);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    itemCode: [
      '',
      [
        Validators.required,
        Validators.maxLength(40),
        Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9_-]*$/)
      ]
    ],
    itemName: ['', [Validators.required, Validators.maxLength(120)]],
    category: ['', [Validators.required, Validators.maxLength(80)]],
    unit: ['', [Validators.required, Validators.maxLength(20)]],
    reorderLevel: [0, [Validators.required, Validators.min(0)]],
    active: [true]
  });

  readonly activeCount = computed(() => this.items().filter((item) => item.active).length);
  readonly inactiveCount = computed(() => this.items().filter((item) => !item.active).length);

  readonly filteredItems = computed(() => {
    const query = this.search().trim().toLowerCase();
    const filter = this.statusFilter();
    return this.items().filter((item) => {
      const matchesStatus =
        filter === 'all' || (filter === 'active' ? item.active : !item.active);
      const matchesQuery =
        !query ||
        item.itemCode.toLowerCase().includes(query) ||
        item.itemName.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.unit.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.itemService.list().subscribe({
      next: (items) => {
        this.items.set(items);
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
    this.form.reset({ itemCode: '', itemName: '', category: '', unit: '', reorderLevel: 0, active: true });
    this.formOpen.set(true);
  }

  openEdit(item: Item): void {
    this.editing.set(item);
    this.form.reset({
      itemCode: item.itemCode,
      itemName: item.itemName,
      category: item.category,
      unit: item.unit,
      reorderLevel: item.reorderLevel,
      active: item.active
    });
    this.formOpen.set(true);
  }

  openDetail(item: Item): void {
    this.selected.set(item);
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
    const payload = this.form.getRawValue();
    const editing = this.editing();
    const request = editing
      ? this.itemService.update(editing.itemId, payload)
      : this.itemService.create(payload);

    request.subscribe({
      next: () => {
        this.toast.success(editing ? 'Item updated' : 'Item created', payload.itemName);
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

  async remove(item: Item): Promise<void> {
    const confirmed = await this.confirm.confirm({
      title: 'Delete item?',
      message: `"${item.itemName}" will be permanently removed. Items with stock movement history cannot be deleted — deactivate them instead.`,
      confirmText: 'Delete item',
      danger: true
    });
    if (!confirmed) {
      return;
    }
    this.itemService.delete(item.itemId).subscribe({
      next: () => {
        this.toast.success('Item deleted', item.itemName);
        this.load();
      }
    });
  }

  async toggleActive(item: Item): Promise<void> {
    const nextState = !item.active;
    const confirmed = await this.confirm.confirm({
      title: nextState ? 'Activate item?' : 'Deactivate item?',
      message: nextState
        ? `"${item.itemName}" will be available for new movements.`
        : `"${item.itemName}" will be hidden from new movements but its history stays intact.`,
      confirmText: nextState ? 'Activate' : 'Deactivate',
      danger: !nextState
    });
    if (!confirmed) {
      return;
    }
    this.itemService
      .update(item.itemId, {
        itemCode: item.itemCode,
        itemName: item.itemName,
        category: item.category,
        unit: item.unit,
        reorderLevel: item.reorderLevel,
        active: nextState
      })
      .subscribe({
        next: () => {
          this.toast.success(nextState ? 'Item activated' : 'Item deactivated', item.itemName);
          this.load();
        }
      });
  }
}
