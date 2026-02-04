import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../../../services';
import { Paginations } from '../../../shared/paginations/paginations';

@Component({
  selector: 'app-inventory-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, Paginations],
  templateUrl: './inventory-transactions.html',
  styleUrl: './inventory-transactions.css',
})
export class InventoryTransactions implements OnInit {
  typeFilter = signal<string>('ALL');
  dateFrom = signal<string>('');
  dateTo = signal<string>('');

  transactionTypes = ['IN', 'OUT', 'ADJUSTMENT'];

  constructor(public inventoryService: InventoryService) {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    this.dateTo.set(today.toISOString().split('T')[0]);
    this.dateFrom.set(thirtyDaysAgo.toISOString().split('T')[0]);
  }

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    let params = '';
    const type = this.typeFilter();
    if (type !== 'ALL') {
      params += `type=${type}`;
    }
    this.inventoryService.fetchTransactions(params || undefined);
  }

  onFilterChange(): void {
    this.loadTransactions();
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleString();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount);
  }

  getTypeClass(type: string): string {
    switch (type) {
      case 'IN': return 'type-in';
      case 'OUT': return 'type-out';
      case 'ADJUSTMENT': return 'type-adjustment';
      default: return '';
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'IN': return '↑';
      case 'OUT': return '↓';
      case 'ADJUSTMENT': return '↔';
      default: return '';
    }
  }

  onPageChange(page: number): void {
    let params = `page=${page - 1}`;
    const type = this.typeFilter();
    if (type !== 'ALL') {
      params += `&type=${type}`;
    }
    this.inventoryService.fetchTransactions(params);
  }
}
