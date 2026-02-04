import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Supplier, SupplierResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class SupplierService {
  private apiUrl = `${environment.apiUrl}/admin/suppliers`;

  private _suppliers = signal<Supplier[]>([]);
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);
  private _pagination = signal({
    pageNumber: 0,
    pageSize: 10,
    totalElements: 0,
    totalPages: 0,
    lastPage: false
  });

  readonly suppliers = this._suppliers.asReadonly();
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

  fetchSuppliers(queryString?: string): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    const url = queryString ? `${this.apiUrl}?${queryString}` : this.apiUrl;

    this.http.get<SupplierResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._suppliers.set(response.content);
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
        this._errorMessage.set(error?.error?.message || 'Failed to fetch suppliers');
      }
    });
  }

  getSupplierById(supplierId: number): Promise<Supplier | null> {
    return new Promise((resolve) => {
      this.http.get<Supplier>(`${this.apiUrl}/${supplierId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (supplier) => resolve(supplier),
        error: () => resolve(null)
      });
    });
  }

  createSupplier(supplier: Partial<Supplier>): Promise<Supplier | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.post<Supplier>(this.apiUrl, supplier, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (created) => {
          this._suppliers.update(suppliers => [created, ...suppliers]);
          this._isLoading.set(false);
          resolve(created);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to create supplier');
          resolve(null);
        }
      });
    });
  }

  updateSupplier(supplierId: number, supplier: Partial<Supplier>): Promise<Supplier | null> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.put<Supplier>(`${this.apiUrl}/${supplierId}`, supplier, {
        headers: this.getAuthHeaders(),
        withCredentials: true
      }).subscribe({
        next: (updated) => {
          this._suppliers.update(suppliers =>
            suppliers.map(s => s.supplierId === supplierId ? updated : s)
          );
          this._isLoading.set(false);
          resolve(updated);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to update supplier');
          resolve(null);
        }
      });
    });
  }

  deleteSupplier(supplierId: number): Promise<boolean> {
    this._isLoading.set(true);
    return new Promise((resolve) => {
      this.http.delete(`${this.apiUrl}/${supplierId}`, {
        headers: this.getAuthHeaders(),
        withCredentials: true,
        responseType: 'text'
      }).subscribe({
        next: () => {
          this._suppliers.update(suppliers =>
            suppliers.filter(s => s.supplierId !== supplierId)
          );
          this._isLoading.set(false);
          resolve(true);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(error?.error?.message || 'Failed to delete supplier');
          resolve(false);
        }
      });
    });
  }

  searchSuppliers(keyword: string, pageNumber: number = 0, pageSize: number = 10): void {
    this._isLoading.set(true);
    const url = `${this.apiUrl}/search?keyword=${encodeURIComponent(keyword)}&pageNumber=${pageNumber}&pageSize=${pageSize}`;

    this.http.get<SupplierResponse>(url, {
      headers: this.getAuthHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._suppliers.set(response.content);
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
        this._errorMessage.set(error?.error?.message || 'Failed to search suppliers');
      }
    });
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}
