import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { Sidebar, SidebarItem } from '../../shared/sidebar/sidebar';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, Sidebar],
  templateUrl: './admin-layout.html',
  styleUrl: './admin-layout.css',
})
export class AdminLayout {
  sidebarOpen = signal(true);

  sidebarItems: SidebarItem[] = [
    { label: 'Dashboard', icon: 'dashboard', route: '/admin' },
    { label: 'Products', icon: 'products', route: '/admin/products' },
    { label: 'Categories', icon: 'categories', route: '/admin/categories' },
    { label: 'Orders', icon: 'orders', route: '/admin/orders' },
    { label: 'Sellers', icon: 'sellers', route: '/admin/sellers' },
    {
      label: 'Inventory',
      icon: 'inventory',
      route: '/admin/inventory',
      children: [
        { label: 'Overview', icon: 'dashboard', route: '/admin/inventory' },
        { label: 'Stock Levels', icon: 'stock', route: '/admin/inventory/stock' },
        { label: 'Suppliers', icon: 'suppliers', route: '/admin/inventory/suppliers' },
        { label: 'Purchase Orders', icon: 'purchaseOrders', route: '/admin/inventory/purchase-orders' },
        { label: 'Batches', icon: 'batches', route: '/admin/inventory/batches' },
        { label: 'Adjustments', icon: 'adjustments', route: '/admin/inventory/adjustments' },
        { label: 'Transactions', icon: 'transactions', route: '/admin/inventory/transactions' },
        { label: 'Reports', icon: 'reports', route: '/admin/inventory/reports' },
      ]
    },
  ];

  toggleSidebar(): void {
    this.sidebarOpen.update(open => !open);
  }
}
