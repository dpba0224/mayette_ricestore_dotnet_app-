import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Order, OrderRequest, OrderResponse } from '../models/order.model';
import { AuthService } from './auth.service';
import { CartService } from './cart.service';
import { Pagination } from '../models';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = environment.apiUrl;

  // State signals
  private _orders = signal<Order[]>([]);
  private _currentOrder = signal<Order | null>(null);
  private _pagination = signal<Pagination>({
    pageNumber: 0,
    pageSize: 10,
    totalElements: 0,
    totalPages: 0,
    lastPage: false
  });
  private _isLoading = signal<boolean>(false);
  private _errorMessage = signal<string | null>(null);

  // Public readonly signals
  readonly orders = this._orders.asReadonly();
  readonly currentOrder = this._currentOrder.asReadonly();
  readonly pagination = this._pagination.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private cartService: CartService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.token();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    });
  }

  fetchOrders(queryString?: string): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    const url = queryString
      ? `${this.apiUrl}/orders?${queryString}`
      : `${this.apiUrl}/orders`;

    this.http.get<OrderResponse>(url, {
      headers: this.getHeaders(),
      withCredentials: true
    }).subscribe({
      next: (response) => {
        this._orders.set(response.content);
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
        this._errorMessage.set(
          error?.error?.message || 'Failed to fetch orders'
        );
      }
    });
  }

  fetchOrderById(orderId: number): void {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    this.http.get<Order>(`${this.apiUrl}/orders/${orderId}`, {
      headers: this.getHeaders(),
      withCredentials: true
    }).subscribe({
      next: (order) => {
        this._currentOrder.set(order);
        this._isLoading.set(false);
      },
      error: (error) => {
        this._isLoading.set(false);
        this._errorMessage.set(
          error?.error?.message || 'Failed to fetch order'
        );
      }
    });
  }

  createOrder(orderData: OrderRequest): Promise<Order | null> {
    this._isLoading.set(true);
    this._errorMessage.set(null);

    return new Promise((resolve) => {
      this.http.post<Order>(`${this.apiUrl}/order/users/payments/${orderData.paymentMethod}`, orderData, {
        headers: this.getHeaders(),
        withCredentials: true
      }).subscribe({
        next: (order) => {
          this._currentOrder.set(order);
          this._isLoading.set(false);
          this.cartService.clearCart();
          resolve(order);
        },
        error: (error) => {
          this._isLoading.set(false);
          this._errorMessage.set(
            error?.error?.message || 'Failed to create order'
          );
          resolve(null);
        }
      });
    });
  }

  clearCurrentOrder(): void {
    this._currentOrder.set(null);
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}
