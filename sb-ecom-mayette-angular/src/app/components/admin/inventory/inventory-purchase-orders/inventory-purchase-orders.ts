import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PurchaseOrderService, SupplierService, ToastService } from '../../../../services';
import { PurchaseOrder, PurchaseOrderStatus } from '../../../../models';
import { Paginations } from '../../../shared/paginations/paginations';

@Component({
  selector: 'app-inventory-purchase-orders',
  standalone: true,
  imports: [CommonModule, FormsModule, Paginations],
  templateUrl: './inventory-purchase-orders.html',
  styleUrl: './inventory-purchase-orders.css',
})
export class InventoryPurchaseOrders implements OnInit {
  statusFilter = signal<PurchaseOrderStatus | 'ALL'>('ALL');
  showCreateModal = signal(false);
  newPO = signal({ supplierId: 0, expectedDeliveryDate: '', notes: '' });

  statuses: PurchaseOrderStatus[] = ['DRAFT', 'PENDING', 'APPROVED', 'RECEIVED', 'COMPLETED', 'CANCELLED'];

  constructor(
    public poService: PurchaseOrderService,
    public supplierService: SupplierService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.poService.fetchPurchaseOrders();
    this.supplierService.fetchSuppliers('pageSize=100');
  }

  onFilterChange(): void {
    const status = this.statusFilter();
    if (status === 'ALL') {
      this.poService.fetchPurchaseOrders();
    } else {
      this.poService.fetchPurchaseOrdersByStatus(status);
    }
  }

  onPageChange(page: number): void {
    this.poService.fetchPurchaseOrders(`pageNumber=${page}`);
  }

  getStatusClass(status: PurchaseOrderStatus): string {
    const classes: Record<PurchaseOrderStatus, string> = {
      DRAFT: 'status-draft',
      PENDING: 'status-pending',
      APPROVED: 'status-approved',
      RECEIVED: 'status-received',
      COMPLETED: 'status-completed',
      CANCELLED: 'status-cancelled'
    };
    return classes[status];
  }

  openCreateModal(): void {
    this.newPO.set({ supplierId: 0, expectedDeliveryDate: '', notes: '' });
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  async createPurchaseOrder(): Promise<void> {
    const po = this.newPO();
    if (!po.supplierId) {
      this.toastService.error('Please select a supplier');
      return;
    }
    const created = await this.poService.createPurchaseOrder({
      supplierId: po.supplierId,
      expectedDeliveryDate: po.expectedDeliveryDate,
      notes: po.notes,
      items: []
    });
    if (created) {
      this.toastService.success('Purchase order created');
      this.closeCreateModal();
    }
  }

  async submitForApproval(po: PurchaseOrder): Promise<void> {
    const updated = await this.poService.submitForApproval(po.poId);
    if (updated) this.toastService.success('Submitted for approval');
  }

  async approve(po: PurchaseOrder): Promise<void> {
    const updated = await this.poService.approvePurchaseOrder(po.poId);
    if (updated) this.toastService.success('Purchase order approved');
  }

  async complete(po: PurchaseOrder): Promise<void> {
    const updated = await this.poService.completePurchaseOrder(po.poId);
    if (updated) this.toastService.success('Purchase order completed');
  }

  async cancel(po: PurchaseOrder): Promise<void> {
    if (confirm('Are you sure you want to cancel this purchase order?')) {
      const updated = await this.poService.cancelPurchaseOrder(po.poId);
      if (updated) this.toastService.success('Purchase order cancelled');
    }
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(value);
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-PH');
  }

  updateSupplierId(value: number): void {
    this.newPO.update(p => ({ ...p, supplierId: value }));
  }

  updateExpectedDeliveryDate(value: string): void {
    this.newPO.update(p => ({ ...p, expectedDeliveryDate: value }));
  }

  updateNotes(value: string): void {
    this.newPO.update(p => ({ ...p, notes: value }));
  }
}
