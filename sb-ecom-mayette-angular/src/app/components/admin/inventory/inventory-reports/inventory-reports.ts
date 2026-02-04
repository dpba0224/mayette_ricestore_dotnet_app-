import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryReportService } from '../../../../services';

@Component({
  selector: 'app-inventory-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory-reports.html',
  styleUrl: './inventory-reports.css',
})
export class InventoryReports {
  selectedReport = signal<string>('stock-levels');
  dateFrom = signal<string>('');
  dateTo = signal<string>('');

  reportTypes = [
    { value: 'stock-levels', label: 'Current Stock Levels', description: 'View current inventory quantities for all products' },
    { value: 'stock-movement', label: 'Stock Movement History', description: 'Track all inventory ins and outs over time' },
    { value: 'low-stock', label: 'Low Stock Report', description: 'Products below reorder threshold' },
    { value: 'purchase-history', label: 'Purchase Order History', description: 'Summary of all purchase orders' },
    { value: 'valuation', label: 'Stock Valuation', description: 'Total inventory value by product' },
    { value: 'expiring-batches', label: 'Expiring Batches', description: 'Batches expiring within selected period' }
  ];

  // Computed signals to extract report data and columns
  reportData = computed(() => {
    const report = this.reportService.currentReport();
    return report?.data || [];
  });

  reportColumns = computed(() => {
    const data = this.reportData();
    if (data.length === 0) return [];
    return Object.keys(data[0]);
  });

  constructor(public reportService: InventoryReportService) {
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
    this.dateTo.set(today.toISOString().split('T')[0]);
    this.dateFrom.set(thirtyDaysAgo.toISOString().split('T')[0]);
  }

  selectReport(reportType: string): void {
    this.selectedReport.set(reportType);
    this.reportService.clearReport();
  }

  async generateReport(): Promise<void> {
    const reportType = this.selectedReport();
    const from = this.dateFrom();
    const to = this.dateTo();

    switch (reportType) {
      case 'stock-levels':
        await this.reportService.generateStockLevelsReport();
        break;
      case 'stock-movement':
        await this.reportService.generateStockMovementReport(from, to);
        break;
      case 'low-stock':
        await this.reportService.generateLowStockReport();
        break;
      case 'purchase-history':
        await this.reportService.generatePurchaseHistoryReport(from, to);
        break;
      case 'valuation':
        await this.reportService.generateStockValuationReport();
        break;
      case 'expiring-batches':
        await this.reportService.generateExpiringBatchesReport(30);
        break;
    }
  }

  needsDateRange(): boolean {
    const reportType = this.selectedReport();
    return reportType === 'stock-movement' || reportType === 'purchase-history';
  }

  getReportLabel(): string {
    const report = this.reportTypes.find(r => r.value === this.selectedReport());
    return report?.label || '';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString();
  }

  exportReport(): void {
    const data = this.reportData();
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map((row: Record<string, unknown>) => headers.map(h => `"${row[h] ?? ''}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.selectedReport()}-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
