import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import {
  PurchaseOrder,
  PurchaseOrderResponse,
  PurchaseOrderStatus,
  CreatePurchaseOrderRequest,
  CreatePurchaseOrderItemRequest,
  ReceiveItemRequest
} from '../models';

@Injectable({
  providedIn: 'root',
})
export class PurchaseOrderService {
  private apiUrl = `${environment.apiUrl}/admin/purchase-orders`;

  private _purchaseOrders = signal<PurchaseOrder[]>([]);
  private _currentPO = signal<PurchaseOrder | null>(null);
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);
  private _pagination = signal({
    pageNumber: 0,
    pageSize: 10,
    totalElements: 0,
    totalPages: 0,
    lastPage: false
  });

  readonly purchaseOrders = this._purchaseOrders.asReadonly();
  readonly currentPO = this._currentPO.asReadonly();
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

  // ============== CRUD ==============

  fetchPurchaseOrders(queryString?: string): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    const url = queryString ? `${this.apiUrl}?${queryString}` : this.apiUrl;

    this.http.get<PurchaseOrderResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._purchaseOrders.set(response.content);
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
        this._errorMessage.set(error?.error?.message || 'Failed to fetch purchase orders');
      }
    });
  }

  fetchPurchaseOrdersByStatus(status: PurchaseOrderStatus, pageNumber: number = 0, pageSize: number = 10): void {
    this._isLoading.set(true);
    const url = `${this.apiUrl}/status/${status}?pageNumber=${pageNumber}&pageSize=${pageSize}`;

    this.http.get<PurchaseOrderResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._purchaseOrders.set(response.content);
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
        this._errorMessage.set(error?.error?.message || 'Failed to fetch purchase orders');
      }
    });
  }

  getPurchaseOrderById(poId: number): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.get<PurchaseOrder>(`${this.apiUrl}/${poId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (po) => {
          this._currentPO.set(po);
          this._isLoading.set(false);
          resolve(po);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to fetch purchase order');
          resolve(null);
        }
      });
    });
  }

  createPurchaseOrder(request: CreatePurchaseOrderRequest): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.post<PurchaseOrder>(this.apiUrl, request, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (created) => {
          this._purchaseOrders.update(pos => [created, ...pos]);
          this._isLoading.set(false);
          resolve(created);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to create purchase order');
          resolve(null);
        }
      });
    });
  }

  updatePurchaseOrder(poId: number, data: Partial<PurchaseOrder>): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.put<PurchaseOrder>(`${this.apiUrl}/${poId}`, data, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._purchaseOrders.update(pos =>
            pos.map(po => po.poId === poId ? updated : po)
          );
          this._currentPO.set(updated);
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to update purchase order');
          resolve(null);
        }
      });
    });
  }

  deletePurchaseOrder(poId: number): Promise<boolean> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.delete(`${this.apiUrl}/${poId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true,
        responseType: 'text'
      }).subscribe({
        next: () => {
          this._purchaseOrders.update(pos => pos.filter(po => po.poId !== poId));
          this._isLoading.set(false);
          resolve(true);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to delete purchase order');
          resolve(false);
        }
      });
    });
  }

  // ============== Status Workflow ==============

  submitForApproval(poId: number): Promise<PurchaseOrder | null> {
    return this.updateStatus(poId, 'submit');
  }

  approvePurchaseOrder(poId: number): Promise<PurchaseOrder | null> {
    return this.updateStatus(poId, 'approve');
  }

  completePurchaseOrder(poId: number): Promise<PurchaseOrder | null> {
    return this.updateStatus(poId, 'complete');
  }

  cancelPurchaseOrder(poId: number): Promise<PurchaseOrder | null> {
    return this.updateStatus(poId, 'cancel');
  }

  private updateStatus(poId: number, action: string): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.put<PurchaseOrder>(`${this.apiUrl}/${poId}/${action}`, {}, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._purchaseOrders.update(pos =>
            pos.map(po => po.poId === poId ? updated : po)
          );
          this._currentPO.set(updated);
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || `Failed to ${action} purchase order`);
          resolve(null);
        }
      });
    });
  }

  receivePurchaseOrder(poId: number, receivedItems: ReceiveItemRequest[], batchId?: number): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    const url = batchId
      ? `${this.apiUrl}/${poId}/receive?batchId=${batchId}`
      : `${this.apiUrl}/${poId}/receive`;

    return new Promise((resolve) => {
      this.http.put<PurchaseOrder>(url, receivedItems, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._purchaseOrders.update(pos =>
            pos.map(po => po.poId === poId ? updated : po)
          );
          this._currentPO.set(updated);
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to receive purchase order');
          resolve(null);
        }
      });
    });
  }

  // ============== Item Operations ==============

  addItemToPurchaseOrder(poId: number, item: CreatePurchaseOrderItemRequest): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.post<PurchaseOrder>(`${this.apiUrl}/${poId}/items`, item, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._purchaseOrders.update(pos =>
            pos.map(po => po.poId === poId ? updated : po)
          );
          this._currentPO.set(updated);
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to add item');
          resolve(null);
        }
      });
    });
  }

  removeItemFromPurchaseOrder(poId: number, itemId: number): Promise<PurchaseOrder | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.delete<PurchaseOrder>(`${this.apiUrl}/${poId}/items/${itemId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._purchaseOrders.update(pos =>
            pos.map(po => po.poId === poId ? updated : po)
          );
          this._currentPO.set(updated);
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to remove item');
          resolve(null);
        }
      });
    });
  }

  clearError(): void {
    this._errorMessage.set(null);
  }

  clearCurrentPO(): void {
    this._currentPO.set(null);
  }
}
