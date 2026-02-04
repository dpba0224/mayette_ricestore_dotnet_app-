import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {
  Inventory,
  InventoryResponse,
  StockAdjustment,
  InventoryBatch,
  InventoryBatchResponse,
  CreateBatchRequest,
  InventoryTransaction,
  InventoryTransactionResponse,
  LowStockAlert,
  LowStockAlertResponse
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class InventoryService {
  private apiUrl = `${environment.apiUrl}/admin/inventory`;

  private _inventory = signal<Inventory[]>([]);
  private _batches = signal<InventoryBatch[]>([]);
  private _transactions = signal<InventoryTransaction[]>([]);
  private _lowStockAlerts = signal<LowStockAlert[]>([]);
  private _lowStockCount = signal<number>(0);
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);
  private _pagination = signal({
    pageNumber: 0,
    pageSize: 10,
    totalElements: 0,
    totalPages: 0,
    lastPage: false
  });

  readonly inventory = this._inventory.asReadonly();
  readonly batches = this._batches.asReadonly();
  readonly transactions = this._transactions.asReadonly();
  readonly lowStockAlerts = this._lowStockAlerts.asReadonly();
  readonly lowStockCount = this._lowStockCount.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly pagination = this._pagination.asReadonly();

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('jwtToken');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  // ============== Inventory ==============

  fetchInventory(queryString?: string): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    const url = queryString ? `${this.apiUrl}?${queryString}` : this.apiUrl;

    this.http.get<InventoryResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._inventory.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(error?.error?.message || 'Failed to fetch inventory');
      }
    });
  }

  getInventoryByProductId(productId: number): Promise<Inventory[]> {
    return new Promise((resolve) => {
      this.http.get<Inventory[]>(`${this.apiUrl}/product/${productId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (inventory) => resolve(inventory),
        error: () => resolve([])
      });
    });
  }

  adjustStock(adjustment: StockAdjustment): Promise<InventoryTransaction | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.post<InventoryTransaction>(`${this.apiUrl}/adjust`, adjustment, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (transaction) => {
          this._isLoading.set(false);
          resolve(transaction);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to adjust stock');
          resolve(null);
        }
      });
    });
  }

  updateInventory(inventoryId: number, data: Partial<Inventory>): Promise<Inventory | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.put<Inventory>(`${this.apiUrl}/${inventoryId}`, data, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._inventory.update(inv =>
            inv.map(i => i.inventoryId === inventoryId ? updated : i)
          );
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to update inventory');
          resolve(null);
        }
      });
    });
  }

  // ============== Low Stock Alerts ==============

  fetchLowStockAlerts(pageNumber: number = 0, pageSize: number = 10): void {
    this._isLoading.set(true);
    const url = `${this.apiUrl}/low-stock?pageNumber=${pageNumber}&pageSize=${pageSize}`;

    this.http.get<LowStockAlertResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._lowStockAlerts.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(error?.error?.message || 'Failed to fetch low stock alerts');
      }
    });
  }

  fetchLowStockCount(): void {
    this.http.get<number>(`${this.apiUrl}/alerts/count`, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (count) => this._lowStockCount.set(count),
      error: () => this._lowStockCount.set(0)
    });
  }

  // ============== Batches ==============

  fetchBatches(queryString?: string): void {
    this._isLoading.set(true);
    const url = queryString ? `${this.apiUrl}/batches?${queryString}` : `${this.apiUrl}/batches`;

    this.http.get<InventoryBatchResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._batches.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(error?.error?.message || 'Failed to fetch batches');
      }
    });
  }

  getBatchesByCategoryId(categoryId: number): Promise<InventoryBatch[]> {
    return new Promise((resolve) => {
      this.http.get<InventoryBatch[]>(`${this.apiUrl}/batches/category/${categoryId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (batches) => resolve(batches),
        error: () => resolve([])
      });
    });
  }

  createBatch(batch: CreateBatchRequest): Promise<InventoryBatch | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.post<InventoryBatch>(`${this.apiUrl}/batches`, batch, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (created) => {
          this._batches.update(batches => [created, ...batches]);
          this._isLoading.set(false);
          resolve(created);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to create batch');
          resolve(null);
        }
      });
    });
  }

  fetchExpiringBatches(daysAhead: number = 30, pageNumber: number = 0, pageSize: number = 10): void {
    this._isLoading.set(true);
    const url = `${this.apiUrl}/batches/expiring?daysAhead=${daysAhead}&pageNumber=${pageNumber}&pageSize=${pageSize}`;

    this.http.get<InventoryBatchResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._batches.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(error?.error?.message || 'Failed to fetch expiring batches');
      }
    });
  }

  // ============== Transactions ==============

  fetchTransactions(queryString?: string): void {
    this._isLoading.set(true);
    const url = queryString ? `${this.apiUrl}/transactions?${queryString}` : `${this.apiUrl}/transactions`;

    this.http.get<InventoryTransactionResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._transactions.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(error?.error?.message || 'Failed to fetch transactions');
      }
    });
  }

  fetchTransactionsByProductId(productId: number, pageNumber: number = 0, pageSize: number = 10): void {
    this._isLoading.set(true);
    const url = `${this.apiUrl}/transactions/product/${productId}?pageNumber=${pageNumber}&pageSize=${pageSize}`;

    this.http.get<InventoryTransactionResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._transactions.set(response.content);
        this._pagination.set({
          pageNumber: response.pageNumber,
          pageSize: response.pageSize,
          totalElements: response.totalElements,
          totalPages: response.totalPages,
          lastPage: response.lastPage
        });
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(error?.error?.message || 'Failed to fetch transactions');
      }
    });
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}
