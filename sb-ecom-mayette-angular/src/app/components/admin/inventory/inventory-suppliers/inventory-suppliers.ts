import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SupplierService, ToastService } from '../../../../services';
import { Supplier } from '../../../../models';
import { Paginations } from '../../../shared/paginations/paginations';
import { DeleteModal } from '../../../shared/delete-modal/delete-modal';

@Component({
  selector: 'app-inventory-suppliers',
  standalone: true,
  imports: [CommonModule, FormsModule, Paginations, DeleteModal],
  templateUrl: './inventory-suppliers.html',
  styleUrl: './inventory-suppliers.css',
})
export class InventorySuppliers implements OnInit {
  searchKeyword = signal('');
  showModal = signal(false);
  showDeleteModal = signal(false);
  isEditing = signal(false);
  currentSupplier = signal<Partial<Supplier>>({});
  supplierToDelete = signal<Supplier | null>(null);

  constructor(
    public supplierService: SupplierService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.supplierService.fetchSuppliers();
  }

  onSearch(): void {
    const keyword = this.searchKeyword();
    if (keyword) {
      this.supplierService.searchSuppliers(keyword);
    } else {
      this.supplierService.fetchSuppliers();
    }
  }

  onPageChange(page: number): void {
    this.supplierService.fetchSuppliers(`pageNumber=${page}`);
  }

  openAddModal(): void {
    this.isEditing.set(false);
    this.currentSupplier.set({});
    this.showModal.set(true);
  }

  openEditModal(supplier: Supplier): void {
    this.isEditing.set(true);
    this.currentSupplier.set({ ...supplier });
    this.showModal.set(true);
  }

  closeModal(): void {
    this.showModal.set(false);
    this.currentSupplier.set({});
  }

  async saveSupplier(): Promise<void> {
    const supplier = this.currentSupplier();
    if (!supplier.name) {
      this.toastService.error('Supplier name is required');
      return;
    }

    if (this.isEditing()) {
      const updated = await this.supplierService.updateSupplier(supplier.supplierId!, supplier);
      if (updated) {
        this.toastService.success('Supplier updated successfully');
        this.closeModal();
      }
    } else {
      const created = await this.supplierService.createSupplier(supplier);
      if (created) {
        this.toastService.success('Supplier created successfully');
        this.closeModal();
      }
    }
  }

  openDeleteModal(supplier: Supplier): void {
    this.supplierToDelete.set(supplier);
    this.showDeleteModal.set(true);
  }

  closeDeleteModal(): void {
    this.showDeleteModal.set(false);
    this.supplierToDelete.set(null);
  }

  async confirmDelete(): Promise<void> {
    const supplier = this.supplierToDelete();
    if (supplier) {
      const deleted = await this.supplierService.deleteSupplier(supplier.supplierId);
      if (deleted) {
        this.toastService.success('Supplier deleted successfully');
      }
      this.closeDeleteModal();
    }
  }

  updateSupplierField(field: keyof Supplier, value: string): void {
    this.currentSupplier.update(s => ({ ...s, [field]: value }));
  }
}
