import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { InventoryService, InventoryReportService } from '../../../../services';
import { LowStockAlert, InventoryReport } from '../../../../models';

@Component({
  selector: 'app-inventory-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './inventory-dashboard.html',
  styleUrl: './inventory-dashboard.css',
})
export class InventoryDashboard implements OnInit {
  lowStockAlerts = signal<LowStockAlert[]>([]);
  stockValuation = signal<InventoryReport | null>(null);

  stats = signal({
    lowStockCount: 0,
    totalInventoryValue: 0,
    totalProducts: 0,
    expiringBatches: 0
  });

  constructor(
    public inventoryService: InventoryService,
    private reportService: InventoryReportService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Fetch low stock count
    this.inventoryService.fetchLowStockCount();

    // Fetch low stock alerts (top 5)
    this.inventoryService.fetchLowStockAlerts(0, 5);

    // Fetch stock valuation
    this.reportService.generateStockValuationReport().then(report => {
      if (report) {
        this.stockValuation.set(report);
        this.stats.update(s => ({
          ...s,
          totalInventoryValue: report.totalValue,
          totalProducts: report.totalItems
        }));
      }
    });
  }

  getStatIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'low-stock': 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z',
      'inventory': 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      'valuation': 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
      'batches': 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
    };
    return icons[type] || icons['inventory'];
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP'
    }).format(value);
  }
}
