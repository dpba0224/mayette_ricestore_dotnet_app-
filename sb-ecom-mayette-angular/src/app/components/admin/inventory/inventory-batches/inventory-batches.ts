import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService, ToastService } from '../../../../services';
import { InventoryBatch } from '../../../../models';
import { Paginations } from '../../../shared/paginations/paginations';

@Component({
  selector: 'app-inventory-batches',
  standalone: true,
  imports: [CommonModule, FormsModule, Paginations],
  templateUrl: './inventory-batches.html',
  styleUrl: './inventory-batches.css',
})
export class InventoryBatches implements OnInit {
  showCreateModal = signal(false);
  showExpiringOnly = signal(false);
  newBatch = signal<Partial<InventoryBatch>>({
    batchNumber: '',
    categoryId: 0,
    categoryName: '',
    manufacturingDate: '',
    expirationDate: ''
  });

  constructor(
    public inventoryService: InventoryService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadBatches();
  }

  loadBatches(): void {
    if (this.showExpiringOnly()) {
      this.inventoryService.fetchExpiringBatches(30);
    } else {
      this.inventoryService.fetchBatches();
    }
  }

  toggleExpiringFilter(): void {
    this.showExpiringOnly.update(v => !v);
    this.loadBatches();
  }

  openCreateModal(): void {
    this.newBatch.set({
      batchNumber: this.generateBatchNumber(),
      categoryId: 0,
      categoryName: '',
      manufacturingDate: new Date().toISOString().split('T')[0],
      expirationDate: ''
    });
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  generateBatchNumber(): string {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `BATCH-${year}${month}${day}-${random}`;
  }

  async createBatch(): Promise<void> {
    const batch = this.newBatch();
    if (!batch.categoryId) {
      this.toastService.error('Please select a category');
      return;
    }
    if (!batch.batchNumber?.trim()) {
      this.toastService.error('Please enter a batch number');
      return;
    }

    const result = await this.inventoryService.createBatch(batch as InventoryBatch);
    if (result) {
      this.toastService.success('Batch created successfully');
      this.closeCreateModal();
      this.loadBatches();
    }
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString();
  }

  isExpiringSoon(expirationDate: string | undefined): boolean {
    if (!expirationDate) return false;
    const expDate = new Date(expirationDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
  }

  isExpired(expirationDate: string | undefined): boolean {
    if (!expirationDate) return false;
    return new Date(expirationDate) < new Date();
  }

  getExpiryStatus(expirationDate: string | undefined): string {
    if (!expirationDate) return '';
    if (this.isExpired(expirationDate)) return 'expired';
    if (this.isExpiringSoon(expirationDate)) return 'expiring-soon';
    return 'valid';
  }

  onPageChange(page: number): void {
    this.inventoryService.fetchBatches(`page=${page - 1}`);
  }

  updateBatchNumber(value: string): void {
    this.newBatch.update(b => ({ ...b, batchNumber: value }));
  }

  updateCategoryId(value: number): void {
    this.newBatch.update(b => ({ ...b, categoryId: value }));
  }

  updateManufacturingDate(value: string): void {
    this.newBatch.update(b => ({ ...b, manufacturingDate: value }));
  }

  updateExpirationDate(value: string): void {
    this.newBatch.update(b => ({ ...b, expirationDate: value }));
  }
}
