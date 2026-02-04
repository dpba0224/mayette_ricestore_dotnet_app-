import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../services';
import { Paginations } from '../../shared/paginations/paginations';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, Paginations],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.css',
})
export class AdminOrders implements OnInit {
  constructor(public orderService: OrderService) {}

  ngOnInit(): void {
    this.orderService.fetchOrders();
  }

  onPageChange(page: number): void {
    this.orderService.fetchOrders(`pageNumber=${page}`);
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'delivered':
        return 'status-delivered';
      case 'shipped':
        return 'status-shipped';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-default';
    }
  }
}
