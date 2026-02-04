import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { InventoryReport } from '../models';

@Injectable({
  providedIn: 'root',
})
export class InventoryReportService {
  private apiUrl = `${environment.apiUrl}/admin/inventory/reports`;

  private _currentReport = signal<InventoryReport | null>(null);
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);

  readonly currentReport = this._currentReport.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  generateStockLevelsReport(categoryId?: number): Promise<InventoryReport | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    const url = categoryId
      ? `${this.apiUrl}/stock-levels?categoryId=${categoryId}`
      : `${this.apiUrl}/stock-levels`;

    return new Promise((resolve) => {
      this.http.get<InventoryReport>(url, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (report) => {
          this._currentReport.set(report);
          this._isLoading.set(false);
          resolve(report);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to generate stock levels report');
          resolve(null);
        }
      });
    });
  }

  generateStockMovementReport(startDate: string, endDate: string, productId?: number): Promise<InventoryReport | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    let url = `${this.apiUrl}/stock-movement?startDate=${startDate}&endDate=${endDate}`;
    if (productId) {
      url += `&productId=${productId}`;
    }

    return new Promise((resolve) => {
      this.http.get<InventoryReport>(url, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (report) => {
          this._currentReport.set(report);
          this._isLoading.set(false);
          resolve(report);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to generate stock movement report');
          resolve(null);
        }
      });
    });
  }

  generateLowStockReport(): Promise<InventoryReport | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.get<InventoryReport>(`${this.apiUrl}/low-stock`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (report) => {
          this._currentReport.set(report);
          this._isLoading.set(false);
          resolve(report);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to generate low stock report');
          resolve(null);
        }
      });
    });
  }

  generatePurchaseHistoryReport(startDate: string, endDate: string, supplierId?: number): Promise<InventoryReport | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    let url = `${this.apiUrl}/purchase-history?startDate=${startDate}&endDate=${endDate}`;
    if (supplierId) {
      url += `&supplierId=${supplierId}`;
    }

    return new Promise((resolve) => {
      this.http.get<InventoryReport>(url, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (report) => {
          this._currentReport.set(report);
          this._isLoading.set(false);
          resolve(report);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to generate purchase history report');
          resolve(null);
        }
      });
    });
  }

  generateStockValuationReport(): Promise<InventoryReport | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.get<InventoryReport>(`${this.apiUrl}/valuation`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (report) => {
          this._currentReport.set(report);
          this._isLoading.set(false);
          resolve(report);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to generate stock valuation report');
          resolve(null);
        }
      });
    });
  }

  generateExpiringBatchesReport(daysAhead: number = 30): Promise<InventoryReport | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.get<InventoryReport>(`${this.apiUrl}/expiring-batches?daysAhead=${daysAhead}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (report) => {
          this._currentReport.set(report);
          this._isLoading.set(false);
          resolve(report);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to generate expiring batches report');
          resolve(null);
        }
      });
    });
  }

  clearReport(): void {
    this._currentReport.set(null);
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}
