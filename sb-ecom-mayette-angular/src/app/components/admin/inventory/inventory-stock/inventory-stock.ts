import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService, ToastService } from '../../../../services';
import { Inventory } from '../../../../models';
import { Paginations } from '../../../shared/paginations/paginations';

@Component({
  selector: 'app-inventory-stock',
  standalone: true,
  imports: [CommonModule, FormsModule, Paginations],
  templateUrl: './inventory-stock.html',
  styleUrl: './inventory-stock.css',
})
export class InventoryStock implements OnInit {
  searchKeyword = signal('');
  filterLowStock = signal(false);

  constructor(
    public inventoryService: InventoryService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadInventory();
  }

  loadInventory(): void {
    let queryString = '';
    if (this.filterLowStock()) {
      this.inventoryService.fetchLowStockAlerts();
    } else {
      this.inventoryService.fetchInventory(queryString);
    }
  }

  onSearch(): void {
    const keyword = this.searchKeyword();
    const queryString = keyword ? `keyword=${encodeURIComponent(keyword)}` : '';
    this.inventoryService.fetchInventory(queryString);
  }

  onPageChange(page: number): void {
    let queryString = `pageNumber=${page}`;
    const keyword = this.searchKeyword();
    if (keyword) {
      queryString += `&keyword=${encodeURIComponent(keyword)}`;
    }
    this.inventoryService.fetchInventory(queryString);
  }

  toggleLowStockFilter(): void {
    this.filterLowStock.update(v => !v);
    this.loadInventory();
  }

  async updateReorderLevel(inventory: Inventory): Promise<void> {
    const newLevel = prompt('Enter new reorder level:', String(inventory.reorderLevel));
    if (newLevel !== null) {
      const level = parseInt(newLevel, 10);
      if (!isNaN(level) && level >= 0) {
        const updated = await this.inventoryService.updateInventory(inventory.inventoryId, {
          reorderLevel: level
        });
        if (updated) {
          this.toastService.success('Reorder level updated');
        } else {
          this.toastService.error('Failed to update reorder level');
        }
      } else {
        this.toastService.error('Please enter a valid number');
      }
    }
  }

  getStockStatusClass(inventory: Inventory): string {
    if (inventory.isLowStock) return 'status-danger';
    if (inventory.quantityOnHand <= inventory.reorderLevel * 1.5) return 'status-warning';
    return 'status-success';
  }

  getStockStatusText(inventory: Inventory): string {
    if (inventory.isLowStock) return 'Low Stock';
    if (inventory.quantityOnHand <= inventory.reorderLevel * 1.5) return 'Warning';
    return 'In Stock';
  }
}
