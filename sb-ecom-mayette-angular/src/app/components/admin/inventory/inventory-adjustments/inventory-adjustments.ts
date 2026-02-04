import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService, ProductService, ToastService } from '../../../../services';
import { StockAdjustment } from '../../../../models';

@Component({
  selector: 'app-inventory-adjustments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory-adjustments.html',
  styleUrl: './inventory-adjustments.css',
})
export class InventoryAdjustments implements OnInit {
  adjustment = signal<StockAdjustment>({
    productId: 0,
    adjustmentType: 'ADJUSTMENT',
    quantity: 0,
    reason: ''
  });

  adjustmentTypes = [
    { value: 'IN', label: 'Stock In (Add)' },
    { value: 'OUT', label: 'Stock Out (Remove)' },
    { value: 'ADJUSTMENT', label: 'Adjustment (Correction)' }
  ];

  constructor(
    public inventoryService: InventoryService,
    public productService: ProductService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.productService.fetchProducts('pageSize=100');
  }

  async submitAdjustment(): Promise<void> {
    const adj = this.adjustment();
    if (!adj.productId) {
      this.toastService.error('Please select a product');
      return;
    }
    if (!adj.quantity || adj.quantity <= 0) {
      this.toastService.error('Please enter a valid quantity');
      return;
    }
    if (!adj.reason?.trim()) {
      this.toastService.error('Please provide a reason for this adjustment');
      return;
    }

    const result = await this.inventoryService.adjustStock(adj);
    if (result) {
      this.toastService.success('Stock adjustment completed successfully');
      this.resetForm();
    }
  }

  resetForm(): void {
    this.adjustment.set({
      productId: 0,
      adjustmentType: 'ADJUSTMENT',
      quantity: 0,
      reason: ''
    });
  }

  updateField(field: keyof StockAdjustment, value: any): void {
    this.adjustment.update(a => ({ ...a, [field]: value }));
  }
}
